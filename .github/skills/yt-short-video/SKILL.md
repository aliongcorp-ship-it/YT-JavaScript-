---
name: yt-short-video
description: Produce a JavaScript-28 YouTube Short end to end in this repository - research and classify the topic, write the script and the scene code, then start one GitHub Actions run that builds the voice-over, renders the video at full quality (live 3D, 3D plates or full 2D), writes Paket-Video.txt and uploads both files to Google Drive. Use when asked to make a new video, change an existing topic or fix a failed run.
license: MIT
---

# JavaScript-28 Short: end-to-end

**Reference-style motion-graphics Short (topic has its own `render.mjs`): follow `MOTION-ENGINE.md` in this
folder first.** It replaces sections 2 and 3 below for those topics.

**Read `MEMORY.md` (same folder) before starting** — it holds the verified timing calibration,
the frame-jump scan rule and fix pattern, Raster/pro3d API facts, workflow gotchas and the
stand-in `vo.json` recipe. Update it whenever a run costs time.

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
`title` is two lines; `accent` is a hex colour. Speech is about 0.35 s per word (measured on
video #23: 0.335 s at `+4%`, 0.349 s at `+0%`); fine-tune the total with
`meta.lead / gap / chapterGap / tail / rate` — never by re-drafting a final script — and keep
the total inside 2:30–2:59 (aim ≈158 s for margin).

## 3. Scenes (text only)

Rendering model (details in `AGENTS.md`, "Rendering model"): **live 3D**, where every frame is
rendered in 3D and filmed with the camera rig (videos #20, #21), **plates**, where 3D is
rendered once per composition as a plate (the frame plus a 108 px margin, 1296×2136, cached in
`studio/out/plates/<slug>/`) and the 2D scene moves a slow camera over it (video #22), or
**full 2D**, where every visual is drawn with Canvas 2D each frame — no pro3d, no plates — for
rich code-built illustrations that cross-dissolve at chapter edges (owner directive, 16 December
2026; older precedents `nol-koma-satu`, `cas-hp-100w`; reuse the `kit.js`/`stage.js` overlay
stack of `kenapa-harga-naik`). Both 3D modes: 2x2 supersampling, soft shadows, AO, depth of
field. The Node canvas backend draws every frame; no browser.

- `models.js` (hero objects), `set.js` (environment, lights, zones), `stage.js` (prop and plate
  builders), `kit.js` (3D layer and 2D helpers), `look.js` (stage effects and HUD), `scenes.js`,
  `c1.js … cN.js`. A full-2D topic drops `models.js`/`set.js` and adds `art.js`: a library of
  Canvas-2D hero objects (bills, buildings, charts, baskets, scales …), each taking
  `(x, y, s, opts)`, while `kit.js`, `stage.js` and `look.js` (all 2D already) are reused
  unchanged. Anchor every entrance at `s0(sentence) ± pad` — never at the sentence's last
  word — and verify each figure/stamp/pill against the art beneath it with stills (see
  `MEMORY.md` → "Full-2D topic pattern").
- Each chapter module returns `{ draw(t), over(t) }`; `over()` is drawn after the HUD, so anything in
  the bottom scrim (y 1330–1500) belongs there. `scenes.js` exposes `camera(t)` and, for a plate
  topic, `warm()` (build every plate).
- Timing: `s0(id)` for a sentence and `K.wt(id, word, nth)` for the moment a word is spoken; `wt`
  throws when the word is not in that sentence. The timings come from `vo.json` at run time, so the
  code is written against the sentence ids and caption words of `script.json`.
- Sound: `ev('pop' | 'keypop' | 'tick' | 'ding' | 'thud' | 'error' | 'chime' | 'whoosh' | 'click', t)`.
- Look: muted props, one soft key light with a rim light, low bloom and grain, no neon, no glowing
  text. Chapter change = film dissolve of the picture (no wipe, no shutter, no flash). Text only fades.
- Geometry: nothing intersects or overlaps; text sits in clear space or on its own card; every prop and
  label stays inside the frame; the title area (y < 300) and the caption area (y > 1380) stay calm.
- Layout check for a live-3D topic: `node tools/check3d.mjs <slug>` lists the props that pass through
  each other, the props cut by an edge of the picture and the props that cover each other in the
  picture. Fix what it lists and confirm with a still; an object that enters or leaves the picture
  during a camera move is not a defect, a sliver at the border of a settled shot is.
- Staging: a small repeating prop (token, plaque, card) stands beside the large prop, never in front
  of its base; a prop that pops in or out is hidden below 12 % of its size; a cap overlaps the part it
  covers; a fingertip fades out towards the hand; a screen never shows the same sentence twice.
- The agent checks layout with preview stills (`npm ci`, then `node tools/still.mjs <slug> --t 1,5,9
  --out /tmp/stills`; it needs `vo/vo.json`) and runs `node --check` on every file; the runner's scene
  check and smoke test (every 45th frame) report the first runtime error as an annotation on the run.
- For a self-contained `render.mjs` using `editorial.mjs`, also inspect exact chapter-boundary frames,
  not only sentence-end stills. If outgoing and incoming layouts would collide during a film dissolve,
  fade scene content out/in independently and use a neutral bridge mark so the frame is not empty.
- A self-contained production must run `pipeline/qa.py --mode full` and `tools/scan.mjs` on the finished
  MP4 before packaging/uploading. Preview stills and ASR alone are not finished-video visual QA; the
  runner performs these checks without exposing media to the chat sandbox.
- Keep music fades shorter than the QA silence window (0.5 s). A longer fade-to-zero can be reported as
  an unintended silent gap; `qa.py` prints the silence timestamps so the audio fix is evidence-based.
- Keep punctuation inside identity `[say|show]` brackets (for example `[SMS.|SMS.]`). Punctuation left
  outside a bracket becomes a separate caption unit and produces a visible space before the mark.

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
tools/net.sh gh run view <run-id> --json status,conclusion
```

The `--ref <branch>` is not optional: the checkout follows the dispatch ref, and without it the
run builds main — a topic that exists only on the branch then dies at the input check
("Unknown topic … not on this branch").

`gh run watch` can exit 0 while the run is still going (#23: after 22 minutes), so the end is
confirmed with `gh run view <run-id> --json status,conclusion`, not with the exit code of the watch.

The runner needs these repository secrets, set once by the owner (details in `AGENTS.md`):
`GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` and `GOOGLE_OAUTH_REFRESH_TOKEN` (the runner
uploads as that Google account) and `GOOGLE_DRIVE_FOLDER_ID` (the folder that receives the per-video
folders). A service account key (`GOOGLE_SERVICE_ACCOUNT_JSON`) is accepted only for a folder in a
shared drive.

One job on one runner, in this order: Drive preflight (a create-and-delete probe, so a wrong
credential fails in a minute, not after hours; a transient `HTTP 409` on the delete leaves the
probe behind — trash the orphan `.studio-preflight-<runid>` with the Drive connector and
re-dispatch) → voice-over (`vo.py --require 150 179`) → scene check
(`node --check`, `still.mjs --events`) → smoke test → plates → render shards → assemble → QA → scan →
package → upload with verification (size and `md5Checksum`) → job summary → deletion of every media
file. A run takes about 10 minutes for a plate topic (#22: 9 min and #23: 8 min, both with 4 shards),
about 8 minutes for a full-2D topic (#24: 7 m 36 s with 4 shards) and about 2 hours for a live-3D
topic (16 shards, 2 h 2 min of it in the render step). More than 4
shards have not been shown to be faster.

When a stage fails, its annotation on the run carries the reason (the Actions log cannot be
downloaded from the sandbox). Fix the text, push, run again.

## 6. Read the result

The step conclusions are readable through the API:

```bash
tools/net.sh gh run view <run-id> --json jobs --jq '.jobs[0] | {conclusion, steps: [.steps[] | {name, conclusion}]}'
```

The API returns no job summary for a successful run (`gh api <check-run-url> --jq .output.summary` is
null), so read the steps. A failed step writes its reason into an annotation:
`tools/net.sh gh api <check-run-url>/annotations --jq '.[] | {path, message}'`. Then verify the two
files in the Drive folder with the Google Drive connector. The owner reviews the picture in Drive.

## 7. Remember

Commit the topic sources (no media, no voice-over) and record anything that cost time in `AGENTS.md`
and `MEMORY.md` (same folder) — MEMORY.md holds the durable production facts: timing calibration,
the scan rule and fix pattern, Raster/pro3d API behaviour, workflow gotchas, the stand-in `vo.json`
recipe. Read MEMORY.md before starting a topic; update it whenever a run produces a new verified fact.

## Current voice standard (26 December 2026)
Overrides older voice and visual notes: use the VoxCPM2 native-accent clone and `studio/motion/pro.mjs`; see the 2026-12-24 section in MEMORY.md. After each production, record improvements here and in MEMORY.md and push.
- The owner selected **Normalkan semuanya** for the APK and deleted-files Shorts: normal speed and natural, ordinary pronunciation. Both current scripts use `meta.tempo: 1.0`; do not retain the older `0.95` or `0.96` settings.
- Read abbreviations and foreign words as they appear in the display text. Every bracketed form must be identity `say = show`, including `[HP|HP]` and `[Keluar|Keluar]`; punctuation stays inside the brackets. Do not restore `ha, pei`, `ha, pe`, `ke, lu, ar`, `wotsap`, `es em es`, or `gu gul`. Captions and display text remain unchanged.
- For a future explicitly requested slower narration, set `meta.tempo` below 1 and adjust pauses as needed. Unlike `meta.rate`, this value changes the VO hash and survives automatic duration adjustment. Keep the final duration inside 150–179 seconds and inspect the ASR heard text as well as its score.
- Production checks the actual rendered MP4 with `vo_check.py --audio ... --model large-v3 --report-annotation` before upload, then verifies the Drive MP4 size/MD5 and `Paket-Video.txt` contents. Cached/preview ASR scores or workflow success alone are not acceptance. `studio.yml -f check_drive=true` rechecks an existing Drive MP4 without rendering or uploading; complete reports are split into JSON chunks below GitHub's annotation limit. Small-model flags remain listening prompts, not automatic proof of mispronunciation; the owner’s final listening review is still required before acceptance.
- Recovery from a lost voice runner or a Drive preflight 409: `gh run rerun <id> --failed` (see MEMORY.md).
