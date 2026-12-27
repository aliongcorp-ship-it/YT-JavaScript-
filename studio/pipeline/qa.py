#!/usr/bin/env python3
"""Quality gate for a rendered topic. Writes out/final/qa.json and exits non-zero on failure.

Checks: duration window, 1080x1920 at the topic's frame rate (30 or 60 fps), AAC audio, loudness and true peak, no long silence,
speech-to-music ratio, caption timing sanity, and that sampled frames have no white bars and are not black.
"""
import argparse
import glob
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
MIN_S = 150.0
MAX_S = 179.0


def find_ffmpeg() -> str:
    import os

    env = os.environ.get("FFMPEG")
    if env:
        return env
    w = shutil.which("ffmpeg")
    if w:
        return w
    import imageio_ffmpeg

    return imageio_ffmpeg.get_ffmpeg_exe()


FFMPEG = find_ffmpeg()
checks = []


def check(name, ok, detail):
    checks.append({"name": name, "ok": bool(ok), "detail": detail})
    print(("PASS " if ok else "FAIL ") + f"{name}: {detail}", flush=True)


def gray_frame(path, t=None, w=54, h=96):
    cmd = [FFMPEG, "-loglevel", "error"]
    if t is not None:
        cmd += ["-ss", f"{t:.3f}"]
    cmd += ["-i", str(path), "-frames:v", "1", "-vf", f"scale={w}:{h}:flags=area,format=gray", "-f", "rawvideo", "-"]
    r = subprocess.run(cmd, capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.uint8).reshape(h, w).astype(float)


def frame_report(img):
    return {
        "mean": round(float(img.mean()), 1),
        "top": round(float(img[:2].mean()), 1),
        "bottom": round(float(img[-2:].mean()), 1),
        "left": round(float(img[:, :2].mean()), 1),
        "right": round(float(img[:, -2:].mean()), 1),
        "white_frac": round(float((img > 240).mean()), 3),
    }


def check_frames(samples):
    worst = {"top": 0, "bottom": 0, "left": 0, "right": 0, "white_frac": 0, "mean": 255}
    for img in samples:
        r = frame_report(img)
        for k in ("top", "bottom", "left", "right", "white_frac"):
            worst[k] = max(worst[k], r[k])
        worst["mean"] = min(worst["mean"], r["mean"])
    edges = max(worst["top"], worst["bottom"], worst["left"], worst["right"])
    check("no white bars", edges < 235 and worst["white_frac"] < 0.2, f"edge luma max {edges}, white fraction max {worst['white_frac']}")
    check("not black", worst["mean"] > 6, f"darkest sampled frame mean luma {worst['mean']}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic", required=True)
    ap.add_argument("--mode", default="preview")
    args = ap.parse_args()
    tdir = ROOT / "topics" / args.topic
    vo = json.loads((tdir / "vo" / "vo.json").read_text(encoding="utf-8"))
    FINAL = ROOT / "out" / "final"
    total = float(vo["total"])
    check("script duration", MIN_S < total <= MAX_S, f"{total:.2f}s (window {MIN_S:.0f}-{MAX_S:.0f}s)")
    # caption timing sanity
    prev = -1
    bad = 0
    n = 0
    for ch in vo["chapters"]:
        for s in ch["sentences"]:
            for u in s["units"]:
                n += 1
                if not (0 <= u["s"] <= u["e"] <= total + 0.01) or u["s"] < prev - 1e-6:
                    bad += 1
                prev = u["s"]
    check("caption timings", bad == 0 and n > 0, f"{n} caption units, {bad} out of order")

    if args.mode == "preview":
        files = sorted(glob.glob(str(FINAL / "sheet_*.jpg")))
        check("preview sheets", len(files) > 0, f"{len(files)} sheets")
        (FINAL / "qa.json").write_text(json.dumps({"mode": args.mode, "checks": checks}, indent=1), encoding="utf-8")
    elif args.mode == "stills":
        files = sorted(glob.glob(str(FINAL / "still_*.jpg")))
        check("stills", len(files) > 0, f"{len(files)} frames")
        check_frames([gray_frame(f) for f in files])
        (FINAL / "qa.json").write_text(json.dumps({"mode": args.mode, "checks": checks}, indent=1), encoding="utf-8")
    else:
        mp4s = sorted(glob.glob(str(FINAL / "*.mp4")))
        check("output file", len(mp4s) == 1, ", ".join(Path(p).name for p in mp4s))
        if not mp4s:
            sys.exit(1)
        mp4 = mp4s[0]
        r = subprocess.run([FFMPEG, "-hide_banner", "-i", mp4, "-f", "null", "-"], capture_output=True, text=True)
        txt = r.stderr
        d = re.search(r"Duration: (\d+):(\d+):(\d+\.\d+)", txt)
        dur = int(d.group(1)) * 3600 + int(d.group(2)) * 60 + float(d.group(3)) if d else 0
        v = re.search(r"Video: (\w+).*?(\d{3,4})x(\d{3,4}).*?([\d.]+) fps", txt)
        a = re.search(r"Audio: (\w+).*?(\d+) Hz, (\w+)", txt)
        size = Path(mp4).stat().st_size
        check("file size", size < 100 * 1024 * 1024, f"{size / 1e6:.1f} MB (must stay under 100 MB for Drive and GitHub)")
        check("duration", MIN_S < dur <= MAX_S, f"{dur:.2f}s")
        fps = int(vo.get("fps", 30))
        check("video stream", bool(v) and v.group(1) == "h264" and (v.group(2), v.group(3)) == ("1080", "1920") and abs(float(v.group(4)) - fps) < 0.01, f"{v.group(0)[:80]} (expected {fps} fps)" if v else "missing")
        check("audio stream", bool(a) and a.group(1) == "aac" and a.group(2) == "48000" and a.group(3) == "stereo", a.group(0)[:70] if a else "missing")
        r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", mp4, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
        summ = r.stderr[r.stderr.rfind("Summary:") :]
        I = float(re.search(r"I:\s+(-?[\d.]+) LUFS", summ).group(1))
        LRA = float(re.search(r"LRA:\s+(-?[\d.]+) LU", summ).group(1))
        TP = float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ).group(1))
        check("loudness", abs(I + 14.0) <= 0.6, f"I {I} LUFS, LRA {LRA} LU")
        check("true peak", TP <= -1.0, f"{TP} dBTP")
        r = subprocess.run([FFMPEG, "-hide_banner", "-nostats", "-i", mp4, "-af", "silencedetect=noise=-50dB:d=0.5", "-f", "null", "-"], capture_output=True, text=True)
        for line in r.stderr.splitlines():
            if "silence_" in line:
                print(line, flush=True)
        sil = len(re.findall(r"silence_start", r.stderr))
        check("no long silence", sil == 0, f"{sil} silences >= 0.5s at -50 dB")
        rep = json.loads((FINAL / "audio_report.json").read_text(encoding="utf-8"))
        check("voice clarity", rep["speech_to_music_db"] >= 12, f"speech-to-music {rep['speech_to_music_db']} dB")
        times = [0.3] + [total * k / 10 for k in range(1, 10)] + [max(0, total - 0.2)]
        check_frames([gray_frame(mp4, t) for t in times])
        (FINAL / "qa.json").write_text(json.dumps({"mode": args.mode, "file": Path(mp4).name, "duration": dur, "checks": checks}, indent=1), encoding="utf-8")

    failed = [c for c in checks if not c["ok"]]
    print(f"qa: {len(checks) - len(failed)}/{len(checks)} passed", flush=True)
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    try:
        main()
    except SystemExit:
        raise
    except Exception:
        import traceback

        traceback.print_exc()
        sys.exit(1)
