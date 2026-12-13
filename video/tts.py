#!/usr/bin/env python3
import asyncio
import json
import math
import os
import re
import shutil
import subprocess
import sys
import traceback
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent
BUILD = ROOT / "build"
CACHE = BUILD / "tts"
SR = 48000
FFMPEG = os.environ.get("FFMPEG") or shutil.which("ffmpeg") or "ffmpeg"
if FFMPEG == "ffmpeg" and not shutil.which("ffmpeg"):
    try:
        import imageio_ffmpeg

        FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:  # noqa: BLE001
        pass
VOICE = os.environ.get("TTS_VOICE", "id-ID-ArdiNeural")
RATE = os.environ.get("TTS_RATE", "+8%")
LEAD_IN = 0.70
GAP = 0.34
CH_GAP = 0.95
TAIL = 1.60


async def synth_edge(text, mp3_path):
    import edge_tts

    last = None
    for attempt in range(5):
        try:
            try:
                com = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary")
            except TypeError:
                com = edge_tts.Communicate(text, VOICE, rate=RATE)
            words = []
            with open(mp3_path, "wb") as f:
                async for ch in com.stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append((ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7, ch["text"]))
            if mp3_path.stat().st_size > 2000:
                return words
            last = RuntimeError("empty audio")
        except Exception as ex:  # noqa: BLE001
            last = ex
            print(f"  edge-tts retry {attempt + 1}: {ex}", flush=True)
        await asyncio.sleep(1.5 * (attempt + 1))
    raise last


def synth_gtts(text, mp3_path):
    from gtts import gTTS

    gTTS(text=text, lang="id").save(str(mp3_path))
    return []


def decode(mp3_path):
    out = subprocess.run(
        [FFMPEG, "-v", "error", "-i", str(mp3_path), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
        capture_output=True,
        check=True,
    ).stdout
    return np.frombuffer(out, dtype=np.float32).astype(np.float64)


def trim(x):
    env = np.abs(x)
    k = int(0.01 * SR)
    env = np.convolve(env, np.ones(k) / k, mode="same")
    thr = max(env.max() * 0.03, 1e-4)
    idx = np.nonzero(env > thr)[0]
    if len(idx) == 0:
        return x, 0.0
    a = max(0, idx[0] - int(0.015 * SR))
    b = min(len(x), idx[-1] + int(0.06 * SR))
    y = x[a:b].copy()
    fi = int(0.005 * SR)
    fo = int(0.03 * SR)
    y[:fi] *= np.linspace(0, 1, fi)
    y[-fo:] *= np.linspace(1, 0, fo)
    return y, a / SR


def norm(w):
    return re.sub(r"[^0-9a-z]", "", w.lower())


def align(text, bounds, dur):
    toks = text.split()
    n = len(toks)
    weights = [len(norm(x)) + 1 + (2 if re.search(r"[,.?!:;]$", x) else 0) for x in toks]
    res = [None] * n
    j = 0
    for i, tk in enumerate(toks):
        if j >= len(bounds):
            break
        a, b, bt = bounds[j]
        if norm(bt) == norm(tk):
            res[i] = (max(0.0, a), min(dur, b))
            j += 1
    anchors = [(-1, 0.0, 0.0)] + [(i, res[i][0], res[i][1]) for i in range(n) if res[i]] + [(n, dur, dur)]
    out = [None] * n
    for k in range(len(anchors) - 1):
        i0, s0, e0 = anchors[k]
        i1, s1, e1 = anchors[k + 1]
        if i1 == i0 + 1:
            if i1 < n:
                out[i1] = (s1, e1)
            continue
        ws = weights[i0 + 1 : i1]
        tot = float(sum(ws))
        acc = 0.0
        for idx, wgt in zip(range(i0 + 1, i1), ws):
            a = e0 + (s1 - e0) * acc / tot
            acc += wgt
            b = e0 + (s1 - e0) * acc / tot
            out[idx] = (a, b)
    last = 0.0
    fixed = []
    for a, b in out:
        a = min(max(a, last), dur)
        b = min(max(b, a + 0.02), dur)
        fixed.append((a, b))
        last = a
    return fixed, sum(1 for r in res if r is not None)


async def main():
    script = json.loads((ROOT / "script.json").read_text(encoding="utf-8"))
    fps = script["meta"]["fps"]
    CACHE.mkdir(parents=True, exist_ok=True)
    engine = "edge-tts"
    sentences = [s for ch in script["chapters"] for s in ch["sentences"]]
    audio = {}
    bounds = {}
    sem = asyncio.Semaphore(5)

    async def synth(s):
        mp3 = CACHE / f"{s['id']}.mp3"
        async with sem:
            try:
                return s["id"], await synth_edge(s["text"], mp3), "edge-tts"
            except Exception as ex:  # noqa: BLE001
                print(f"edge-tts failed for {s['id']} ({ex}); falling back to gTTS", flush=True)
                return s["id"], synth_gtts(s["text"], mp3), "gTTS"

    results = await asyncio.gather(*(synth(s) for s in sentences))
    for sid, words, eng in results:
        audio[sid] = trim(decode(CACHE / f"{sid}.mp3"))
        bounds[sid] = words
        if eng != "edge-tts":
            engine = eng
        print(f"  {sid}: {len(words)} boundaries", flush=True)

    total_guess = LEAD_IN + TAIL + sum(len(a[0]) / SR + CH_GAP for a in audio.values())
    narr = np.zeros(int(math.ceil(total_guess * SR)) + SR, dtype=np.float64)
    t = LEAD_IN
    chapters_out = []
    matched = 0
    for ci, ch in enumerate(script["chapters"]):
        cstart = 0.0 if ci == 0 else round(t - 0.42, 3)
        sents = []
        for si, s in enumerate(ch["sentences"]):
            x, lead = audio[s["id"]]
            dur = len(x) / SR
            rel, m = align(s["text"], [(a - lead, b - lead, w) for a, b, w in bounds[s["id"]]], dur)
            matched += m
            toks = s["text"].split()
            words = [{"w": tk, "s": round(t + a, 3), "e": round(t + b, 3)} for tk, (a, b) in zip(toks, rel)]
            sents.append(
                {
                    "id": s["id"],
                    "text": s["text"],
                    "label": s.get("label"),
                    "labelColor": s.get("labelColor"),
                    "start": round(t, 3),
                    "end": round(t + dur, 3),
                    "words": words,
                }
            )
            i = int(round(t * SR))
            narr[i : i + len(x)] += x
            t += dur + (GAP if si < len(ch["sentences"]) - 1 else CH_GAP)
        chapters_out.append(
            {
                "id": ch["id"],
                "title": ch["title"],
                "accent": ch["accent"],
                "theme": ch["theme"],
                "start": cstart,
                "sentences": sents,
            }
        )
    total = t + TAIL
    frames = int(math.ceil(total * fps))
    total = frames / fps
    for i, ch in enumerate(chapters_out):
        ch["end"] = chapters_out[i + 1]["start"] if i + 1 < len(chapters_out) else total
    narr = narr[: int(round(total * SR))]
    peak = float(np.max(np.abs(narr))) or 1.0
    narr = narr / peak * 0.9
    with wave.open(str(BUILD / "narration.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(narr, -1, 1) * 32767).astype(np.int16).tobytes())
    timings = {
        "fps": fps,
        "total": round(total, 4),
        "frames": frames,
        "voice": VOICE,
        "rate": RATE,
        "engine": engine,
        "chapters": chapters_out,
    }
    (BUILD / "timings.json").write_text(json.dumps(timings, ensure_ascii=False, indent=1), encoding="utf-8")
    nwords = sum(len(s["words"]) for ch in chapters_out for s in ch["sentences"])
    print(f"engine={engine} voice={VOICE} total={total:.2f}s frames={frames} words={nwords} matched={matched}", flush=True)


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except Exception:  # noqa: BLE001
        traceback.print_exc()
        sys.exit(1)
