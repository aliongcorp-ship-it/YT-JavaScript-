#!/usr/bin/env python3
"""Download the already-delivered MP4 for a topic without changing Drive.

    python studio/tools/check_drive.py <topic>

Uses the same repository credentials as the production uploader.  The file is written under
studio/out/deliver/<topic>/ so vo_check.py can inspect the actual delivered audio.
"""
import json
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "pipeline"))
import drive_upload as du
import voice_clone as vc


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("usage: python studio/tools/check_drive.py <topic>")
    topic = sys.argv[1]
    script = json.loads((ROOT / "topics" / topic / "script.json").read_text(encoding="utf-8"))
    name = script["meta"]["file"]
    svc, _, _ = du.service()
    parent = os.environ.get("GOOGLE_DRIVE_FOLDER_ID", "").strip()
    if not parent:
        du.die("GOOGLE_DRIVE_FOLDER_ID is empty")
    meta = du.folder_meta(svc, parent)
    drive_id = meta.get("driveId")
    folders = du.find(svc, parent, topic, drive_id, du.FOLDER_MIME)
    if len(folders) != 1:
        du.die(f"expected one Drive folder named {topic}, found {len(folders)}")
    files = du.find(svc, folders[0]["id"], name, drive_id, "video/mp4")
    if len(files) != 1:
        du.die(f"expected one delivered MP4 named {name}, found {len(files)}")
    dest = ROOT / "out" / "deliver" / topic
    dest.mkdir(parents=True, exist_ok=True)
    target = dest / name
    vc.drive_get(svc, files[0]["id"], target)
    print(f"check_drive: downloaded {name} ({target.stat().st_size} bytes) from the delivered folder")


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception as e:
        du.die(f"{type(e).__name__}: {e}")
