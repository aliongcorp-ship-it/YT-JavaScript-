#!/usr/bin/env python3
"""Upload the delivery package of a topic to Google Drive, from the runner that rendered it.

    python studio/pipeline/drive_upload.py --check              # credentials, folder access, write probe
    python studio/pipeline/drive_upload.py --topic <slug>       # <slug>.mp4 and Paket-Video.txt

Target: the folder named <slug> inside the Drive folder GOOGLE_DRIVE_FOLDER_ID (created on first
use). A file that already has the same name is replaced, so a repeated run leaves no duplicate.
Each upload is verified (size and md5Checksum against the local file) before this script reports
success; only then may the caller delete the local files. The receipt is written to
studio/out/deliver/<slug>/upload.json for the job summary.

Credentials (repository secrets), tried in this order; the target folder id is in
GOOGLE_DRIVE_FOLDER_ID. No secret is ever printed.

1. OAuth 2.0 as a Google account: GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET and
   GOOGLE_OAUTH_REFRESH_TOKEN. The account uploads, so the files are owned by a person who has
   storage. This is the only way that works with a personal Gmail account: a service account has no
   Drive storage and cannot create a file in a My Drive folder, however the folder is shared.
2. A Google service account key in GOOGLE_SERVICE_ACCOUNT_JSON. It can only write to a folder in a
   shared drive where it is a member (Content manager or Manager). The `drive` scope is required:
   with `drive.file` a service account cannot see a folder it did not create.
"""
import argparse
import hashlib
import io
import json
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SCOPE = "https://www.googleapis.com/auth/drive"
FOLDER_MIME = "application/vnd.google-apps.folder"
MIME = {".mp4": "video/mp4", ".txt": "text/plain"}
CHUNK = 8 * 1024 * 1024


def scrub(text: str) -> str:
    """Keep the target folder id out of every message (it is a repository secret)."""
    secret = os.environ.get("GOOGLE_DRIVE_FOLDER_ID", "").strip()
    return text.replace(secret, "<drive folder>") if secret else text


def die(message: str) -> None:
    print("drive: " + scrub(message), file=sys.stderr, flush=True)
    sys.exit(1)


def describe(e) -> str:
    """A Google API error in one line, without the request URL (the URL carries the folder id)."""
    resp = getattr(e, "resp", None)
    status = getattr(resp, "status", "?")
    reason = getattr(resp, "reason", "") or ""
    message = ""
    content = getattr(e, "content", None)
    if content:
        try:
            err = json.loads(content).get("error", {})
            message = err.get("message", "")
            errors = err.get("errors") or []
            if errors and errors[0].get("reason"):
                reason = errors[0]["reason"]
        except Exception:
            message = ""
    return f"HTTP {status} {reason}: {message}".strip()


OAUTH_VARS = ("GOOGLE_OAUTH_CLIENT_ID", "GOOGLE_OAUTH_CLIENT_SECRET", "GOOGLE_OAUTH_REFRESH_TOKEN")


def oauth_note() -> str:
    """Which of the OAuth secrets the runner can see (names only, never a value)."""
    return ", ".join(f"{k} {'set' if os.environ.get(k, '').strip() else 'not set'}" for k in OAUTH_VARS)


def service():
    """The Drive client, who it acts as, and the credential kind ("oauth" or "service_account")."""
    seen = {k: bool(os.environ.get(k, "").strip()) for k in OAUTH_VARS}
    if seen["GOOGLE_OAUTH_REFRESH_TOKEN"]:
        client_id = os.environ.get("GOOGLE_OAUTH_CLIENT_ID", "").strip()
        client_secret = os.environ.get("GOOGLE_OAUTH_CLIENT_SECRET", "").strip()
        if not client_id or not client_secret:
            die(f"GOOGLE_OAUTH_REFRESH_TOKEN is set but GOOGLE_OAUTH_CLIENT_ID or GOOGLE_OAUTH_CLIENT_SECRET is missing ({oauth_note()})")
        from google.oauth2.credentials import Credentials
        from googleapiclient.discovery import build

        try:
            creds = Credentials(
                token=None,
                refresh_token=os.environ["GOOGLE_OAUTH_REFRESH_TOKEN"].strip(),
                token_uri="https://oauth2.googleapis.com/token",
                client_id=client_id,
                client_secret=client_secret,
            )
        except Exception as e:  # never echo the library message, it can quote the credentials
            die(f"the OAuth credentials were rejected ({type(e).__name__})")
        # no scopes on purpose: the refresh then keeps whatever was granted at authorization time
        return build("drive", "v3", credentials=creds, cache_discovery=False), "the connected Google account", "oauth"
    if any(seen.values()):
        die(f"only some of the Google OAuth secrets are visible to the runner ({oauth_note()}): set all three, or none to use the service account")

    raw = os.environ.get("GOOGLE_SERVICE_ACCOUNT_JSON", "").strip()
    if not raw:
        die(
            "no Google credentials: add GOOGLE_OAUTH_CLIENT_ID, GOOGLE_OAUTH_CLIENT_SECRET and "
            "GOOGLE_OAUTH_REFRESH_TOKEN (upload as your Google account), or GOOGLE_SERVICE_ACCOUNT_JSON "
            "(a service account that can write to a shared drive)"
        )
    try:
        info = json.loads(raw)
    except json.JSONDecodeError as e:
        die(f"GOOGLE_SERVICE_ACCOUNT_JSON is not valid JSON ({e.msg} at character {e.pos})")
    if info.get("type") != "service_account" or not info.get("client_email") or not info.get("private_key"):
        die("GOOGLE_SERVICE_ACCOUNT_JSON is not a service account key (type, client_email, private_key)")
    from google.oauth2 import service_account
    from googleapiclient.discovery import build

    try:
        creds = service_account.Credentials.from_service_account_info(info, scopes=[SCOPE])
    except Exception as e:  # malformed private key: never echo the library message, it can quote the key
        die(f"the service account key was rejected ({type(e).__name__})")
    return build("drive", "v3", credentials=creds, cache_discovery=False), info["client_email"], "service_account"


def account_email(svc, who: str) -> str:
    """The address of the account behind the client, for the messages (falls back to `who`)."""
    from googleapiclient.errors import HttpError

    try:
        return svc.about().get(fields="user(emailAddress)").execute()["user"]["emailAddress"]
    except (HttpError, KeyError, TypeError):
        return who


def folder_meta(svc, fid: str) -> dict:
    from googleapiclient.errors import HttpError

    try:
        return svc.files().get(fileId=fid, supportsAllDrives=True, fields="id,name,mimeType,driveId").execute()
    except HttpError as e:
        die(f"the Google account behind the credentials cannot read the target folder ({describe(e)})")


def check(svc, who: str, kind: str, parent: str, meta: dict) -> None:
    """Prove that the runner may write to the target folder before hours of rendering start."""
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaIoBaseUpload

    if meta.get("mimeType") != FOLDER_MIME:
        die("GOOGLE_DRIVE_FOLDER_ID is not a folder")
    remedy = (
        "give that account Editor on the folder"
        if kind == "oauth"
        else "give it Content manager or Manager in the shared drive, or Editor on the folder"
    )
    name = f".studio-preflight-{os.environ.get('GITHUB_RUN_ID', 'local')}"
    try:
        probe = svc.files().create(
            body={"name": name, "parents": [parent]},
            media_body=MediaIoBaseUpload(io.BytesIO(b"ok"), mimetype="text/plain"),
            supportsAllDrives=True,
            fields="id",
        ).execute()
    except HttpError as e:
        why = "" if kind == "oauth" else f". The runner does not see GOOGLE_OAUTH_REFRESH_TOKEN ({oauth_note()}), so it used the service account"
        die(f"{'the account' if kind == 'oauth' else 'the service account'} {who} cannot write to the target folder ({describe(e)}): {remedy}{why}")
    try:
        svc.files().delete(fileId=probe["id"], supportsAllDrives=True).execute()
    except HttpError as e:
        die(
            f"the write probe '{name}' was created but could not be deleted ({describe(e)}): "
            f"remove it in Drive and {remedy}"
        )
    print(f"drive: preflight ok as {who}" + ("" if kind == "oauth" else " (service account)"), flush=True)


def find(svc, folder: str, name: str, drive_id, mime=None) -> list:
    from googleapiclient.errors import HttpError

    q = f"name = '{name}' and '{folder}' in parents and trashed = false"
    if mime:
        q += f" and mimeType = '{mime}'"
    kw = dict(q=q, spaces="drive", fields="files(id,name)", pageSize=10, supportsAllDrives=True, includeItemsFromAllDrives=True)
    if drive_id:
        kw.update(corpora="drive", driveId=drive_id)
    else:
        kw.update(corpora="user")
    try:
        return svc.files().list(**kw).execute().get("files", [])
    except HttpError as e:
        die(f"listing '{name}' failed ({describe(e)})")


def upload(svc, folder: str, path: Path, drive_id):
    from googleapiclient.errors import HttpError
    from googleapiclient.http import MediaFileUpload

    found = find(svc, folder, path.name, drive_id)
    media = MediaFileUpload(str(path), mimetype=MIME.get(path.suffix.lower(), "application/octet-stream"), chunksize=CHUNK, resumable=True)
    if found:
        req = svc.files().update(fileId=found[0]["id"], media_body=media, supportsAllDrives=True, fields="id")
        action = "replaced"
    else:
        req = svc.files().create(body={"name": path.name, "parents": [folder]}, media_body=media, supportsAllDrives=True, fields="id")
        action = "created"
    try:
        resp = None
        while resp is None:
            status, resp = req.next_chunk()
            if status:
                print(f"drive: {path.name} {int(status.progress() * 100)}%", flush=True)
    except HttpError as e:
        die(f"uploading {path.name} failed ({describe(e)})")
    return resp["id"], action


def md5sum(path: Path) -> str:
    h = hashlib.md5()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def verify(svc, file_id: str, path: Path) -> dict:
    from googleapiclient.errors import HttpError

    try:
        meta = svc.files().get(fileId=file_id, supportsAllDrives=True, fields="id,name,size,md5Checksum,trashed").execute()
    except HttpError as e:
        die(f"verifying {path.name} failed ({describe(e)})")
    size, md5 = int(meta.get("size", -1)), meta.get("md5Checksum", "")
    if meta.get("trashed") or meta.get("name") != path.name or size != path.stat().st_size or md5 != md5sum(path):
        die(f"{path.name} in Drive does not match the local file (drive size {size}, md5 {md5 or 'missing'})")
    return {"name": path.name, "id": file_id, "size": size, "md5": md5}


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--topic")
    ap.add_argument("--check", action="store_true", help="verify credentials and write access, upload nothing")
    args = ap.parse_args()
    if not args.check and not args.topic:
        ap.error("--topic or --check is required")
    svc, who, kind = service()
    parent = os.environ.get("GOOGLE_DRIVE_FOLDER_ID", "").strip()
    if not parent:
        die("GOOGLE_DRIVE_FOLDER_ID is empty: add the target Drive folder id as a repository secret")
    meta = folder_meta(svc, parent)
    if args.check:
        check(svc, account_email(svc, who) if kind == "oauth" else who, kind, parent, meta)
        return

    slug = args.topic
    if not re.fullmatch(r"[a-z0-9-]+", slug):
        die("the topic must be a lower-case slug")
    script = json.loads((ROOT / "topics" / slug / "script.json").read_text(encoding="utf-8"))["meta"]
    dest = ROOT / "out" / "deliver" / slug
    files = [dest / script["file"], dest / "Paket-Video.txt"]
    missing = [str(p.relative_to(ROOT)) for p in files if not p.is_file()]
    if missing:
        die("missing deliverable(s): " + ", ".join(missing) + " (run build.py first)")

    drive_id = meta.get("driveId")
    existing = find(svc, parent, slug, drive_id, FOLDER_MIME)
    if existing:
        folder, created = existing[0]["id"], False
    else:
        from googleapiclient.errors import HttpError

        try:
            folder = svc.files().create(
                body={"name": slug, "parents": [parent], "mimeType": FOLDER_MIME}, supportsAllDrives=True, fields="id"
            ).execute()["id"]
        except HttpError as e:
            die(f"creating the folder '{slug}' failed ({describe(e)})")
        created = True
    receipt = {"folder": {"name": slug, "id": folder, "created": created}, "files": []}
    for p in files:
        file_id, action = upload(svc, folder, p, drive_id)
        item = verify(svc, file_id, p)
        item["action"] = action
        receipt["files"].append(item)
        print(f"drive: {p.name} {action}, {item['size']} bytes, md5 {item['md5']} verified", flush=True)
    (dest / "upload.json").write_text(json.dumps(receipt, indent=1), encoding="utf-8")
    print(f"drive: delivered to the folder '{slug}' ({folder})", flush=True)


def run() -> None:
    """main() with every failure turned into one line on stderr and exit code 1."""
    try:
        main()
    except SystemExit:
        raise
    except KeyboardInterrupt:
        sys.exit(130)
    except Exception as e:
        if type(e).__name__ == "HttpError":
            die(f"Google Drive error ({describe(e)})")
        if type(e).__name__ == "RefreshError" and "invalid_grant" in str(e):
            die(
                "the Google authorization is no longer valid (invalid_grant): the refresh token expired, "
                "was revoked or belongs to another OAuth client; authorize again and update the secrets"
            )
        die(f"{type(e).__name__}: {e}")


if __name__ == "__main__":
    run()
