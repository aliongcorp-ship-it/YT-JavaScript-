#!/usr/bin/env bash
# Dependencies of the native-accent voice clone (CPU runner).
set -euo pipefail
command -v ffprobe >/dev/null || { sudo apt-get update -qq && sudo apt-get install -y -qq ffmpeg; }
pip install -q torch==2.8.0 torchaudio==2.8.0 --index-url https://download.pytorch.org/whl/cpu
pip install -q torchcodec==0.7.0 --index-url https://download.pytorch.org/whl/cpu
pip install -q voxcpm==2.0.3 torch==2.8.0 torchaudio==2.8.0 torchcodec==0.7.0 demucs==4.0.1 faster-whisper==1.1.1 \
  resemblyzer numpy soundfile librosa google-auth google-api-python-client edge-tts==7.4.2 imageio-ffmpeg
