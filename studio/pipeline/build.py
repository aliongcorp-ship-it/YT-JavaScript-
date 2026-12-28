#!/usr/bin/env python3
"""Build one topic end to end on the machine that runs it (the GitHub Actions runner):
smoke test -> plates -> render shards -> assemble -> QA -> scan -> package.

    python studio/pipeline/build.py --topic <slug> [--shards 4] [--smoke-step 45] [--skip-render]
    python studio/pipeline/build.py --topic <slug> --clean

Result: studio/out/deliver/<slug>/ with exactly two files, <slug>.mp4 and Paket-Video.txt, plus
out/build.json with the timings for the job summary. Everything else under studio/out (segments,
plates, logs, reports), the voice-over under studio/topics/<slug>/vo/ and the speech cache under
studio/build are temporary; --clean removes them once drive_upload.py has verified the upload.
Nothing is written to the repository and nothing is uploaded from here.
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


def parallel(topic: str, shards: int, extra: list, label: str, env: dict) -> float:
    """Run the renderer once per shard, wait for all of them and return the elapsed seconds."""
    logs = OUT / "logs"
    logs.mkdir(parents=True, exist_ok=True)
    t0 = time.time()
    procs = []
    for i in range(shards):
        log = (logs / f"{label}_{i}.log").open("w")
        cmd = ["node", str(ROOT / "pipeline" / "render.mjs"), "--topic", topic, *extra, "--shard", str(i), "--shards", str(shards)]
        print("+", " ".join(cmd), flush=True)
        procs.append((subprocess.Popen(cmd, env=env, stdout=log, stderr=subprocess.STDOUT), log))
    bad = []
    for i, (p, log) in enumerate(procs):
        rc = p.wait()
        log.close()
        if rc != 0:
            bad.append(i)
            # the per-shard log is not in the step output: copy its tail so the failure is visible
            tail = (logs / f"{label}_{i}.log").read_text(errors="replace")[-1800:]
            print(f"--- {label} shard {i} (exit {rc})\n{tail}", flush=True)
    elapsed = time.time() - t0
    if bad:
        sys.exit(f"build: {label} failed in shard(s) {bad}")
    return elapsed


def clean(topic: str) -> None:
    removed = 0
    for pat in ("seg_*.mp4", "seg_*.json", "prev_*.jpg", "still_*.jpg", "*.json", "list.txt"):
        for p in OUT.glob(pat):
            p.unlink()
            removed += 1
    for d in (OUT / "plates" / topic, OUT / "final", OUT / "logs", OUT / "deliver" / topic, ROOT / "build"):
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
    ap.add_argument("--smoke-step", type=int, default=45, help="draw every n-th frame before the long render (0 skips it)")
    ap.add_argument("--skip-render", action="store_true", help="reuse the segments already in studio/out")
    ap.add_argument("--clean", action="store_true", help="delete every temporary file of the topic and exit")
    args = ap.parse_args()
    topic = args.topic
    if args.clean:
        clean(topic)
        return
    if args.shards < 2:
        sys.exit("build: --shards must be at least 2 (assemble.py joins the segments)")

    vo = ROOT / "topics" / topic / "vo"
    for name in ("vo.mp3", "vo.json"):
        if not (vo / name).exists():
            sys.exit(f"build: {vo / name} is missing (run the voice-over step first)")
    meta = json.loads((ROOT / "topics" / topic / "script.json").read_text(encoding="utf-8"))["meta"]
    # TEMP DEBUG: publish the real voice-over timeline as an annotation so a one-frame jump can be
    # traced to the exact word that triggers it (the runner's vo.json is not downloadable).
    _vo = json.loads((vo / "vo.json").read_text(encoding="utf-8"))
    _rows = []
    for _ch in _vo["chapters"]:
        _rows.append(f"{_ch['id']} {_ch['start']:.2f}-{_ch['end']:.2f}")
        for _s in _ch["sentences"]:
            _rows.append(f"  {_s['id']} {_s['start']:.2f}-{_s['end']:.2f}")
    _anchor = {}
    for _ch in _vo["chapters"]:
        for _s in _ch["sentences"]:
            for _u in _s["units"]:
                if _u["show"] in ("30%", "5Mbps", "240p"):
                    _anchor[_u["show"]] = f"{_u['s']:.2f}"
    print(f"::error title=vo-timeline::{_rows} anchors={_anchor} total={_vo['total']:.2f}", flush=True)
    (OUT / "logs").mkdir(parents=True, exist_ok=True)
    ffmpeg = find_ffmpeg()
    env = dict(os.environ, FFMPEG=ffmpeg)
    py = [sys.executable]
    timings = {"topic": topic, "shards": args.shards}

    if not args.skip_render:
        for old in OUT.glob("seg_*"):
            old.unlink()
        if args.smoke_step > 0:
            # a frame can throw only at its own time: draw a sparse grid over the whole timeline first
            timings["smoke_step"] = args.smoke_step
            timings["smoke_seconds"] = round(parallel(topic, args.shards, ["--mode", "smoke", "--step", str(args.smoke_step)], "smoke", env), 1)
            print(f"smoke: every {args.smoke_step}th frame drew in {timings['smoke_seconds']:.0f}s", flush=True)
        run(["node", ROOT / "pipeline" / "render.mjs", "--topic", topic, "--mode", "plates"], env=env)
        timings["render_seconds"] = round(parallel(topic, args.shards, ["--mode", "full"], "render", env), 1)
        print(f"render: {args.shards} shards in {timings['render_seconds']:.0f}s", flush=True)

    run(py + [ROOT / "pipeline" / "assemble.py", "--topic", topic, "--mode", "full"], cwd=ROOT, env=env)
    run(py + [ROOT / "pipeline" / "qa.py", "--topic", topic, "--mode", "full"], cwd=ROOT, env=env)
    scan = subprocess.run(
        ["node", str(ROOT / "tools" / "scan.mjs"), str(OUT / "final" / meta["file"]), "--shards", str(max(2, args.shards * 4))],
        cwd=ROOT,
        env=env,
        capture_output=True,
        text=True,
    )
    sys.stdout.write(scan.stdout)
    sys.stderr.write(scan.stderr)
    sys.stdout.flush()
    if scan.returncode != 0:
        sys.exit(f"build: scan.mjs exited with {scan.returncode}")
    timings["scan"] = [line for line in scan.stdout.splitlines() if line.startswith(("frames ", "one-frame jumps"))]
    (OUT / "build.json").write_text(json.dumps(timings, indent=1), encoding="utf-8")
    run(py + [ROOT / "pipeline" / "package.py", "--topic", topic], cwd=ROOT, env=env)

    dest = OUT / "deliver" / topic
    print("\ndeliverables (drive_upload.py uploads both, then run --clean):")
    for p in sorted(dest.iterdir()):
        print(f"  {p.name}  {p.stat().st_size} bytes  sha256 {sha256(p)}")


if __name__ == "__main__":
    main()
