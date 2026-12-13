#!/usr/bin/env python3
"""Build one topic end to end on this machine: render -> assemble -> QA -> scan -> package.

    python studio/pipeline/build.py --topic <slug> [--shards 2] [--skip-render]
    python studio/pipeline/build.py --topic <slug> --clean

Result: studio/out/deliver/<slug>/ with exactly two files, <slug>.mp4 and Paket-Video.txt.
Everything else under studio/out (segments, plates, logs, reports) and the voice-over under
studio/topics/<slug>/vo/ is temporary; --clean removes it once the upload to Google Drive has
been verified. Nothing is written to the repository and nothing is uploaded from here.
"""
import argparse
import hashlib
import json
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out"


def find_ffmpeg() -> str:
    exe = shutil.which("ffmpeg")
    if exe:
        return exe
    import imageio_ffmpeg

    return imageio_ffmpeg.get_ffmpeg_exe()


def run(cmd, **kw):
    print("+", " ".join(str(c) for c in cmd), flush=True)
    subprocess.run([str(c) for c in cmd], check=True, **kw)


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def clean(topic: str) -> None:
    removed = 0
    for pat in ("seg_*.mp4", "seg_*.json", "prev_*.jpg", "still_*.jpg", "*.json", "list.txt"):
        for p in OUT.glob(pat):
            p.unlink()
            removed += 1
    for d in (OUT / "plates" / topic, OUT / "final", OUT / "logs", OUT / "deliver" / topic):
        if d.exists():
            shutil.rmtree(d)
            removed += 1
    vo = ROOT / "topics" / topic / "vo"
    if vo.exists():
        shutil.rmtree(vo)
        removed += 1
    for d in (OUT / "plates", OUT / "deliver"):
        if d.exists() and not any(d.iterdir()):
            d.rmdir()
    print(f"clean: removed {removed} temporary items for {topic}")


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic", required=True)
    ap.add_argument("--shards", type=int, default=max(1, min(4, (os.cpu_count() or 2))))
    ap.add_argument("--skip-render", action="store_true", help="reuse the segments already in studio/out")
    ap.add_argument("--clean", action="store_true", help="delete every temporary file of the topic and exit")
    args = ap.parse_args()
    topic = args.topic
    if args.clean:
        clean(topic)
        return

    vo = ROOT / "topics" / topic / "vo"
    for name in ("vo.mp3", "vo.json"):
        if not (vo / name).exists():
            sys.exit(f"build: {vo / name} is missing (run the voice-over job first)")
    meta = json.loads((ROOT / "topics" / topic / "script.json").read_text(encoding="utf-8"))["meta"]
    (OUT / "logs").mkdir(parents=True, exist_ok=True)
    ffmpeg = find_ffmpeg()
    env = dict(os.environ, FFMPEG=ffmpeg)
    py = [sys.executable]

    if not args.skip_render:
        for old in OUT.glob("seg_*"):
            old.unlink()
        run(["node", ROOT / "pipeline" / "render.mjs", "--topic", topic, "--mode", "plates"], env=env)
        procs = []
        for i in range(args.shards):
            log = (OUT / "logs" / f"render_{i}.log").open("w")
            cmd = ["node", str(ROOT / "pipeline" / "render.mjs"), "--topic", topic, "--mode", "full", "--shard", str(i), "--shards", str(args.shards)]
            print("+", " ".join(cmd), flush=True)
            procs.append((subprocess.Popen(cmd, env=env, stdout=log, stderr=subprocess.STDOUT), log))
        t0 = time.time()
        bad = []
        for i, (p, log) in enumerate(procs):
            rc = p.wait()
            log.close()
            if rc != 0:
                bad.append(i)
        print(f"render: {args.shards} shards in {time.time() - t0:.0f}s", flush=True)
        if bad:
            sys.exit(f"build: render failed in shard(s) {bad}; see studio/out/logs/render_<n>.log")

    run(py + [ROOT / "pipeline" / "assemble.py", "--topic", topic, "--mode", "full"], cwd=ROOT, env=env)
    run(py + [ROOT / "pipeline" / "qa.py", "--topic", topic, "--mode", "full"], cwd=ROOT, env=env)
    run(["node", ROOT / "tools" / "scan.mjs", OUT / "final" / meta["file"], "--shards", str(max(2, args.shards * 4))], cwd=ROOT, env=env)
    run(py + [ROOT / "pipeline" / "package.py", "--topic", topic], cwd=ROOT, env=env)

    dest = OUT / "deliver" / topic
    print("\ndeliverables (upload both to one new Google Drive folder, then run --clean):")
    for p in sorted(dest.iterdir()):
        print(f"  {p.name}  {p.stat().st_size} bytes  sha256 {sha256(p)}")


if __name__ == "__main__":
    main()
