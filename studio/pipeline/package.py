#!/usr/bin/env python3
"""Write the delivery package of a topic: studio/out/deliver/<slug>/Paket-Video.txt

The file holds four clearly separated fields and nothing else: Judul, Deskripsi, Hashtag, Tag.
It is built from the four matching sections of studio/topics/<slug>/youtube.md; everything else in
that file (file names, durations, production notes) stays out of the package.

    python studio/pipeline/package.py --topic <slug>
"""
import argparse
import re
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ["Judul", "Deskripsi", "Hashtag", "Tag"]
# words that belong to production notes and must never reach the package
FORBIDDEN = re.compile(r"\b(LUFS|dBTP|sha256|md5|Durasi|duration|render|seg_\d+|studio/out)\b", re.I)


def parse(md: str) -> dict:
    out = {}
    parts = re.split(r"^##\s+", md, flags=re.M)
    for part in parts[1:]:
        head, _, body = part.partition("\n")
        name = head.strip()
        if name in FIELDS:
            out[name] = body.strip("\n").strip()
    return out


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--topic", required=True)
    args = ap.parse_args()
    topic = ROOT / "topics" / args.topic
    meta = __import__("json").loads((topic / "script.json").read_text(encoding="utf-8"))["meta"]
    fields = parse((topic / "youtube.md").read_text(encoding="utf-8"))
    problems = [f"missing section ## {f}" for f in FIELDS if not fields.get(f)]
    if not problems:
        title = " ".join(fields["Judul"].split())
        if len(title) > 100:
            problems.append(f"Judul is {len(title)} characters (maximum 100)")
        if "\n" in fields["Judul"].strip():
            problems.append("Judul must be one line")
        tags = fields["Tag"].strip()
        if len(tags) > 500:
            problems.append(f"Tag is {len(tags)} characters (maximum 500)")
        bad = [t for t in fields["Hashtag"].split() if not t.startswith("#")]
        if bad:
            problems.append("Hashtag entries must start with #")
        for f in FIELDS:
            hit = FORBIDDEN.search(fields[f])
            if hit:
                problems.append(f"{f} contains production text ({hit.group(0)!r})")
    if problems:
        for p in problems:
            print("package:", p, file=sys.stderr)
        sys.exit(1)

    final = ROOT / "out" / "final" / meta["file"]
    if not final.exists():
        print(f"package: {final} not found (run assemble.py first)", file=sys.stderr)
        sys.exit(1)
    dest = ROOT / "out" / "deliver" / args.topic
    dest.mkdir(parents=True, exist_ok=True)
    for old in dest.iterdir():
        old.unlink()
    shutil.copyfile(final, dest / meta["file"])
    text = "".join(f"{f}\n{fields[f]}\n\n" for f in FIELDS)
    (dest / "Paket-Video.txt").write_text(text.rstrip("\n") + "\n", encoding="utf-8")
    names = sorted(p.name for p in dest.iterdir())
    print(f"package: {dest.relative_to(ROOT)} -> {', '.join(names)}")


if __name__ == "__main__":
    main()
