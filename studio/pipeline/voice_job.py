#!/usr/bin/env python3
"""One parallel voice job: synthesise and word-check this shard's sentences into the Drive cache.

    python studio/pipeline/voice_job.py --topic <slug> --shard 0 --shards 6
    python studio/pipeline/voice_job.py --prepare      # create the Drive folders once, before the shards
"""
import argparse
import json
from pathlib import Path

import voice_clone as vc
from vo import ROOT, parse_units

ap = argparse.ArgumentParser()
ap.add_argument("--topic")
ap.add_argument("--shard", type=int, default=0)
ap.add_argument("--shards", type=int, default=1)
ap.add_argument("--prepare", action="store_true")
a = ap.parse_args()
if a.prepare:
    vc.drive_dir(vc.CACHE)
    vc.drive_dir("prompt-voxcpm")
else:
    script = json.loads((ROOT / "topics" / a.topic / "script.json").read_text(encoding="utf-8"))
    items = []
    for ch in script["chapters"]:
        for s in ch["sentences"]:
            units = parse_units(s["text"])
            items.append({"id": s["id"], "say": " ".join(u["say"] for u in units), "show": " ".join(u["show"] for u in units)})
    work = Path("/tmp/voxcpm")
    work.mkdir(parents=True, exist_ok=True)
    vc.synth_missing(items[a.shard :: a.shards], script["meta"]["clone"]["ref"], work)
