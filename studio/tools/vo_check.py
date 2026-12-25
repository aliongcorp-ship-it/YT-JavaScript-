#!/usr/bin/env python3
"""Listen to the built narration with speech recognition and flag sentences that came out wrong
(a multilingual TTS voice can switch language or mispronounce).

    python studio/tools/vo_check.py <topic>
    python studio/tools/vo_check.py <topic> --audio out/deliver/<topic>/<topic>.mp4 --model large-v3

The optional --audio checks the actual rendered mix, not the cached sentence clips.  The report is
written as JSON as well as GitHub annotations so the terms that need a human listening check are
visible in the job output.
"""
import argparse
import difflib
import json
import re
from pathlib import Path

from faster_whisper import WhisperModel
from faster_whisper.audio import decode_audio

ap = argparse.ArgumentParser()
ap.add_argument("topic")
ap.add_argument("--audio", help="rendered MP4 (or another audio file) to check instead of vo/vo.mp3")
ap.add_argument("--model", default="small", help="faster-whisper model name (default: small)")
ap.add_argument("--report-annotation", action="store_true", help="put the complete per-sentence report in one annotation")
args = ap.parse_args()

t = Path(__file__).resolve().parents[1] / "topics" / args.topic
vo = json.loads((t / "vo/vo.json").read_text(encoding="utf-8"))
audio_path = Path(args.audio) if args.audio else t / "vo/vo.mp3"
if not audio_path.is_absolute():
    audio_path = Path.cwd() / audio_path
audio = decode_audio(str(audio_path), sampling_rate=16000)
model = WhisperModel(args.model, device="cpu", compute_type="int8")
norm = lambda s: re.findall(r"[0-9a-z]+", s.lower())
rows = []
for ch in vo["chapters"]:
    for s in ch["sentences"]:
        clip = audio[int(max(0, s["start"] - 0.1) * 16000): int((s["end"] + 0.15) * 16000)]
        segments, info = model.transcribe(clip, beam_size=3, condition_on_previous_text=False)
        heard = " ".join(x.text for x in segments).strip()
        lang = info.language or "unknown"
        said = " ".join(u["say"] for u in s["units"])
        shown = " ".join(u["show"] for u in s["units"])
        score = difflib.SequenceMatcher(None, norm(said), norm(heard)).ratio()
        # If automatic language detection went somewhere else, also listen explicitly in Indonesian.
        if lang not in ("id", "ms") and score < 0.85:
            id_segments, _ = model.transcribe(clip, language="id", beam_size=3, condition_on_previous_text=False)
            id_heard = " ".join(x.text for x in id_segments).strip()
            id_score = difflib.SequenceMatcher(None, norm(said), norm(id_heard)).ratio()
            if id_score > score:
                heard, score, lang = id_heard, id_score, "id"
        rows.append({"id": s["id"], "score": round(score, 3), "lang": lang, "heard": heard,
                     "said": said, "shown": shown, "start": s["start"], "end": s["end"]})
avg = sum(r["score"] for r in rows) / len(rows)
bad = [r for r in rows if r["score"] < 0.7 or (r["lang"] not in ("id", "ms") and r["score"] < 0.85)]
source = str(audio_path)
print(f"::notice title=Speech check::{len(rows)} sentences from {source} using {args.model}; "
      f"average word match {avg:.2f}, flagged {len(bad)}")
report_data = {"source": source, "model": args.model, "total": vo["total"],
               "average": round(avg, 3), "flagged": len(bad), "rows": rows}
if args.report_annotation:
    # A check-run annotation is capped at 4096 characters.  Split the complete report into
    # valid JSON chunks, and do not spend the step's annotation quota on duplicate summaries.
    metadata = {k: v for k, v in report_data.items() if k != "rows"}
    chunks, current = [], []
    for row in rows:
        candidate = current + [row]
        payload = {**metadata, "rows": candidate}
        if current and len(json.dumps(payload, ensure_ascii=False, separators=(",", ":"))) > 2400:
            chunks.append(current)
            current = [row]
        else:
            current = candidate
    if current:
        chunks.append(current)
    for number, chunk in enumerate(chunks, 1):
        payload = {**metadata, "part": number, "parts": len(chunks), "rows": chunk}
        encoded = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
        print(f"::notice title=Audio review {number}/{len(chunks)}::{encoded}")
else:
    for r in sorted(rows, key=lambda r: r["score"])[:12]:
        print(f"::notice title=Heard {r['id']} ({r['score']:.2f}, {r['lang']})::{r['heard'][:200]}")

    # Always show the requested terminology, even when its sentence was not among the lowest scores.
    terms = {
        "APK": r"\bAPK\b", "HP": r"\bHP\b", "WhatsApp": r"\bWhatsApp\b", "OTP": r"\bOTP\b",
        "OJK": r"\bOJK\b", "TRIM": r"\bTRIM\b", "SIM": r"\b(?:SIM|S\.?\s*I\.?\s*M\.?)\b",
        "iPhone": r"\biPhone\b", "Wi-Fi": r"\b(?:Wi-Fi|wifi)\b",
    }
    seen = set()
    for r in rows:
        for term, pattern in terms.items():
            if re.search(pattern, r["shown"], re.I) and r["id"] not in seen:
                seen.add(r["id"])
                print(f"::notice title=Term {term} / {r['id']}::{r['shown']} => {r['heard']} "
                      f"(match {r['score']:.2f}, {r['lang']})")
report = t.parents[1] / "out" / "audio-check" / f"{args.topic}.json"
report.parent.mkdir(parents=True, exist_ok=True)
report.write_text(json.dumps(report_data, ensure_ascii=False, indent=1), encoding="utf-8")
print(f"::notice title=Audio report::{report.relative_to(t.parents[1])}")
