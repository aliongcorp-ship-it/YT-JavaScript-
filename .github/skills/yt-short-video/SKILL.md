---
name: yt-short-video
description: Produce a JavaScript-28 YouTube Short end to end in this repository - research and classify the topic, write the script, build the voice-over, write the scenes, render and verify on the render machine, and deliver the MP4 plus Paket-Video.txt to Google Drive. Use when asked to make a new video, change an existing topic, or fix a failed render.
license: MIT
---

# JavaScript-28 Short: end-to-end

The standing rules are in `AGENTS.md` (visual quality, format, GitHub protocol, delivery, research).
The ones that are easiest to break: nothing overlaps or penetrates anything else · no full-screen
transitions · text only fades · no neon · no WAV · no media, tags or Releases on GitHub · one Drive
folder per video with exactly `<slug>.mp4` and `Paket-Video.txt`.

## 1. Research, classify, choose

Search openly for trends and search intent across the whole digital and computing spectrum (daily
problems with laptop, PC, phone, internet, AI and smart devices; current tech news; historical events;
anatomy of cyberattacks and hackers; large digital-asset thefts; Bitcoin and crypto mysteries; turning
points of innovation and failures of world technology infrastructure).

Score every candidate on the four indicators (Public Outlier & Viral-Pattern · High-Pain-Point &
Universal Tech Friction · Evergreen Search-Intent · Breakout News & Emerging Tech Discourse), keep the
list in `studio/research/`, and for each selected topic write: Klasifikasi & Substansi Topik (public
trend & narrative rationale), three titles (High-CTR, Curiosity-Gap, Search-Intent/SEO), a
scroll-stopping on-screen headline and a 3-second voice-over hook. Verify every number against at
least one source before it goes on screen.

## 2. Script

`studio/topics/<slug>/script.json`: six chapters, 25–35 sentences, about 300–350 spoken words, the
surprise in the first sentence. `meta.fps` is 30 by default (60 on request). `[spoken|display]` for
numbers (`[delapan koma lima|8,5]`), `^` for a superscript. One short uppercase `label` per sentence;
`title` is two lines; `accent` is a hex colour.

## 3. Voice-over (the only GitHub step)

The render machine cannot reach the text-to-speech endpoint, so the light `studio` workflow builds the
voice-over and hands it to the render machine. Nothing is committed.

```bash
# on the render machine: start the one-shot receiver, then dispatch the workflow
node studio/tools/vo_relay.mjs --topic <slug> --token <one-time token>
tools/net.sh gh workflow run studio.yml --ref <branch> -f topic=<slug> \
  -f relay_url=https://<port>-<sandbox>.e2b.app/vo/<slug> -f relay_token=<token>
tools/net.sh gh run watch <run-id> --exit-status --interval 20
```

Check the duration printed by the job: outside 2:30–2:59 means changing `gap`, `chapterGap`, `tail` or
the script and running it again. The voice-over is MP3 only and is deleted by `--clean` after delivery.

## 4. Scenes

Rendering model (details in `AGENTS.md`, "Rendering model"): 3D is rendered once per composition as a
**plate** (1.2× frame size, 2x2 supersampling, soft shadows, AO, depth of field), cached in
`studio/out/plates/<slug>/`; the 2D scene draws the plate, moves a slow 2D camera over it and animates
overlays. Object motion is a short series of plates. The Node canvas backend draws every frame; no
browser.

- `models.js` (hero objects), `set.js` (environment, lights), `stage.js` (plate builder), `kit.js`
  (2D helpers), `look.js` (HUD, lens stack, dissolve), `scenes.js`, `c1.js … cN.js`.
- Each chapter module is `cN(K, ST)` → `{ draw(t), over(t) }`; `over()` is drawn after the HUD, so
  anything in the bottom scrim (y 1330–1500) belongs there. `scenes.js` exposes `warm()` (build every
  plate) and `camera(t)`.
- Timing: `s0(id)` for a sentence and `K.wt(id, word, nth)` for the moment a word is spoken; `wt`
  throws when the word is not in the sentence.
- Sound: `ev('pop' | 'keypop' | 'tick' | 'ding' | 'thud' | 'error' | 'chime' | 'whoosh' | 'click', t)`.
- Look: muted props, one soft key light with a rim light, low bloom and grain, no neon, no glowing
  text. Chapter change = film dissolve of the picture (no wipe, no shutter, no flash). Text only fades.
- Geometry: nothing intersects or overlaps; text sits in clear space or on its own card; every prop and
  label stays inside the frame; the title area (y < 300) and the caption area (y > 1380) stay calm.
- Iterate: `node tools/still.mjs <slug> --t 1,5,9 --out /tmp/stills`, then single full-size frames
  (`--t 104.6`) to judge overlaps. A contact sheet is too small for that.
- After every patch: `node --check` on the file and read the full stderr of the still run.

## 5. Build and verify (render machine)

```bash
node pipeline/render.mjs --topic <slug> --mode smoke --step 10     # every 10th frame must draw
python pipeline/build.py --topic <slug> --shards 2                  # plates, shards, assemble, QA, scan, package
```

`qa.py` must be green (duration 150–179 s, h264 1080×1920, AAC 48 kHz stereo, −14 LUFS ± 0.6, true
peak ≤ −1 dBTP, no silence ≥ 0.5 s, speech-to-music ≥ 12 dB, no white bars, not black, under 100 MB)
and `scan.mjs` must exit 0. Look at the preview stills of every chapter at full size before the long
render.

## 6. Deliver

- `studio/topics/<slug>/youtube.md` holds the four sections `## Judul`, `## Deskripsi`, `## Hashtag`,
  `## Tag` (title ≤ 100 characters, tags ≤ 500 characters). `package.py` turns them into
  `Paket-Video.txt` and refuses production text.
- Create one Google Drive folder for the video and upload exactly `studio/out/deliver/<slug>/<slug>.mp4`
  and `Paket-Video.txt` (MP4 first). Verify both with `get_file` (size and `md5Checksum` against the
  local file), then delete every temporary file: `python pipeline/build.py --topic <slug> --clean`.
- Commit the topic sources and record anything that cost time in `AGENTS.md`.
