#!/usr/bin/env python3
"""Listen to the built narration with speech recognition and flag sentences that came out wrong
(a multilingual TTS voice can switch language or mispronounce).  python studio/tools/vo_check.py <topic>"""
import difflib, json, re, sys
from pathlib import Path

from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio

t = Path(__file__).resolve().parents[1] / "topics" / sys.argv[1]
vo = json.loads((t / "vo/vo.json").read_text(encoding="utf-8"))
audio = decode_audio(str(t / "vo/vo.mp3"), sampling_rate=16000)
model = WhisperModel("small", device="cpu", compute_type="int8")
norm = lambda s: re.findall(r"[0-9a-z]+", s.lower())
rows = []
for ch in vo["chapters"]:
    for s in ch["sentences"]:
        clip = audio[int(max(0, s["start"] - 0.1) * 16000): int((s["end"] + 0.15) * 16000)]
        lang = model.transcribe(clip)[1].language  # the segments are lazy, so this only detects the language
        heard = " ".join(x.text for x in model.transcribe(clip, language="id", beam_size=3)[0]).strip()
        said = " ".join(u["say"] for u in s["units"])
        rows.append((difflib.SequenceMatcher(None, norm(said), norm(heard)).ratio(), s["id"], lang, heard))
avg = sum(r[0] for r in rows) / len(rows)
bad = [r for r in rows if r[0] < 0.7 or (r[2] not in ("id", "ms") and r[0] < 0.85)]
print(f"::notice title=Speech check::{len(rows)} sentences, average word match {avg:.2f}, flagged {len(bad)}")
for score, sid, lang, heard in sorted(rows)[:8]:
    print(f"::notice title=Heard {sid} ({score:.2f}, {lang})::{heard[:200]}")
