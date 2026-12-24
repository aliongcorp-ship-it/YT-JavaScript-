#!/usr/bin/env python3
"""Compare the narrator of an owner-supplied Drive video with candidate TTS voices.

Runs on a GitHub runner. Prints only numbers (the repository and its logs are public);
audio samples go to the folder "contoh-suara" inside the Drive delivery folder.
    python studio/tools/voice_match.py <drive file id>
"""
import asyncio, glob, io, os, subprocess, sys
from pathlib import Path

import numpy as np
import soundfile as sf
import torch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "pipeline"))
import drive_upload as du  # noqa: E402
from googleapiclient.http import MediaIoBaseDownload, MediaFileUpload  # noqa: E402

W = Path("/tmp/vm"); W.mkdir(exist_ok=True)
LINE = ("Di warung, kamu mengarahkan kamera ke sebuah kotak hitam putih. Dalam hitungan detik, uangmu sudah berpindah. "
        "Padahal kotak itu tidak menyimpan uang sama sekali. Lalu, apa sebenarnya yang terjadi?")


def ff(*a):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *map(str, a)], check=True)


def note(title, msg):
    print(f"::notice title={title}::{msg}", flush=True)


drive = du.service()[0]
ref = W / "ref.mp4"
with open(ref, "wb") as fh:
    dl = MediaIoBaseDownload(fh, drive.files().get_media(fileId=sys.argv[1], supportsAllDrives=True), chunksize=8 << 20)
    done = False
    while not done:
        done = dl.next_chunk()[1]
ff("-i", ref, "-vn", "-ac", "2", "-ar", "44100", W / "mix.wav")
ref.unlink()
subprocess.run([sys.executable, "-m", "demucs", "--two-stems=vocals", "-o", str(W / "sep"), str(W / "mix.wav")], check=True)
vocals = Path(glob.glob(str(W / "sep/*/mix/vocals.wav"))[0])
# speech only (long pauses removed)
ff("-i", vocals, "-af", "silenceremove=stop_periods=-1:stop_duration=0.35:stop_threshold=-38dB", "-ac", "1", "-ar", "16000", W / "ref16.wav")

from speechbrain.inference.speaker import EncoderClassifier  # noqa: E402
import librosa  # noqa: E402

enc = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb", savedir=str(W / "ecapa"))


def embed(x):
    e = enc.encode_batch(torch.from_numpy(x.astype("float32"))[None])[0, 0]
    return e / e.norm()


def f0(x):
    f, v, _ = librosa.pyin(x, fmin=60, fmax=400, sr=16000, frame_length=1024)
    f = f[v]
    return float(np.median(f)), float(12 * np.std(np.log2(f)))


R = sf.read(W / "ref16.wav")[0]
half = len(R) // 2
target = embed(R)
rf0, rsd = f0(R)
note("Reference", f"speech {len(R) / 16000:.1f} s, median F0 {rf0:.0f} Hz, intonation spread {rsd:.1f} semitones, "
                  f"self similarity between halves {float(embed(R[:half]) @ embed(R[half:])):.2f}")


async def voices():
    import edge_tts
    allv = [v["ShortName"] for v in await edge_tts.list_voices()]
    pick = [v for v in allv if v.startswith(("id-ID", "jv-ID", "su-ID", "ms-MY")) or "Multilingual" in v]
    out = {}
    for v in pick:
        try:
            await edge_tts.Communicate(LINE, v).save(str(W / f"{v}.mp3"))
            ff("-i", W / f"{v}.mp3", "-ac", "1", "-ar", "16000", W / f"{v}.wav")
            out[v] = sf.read(W / f"{v}.wav")[0]
        except Exception as e:  # a voice that cannot read Indonesian is skipped
            print("skip", v, type(e).__name__)
    return out


cands = asyncio.run(voices())
rows = []
for v, x in cands.items():
    rows.append((float(target @ embed(x)), v, f0(x)[0]))
rows.sort(reverse=True)
note("TTS ranking", "; ".join(f"{v} {s:.2f} ({h:.0f} Hz)" for s, v, h in rows[:8]))
note("Current voice", "; ".join(f"{v} {s:.2f}" for s, v, h in rows if v.startswith("id-ID")))

# tone-colour conversion: Indonesian pronunciation from a TTS base voice, timbre from the reference
sys.path.insert(0, "/tmp/OpenVoice")
from huggingface_hub import hf_hub_download  # noqa: E402
from openvoice.api import ToneColorConverter  # noqa: E402

cfg = hf_hub_download("myshell-ai/OpenVoiceV2", "converter/config.json")
ck = hf_hub_download("myshell-ai/OpenVoiceV2", "converter/checkpoint.pth")
conv = ToneColorConverter(cfg, device="cpu", enable_watermark=False)
conv.load_ckpt(ck)
ff("-i", W / "ref16.wav", "-ar", "22050", W / "ref22.wav")
tgt_se = conv.extract_se([str(W / "ref22.wav")])
bases = []
for v in ["id-ID-ArdiNeural", "id-ID-GadisNeural"] + [r[1] for r in rows if not r[1].startswith("id-ID")][:2]:
    ff("-i", W / f"{v}.mp3", "-ar", "22050", "-ac", "1", W / "base.wav")
    out = W / f"conv-{v}.wav"
    conv.convert(str(W / "base.wav"), conv.extract_se([str(W / "base.wav")]), tgt_se, output_path=str(out), tau=0.3)
    ff("-i", out, "-ac", "1", "-ar", "16000", W / "c16.wav")
    x = sf.read(W / "c16.wav")[0]
    bases.append((float(target @ embed(x)), v, f0(x)[0], out))
bases.sort(reverse=True)
note("Converted ranking", "; ".join(f"{v} {s:.2f} ({h:.0f} Hz)" for s, v, h, _ in bases))

# samples for the owner to hear
root = os.environ["GOOGLE_DRIVE_FOLDER_ID"].strip()
q = f"'{root}' in parents and name = 'contoh-suara' and trashed = false"
found = drive.files().list(q=q, fields="files(id)", supportsAllDrives=True, includeItemsFromAllDrives=True).execute()["files"]
folder = found[0]["id"] if found else drive.files().create(body={"name": "contoh-suara", "mimeType": du.FOLDER_MIME, "parents": [root]}, fields="id", supportsAllDrives=True).execute()["id"]
ff("-i", W / "ref16.wav", "-t", "15", "-ar", "48000", W / "s0.wav")
samples = [("0-suara-asli-di-video", W / "s0.wav")]
samples += [(f"{i + 1}-konversi-{v}", p) for i, (_, v, _, p) in enumerate(bases[:2])]
samples += [(f"{i + 3}-tts-asli-{v}", W / f"{v}.mp3") for i, (_, v, _) in enumerate(rows[:2])]
for name, p in samples:
    mp3 = W / f"{name}.mp3"
    if mp3 != p:
        ff("-i", p, "-ac", "1", "-b:a", "128k", W / "o.mp3"); (W / "o.mp3").rename(mp3)
    drive.files().create(body={"name": f"{name}.mp3", "parents": [folder]}, media_body=MediaFileUpload(str(mp3), mimetype="audio/mpeg"), supportsAllDrives=True).execute()
note("Samples", f"{len(samples)} files uploaded to contoh-suara")
