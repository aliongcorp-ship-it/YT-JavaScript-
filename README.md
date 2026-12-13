# YT-JavaScript- — JavaScript-28 Studio

Legitimate educational video-production automation software. It renders the vertical explainer
Shorts of the **JavaScript-28** YouTube channel (Indonesian) entirely from code and delivers the
finished video to Google Drive:

```
script.json → voice-over (MP3) → code-drawn scenes (Canvas 2D + software 3D) → MP4 → Google Drive
```

- No generated or downloaded images: every visual is drawn by code; textures are procedural.
- No scraping, no spam, no social automation, no bots.
- No media in the repository: no video, audio, images, render cache or `node_modules` in the history.
  The repository holds source code, rules and research notes only.
- GitHub Actions runs one light job (voice-over synthesis and a scene syntax check). Video rendering
  runs on the render machine, never on GitHub-hosted runners. No Releases and no tags are created.
- Each finished video is uploaded to its own Google Drive folder with exactly two files:
  `<slug>.mp4` and `Paket-Video.txt` (Judul, Deskripsi, Hashtag, Tag).

## Layout

| Path | Purpose |
| --- | --- |
| `studio/topics/<slug>/` | One folder per video: `script.json`, scene code, `youtube.md`. |
| `studio/pipeline/` | Voice-over, renderer, audio mix, quality gate, package, build and cleanup. |
| `studio/web/engine/` | Drawing toolkit, HUD, 3D rasteriser, plate cache. |
| `studio/tools/` | Stills, frame scan, paced GitHub access, voice-over receiver. |
| `studio/research/` | Candidate topics and their classification. |
| `.github/workflows/studio.yml` | Light job: voice-over + scene check. |
| `AGENTS.md` | Standing rules, pipeline description, lessons. |

## Run it

```bash
cd studio && npm ci --no-audit --no-fund        # three, fonts, @napi-rs/canvas
node tools/still.mjs <slug> --t 1,5,9 --out /tmp/stills
python pipeline/build.py --topic <slug> --shards 2
python pipeline/build.py --topic <slug> --clean   # after the verified Google Drive upload
```

Python needs `numpy`, `imageio-ffmpeg` and `edge-tts`; ffmpeg must be on the path or provided by
`imageio-ffmpeg`. See `AGENTS.md` for the complete rules and `.github/skills/yt-short-video/SKILL.md`
for the step-by-step production guide.
