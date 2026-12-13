#!/usr/bin/env python3
import argparse
import glob
import json
import math
import os
import re
import shutil
import subprocess
import sys
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
OUT = ROOT / "out"
FINAL = OUT / "final"
SR = 48000
FFMPEG = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
if FFMPEG == "ffmpeg" and not shutil.which("ffmpeg"):
    try:
        import imageio_ffmpeg

        FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:  # noqa: BLE001
        pass
TITLE = "Tanpa Titik Koma: Apa yang Terjadi?"
FILE = "tanpa-titik-koma-apa-yang-terjadi.mp4"
TARGET_LUFS = -14.0


def run(cmd):
    print("+", " ".join(str(c) for c in cmd), flush=True)
    subprocess.run(cmd, check=True)


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def add(buf, start, sig, gl=1.0, gr=1.0):
    i = int(round(start * SR))
    if i >= buf.shape[0] or i < 0:
        return
    n = min(len(sig), buf.shape[0] - i)
    sig = sig[:n].copy()
    k = min(n, int(0.001 * SR))
    if k > 1:
        sig[:k] *= np.linspace(0, 1, k)
    buf[i : i + n, 0] += sig * gl
    buf[i : i + n, 1] += sig * gr


def pan_gains(p):
    return math.cos(p * math.pi / 2), math.sin(p * math.pi / 2)


def pad_note(freq, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.zeros(n)
    for det, ph in ((-0.0035, 0.0), (0.0035, 1.3)):
        f = freq * (1 + det)
        x += np.sin(2 * np.pi * f * t + ph) + 0.22 * np.sin(2 * np.pi * 2 * f * t + ph * 2) + 0.07 * np.sin(2 * np.pi * 3 * f * t + ph * 3)
    a = int(0.55 * SR)
    r = int(0.9 * SR)
    env = np.ones(n)
    env[:a] = np.linspace(0, 1, a) ** 1.5
    env[-r:] *= np.linspace(1, 0, r) ** 1.5
    return x * env


def pluck(freq, dur=0.7):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t / 0.08) + 0.1 * np.sin(2 * np.pi * 3 * freq * t) * np.exp(-t / 0.05)
    env = np.exp(-t / 0.16)
    k = int(0.004 * SR)
    env[:k] *= np.linspace(0, 1, k)
    return x * env


def bass_note(freq, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * 2 * freq * t)
    env = np.minimum(1, t / 0.012) * (0.55 + 0.45 * np.exp(-t / 0.25))
    r = int(0.06 * SR)
    env[-r:] *= np.linspace(1, 0, r)
    return x * env


def kick():
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    f = 46 + 85 * np.exp(-t / 0.028)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t / 0.11)


def hat(rng):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    x = np.diff(rng.standard_normal(n), prepend=0.0)
    return x * np.exp(-t / 0.012)


def snap(rng):
    n = int(0.16 * SR)
    t = np.arange(n) / SR
    x = rng.standard_normal(n)
    k = 12
    x = np.convolve(x, np.ones(k) / k, mode="same")
    x = np.diff(x, prepend=0.0)
    return x * np.exp(-t / 0.035) * 2.0


def make_music(total):
    rng = np.random.default_rng(28)
    end = int(round(total * SR))
    n = end + SR
    buf = np.zeros((n, 2))
    arp = np.zeros((n, 2))
    bpm = 92.0
    beat = 60.0 / bpm
    bar = 4 * beat
    chords = [[57, 60, 64, 67, 71], [53, 57, 60, 64, 69], [48, 55, 60, 64, 67], [55, 59, 62, 64, 69]]
    nbars = int(math.ceil(total / bar)) + 1
    kk = kick()
    for b in range(nbars):
        ch = chords[b % 4]
        t0 = b * bar
        for i, m in enumerate(ch):
            gl, gr = pan_gains(0.5 + (0.3 if i % 2 else -0.3))
            add(buf, t0, pad_note(midi(m), bar + 0.9) * 0.05, gl, gr)
        if b >= 2:
            root = midi(ch[0] - 12)
            add(buf, t0, bass_note(root, 1.8 * beat) * 0.20)
            add(buf, t0 + 2 * beat, bass_note(root, 1.3 * beat) * 0.16)
            for j, o in enumerate([0, 2, 1, 3, 2, 4, 3, 1]):
                gl, gr = pan_gains(0.3 if j % 2 else 0.7)
                add(arp, t0 + j * beat / 2, pluck(midi(ch[o] + 12)) * 0.06, gl, gr)
        if b >= 4:
            add(buf, t0, kk * 0.30)
            add(buf, t0 + 2 * beat, kk * 0.26)
            add(buf, t0 + beat, snap(rng) * 0.05, 0.9, 1.1)
            add(buf, t0 + 3 * beat, snap(rng) * 0.05, 0.9, 1.1)
            for j in range(4):
                add(buf, t0 + j * beat + beat / 2, hat(rng) * 0.02, 1.2, 0.8)
    d = int(0.75 * beat * SR)
    buf += arp
    buf[d:, :] += 0.36 * arp[:-d, ::-1]
    buf[2 * d :, :] += 0.14 * arp[: -2 * d, :]
    buf[3 * d :, :] += 0.05 * arp[: -3 * d, ::-1]
    fi = int(0.5 * SR)
    fo = int(2.4 * SR)
    buf[:fi] *= np.linspace(0, 1, fi)[:, None]
    buf[end - fo : end] *= np.linspace(1, 0, fo)[:, None]
    buf[end:] = 0
    buf = buf[:end]
    rms = float(np.sqrt(np.mean(buf ** 2))) or 1.0
    return buf / rms * 0.05


def envelope(x, win=0.03, hop=0.01):
    w = int(win * SR)
    h = int(hop * SR)
    p = np.concatenate([[0.0], np.cumsum(x ** 2)])
    idx = np.arange(0, len(x), h)
    rms = np.sqrt(np.maximum(p[np.minimum(idx + w, len(p) - 1)] - p[idx], 0.0) / w)
    k = int(0.25 / hop)
    held = np.array([rms[max(0, i - k) : i + 1].max() for i in range(len(rms))])
    k2 = int(0.12 / hop)
    sm = np.convolve(held, np.ones(k2) / k2, mode="same")
    return np.interp(np.arange(len(x)), idx, sm)


def sfx(kind, p, rng):
    if kind == "tick":
        n = int(0.06 * SR)
        t = np.arange(n) / SR
        return (np.sin(2 * np.pi * 2100 * t) + 0.5 * np.sin(2 * np.pi * 4200 * t)) * np.exp(-t / 0.008) * 0.16
    if kind == "pop":
        n = int(0.14 * SR)
        t = np.arange(n) / SR
        f = 380 * (1 + 2.2 * t / 0.14)
        ph = 2 * np.pi * np.cumsum(f) / SR
        return np.sin(ph) * np.exp(-t / 0.035) * 0.25
    if kind == "keypop":
        n = int(0.12 * SR)
        t = np.arange(n) / SR
        f0 = 520 * 2 ** (p / 12)
        f = f0 * (1 + 0.9 * np.exp(-t / 0.012))
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = np.sin(ph) * np.exp(-t / 0.03)
        c = int(0.004 * SR)
        x[:c] += rng.standard_normal(c) * 0.3
        return x * 0.22
    if kind == "ding":
        n = int(1.0 * SR)
        t = np.arange(n) / SR
        f0 = 1318.5
        x = (
            np.sin(2 * np.pi * f0 * t) * np.exp(-t / 0.30)
            + 0.35 * np.sin(2 * np.pi * 2.0 * f0 * t) * np.exp(-t / 0.16)
            + 0.12 * np.sin(2 * np.pi * 3.01 * f0 * t) * np.exp(-t / 0.09)
        )
        k = int(0.003 * SR)
        x[:k] *= np.linspace(0, 1, k)
        return x * 0.22
    if kind == "thud":
        n = int(0.45 * SR)
        t = np.arange(n) / SR
        f = 48 + 95 * np.exp(-t / 0.03)
        ph = 2 * np.pi * np.cumsum(f) / SR
        x = np.sin(ph) * np.exp(-t / 0.11)
        c = int(0.012 * SR)
        x[:c] += rng.standard_normal(c) * np.linspace(0.5, 0, c)
        return x * 0.40
    if kind == "error":
        n = int(0.42 * SR)
        t = np.arange(n) / SR
        x = np.tanh(3 * np.sin(2 * np.pi * 196 * t)) + np.tanh(3 * np.sin(2 * np.pi * 207.65 * t))
        env = np.minimum(1, t / 0.006) * np.minimum(1, (0.42 - t) / 0.12)
        return x * env * (0.75 + 0.25 * np.sin(2 * np.pi * 28 * t)) * 0.11
    if kind == "chime":
        n = int(1.3 * SR)
        x = np.zeros(n)
        t = np.arange(n) / SR
        for i, f in enumerate([1046.5, 1318.5, 1568.0, 2093.0]):
            d = int(i * 0.07 * SR)
            tt = t[: n - d]
            x[d:] += np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.32) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt / 0.12)
        return x * 0.10
    if kind == "whoosh":
        dur = 0.62
        n = int(dur * SR)
        t = np.arange(n) / SR
        noise = rng.standard_normal(n)
        fc = 300 + 3600 * np.sin(np.pi * t / dur) ** 2
        fcoef = 2 * np.sin(np.pi * fc / SR)
        out = np.zeros(n)
        low = 0.0
        band = 0.0
        q = 0.7
        for i in range(n):
            low += fcoef[i] * band
            high = noise[i] - low - q * band
            band += fcoef[i] * high
            out[i] = band
        return out * np.sin(np.pi * t / dur) ** 1.5 * 0.16
    if kind == "click":
        n = int(0.12 * SR)
        x = np.zeros(n)
        for d0, g in ((0.0, 1.0), (0.07, 0.7)):
            c = int(0.006 * SR)
            i = int(d0 * SR)
            x[i : i + c] += rng.standard_normal(c) * np.linspace(1, 0, c) * g
        return x * 0.3
    raise ValueError(kind)


def fast_env(x, win=0.012):
    w = int(win * SR)
    p = np.concatenate([[0.0], np.cumsum(x**2)])
    e = np.sqrt(np.maximum(p[w:] - p[:-w], 0.0) / w)
    head = np.full(w // 2, e[0])
    tail = np.full(len(x) - len(e) - w // 2, e[-1])
    return np.concatenate([head, e, tail])


def compress(x, thr=0.14, ratio=2.5):
    env = fast_env(x)
    g = np.ones_like(x)
    over = env > thr
    g[over] = (thr / env[over]) ** (1.0 - 1.0 / ratio)
    k = int(0.015 * SR)
    g = np.convolve(g, np.ones(k) / k, mode="same")
    return x * g


def build_audio(total, events):
    with wave.open(str(BUILD / "narration.wav"), "rb") as w:
        assert w.getframerate() == SR
        x = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    n = int(round(total * SR))
    if len(x) < n:
        x = np.pad(x, (0, n - len(x)))
    x = x[:n]
    act = np.abs(x) > 0.01
    rms = float(np.sqrt(np.mean(x[act] ** 2))) if act.any() else 0.1
    x = compress(x * (0.12 / rms))
    act = np.abs(x) > 0.01
    rms = float(np.sqrt(np.mean(x[act] ** 2))) if act.any() else 0.1
    x = np.clip(x * (0.15 / rms), -0.95, 0.95)
    music = make_music(total)
    duck = 1.0 - 0.55 * np.clip(envelope(x) / 0.08, 0, 1)
    rng = np.random.default_rng(7)
    sbus = np.zeros((n, 2))
    cache = {}
    for e in events:
        kind = e["type"]
        p = e.get("p", 0)
        key = (kind, p if kind == "keypop" else 0)
        if key not in cache:
            cache[key] = sfx(kind, p, rng)
        add(sbus, e["t"], cache[key] * e.get("gain", 1.0))
    out = music * duck[:, None] * 0.62 + sbus + x[:, None]
    return np.clip(out, -0.98, 0.98)


def write_wav(path, x):
    with wave.open(str(path), "wb") as w:
        w.setnchannels(x.shape[1])
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())


def measure_loudness(path):
    r = subprocess.run(
        [FFMPEG, "-hide_banner", "-i", str(path), "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"],
        capture_output=True,
        text=True,
    )
    m = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", r.stderr, re.S)
    return json.loads(m.group(0))


def loudnorm(src, dst):
    data = measure_loudness(src)
    gain = TARGET_LUFS - float(data["input_i"])
    tmp = dst.with_name(dst.stem + "_tmp.wav")
    for _ in range(4):
        run(
            [
                FFMPEG, "-y", "-loglevel", "error", "-i", str(src),
                "-af", f"volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.75:level=false:attack=3:release=60,aresample={SR}",
                "-ar", str(SR), str(tmp),
            ]
        )
        out = measure_loudness(tmp)
        err = TARGET_LUFS - float(out["input_i"])
        print(f"loudnorm: gain={gain:.2f}dB -> I={out['input_i']} LUFS, TP={out['input_tp']} dBTP", flush=True)
        if abs(err) <= 0.2:
            break
        gain += err
    tmp.replace(dst)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--mode", default="preview")
    args = ap.parse_args()
    if FINAL.exists():
        shutil.rmtree(FINAL)
    FINAL.mkdir(parents=True)
    timings = json.loads((BUILD / "timings.json").read_text(encoding="utf-8"))
    events = json.loads((OUT / "events.json").read_text(encoding="utf-8"))
    total = float(timings["total"])

    if args.mode == "preview":
        frames = sorted(glob.glob(str(OUT / "prev_*.jpg")))
        if not frames:
            sys.exit("no preview frames")
        fonts = glob.glob("/usr/share/fonts/**/DejaVuSans-Bold.ttf", recursive=True) or glob.glob("/usr/share/fonts/**/*.ttf", recursive=True)
        vf = "scale=360:640"
        if fonts:
            vf += f",drawtext=fontfile='{fonts[0]}':text='%{{eif\\:n*2+1\\:d}}s':x=w-tw-10:y=h-th-10:fontsize=30:fontcolor=yellow:box=1:boxcolor=black@0.7:boxborderw=6"
        vf += ",tile=4x3"
        run([FFMPEG, "-y", "-loglevel", "error", "-framerate", "1", "-pattern_type", "glob", "-i", str(OUT / "prev_*.jpg"), "-vf", vf, "-q:v", "3", str(FINAL / "sheet_%02d.jpg")])
        shutil.copy(BUILD / "timings.json", FINAL / "timings.json")
        shutil.copy(OUT / "events.json", FINAL / "events.json")
        if (OUT / "boot.json").exists():
            shutil.copy(OUT / "boot.json", FINAL / "boot.json")
        print(f"preview: {len(frames)} frames", flush=True)
        return

    segs = sorted(glob.glob(str(OUT / "seg_*.mp4")))
    if len(segs) < 2:
        sys.exit(f"expected segments, found {len(segs)}")
    lst = OUT / "list.txt"
    lst.write_text("".join(f"file '{s}'\n" for s in segs), encoding="utf-8")
    raw = OUT / "mix_raw.wav"
    mix = OUT / "mix.wav"
    write_wav(raw, build_audio(total, events))
    loudnorm(raw, mix)
    out = FINAL / FILE
    run(
        [
            FFMPEG, "-y", "-loglevel", "error",
            "-f", "concat", "-safe", "0", "-i", str(lst), "-i", str(mix),
            "-map", "0:v:0", "-map", "1:a:0",
            "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-profile:v", "high",
            "-r", str(timings["fps"]), "-g", str(timings["fps"] * 2),
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
            "-c:a", "aac", "-b:a", "192k", "-ar", str(SR),
            "-movflags", "+faststart",
            "-metadata", f"title={TITLE}", "-metadata", "artist=JavaScript-28",
            "-shortest", str(out),
        ]
    )
    shutil.copy(BUILD / "timings.json", FINAL / "timings.json")
    if (OUT / "boot.json").exists():
        shutil.copy(OUT / "boot.json", FINAL / "boot.json")
    print(f"done: {out} ({out.stat().st_size / 1e6:.1f} MB)", flush=True)


if __name__ == "__main__":
    main()
