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
- One GitHub Actions job on one GitHub-hosted runner does the whole production: voice-over synthesis,
  full-quality 3D render, audio mix, quality gate, `Paket-Video.txt`, upload to Google Drive with
  verification, then deletion of every media file. No Releases, tags or artifacts are created.
- A person or a chat agent writes the script and the scene code (text only); the runner does the rest.
- Each finished video is uploaded to its own Google Drive folder with exactly two files:
  `<slug>.mp4` and `Paket-Video.txt` (Judul, Deskripsi, Hashtag, Tag).

## Layout

| Path | Purpose |
| --- | --- |
| `studio/topics/<slug>/` | One folder per video: `script.json`, scene code, `youtube.md`. |
| `studio/pipeline/` | Voice-over, renderer, audio mix, quality gate, package, Drive upload, build and cleanup. |
| `studio/web/engine/` | Drawing toolkit, HUD, 3D rasteriser, plate cache. |
| `studio/tools/` | Workflow step wrapper, stills, frame scan, paced GitHub access. |
| `studio/research/` | Candidate topics and their classification. |
| `.github/workflows/studio.yml` | The whole production in one job. |
| `AGENTS.md` | Standing rules, pipeline description, lessons. |

## Run it

```bash
cd studio
tools/net.sh gh workflow run studio.yml --ref <branch> -f topic=<slug> -f shards=4
tools/net.sh gh run watch <run-id> --exit-status --interval 30
```

The workflow needs these repository secrets: `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`
and `GOOGLE_OAUTH_REFRESH_TOKEN` (the runner uploads as that Google account) and
`GOOGLE_DRIVE_FOLDER_ID` (the folder that receives the videos). A service account key
(`GOOGLE_SERVICE_ACCOUNT_JSON`) works instead only when the target folder is in a shared drive. See
`AGENTS.md` for the complete rules and `.github/skills/yt-short-video/SKILL.md` for the step-by-step
production guide.
