#!/usr/bin/env python3
"""Voice laboratory (runs on the runner only): measure the reference narrator and try native
Indonesian voice cloning with VoxCPM2. Samples and the report go to Drive `contoh-suara/lab-voxcpm`;
only numbers and the text heard in OUR OWN test sentences become public annotations."""
import json, os, subprocess, sys, time, glob, difflib, re
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pipeline"))
import voice_clone as vc  # noqa: E402

W = Path("/tmp/lab"); W.mkdir(parents=True, exist_ok=True)
REF = "1BnhFxc_VoviNabTF-cuechrwziJXiZud"
# Pronunciation candidates are spoken text, not script bracket markup.
TESTS = [
    "Atau sudah tersimpan di ha pe, orang lain.",
    "Atau sudah tersimpan di ha, pe orang lain.",
    "Atau sudah tersimpan di ha-pe orang lain.",
    "Atau sudah tersimpan di ha, pe, i orang lain.",
    "Jadi, sebelum menjual ha pe, lakukan langkah ini.",
    "Jadi, sebelum menjual ha-pe, lakukan langkah ini.",
    "Jadi, sebelum menjual ha, pe, lakukan langkah ini.",
    "Jadi, sebelum menjual ha, pe, i, lakukan langkah ini.",
    "ke-luar dari akun gu gul atau Apple.",
    "ke, lu, ar dari akun gu gul atau Apple.",
]


def note(title, msg):
    print(f"::notice title={title}::{msg}", flush=True)


def main():
    import soundfile as sf

    t0 = time.time()
    ref = vc.reference(REF, W)  # wav prompt + transcript of the reference narrator
    note("Reference", json.dumps({k: ref[k] for k in ("f0", "gender", "wps", "seconds", "lang")}))
    model = vc.load_model()
    note("Model", f"loaded in {time.time() - t0:.0f} s")
    asr = vc.Asr()
    from resemblyzer import VoiceEncoder, preprocess_wav

    enc = VoiceEncoder("cpu")
    target = enc.embed_utterance(preprocess_wav(str(ref["voice_wav"])))
    rows = []
    for mode in ("ultimate",):
        for i, text in enumerate(TESTS):
            t = time.time()
            y, sr = vc.say(model, ref, text, mode=mode, seed=11)
            el = time.time() - t
            p = W / f"{mode}-{i + 1}.wav"
            sf.write(p, y, sr)
            score, heard = asr.score(p, text)
            sim = float(np.dot(target, enc.embed_utterance(preprocess_wav(str(p)))))
            rows.append({"mode": mode, "i": i + 1, "text": text, "heard": heard, "score": round(score, 3),
                         "similarity": round(sim, 3), "seconds": round(len(y) / sr, 2), "rtf": round(el / (len(y) / sr), 1)})
            note(f"Sample {mode} {i + 1}", f"match {score:.2f} | similarity {sim:.2f} | {len(y) / sr:.1f}s | rtf {el / (len(y) / sr):.1f} | {heard[:150]}")
    (W / "report.json").write_text(json.dumps({"reference": {k: v for k, v in ref.items() if k != "voice_wav" and k != "prompt_wav"}, "rows": rows}, ensure_ascii=False, indent=1))
    files = [W / "report.json"]
    for w in sorted(W.glob("clone-*.wav")) + sorted(W.glob("ultimate-*.wav")):
        m = w.with_suffix(".mp3")
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(w), "-b:a", "192k", str(m)], check=True)
        files.append(m)
    vc.drive_put("lab-voxcpm", files)
    note("Lab done", f"{len(files)} files in Drive contoh-suara/lab-voxcpm after {time.time() - t0:.0f} s")


main()
