"""Optional tone-colour conversion of the narration (meta.convert.ref = Drive id of the owner's reference video).

The TTS voice supplies the words and the pronunciation; OpenVoice's converter moves its timbre towards the
narrator of the reference video, keeping the length (and so the word timings). The reference voice print is
computed once and kept in the owner's Drive (folder "contoh-suara"), never in the public repository.
Needs torch, demucs, the OpenVoice sources (OPENVOICE_DIR) and the Drive credentials.
"""
import glob
import io
import os
import subprocess
import sys
from pathlib import Path

import numpy as np

WORK = Path("/tmp/voice_convert")


def _drive_folder(du, drive):
    root = os.environ["GOOGLE_DRIVE_FOLDER_ID"].strip()
    q = f"'{root}' in parents and name = 'contoh-suara' and trashed = false"
    found = drive.files().list(q=q, fields="files(id)", supportsAllDrives=True, includeItemsFromAllDrives=True).execute()["files"]
    if found:
        return found[0]["id"]
    body = {"name": "contoh-suara", "mimeType": du.FOLDER_MIME, "parents": [root]}
    return drive.files().create(body=body, fields="id", supportsAllDrives=True).execute()["id"]


def _fetch(drive, file_id, path):
    from googleapiclient.http import MediaIoBaseDownload

    with open(path, "wb") as fh:
        dl = MediaIoBaseDownload(fh, drive.files().get_media(fileId=file_id, supportsAllDrives=True), chunksize=8 << 20)
        done = False
        while not done:
            done = dl.next_chunk()[1]


def target_print(conv, ref_id: str, ffmpeg: str):
    """The voice print of the reference narrator: read from Drive, or built from the video and saved there."""
    import torch
    from googleapiclient.http import MediaFileUpload

    import drive_upload as du

    drive = du.service()[0]
    folder = _drive_folder(du, drive)
    name = f"suara-referensi-{ref_id}.pth"
    q = f"'{folder}' in parents and name = '{name}' and trashed = false"
    found = drive.files().list(q=q, fields="files(id)", supportsAllDrives=True, includeItemsFromAllDrives=True).execute()["files"]
    local = WORK / name
    if found:
        _fetch(drive, found[0]["id"], local)
        return torch.load(local, map_location="cpu", weights_only=True)
    video = WORK / "ref.mp4"
    _fetch(drive, ref_id, video)
    ff = [ffmpeg, "-y", "-loglevel", "error"]
    subprocess.run([*ff, "-i", str(video), "-vn", "-ac", "2", "-ar", "44100", str(WORK / "mix.flac")], check=True)
    video.unlink()
    subprocess.run([sys.executable, "-m", "demucs", "--two-stems=vocals", "--mp3", "-o", str(WORK / "sep"), str(WORK / "mix.flac")], check=True)
    vocals = glob.glob(str(WORK / "sep/*/mix/vocals.mp3"))[0]
    speech = WORK / "speech.flac"
    cut = "silenceremove=stop_periods=-1:stop_duration=0.35:stop_threshold=-38dB"
    subprocess.run([*ff, "-i", vocals, "-af", cut, "-ac", "1", "-ar", "22050", str(speech)], check=True)
    se = conv.extract_se([str(speech)])
    torch.save(se, local)
    drive.files().create(body={"name": name, "parents": [folder]}, media_body=MediaFileUpload(str(local), mimetype="application/octet-stream"), supportsAllDrives=True).execute()
    return se


def convert(paths, ref_id: str, ffmpeg: str, sr: int = 48000):
    """Return one float32 array (mono, sr) per input file, spoken with the reference timbre."""
    sys.path.insert(0, os.environ.get("OPENVOICE_DIR", "/tmp/OpenVoice"))
    from huggingface_hub import hf_hub_download
    from openvoice.api import ToneColorConverter

    WORK.mkdir(parents=True, exist_ok=True)
    conv = ToneColorConverter(hf_hub_download("myshell-ai/OpenVoiceV2", "converter/config.json"), device="cpu")
    conv.watermark_model = None
    conv.load_ckpt(hf_hub_download("myshell-ai/OpenVoiceV2", "converter/checkpoint.pth"))
    target = target_print(conv, ref_id, ffmpeg)
    source = conv.extract_se([str(p) for p in paths])
    rate = conv.hps.data.sampling_rate
    out = []
    for p in paths:
        y = conv.convert(str(p), source, target, output_path=None, tau=0.3)
        r = subprocess.run([ffmpeg, "-loglevel", "error", "-f", "f32le", "-ar", str(rate), "-ac", "1", "-i", "-", "-f", "f32le", "-ar", str(sr), "-"],
                           input=np.asarray(y, dtype=np.float32).tobytes(), capture_output=True, check=True)
        out.append(np.frombuffer(r.stdout, dtype=np.float32).copy())
    return out
