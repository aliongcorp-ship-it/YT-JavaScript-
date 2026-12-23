#!/usr/bin/env python3
"""Build a stand-in vo/vo.json for local stills (no edge-tts in the sandbox).

Mirrors pipeline/vo.py's timeline exactly: per-unit duration = 0.335 * words(say) at +4%,
lead first, gap between sentences inside a chapter, chapterGap between chapters
(chapter start = midpoint between prev speech end and the shifted clock), total =
ceil((t + tail) * fps) / fps, chapters[-1].end = total, earlier end = next start.
Units get s/e spread proportionally across the sentence; captions and wt() read them.
"""
import json, math, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent
RATE = 0.335  # s/word at +4%
MIN_U = 0.06

def parse_units(text: str):
    units = []
    for m in re.finditer(r"\[([^\[\]]+)\]|(\S+)", text):
        if m.group(1):
            say, show = m.group(1).split("|", 1)
        else:
            say = show = m.group(2)
        units.append({"say": say.strip(), "show": show.strip() or say.strip()})
    return units

def words(s: str) -> int:
    return len([w for w in re.split(r"\s+", s.strip()) if w])

def main(topic: str):
    p = ROOT / "topics" / topic / "script.json"
    sc = json.loads(p.read_text(encoding="utf-8"))
    meta, fps = sc["meta"], sc["meta"]["fps"]
    lead, gap, ch_gap, tail = meta["lead"], meta["gap"], meta["chapterGap"], meta["tail"]

    chapters = []
    for ch in sc["chapters"]:
        sents = []
        for s in ch["sentences"]:
            units = parse_units(s["text"])
            dur = sum(max(RATE * words(u["say"]), MIN_U) for u in units)
            sents.append({"id": s["id"], "label": s.get("label"), "units": units, "dur": dur})
        chapters.append({**{k: ch[k] for k in ("id", "title", "accent") if k in ch},
                         "sentences": sents})

    t = lead
    prev_end = None
    for ci, ch in enumerate(chapters):
        if ci > 0:
            ch["start"] = (prev_end + t + ch_gap) / 2
            t += ch_gap
        else:
            ch["start"] = 0.0
        for si, se in enumerate(ch["sentences"]):
            if si > 0:
                t += gap
            se["start"] = t
            # spread units across the sentence proportionally to their word counts
            tot = sum(max(RATE * words(u["say"]), MIN_U) for u in se["units"])
            acc = 0.0
            for u in se["units"]:
                d = max(RATE * words(u["say"]), MIN_U)
                u["s"], u["e"] = t + acc, t + acc + d
                acc += d
            t += se["dur"]
            se.pop("dur", None)
            se["end"] = t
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

    out = {
        "topic": meta["slug"], "title": meta.get("title", ""),
        "channel": meta.get("channel", "JavaScript-28"), "fps": fps,
        "voice": meta["voice"], "rate": meta["rate"], "engine": "standin",
        "mp3_offset": 0, "units_exact": True,
        "chapters": chapters, "total": total, "frames": frames,
    }
    vo_dir = ROOT / "topics" / topic / "vo"
    vo_dir.mkdir(parents=True, exist_ok=True)
    (vo_dir / "vo.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"stand-in {topic}: total={total:.2f}s frames={frames}")
    for ch in chapters:
        print(f"  {ch['id']} start={ch['start']:.2f} end={ch['end']:.2f}")

if __name__ == "__main__":
    main(sys.argv[1])
