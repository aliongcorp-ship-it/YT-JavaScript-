---
name: yt-short-video
description: Produce a JavaScript-28 YouTube Short end to end in this repository - research and classify the topic, write the script and the scene code, then start one GitHub Actions run that builds the voice-over, renders the 3D video at full quality, writes Paket-Video.txt and uploads both files to Google Drive. Use when asked to make a new video, change an existing topic or fix a failed run.
license: MIT
---

# JavaScript-28 Short: end-to-end

The standing rules are in `AGENTS.md` (visual quality, format, GitHub protocol, delivery, research).
The ones that are easiest to break: nothing overlaps or penetrates anything else · no full-screen
transitions · text only fades · no neon · no WAV · no media, tags, Releases or artifacts on GitHub ·
the chat agent writes text only and never touches audio or video · one Drive folder per video with
exactly `<slug>.mp4` and `Paket-Video.txt`.

The agent writes text. One GitHub Actions job on one GitHub-hosted runner does everything else:
voice-over, full-quality render, package, upload to Google Drive, cleanup.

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
`title` is two lines; `accent` is a hex colour. Speech is about 0.39 s per word at `+4%`; keep the
total inside 2:30–2:59.

## 3. Scenes (text only)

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
  throws when the word is not in that sentence. The timings come from `vo.json` at run time, so the
  code is written against the sentence ids and caption words of `script.json`.
- Sound: `ev('pop' | 'keypop' | 'tick' | 'ding' | 'thud' | 'error' | 'chime' | 'whoosh' | 'click', t)`.
- Look: muted props, one soft key light with a rim light, low bloom and grain, no neon, no glowing
  text. Chapter change = film dissolve of the picture (no wipe, no shutter, no flash). Text only fades.
- Geometry: nothing intersects or overlaps; text sits in clear space or on its own card; every prop and
  label stays inside the frame; the title area (y < 300) and the caption area (y > 1380) stay calm.
- The agent cannot draw a frame. It runs `node --check` on every file; the runner's scene check and
  smoke test (every 45th frame) report the first runtime error as an annotation on the run.

## 4. Package text

`studio/topics/<slug>/youtube.md` holds the four sections `## Judul`, `## Deskripsi`, `## Hashtag`,
`## Tag` (title ≤ 100 characters, tags ≤ 500 characters). `package.py` turns them into
`Paket-Video.txt` and refuses production text.

## 5. Run the workflow

Push the topic sources first, then start the run:

```bash
tools/net.sh git push origin <branch>
tools/net.sh gh workflow run studio.yml --ref <branch> -f topic=<slug> -f shards=4
tools/net.sh gh run watch <run-id> --exit-status --interval 30
```

The runner needs these repository secrets, set once by the owner (details in `AGENTS.md`):
`GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` and `GOOGLE_OAUTH_REFRESH_TOKEN` (the runner
uploads as that Google account) and `GOOGLE_DRIVE_FOLDER_ID` (the folder that receives the per-video
folders). A service account key (`GOOGLE_SERVICE_ACCOUNT_JSON`) is accepted only for a folder in a
shared drive.

One job on one runner, in this order: Drive preflight (a create-and-delete probe, so a wrong
credential fails in a minute, not after hours) → voice-over (`vo.py --require 150 179`) → scene check
(`node --check`, `still.mjs --events`) → smoke test → plates → render shards → assemble → QA → scan →
package → upload with verification (size and `md5Checksum`) → job summary → deletion of every media
file. A run takes roughly 1.5–2.5 hours.

When a stage fails, its annotation on the run carries the reason (the Actions log cannot be
downloaded from the sandbox). Fix the text, push, run again.

## 6. Read the result

The job summary is Markdown and is readable through the API:

```bash
tools/net.sh gh api repos/aliongcorp-ship-it/YT-JavaScript-/actions/runs/<run-id>/jobs --jq '.jobs[0].check_run_url'
tools/net.sh gh api <check-run-url> --jq .output.summary
```

It lists the voice-over length and engine, the number of sound events, the smoke test, the render
time, the frame scan, every QA check, the audio figures, the two deliverables with their sha256 and
their Google Drive ids. Report those numbers; the owner reviews the picture in Drive.

## 7. Remember

Commit the topic sources (no media, no voice-over) and record anything that cost time in `AGENTS.md`.
