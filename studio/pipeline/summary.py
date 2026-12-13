#!/usr/bin/env python3
"""Print the result of a production run as Markdown; the studio workflow appends it to the job summary.

    python studio/pipeline/summary.py --topic <slug>

Only text is read (timings, reports, the upload receipt, checksums), so the summary also works when a
run stops early: a stage whose files are missing is printed as "not reached".
"""
import argparse
import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load(path: Path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except Exception:
        return None


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic", required=True)
    args = ap.parse_args()
    slug = args.topic
    topic = ROOT / "topics" / slug
    out = ROOT / "out"
    script = load(topic / "script.json") or {}
    meta = script.get("meta", {})
    vo = load(topic / "vo" / "vo.json")
    events = load(out / "events.json")
    build = load(out / "build.json")
    qa = load(out / "final" / "qa.json")
    audio = load(out / "final" / "audio_report.json")
    receipt = load(out / "deliver" / slug / "upload.json")

    print(f"## {meta.get('title', slug)}")
    print(f"\nTopic `{slug}`")
    rows = [
        ("Voice-over", f"{vo['engine']}, {vo['total']:.2f} s, {vo['frames']} frames, word timings {'exact' if vo.get('units_exact') else 'approximate'}" if vo else "not reached"),
        ("Scenes", f"{len(events)} sound events" if isinstance(events, list) else "not reached"),
        ("Smoke test", f"every {build['smoke_step']}th frame drew, {build['smoke_seconds']:.0f} s" if build and build.get("smoke_seconds") else "not reached"),
        ("Render", f"{build['shards']} shards, {build['render_seconds']:.0f} s" if build and build.get("render_seconds") else "not reached"),
        ("Frame scan", "; ".join(build.get("scan", [])) if build and build.get("scan") else "not reached"),
    ]
    checks = (qa or {}).get("checks") or []
    rows.append(("QA", f"{sum(1 for c in checks if c['ok'])}/{len(checks)} checks" if checks else "not reached"))
    if receipt:
        folder = receipt["folder"]
        rows.append(("Google Drive", f"folder `{folder['name']}` ({folder['id']}), {'created' if folder['created'] else 'already there'}"))
    else:
        rows.append(("Google Drive", "not reached"))
    print("\n| Stage | Result |")
    print("| --- | --- |")
    for name, value in rows:
        print(f"| {name} | {value} |")

    if checks:
        print("\n### Quality gate")
        for c in checks:
            print(f"- {'PASS' if c['ok'] else 'FAIL'} {c['name']}: {c['detail']}")
    if audio:
        print(
            f"\nAudio: {audio.get('integrated_lufs')} LUFS, true peak {audio.get('true_peak_dbtp')} dBTP, "
            f"speech-to-music {audio.get('speech_to_music_db')} dB"
        )

    dest = out / "deliver" / slug
    files = [p for p in (dest / meta.get("file", ""), dest / "Paket-Video.txt") if p.is_file()] if meta.get("file") else []
    if files:
        by_name = {f["name"]: f for f in (receipt or {}).get("files", [])}
        print("\n### Deliverables")
        print("| File | Bytes | sha256 | Drive id |")
        print("| --- | --- | --- | --- |")
        for p in files:
            up = by_name.get(p.name, {})
            print(f"| {p.name} | {p.stat().st_size} | {sha256(p)} | {up.get('id', 'not uploaded')} |")
    else:
        print("\nThe build did not finish, so there is nothing to deliver.")


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # the summary is information, never a reason to fail a finished run
        print(f"summary: {type(e).__name__}: {e}")
