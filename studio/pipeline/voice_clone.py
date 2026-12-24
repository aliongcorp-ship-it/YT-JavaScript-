"""Native-accent voice cloning of the owner's reference narrator with VoxCPM2 (Apache-2.0, 48 kHz).

The reference (Drive video) is separated to vocals, transcribed, and one clean passage becomes the
prompt. The prompt stays in the owner's Drive folder `contoh-suara`, never in the public repository.
"""
import difflib
import glob
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

import drive_upload as du

MODEL = "openbmb/VoxCPM2"


def _drive():
    return du.service()[0]


def _folder(drive, parent, name):
    q = f"'{parent}' in parents and name = '{name}' and trashed = false"
    found = drive.files().list(q=q, fields="files(id)", supportsAllDrives=True, includeItemsFromAllDrives=True).execute()["files"]
    if found:
        return found[0]["id"]
    body = {"name": name, "mimeType": du.FOLDER_MIME, "parents": [parent]}
    return drive.files().create(body=body, fields="id", supportsAllDrives=True).execute()["id"]


def drive_dir(*names):
    drive = _drive()
    fid = os.environ["GOOGLE_DRIVE_FOLDER_ID"].strip()
    for n in ("contoh-suara",) + names:
        fid = _folder(drive, fid, n)
    return drive, fid


def drive_list(drive, fid):
    out, token = {}, None
    while True:
        r = drive.files().list(q=f"'{fid}' in parents and trashed = false", fields="files(id,name),nextPageToken",
                               pageSize=1000, pageToken=token, supportsAllDrives=True, includeItemsFromAllDrives=True).execute()
        out.update({f["name"]: f["id"] for f in r["files"]})
        token = r.get("nextPageToken")
        if not token:
            return out


def drive_get(drive, file_id, path):
    from googleapiclient.http import MediaIoBaseDownload

    with open(path, "wb") as fh:
        dl = MediaIoBaseDownload(fh, drive.files().get_media(fileId=file_id, supportsAllDrives=True), chunksize=8 << 20)
        done = False
        while not done:
            done = dl.next_chunk()[1]


def drive_put(sub, files):
    from googleapiclient.http import MediaFileUpload

    drive, fid = drive_dir(sub)
    have = drive_list(drive, fid)
    for p in files:
        media = MediaFileUpload(str(p), resumable=False)
        if p.name in have:
            drive.files().update(fileId=have[p.name], media_body=media, supportsAllDrives=True).execute()
        else:
            drive.files().create(body={"name": p.name, "parents": [fid]}, media_body=media, supportsAllDrives=True).execute()


def _ff(*args):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", *map(str, args)], check=True)


def reference(ref_id: str, work: Path) -> dict:
    """{'prompt_wav', 'voice_wav', 'text', 'f0', 'gender', 'wps', 'seconds', 'lang'}; cached in Drive."""
    work.mkdir(parents=True, exist_ok=True)
    drive, fid = drive_dir("prompt-voxcpm")
    have = drive_list(drive, fid)
    meta_name, wav_name, voice_name = f"{ref_id}.json", f"{ref_id}-prompt.wav", f"{ref_id}-voice.wav"
    wav, voice, mj = work / wav_name, work / voice_name, work / meta_name
    if meta_name in have and wav_name in have and voice_name in have:
        for n, p in ((meta_name, mj), (wav_name, wav), (voice_name, voice)):
            drive_get(drive, have[n], p)
    else:
        import librosa
        import soundfile as sf
        from faster_whisper import WhisperModel

        video = work / "ref.mp4"
        drive_get(drive, ref_id, video)
        _ff("-i", video, "-vn", "-ac", "2", "-ar", "44100", work / "mix.wav")
        video.unlink()
        subprocess.run([sys.executable, "-m", "demucs", "-n", "htdemucs_ft", "--two-stems=vocals", "-o", str(work / "sep"), str(work / "mix.wav")], check=True)
        vocals = glob.glob(str(work / "sep/*/mix/vocals.wav"))[0]
        _ff("-i", vocals, "-ac", "1", "-ar", "48000", "-af", "highpass=f=60", work / "vocals.wav")
        x, sr = sf.read(work / "vocals.wav", dtype="float32")
        asr = WhisperModel("large-v3", device="cpu", compute_type="int8")
        segs, info = asr.transcribe(str(work / "vocals.wav"), beam_size=5, word_timestamps=True, vad_filter=False)
        words = [w for s in segs for w in s.words]
        # the best 12-20 s passage: whole sentences, high word confidence, a natural pause at both ends
        ends = [i for i, w in enumerate(words) if w.word.strip()[-1:] in ".?!" or i == len(words) - 1]
        starts = [0] + [e + 1 for e in ends[:-1]]
        best = None
        for a in starts:
            for b in ends:
                if b <= a:
                    continue
                d = words[b].end - words[a].start
                if 10 <= d <= 20:
                    conf = float(np.mean([w.probability for w in words[a:b + 1]]))
                    score = conf + min(d, 16) / 160
                    if best is None or score > best[0]:
                        best = (score, a, b)
        if best is None:
            best = (0, 0, max(i for i, w in enumerate(words) if w.end - words[0].start <= 18))
        _, a, b = best
        t0 = max(0.0, words[a].start - 0.12)
        t1 = min(len(x) / sr, words[b].end + 0.25)
        clip = x[int(t0 * sr):int(t1 * sr)].copy()
        clip *= 0.9 / max(1e-4, float(np.abs(clip).max()))
        sf.write(wav, clip, sr)
        full = x * (0.9 / max(1e-4, float(np.abs(x).max())))
        sf.write(voice, full, sr)
        f0, voiced, _p = librosa.pyin(librosa.resample(full, orig_sr=sr, target_sr=16000), fmin=60, fmax=450, sr=16000)
        med = float(np.nanmedian(f0))
        speech = sum(w.end - w.start for w in words)
        meta = {"text": "".join(w.word for w in words[a:b + 1]).strip(), "f0": round(med), "gender": "female" if med > 165 else "male",
                "wps": round(len(words) / max(1.0, speech), 2), "seconds": round(t1 - t0, 1), "lang": info.language,
                "transcript": "".join(w.word for w in words).strip()}
        mj.write_text(json.dumps(meta, ensure_ascii=False, indent=1))
        drive_put("prompt-voxcpm", [mj, wav, voice])
    meta = json.loads(mj.read_text())
    return {**meta, "prompt_wav": str(wav), "voice_wav": str(voice)}


def load_model():
    import torch
    from huggingface_hub import snapshot_download
    from voxcpm import VoxCPM

    torch.set_num_threads(os.cpu_count() or 4)
    path = Path(snapshot_download(MODEL))
    cfg = path / "config.json"
    c = json.loads(cfg.read_text())
    c["dtype"] = "float32"  # the runner CPU has no fast half precision
    cfg.unlink()  # may be a symlink into the hub cache
    cfg.write_text(json.dumps(c))
    return VoxCPM.from_pretrained(str(path), load_denoiser=False, optimize=False, device="cpu")


def say(model, ref: dict, text: str, mode: str = "ultimate", seed: int = 11, steps: int = 10, cfg: float = 2.0):
    import torch

    torch.manual_seed(seed)
    np.random.seed(seed)
    kw = dict(text=text, cfg_value=cfg, inference_timesteps=steps, reference_wav_path=ref["prompt_wav"])
    if mode == "ultimate":
        kw.update(prompt_wav_path=ref["prompt_wav"], prompt_text=ref["text"])
    y = model.generate(**kw)
    return np.asarray(y, dtype=np.float32), model.tts_model.sample_rate


_NUM = {"30": "tiga puluh", "28": "dua puluh delapan"}


def norm(s: str) -> str:
    """Letters only, so that spacing and compounding (ke mana / kemana) never count as an error."""
    s = s.lower()
    for k, v in _NUM.items():
        s = s.replace(k, v)
    return "".join(re.findall(r"[a-z]+", s))


class Asr:
    def __init__(self, size="large-v3"):
        from faster_whisper import WhisperModel

        self.m = WhisperModel(size, device="cpu", compute_type="int8")

    def score(self, path, said: str):
        heard = " ".join(x.text for x in self.m.transcribe(str(path), language="id", beam_size=2, condition_on_previous_text=False)[0]).strip()
        return difflib.SequenceMatcher(None, norm(said), norm(heard), autojunk=False).ratio(), heard


# ---------------------------------------------------------------- production: cached, checked sentences
VERSION = "v1"
CACHE = "cache-voxcpm"
# (mode, seed): the first take that passes the word check wins, otherwise the best one is kept
TAKES = [("ultimate", 11), ("ultimate", 23), ("clone", 11), ("ultimate", 47), ("clone", 23), ("ultimate", 71)]


def clip_key(ref_id: str, say_text: str) -> str:
    return hashlib.sha1(f"{VERSION}|{ref_id}|{say_text}".encode()).hexdigest()[:24]


class Aligner:
    """Word times by CTC forced alignment (torchaudio MMS_FA): exact caption sync."""

    def __init__(self):
        import torchaudio

        b = torchaudio.pipelines.MMS_FA
        self.model, self.tok, self.ali = b.get_model(), b.get_tokenizer(), b.get_aligner()

    def __call__(self, y, sr, text):
        import torch
        import torchaudio

        words = re.findall(r"[0-9a-zA-ZÀ-ÿ]+", text.lower())
        clean = [re.sub(r"[^a-z]", "", w) or "a" for w in words]
        x = torchaudio.functional.resample(torch.from_numpy(y)[None], sr, 16000)
        with torch.inference_mode():
            em, _ = self.model(x)
            spans = self.ali(em[0], self.tok(clean))
        step = x.shape[1] / em.shape[1] / 16000
        return [(round(sp[0].start * step, 3), round(sp[-1].end * step, 3), w) for sp, w in zip(spans, words)]


def synth_missing(items: list, ref_id: str, work: Path) -> None:
    """items = [{'id', 'say', 'show'}]. Creates <key>.flac + <key>.json in Drive for sentences not cached yet."""
    import soundfile as sf

    drive, fid = drive_dir(CACHE)
    have = drive_list(drive, fid)
    todo = [it for it in items if clip_key(ref_id, it["say"]) + ".json" not in have]
    print(f"voice: {len(items) - len(todo)} cached, {len(todo)} to synthesise", flush=True)
    if not todo:
        return
    ref = reference(ref_id, work)
    model, asr, align = load_model(), Asr(), Aligner()
    weak = []
    for it in todo:
        key = clip_key(ref_id, it["say"])
        nwords = len(re.findall(r"[0-9a-zA-ZÀ-ÿ]+", it["say"]))
        best = None
        for take, (mode, seed) in enumerate(TAKES):
            y, sr = say(model, ref, it["say"], mode=mode, seed=seed)
            tmp = work / f"{key}-take.flac"
            sf.write(tmp, y, sr)
            score, heard = asr.score(tmp, it["say"])
            score = max(score, difflib.SequenceMatcher(None, norm(it["show"]), norm(heard), autojunk=False).ratio())
            voiced = np.nonzero(np.abs(y) > 0.02)[0]
            secs = (voiced[-1] - voiced[0]) / sr if len(voiced) else 0.0
            pace = nwords / max(secs, 0.1)
            ok_pace = nwords < 4 or 1.5 <= pace <= 4.2  # outside: rambling, cut off or a long stall
            rank = score - (0 if ok_pace else 0.3)
            print(f"voice: {it['id']} take {take + 1} {mode}/{seed} match {score:.2f} pace {pace:.1f} :: {heard}", flush=True)
            if best is None or rank > best[0]:
                best = (rank, score, y, sr, heard, take + 1)
            if score >= 0.97 and ok_pace:
                break
        _, score, y, sr, heard, takes = best
        if score < 0.93:
            weak.append(f"{it['id']} {score:.2f}: {heard}")
        out, side = work / f"{key}.flac", work / f"{key}.json"
        sf.write(out, y, sr)
        side.write_text(json.dumps({"id": it["id"], "say": it["say"], "match": round(score, 3), "takes": takes, "heard": heard,
                                    "words": align(y, sr, it["say"])}, ensure_ascii=False))
        drive_put(CACHE, [out, side])  # the json goes last: its presence marks a finished clip
        print(f"::notice title=Voice {it['id']}::match {score:.2f} after {takes} take(s): {heard[:160]}", flush=True)
    for w in weak:
        print(f"::warning title=Voice check::{w[:200]}", flush=True)


def fetch(items: list, ref_id: str, work: Path) -> list:
    """[(flac path, word bounds)] for every item, from the Drive cache."""
    work.mkdir(parents=True, exist_ok=True)
    drive, fid = drive_dir(CACHE)
    have = drive_list(drive, fid)
    missing = [it["id"] for it in items if clip_key(ref_id, it["say"]) + ".json" not in have]
    if missing:
        sys.exit(f"voice: clips missing in the cache (voice jobs did not finish): {', '.join(missing)}")
    out = []
    for it in items:
        key = clip_key(ref_id, it["say"])
        flac, side = work / f"{key}.flac", work / f"{key}.json"
        drive_get(drive, have[flac.name], flac)
        drive_get(drive, have[side.name], side)
        meta = json.loads(side.read_text())
        out.append((flac, [tuple(w) for w in meta["words"]], meta["match"]))
    return out
