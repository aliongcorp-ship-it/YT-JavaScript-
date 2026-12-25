#!/usr/bin/env python3
"""Build and persist the voice-over for a topic.

    script.json -> vo/vo.mp3 (compressed narration) + vo/vo.json (timings) + vo/vo.meta.json

The VO is the single source of truth for timing: captions and every animation are
driven by vo.json. Once built, the VO is reused on every later run; it is only
re-synthesized when the spoken text, the voice or the pacing changes (script hash).
No WAV file is written at any point: audio is decoded to memory and encoded to MP3.
"""
import argparse
import asyncio
import hashlib
import json
import math
import os
import re
import shutil
import subprocess
import sys
import time
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SR = 48000
UNIT_RE = re.compile(r"\[([^\[\]]+)\]|(\S+)")
WORD_RE = re.compile(r"[0-9a-zA-ZÀ-ÿ]+")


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


def decode(path: Path) -> np.ndarray:
    r = subprocess.run(
        [FFMPEG, "-loglevel", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
        capture_output=True,
        check=True,
    )
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32) / 32768.0


def master(path: Path, tempo: float = 1.0) -> np.ndarray:
    """Clarity chain for the cloned voice: rumble cut, a little presence, gentle levelling, tempo."""
    af = "highpass=f=70,equalizer=f=250:t=q:w=1:g=-1.5,equalizer=f=3200:t=q:w=1.1:g=2.5,acompressor=threshold=-20dB:ratio=2.2:attack=10:release=160:makeup=2"
    if abs(tempo - 1.0) > 0.002:
        af += f",atempo={tempo:.4f}"
    r = subprocess.run([FFMPEG, "-loglevel", "error", "-i", str(path), "-af", af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()


def encode_mp3(x: np.ndarray, path: Path, bitrate: str = "128k") -> None:
    p = subprocess.Popen(
        [FFMPEG, "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(SR), "-ac", "1", "-i", "-",
         "-c:a", "libmp3lame", "-b:a", bitrate, str(path)],
        stdin=subprocess.PIPE,
    )
    p.stdin.write((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    p.stdin.close()
    if p.wait() != 0:
        raise RuntimeError("mp3 encode failed")


def parse_units(text: str):
    """'Kata [dua kata|tampilan]' -> [{'say': spoken text, 'show': caption token}]"""
    units = []
    for m in UNIT_RE.finditer(text):
        raw = m.group(1) or m.group(2)
        say, _, show = raw.partition("|")
        say = say.strip()
        units.append({"say": say, "show": show.strip() or say})
    return units


def words_of(s: str):
    return WORD_RE.findall(s.lower())


def spans(items):
    out, pos = [], 0
    for s in items:
        n = len(words_of(s))
        out.append((pos, pos + n))
        pos += n
    return out


def align(units, bounds, dur):
    """Map caption units onto TTS word boundaries. Returns ([(start, end)], exact)."""
    us = spans([u["say"] for u in units])
    total = max(1, us[-1][1])
    if not bounds:
        res, t = [], 0.0
        for s, e in us:
            d = dur * (e - s) / total
            res.append((t, t + d))
            t += d
        return res, False
    # one entry per spoken word: the TTS may merge several words into one boundary
    # ("HP-nya") or emit a boundary without any word ("-"), so index by word, not by boundary
    words = []
    for a, b, t in bounds:
        n = len(words_of(t))
        for i in range(n):
            words.append((a + (b - a) * i / n, a + (b - a) * (i + 1) / n))
    if not words:
        return align(units, [], dur)
    exact = len(words) == total and all(len(words_of(b[2])) == 1 for b in bounds)
    scale = len(words) / total
    res = []
    for s, e in us:
        a = min(len(words) - 1, int(round(s * scale)))
        b = min(len(words) - 1, max(a, int(round(e * scale)) - 1))
        res.append((words[a][0], words[b][1]))
    return res, exact


async def synth_edge(text, voice, rate, mp3_path):
    import edge_tts

    last = None
    for attempt in range(4):
        try:
            com = edge_tts.Communicate(text, voice, rate=rate, boundary="WordBoundary")
            audio, bounds = bytearray(), []
            async for ch in com.stream():
                if ch["type"] == "audio":
                    audio += ch["data"]
                elif ch["type"] == "WordBoundary":
                    o = ch["offset"] / 1e7
                    bounds.append((o, o + ch["duration"] / 1e7, ch["text"]))
            if len(audio) < 2000:
                raise RuntimeError("empty audio")
            mp3_path.write_bytes(bytes(audio))
            return bounds
        except Exception as e:  # network hiccup: retry with backoff
            last = e
            await asyncio.sleep(1.5 * (attempt + 1))
    raise last


def synth_gtts(text, mp3_path):
    from gtts import gTTS

    gTTS(text, lang="id").save(str(mp3_path))
    return []


def trim(x, thr=0.012, pre=0.02, post=0.07):
    idx = np.nonzero(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x, 0.0
    a = max(0, idx[0] - int(pre * SR))
    b = min(len(x), idx[-1] + int(post * SR))
    y = x[a:b].copy()
    f = min(len(y) // 2, int(0.008 * SR))
    if f > 1:
        y[:f] *= np.linspace(0, 1, f)
        y[-f:] *= np.linspace(1, 0, f)
    return y, a / SR


def require_total(total: float, window) -> None:
    """Stop before the long render when the narration is too short or too long (qa.py would fail later)."""
    if window and not (window[0] < total <= window[1]):
        print(
            f"vo: total {total:.2f}s is outside the required {window[0]:.0f}-{window[1]:.0f}s; "
            "change the script or meta.gap / meta.chapterGap / meta.tail",
            flush=True,
        )
        sys.exit(3)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic", required=True)
    ap.add_argument("--force", action="store_true")
    ap.add_argument("--require", nargs=2, type=float, metavar=("MIN", "MAX"), help="fail when the total duration is not inside this window in seconds")
    args = ap.parse_args()
    tdir = ROOT / "topics" / args.topic
    script = json.loads((tdir / "script.json").read_text(encoding="utf-8"))
    meta = script["meta"]
    fps = int(meta.get("fps", 30))
    vo_dir = tdir / "vo"
    vo_dir.mkdir(parents=True, exist_ok=True)
    mp3, vj, vm = vo_dir / "vo.mp3", vo_dir / "vo.json", vo_dir / "vo.meta.json"

    chapters = []
    for ch in script["chapters"]:
        sents = []
        for s in ch["sentences"]:
            units = parse_units(s["text"])
            sents.append({"id": s["id"], "say": " ".join(u["say"] for u in units), "units": units, "label": s.get("label")})
        chapters.append({"id": ch["id"], "title": ch["title"], "accent": ch["accent"], "sentences": sents})

    lead = float(meta.get("lead", 0.5))
    gap = float(meta.get("gap", 0.3))
    ch_gap = float(meta.get("chapterGap", 0.8))
    tail = float(meta.get("tail", 1.5))
    key = {
        "voice": meta["voice"],
        "rate": meta["rate"],
        **({"tempo": float(meta["tempo"])} if meta.get("tempo") is not None else {}),
        "lead": lead,
        "gap": gap,
        "chapter_gap": ch_gap,
        "tail": tail,
        **({"convert": meta["convert"]} if meta.get("convert") else {}),
        **({"clone": meta["clone"]} if meta.get("clone") else {}),
        "say": [[s["id"], s["say"]] for ch in chapters for s in ch["sentences"]],
    }
    h = hashlib.sha256(json.dumps(key, sort_keys=True, ensure_ascii=False).encode()).hexdigest()

    def write_json(engine, offset, exact):
        out = {
            "topic": args.topic,
            "title": meta.get("title", ""),
            "channel": meta.get("channel", "JavaScript-28"),
            "fps": fps,
            "voice": meta["voice"],
            "rate": meta["rate"],
            "engine": engine,
            "mp3_offset": offset,
            "units_exact": exact,
            "chapters": chapters,
        }
        vj.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
        vm.write_text(
            json.dumps({"hash": h, "engine": engine, "voice": meta["voice"], "rate": meta["rate"], "fps": fps, "built": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}, indent=1),
            encoding="utf-8",
        )

    def load_clip(s, p, bounds, x=None):
        x = decode(p) if x is None else x
        y, off = trim(x)
        dur = len(y) / SR
        b2 = [(max(0.0, a - off), min(dur, max(a - off, b - off)), t) for a, b, t in bounds]
        times, exact = align(s["units"], b2, dur)
        return {"id": s["id"], "label": s["label"], "units": s["units"], "audio": y, "dur": dur, "times": times, "exact": exact}

    old = json.loads(vm.read_text()) if vm.exists() else {}
    if not args.force and mp3.exists() and vj.exists() and old.get("hash") == h:
        # VO unchanged: keep the audio and the timings, refresh titles/labels only.
        data = json.loads(vj.read_text(encoding="utf-8"))
        for ch, src in zip(data["chapters"], chapters):
            ch["title"], ch["accent"] = src["title"], src["accent"]
            for se, ss in zip(ch["sentences"], src["sentences"]):
                se["label"] = ss["label"]
        data["title"] = meta.get("title", "")
        data["channel"] = meta.get("channel", "JavaScript-28")
        if int(data.get("fps", 30)) != fps:
            # same narration on a new frame grid: the audio and the word timings stay, only the frame count changes
            total = math.ceil(float(data["total"]) * fps) / fps
            data["fps"] = fps
            data["total"] = total
            data["frames"] = int(round(total * fps))
            data["chapters"][-1]["end"] = total
            vm.write_text(json.dumps({**old, "fps": fps}, indent=1), encoding="utf-8")
        vj.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"vo: reuse {mp3.relative_to(ROOT)} ({data['total']:.2f}s, {data['frames']} frames, {data['engine']})", flush=True)
        require_total(float(data["total"]), args.require)
        return

    cache = ROOT / "build" / "tts"
    cache.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(5)
    engines = []

    async def one(s):
        stem = hashlib.sha1((meta["voice"] + meta["rate"] + s["say"]).encode()).hexdigest()[:20]
        p, side = cache / f"{stem}.mp3", cache / f"{stem}.json"
        async with sem:
            if p.exists() and side.exists():
                bounds, eng = json.loads(side.read_text()), "cache"
            else:
                try:
                    bounds, eng = await synth_edge(s["say"], meta["voice"], meta["rate"], p), "edge-tts"
                except Exception as e:
                    print(f"vo: edge-tts failed for {s['id']} ({e!r}); falling back to gTTS", flush=True)
                    try:
                        bounds, eng = synth_gtts(s["say"], p), "gTTS"
                    except Exception as e2:
                        # the fallback hides the real reason when gTTS is not installed: name both
                        raise RuntimeError(f"edge-tts failed for {s['id']}: {e!r}; gTTS fallback failed: {e2!r}") from e
                side.write_text(json.dumps(bounds))
            engines.append(eng)
            return s, p, bounds

    async def run_all():
        return await asyncio.gather(*[one(s) for ch in chapters for s in ch["sentences"]])

    if meta["voice"] == "voxcpm":
        # native-accent clone of the reference narrator, synthesised and word-checked by the voice jobs
        import voice_clone

        sents = [s for ch in chapters for s in ch["sentences"]]
        items = [{"id": s["id"], "say": s["say"]} for s in sents]
        got = voice_clone.fetch(items, meta["clone"]["ref"], ROOT / "build" / "voxcpm")
        pauses = lead + tail + gap * (len(sents) - len(chapters)) + ch_gap * (len(chapters) - 1)
        speech = sum(len(trim(decode(p))[0]) / SR for p, _, _ in got)
        # Keep the video inside its window by default. A topic can instead request an explicit
        # tempo (below 1 slows the narrator, above 1 speeds it up) and adjust the pauses to fit.
        natural = pauses + speech
        requested = meta.get("tempo")
        if requested is None:
            lo, hi = float(meta.get("minTotal", 154)), float(meta.get("maxTotal", 174))
            tempo = min(1.14, speech / max(1.0, hi - pauses)) if natural > hi else (max(0.93, speech / (lo - pauses)) if natural < lo else 1.0)
        else:
            tempo = float(requested)
            if not 0.5 <= tempo <= 1.5:
                raise ValueError(f"meta.tempo must be between 0.5 and 1.5, got {tempo}")
        print(f"::notice title=Narration::natural {natural:.1f} s, tempo x{tempo:.3f}, lowest word match {min(m for _, _, m in got):.2f}", flush=True)
        clips = [load_clip(s, p, [(a / tempo, b / tempo, w) for a, b, w in bounds], master(p, tempo)) for s, (p, bounds, _) in zip(sents, got)]
        engine = "voxcpm"
    else:
        raw = asyncio.run(run_all())
        converted = [None] * len(raw)
        if meta.get("convert"):
            import voice_convert

            converted = voice_convert.convert([p for _, p, _ in raw], meta["convert"]["ref"], FFMPEG, SR)
        clips = [load_clip(s, p, b, x) for (s, p, b), x in zip(raw, converted)]
        engine = "edge-tts" if "edge-tts" in engines or "cache" in engines else "gTTS"

    words = sum(len(words_of(s["say"])) for ch in chapters for s in ch["sentences"])

    # timeline
    t = lead
    it = iter(clips)
    prev_end = None
    for ci, ch in enumerate(chapters):
        if ci > 0:
            ch["start"] = (prev_end + t + ch_gap) / 2
            t += ch_gap
        else:
            ch["start"] = 0.0
        for si, _ in enumerate(ch["sentences"]):
            c = next(it)
            if si > 0:
                t += gap
            c["start"], c["end"] = t, t + c["dur"]
            for u, (a, b) in zip(c["units"], c["times"]):
                u["s"], u["e"] = round(t + a, 4), round(t + max(b, a + 0.06), 4)
            for u, v in zip(c["units"], c["units"][1:]):
                if v["s"] < u["e"]:
                    u["e"] = v["s"]
            t = c["end"]
            ch["sentences"][si] = {k: c[k] for k in ("id", "label", "start", "end", "units")}
        prev_end = t
    total = math.ceil((t + tail) * fps) / fps
    frames = int(round(total * fps))
    chapters[-1]["end"] = total
    for i, ch in enumerate(chapters[:-1]):
        ch["end"] = chapters[i + 1]["start"]
    for ch in chapters:
        for se in ch["sentences"]:
            se["start"], se["end"] = round(se["start"], 4), round(se["end"], 4)
            for u in se["units"]:
                u["s"], u["e"] = round(u["s"], 4), round(u["e"], 4)

    # narration track
    n = int(round(total * SR))
    x = np.zeros(n, dtype=np.float32)
    for c in clips:
        i = int(round(c["start"] * SR))
        m = min(len(c["audio"]), n - i)
        x[i : i + m] += c["audio"][:m]
    encode_mp3(x, mp3)

    # verify the mp3 round trip (encoder delay) so the mix can stay sample aligned
    y = decode(mp3)
    win = min(len(x), 2 * SR)
    lag = min(4096, max(1, len(y) - win))
    corr = np.correlate(y[: win + lag], x[:win], mode="valid")
    offset = int(np.argmax(np.abs(corr)))
    offset = offset if abs(corr[offset]) > 0.2 * abs(float(np.dot(x[:win], x[:win]))) else 0
    exact = all(c["exact"] for c in clips)

    write_json(engine, offset, exact)
    data = json.loads(vj.read_text(encoding="utf-8"))
    data["total"], data["frames"] = total, frames
    vj.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    print(
        f"vo: built {mp3.relative_to(ROOT)} engine={engine} total={total:.2f}s frames={frames} words={words} "
        f"units_exact={exact} mp3_offset={offset} samples len={len(y)}/{len(x)}",
        flush=True,
    )
    for ch in chapters:
        print(f"  {ch['id']} {ch['start']:7.2f} -> {ch['end']:7.2f}", flush=True)
    require_total(total, args.require)


if __name__ == "__main__":
    try:
        main()
    except Exception:
        import traceback

        traceback.print_exc()
        sys.exit(1)
