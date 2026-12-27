#!/usr/bin/env python3
"""Assemble the final video for a topic.

    vo/vo.mp3 (persisted narration) + generated music + SFX  ->  out/final/<file>.mp4

Audio is processed in memory and piped to ffmpeg as raw PCM; no WAV file is written.
Modes: preview (contact sheets from prev_*.jpg), stills (copy still_*.jpg), full (final mp4).
"""
import argparse
import glob
import json
import math
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SR = 48000
TARGET_LUFS = -14.0


def find_ffmpeg() -> str:
    env = os.environ.get("FFMPEG")
    if env:
        return env
    w = shutil.which("ffmpeg")
    if w:
        return w
    import imageio_ffmpeg

    return imageio_ffmpeg.get_ffmpeg_exe()


FFMPEG = find_ffmpeg()


def run(cmd, **kw):
    print("+", " ".join(str(c) for c in cmd), flush=True)
    subprocess.run(cmd, check=True, **kw)


def pcm(x: np.ndarray) -> bytes:
    return np.ascontiguousarray(x, dtype=np.float32).tobytes()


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


# ----------------------------------------------------------------------------- music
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
    # Keep the fade regions shorter than qa.py's 0.5 s silence window. A long
    # fade-to-zero at either edge is interpreted as an unintended silent gap.
    fi = int(0.1 * SR)
    fo = int(0.4 * SR)
    buf[:fi] *= np.linspace(0, 1, fi)[:, None]
    buf[end - fo : end] *= np.linspace(1, 0, fo)[:, None] ** 1.3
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


# ----------------------------------------------------------------------------- sound effects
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
    if kind == "riser":  # air that swells into a chapter change
        dur = 0.7
        n = int(dur * SR)
        t = np.arange(n) / SR
        air = np.diff(rng.standard_normal(n), prepend=0.0) * 0.6
        tone = np.sin(2 * np.pi * np.cumsum(220 + 660 * (t / dur) ** 2) / SR)
        env = (t / dur) ** 3 * np.minimum(1, (dur - t) / 0.02)
        return (air + 0.35 * tone) * env * 0.10
    if kind == "impact":  # soft sub hit with a short airy tail
        n = int(0.8 * SR)
        t = np.arange(n) / SR
        x = np.sin(2 * np.pi * np.cumsum(38 + 60 * np.exp(-t / 0.05)) / SR) * np.exp(-t / 0.20)
        x += np.diff(rng.standard_normal(n), prepend=0.0) * np.exp(-t / 0.10) * 0.08
        x[: int(0.004 * SR)] *= np.linspace(0, 1, int(0.004 * SR))
        return x * 0.26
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


def decode(path: Path) -> np.ndarray:
    r = subprocess.run(
        [FFMPEG, "-loglevel", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
        capture_output=True,
        check=True,
    )
    return np.frombuffer(r.stdout, dtype=np.float32).astype(np.float64)


# recorded CC0 effects (tools/fetch_assets.sh); peak level per sound so that none jumps out of the mix
RECORDED = {"swish1": 0.20, "swish2": 0.22, "swish3": 0.22, "swish4": 0.22, "pop": 0.20, "popin": 0.20, "click": 0.17, "tick": 0.12,
            "bell": 0.18, "glass": 0.14, "thump": 0.30, "card1": 0.24, "card2": 0.24, "paper": 0.18, "shutter": 0.20, "drop": 0.18, "coin": 0.16, "cloth": 0.18, "flip": 0.18}


def recorded(kind: str) -> np.ndarray:
    hit = sorted((ROOT / "assets" / "sfx").glob(f"{kind}.*"))
    if not hit:
        raise SystemExit(f"assets/sfx/{kind} is missing: run tools/fetch_assets.sh")
    x = decode(hit[0])
    k = min(len(x), int(0.02 * SR))
    x[-k:] *= np.linspace(1, 0, k)
    return x / (float(np.abs(x).max()) or 1.0) * RECORDED[kind]


def build_audio(vo: dict, events: list, total: float, meta: dict):
    n = int(round(total * SR))
    x = decode(ROOT / "topics" / vo["topic"] / "vo" / "vo.mp3")
    off = int(vo.get("mp3_offset", 0))
    x = x[off:]
    if len(x) < n:
        x = np.pad(x, (0, n - len(x)))
    x = x[:n]
    act = np.abs(x) > 0.01
    rms = float(np.sqrt(np.mean(x[act] ** 2))) if act.any() else 0.1
    x = compress(x * (0.12 / rms))
    act = np.abs(x) > 0.01
    rms = float(np.sqrt(np.mean(x[act] ** 2))) if act.any() else 0.1
    x = np.clip(x * (0.15 / rms), -0.95, 0.95)

    music = make_music(total)[:n]
    speech = np.clip(envelope(x) / 0.08, 0, 1)
    duck = 1.0 - 0.68 * speech
    music_bus = music * duck[:, None] * 0.8 * float(meta.get("music", 1.0))

    rng = np.random.default_rng(7)
    sbus = np.zeros((n, 2))
    cache = {}
    ev = list(events)
    tape = meta.get("sfx") == "recorded"
    for i, ch in enumerate(vo["chapters"][1:]):  # chapter wipes
        if tape:  # one quiet recorded swish per page change, nothing else
            ev.append({"type": f"swish{i % 4 + 1}", "t": round(ch["start"] - 0.05, 3), "gain": 0.9})
            continue
        ev.append({"type": "riser", "t": round(ch["start"] - 0.7, 3), "gain": 0.7})
        ev.append({"type": "whoosh", "t": round(ch["start"] - 0.3, 3), "gain": 0.9})
        ev.append({"type": "impact", "t": round(ch["start"] + 0.02, 3), "gain": 0.7})
    for e in ev:
        kind = e["type"]
        p = e.get("p", 0)
        key = (kind, p if kind == "keypop" else 0)
        if key not in cache:
            cache[key] = recorded(kind) if tape else sfx(kind, p, rng)
        add(sbus, e["t"], cache[key] * e.get("gain", 1.0))

    # keep stacked effects in check, then leave headroom for the limiter in loudnorm()
    sbus = np.tanh(sbus / 0.42) * 0.42
    mix = (music_bus + sbus + x[:, None]) * 0.7
    # speech-to-music ratio while the narrator is talking
    sp = speech > 0.6
    v_rms = float(np.sqrt(np.mean(x[sp] ** 2))) if sp.any() else 0.0
    m_rms = float(np.sqrt(np.mean(music_bus[sp] ** 2))) if sp.any() else 0.0
    report = {
        "vo_rms_dbfs": round(20 * math.log10(v_rms or 1e-9), 2),
        "music_under_speech_rms_dbfs": round(20 * math.log10(m_rms or 1e-9), 2),
        "speech_to_music_db": round(20 * math.log10((v_rms or 1e-9) / (m_rms or 1e-9)), 2),
        "music_rms_dbfs": round(20 * math.log10(float(np.sqrt(np.mean(music_bus ** 2))) or 1e-9), 2),
        "sfx_events": len(ev),
        "sfx_peak_dbfs": round(20 * math.log10(float(np.abs(sbus).max()) or 1e-9), 2),
    }
    return mix, report


# ----------------------------------------------------------------------------- loudness (in memory)
def filter_pcm(x, af):
    r = subprocess.run(
        [FFMPEG, "-hide_banner", "-loglevel", "error", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", af, "-f", "f32le", "-ar", str(SR), "-ac", "2", "-"],
        input=pcm(x),
        capture_output=True,
        check=True,
    )
    return np.frombuffer(r.stdout, dtype=np.float32).reshape(-1, 2).astype(np.float64)


def measure(x):
    r = subprocess.run(
        [FFMPEG, "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128=peak=true", "-f", "null", "-"],
        input=pcm(x),
        capture_output=True,
    )
    txt = r.stderr.decode("utf-8", "replace")
    summ = txt[txt.rfind("Summary:") :]
    return {
        "I": float(re.search(r"I:\s+(-?[\d.]+) LUFS", summ).group(1)),
        "LRA": float(re.search(r"LRA:\s+(-?[\d.]+) LU", summ).group(1)),
        "TP": float(re.search(r"Peak:\s+(-?[\d.]+) dBFS", summ).group(1)),
    }


def loudnorm(x):
    m0 = measure(x)
    gain = TARGET_LUFS - m0["I"]
    out = x
    for _ in range(5):
        out = filter_pcm(x, f"volume={gain:.2f}dB,aresample=192000,alimiter=limit=0.75:level=false:attack=3:release=60,aresample={SR}")
        m = measure(out)
        print(f"loudnorm: gain={gain:.2f}dB -> I={m['I']} LUFS, TP={m['TP']} dBTP, LRA={m['LRA']} LU", flush=True)
        err = TARGET_LUFS - m["I"]
        if abs(err) <= 0.15:
            break
        gain += err
    return out, m


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic", required=True)
    ap.add_argument("--mode", default="preview")
    ap.add_argument("--audio-only", action="store_true", help="build and measure the mix without writing a video")
    args = ap.parse_args()
    tdir = ROOT / "topics" / args.topic
    vo = json.loads((tdir / "vo" / "vo.json").read_text(encoding="utf-8"))
    script = json.loads((tdir / "script.json").read_text(encoding="utf-8"))
    meta = script["meta"]
    OUT = ROOT / "out"
    FINAL = OUT / "final"
    if FINAL.exists():
        shutil.rmtree(FINAL)
    FINAL.mkdir(parents=True)
    total = float(vo["total"])
    events = json.loads((OUT / "events.json").read_text(encoding="utf-8")) if (OUT / "events.json").exists() else []
    for name in ("events.json", "boot.json"):
        if (OUT / name).exists():
            shutil.copy(OUT / name, FINAL / name)
    shutil.copy(tdir / "vo" / "vo.json", FINAL / "vo.json")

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
        print(f"preview: {len(frames)} frames", flush=True)
        return

    if args.mode == "stills":
        frames = sorted(glob.glob(str(OUT / "still_*.jpg")))
        for f in frames:
            shutil.copy(f, FINAL / Path(f).name)
        print(f"stills: {len(frames)} frames", flush=True)
        return

    if args.audio_only:
        mix, report = build_audio(vo, events, total, meta)
        norm, loud = loudnorm(mix)
        report.update({"integrated_lufs": loud["I"], "true_peak_dbtp": loud["TP"], "lra_lu": loud["LRA"]})
        (FINAL / "audio_report.json").write_text(json.dumps(report, indent=1), encoding="utf-8")
        print("audio:", json.dumps(report), flush=True)
        return

    # seg_10.mp4 must come after seg_9.mp4: sort by the shard number, not as text
    segs = sorted(glob.glob(str(OUT / "seg_*.mp4")), key=lambda p: int(re.search(r"seg_(\d+)\.mp4$", p).group(1)))
    if len(segs) < 2:
        sys.exit(f"expected segments, found {len(segs)}")
    lst = OUT / "list.txt"
    lst.write_text("".join(f"file '{s}'\n" for s in segs), encoding="utf-8")
    mix, report = build_audio(vo, events, total, meta)
    norm, loud = loudnorm(mix)
    report.update({"integrated_lufs": loud["I"], "true_peak_dbtp": loud["TP"], "lra_lu": loud["LRA"]})
    (FINAL / "audio_report.json").write_text(json.dumps(report, indent=1), encoding="utf-8")
    print("audio:", json.dumps(report), flush=True)
    fname = meta.get("file") or f"{meta['slug']}.mp4"
    out = FINAL / fname
    fps = int(vo["fps"])
    vopt = ["-c:v", "libx264", "-preset", "slow", "-crf", "20" if fps < 60 else "21", "-pix_fmt", "yuv420p", "-profile:v", "high"]
    if fps >= 60:
        # twice the frames at 60 fps: cap the bitrate so the file stays under the 100 MB limit of GitHub and Drive
        kbps = int(88e6 * 8 / total / 1000)
        vopt += ["-maxrate", f"{kbps}k", "-bufsize", f"{kbps * 2}k"]
        print(f"encode: 60 fps, crf 21, maxrate {kbps}k", flush=True)
    n = int(round(total * SR))
    run(
        [
            FFMPEG, "-y", "-loglevel", "error",
            "-f", "concat", "-safe", "0", "-i", str(lst),
            "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-",
            "-map", "0:v:0", "-map", "1:a:0",
            *vopt,
            "-r", str(fps), "-g", str(fps * 2),
            "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv",
            "-c:a", "aac", "-b:a", "192k", "-ar", str(SR),
            "-movflags", "+faststart",
            "-metadata", f"title={meta.get('title', '')}", "-metadata", f"artist={meta.get('channel', 'JavaScript-28')}",
            str(out),
        ],
        input=pcm(norm[:n]),
    )
    print(f"done: {out} ({out.stat().st_size / 1e6:.1f} MB)", flush=True)


if __name__ == "__main__":
    try:
        main()
    except Exception:
        import traceback

        traceback.print_exc()
        sys.exit(1)
