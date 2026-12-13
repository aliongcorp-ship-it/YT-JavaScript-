# AGENTS.md — JavaScript-28

Channel **JavaScript-28** (YouTube Shorts, Indonesian). This repository is educational video-production
automation software: it renders vertical explainer videos entirely from code — script → voice-over →
code-drawn scenes → MP4 → Google Drive. It does no scraping, no spam and no social automation, and it
stores no media.

## Standing rules (set by the channel owner)

### Visual quality

- **Nothing penetrates or overlaps another visual object** — 3D models, props, text, labels, cards, icons.
  Compute clearances for touching props, keep every prop and label inside the frame, put text in clear
  space or on its own solid card, and check the settled frame and a mid-motion frame at full size.
- **3D models must not be defective or badly shaped**: correct proportions, bevelled edges, no holes,
  no stretched parts, no z-fighting, no floating pieces. Look at every plate at full size before using it.
- **Natural, comfortable-to-the-eye look**: soft key light, muted colours, low bloom and grain. No neon,
  no glowing text, no coloured wash over the set.
- **No full-screen transitions.** A chapter change is a short film dissolve of the picture (the outgoing
  plate stays until the incoming one is fully in). No wipes, shutters, sweeps, bands or flashes.
- **Better 3D models, objects and main visuals.** Every topic builds its own set; the hero object is
  detailed, well lit and fills the stage.
- **Text motion is professional and simple**: type only fades (about 0.3 s). It never scales, bounces,
  slides, shakes or glows. Motion belongs to the picture and to non-text elements (lines, bars, counters).
- **Captions are kept and may be improved, never removed**: karaoke captions in a dark box with the
  current word in yellow, one accent pill per sentence, two-line chapter title top-left, watermark.
  No page numbers, chapter counter or progress bar.

### Format and audio

- 1080×1920, full frame, no white bars. 30 fps by default, 60 fps when the request asks for it
  (`meta.fps: 60`). Duration more than 2:30 and at most 2:59 (`qa.py` enforces 150–179 s).
- Audio deliverables are MP3 (voice-over) and AAC inside the MP4. **The pipeline never writes a WAV file.**
- Voice: male, Indonesian, `id-ID-ArdiNeural` (edge-tts), rate `+4%`; speech at least 12 dB above music.
- No generated or downloaded images. Every visual is drawn with code (Canvas 2D and the software 3D
  rasteriser in `pro3d.js`); textures are procedural.
- One timing source: captions, animation and sound effects are driven by `vo.json`.

### GitHub protocol (anti-flag)

- **One network request at a time**, through `studio/tools/net.sh` (accepts only `git` and `gh`): at least
  6 s between requests, exponential backoff on HTTP 403/429. Never run git or gh in parallel or in a loop.
- **At most 1–2 pushes per large task.** Accumulate and test locally, then one atomic commit with a
  descriptive semantic message (never "fix", "update", "wip", "test" or "."). No micro-commit chains.
- **`[skip ci]`** on every commit that only changes docs, skill text, memory notes or non-execution config.
- No repeated repository creation, duplication, large forks or deletions. No social automation
  (auto-star, follow, unfollow).
- The repository stays **under 500 MB with no media or large binaries in history** (`.mp4`, `.mov`,
  `.mp3`, `.wav`, raw images, render cache, `node_modules`). Media output and temp cache directories
  are listed in `.gitignore` before `git add`.
- Workflows use least-privilege `permissions`, `timeout-minutes` and `concurrency` with
  cancel-in-progress. **Never heavy video rendering on GitHub-hosted runners.**
- **No GitHub Releases, no release tags, no automatic source archives, no video or media in the
  repository or on Releases pages** (from video #22 onward).
- Keep `README.md` clear and informative: the project is legitimate educational video-production
  automation software.

### Delivery

- Every finished video goes to **Google Drive in its own folder**, which holds exactly two files:
  `<slug>.mp4` and `Paket-Video.txt`.
- `Paket-Video.txt` contains **only Judul, Deskripsi, Hashtag and Tag**, clearly separated — no
  production notes, script outline, duration summary, loudness report or other text.
- The upload is **verified** (Drive file id, size and `md5Checksum` against the local file) before
  anything is deleted; then every temporary render file is deleted (`build.py --clean`).
- The upload is performed by the agent through the connected Google Drive tool. The repository never
  holds Drive credentials. Dropbox is not used.

### Research and topic selection

Before each video, do open-source trend and search-intent discovery across the whole digital and
computing spectrum: daily technical problems (laptop, PC, phone, internet, AI, smart devices), current
tech news, historical events, the anatomy of cyberattacks and hackers, large digital-asset thefts,
Bitcoin and crypto mysteries, turning points of innovation and failures of world technology
infrastructure.

Classify every candidate on four indicators:

1. Public Outlier & Viral-Pattern Topics
2. High-Pain-Point & Universal Tech Friction
3. Evergreen Search-Intent Topics
4. Breakout News & Emerging Tech Discourse

For each selected topic write: **Klasifikasi & Substansi Topik** (public trend & narrative rationale),
**three titles** (High-CTR, Curiosity-Gap, Search-Intent/SEO), a **scroll-stopping on-screen headline**
and a **3-second voice-over hook**. Keep the candidate list in `studio/research/`.

## How a video is made

1. **Script** — `studio/topics/<slug>/script.json`: `meta` (`slug`, `title`, `voice`, `rate`, `fps`,
   `lead`, `gap`, `chapterGap`, `tail`, `file`) and `chapters` (`id`, `title: [line1, line2]`, `accent`,
   `sentences: [{ id, label, text }]`). In `text`, `[spoken|display]` sets how a token is spoken versus
   shown (`[delapan koma lima|8,5]`); `^` starts a superscript in captions. Six chapters, 25–35
   sentences, about 300–350 spoken words; open with the surprise in the first sentence.
2. **Voice-over** — the only step that needs GitHub, because the text-to-speech endpoint is not
   reachable from the render machine. The light `studio` workflow synthesizes the MP3, checks the
   scene code and posts the voice-over to the render machine; nothing is committed.
   ```bash
   node studio/tools/vo_relay.mjs --topic <slug> --token <one-time token>      # on the render machine
   gh workflow run studio.yml --ref <branch> -f topic=<slug> -f relay_url=https://<port>-<sandbox>.e2b.app/vo/<slug> -f relay_token=<token>
   ```
   Check the printed duration; adjust `gap`, `chapterGap`, `tail` or the script until it is inside
   2:30–2:59. The voice-over lives in `studio/topics/<slug>/vo/` (ignored by git) until `--clean`.
3. **Scenes** — `scenes.js`, `kit.js`, `look.js`, `models.js`, `set.js`, `stage.js`, `c1.js … cN.js`
   (see "Rendering model" below).
4. **Build on the render machine** — plates → shards → assemble → QA → scan → package:
   ```bash
   python studio/pipeline/build.py --topic <slug> --shards 2
   ```
   `qa.py` must be green and `scan.mjs` must exit 0.
5. **Deliver** — create one Google Drive folder for the video, upload `studio/out/deliver/<slug>/<slug>.mp4`
   and `Paket-Video.txt`, verify both, then `python studio/pipeline/build.py --topic <slug> --clean`.
6. **Remember** — add anything that cost time to "Lessons" below and commit the topic sources
   (no media, no voice-over).

## Rendering model: plates + 2D direction

The software rasteriser in `studio/web/engine/pro3d.js` (PBR shading, soft shadows, AO, depth of field,
2x2 supersampling) needs 6–8 s per 1080×1920 frame, so it is never run per frame.

- A **plate** is one still render of the 3D set, rendered 1.2× larger than the frame
  (1296×2304) so a 2D camera can push in without softening. Plates are cached in
  `studio/out/plates/<slug>/` and keyed by the source hash (`web/engine/plates.js`).
- The **2D scene** draws the plate, moves a slow 2D camera over it (`scenes.camera(t)`), and animates
  overlays (counters, lines, cards, icons, screen content). The lens stack (`look.js` → `drawPost`)
  and the HUD run on top, so text stays crisp.
- Object motion is a **short series of plates** (for example a lid opening in 10 steps) played back
  with short cross-fades. Every plate is inspected at full size before it is used.
- `engine.js` composes: backdrop → stage camera → `scenes.draw(t)` → `fx.drawWipe` (no-op in new
  topics) → lens stack → HUD → `scenes.overlay(t)`.
- The renderer is the Node canvas backend (`@napi-rs/canvas`); no browser is involved.

Plate checklist: hero object complete and well proportioned · nothing intersects · props inside the
frame · soft key light with a rim light · contact shadow and AO on · depth of field on macro plates ·
the title area (y < 300) and the caption area (y > 1380) left calm.

## Layout

| Path | Purpose |
| --- | --- |
| `studio/topics/<slug>/` | One folder per video: `script.json`, scene code, `youtube.md`. |
| `studio/pipeline/` | `vo.py` (voice-over), `render.mjs` (renderer), `assemble.py` (audio mix + mux), `qa.py` (quality gate), `package.py` (Paket-Video.txt), `build.py` (all steps + cleanup), `bootstrap.mjs`. |
| `studio/web/engine/` | `gfx.js` (drawing toolkit), `hud.js` (title, captions, labels), `fx.js`, `engine.js`, `plates.js`, `pro3d.js` (3D rasteriser), `r3d.js`, `rig.js`. |
| `studio/tools/` | `still.mjs` (stills, contact sheets, frame diff), `probe.mjs`, `scan.mjs` (one-frame jumps), `net.sh` (paced GitHub access), `vo_relay.mjs`. |
| `studio/research/` | Candidate topics with their classification. |
| `.github/workflows/studio.yml` | Light job: voice-over + scene check. Nothing else runs on GitHub. |
| `video/` | v1 pipeline of video #1. Reference only; do not extend. |

## Commands

```bash
cd studio && npm ci --no-audit --no-fund            # three, fonts, @napi-rs/canvas (no browser download)

# local stills, contact sheet, sound events, frame diff (Node, no browser)
node tools/still.mjs <slug> --t 1.2,9.3,13.2 --out /tmp/stills
node tools/still.mjs <slug> --t 1,5,9,13 --sheet 4 --scale 0.4 --out /tmp/stills
node tools/still.mjs <slug> --events --out /tmp/studio_out
node tools/still.mjs <slug> --diff 70.0,71.0

# renderer
node pipeline/render.mjs --topic <slug> --mode plates
node pipeline/render.mjs --topic <slug> --mode preview            # one frame every 2 s -> out/prev_*.jpg
node pipeline/render.mjs --topic <slug> --mode full --shard 0 --shards 2
node pipeline/render.mjs --topic <slug> --mode smoke --step 10    # draws every 10th frame, writes nothing

# whole build (render, assemble, QA, scan, package) and cleanup after the verified upload
python pipeline/build.py --topic <slug> --shards 2
python pipeline/build.py --topic <slug> --clean

# paced GitHub access (never call git fetch/push or gh directly for network work)
tools/net.sh git push origin <branch>
tools/net.sh gh run watch <run-id> --exit-status --interval 20
```

## Lessons that cost time

- `K.wt(id, word, nth)` throws when the word is not in that sentence, and it matches the caption form
  (`show`), not the spoken form. List the words first:
  `python3 -c "import json;v=json.load(open('topics/<slug>/vo/vo.json'));[print(s['id'],' '.join('%s@%.2f'%(u['show'],u['s']) for u in s['units'])) for c in v['chapters'] for s in c['sentences']]"`.
- `assemble.py` raises on an unknown sound kind (`pop, keypop, tick, ding, thud, error, chime, whoosh,
  click`). List the kinds before the long render: `grep -ho "K.ev('[a-z]*'" c*.js | sort | uniq -c`.
- Run `node --check <file>` after every patch and read the full stderr of a still run: `tail` hides the
  real error. A helper that reads `t` outside `draw(t)` only throws in the frames that call it, so run
  `render.mjs --mode smoke` before the full render.
- The font subset has no `≠` or `≈`; InterTight has no `→` (tofu). Use plain words or JetBrains Mono.
- Never switch state with `t >= X ? a : b` at a shot boundary and never end a shot with a 0.01 s fade:
  ease one continuous function across the boundary. Stills cannot show a one-frame pop; `scan.mjs` on
  the finished file can (exit 1). Caption-unit swaps change only the caption band (y > 1500).
- Two layouts must not overlap during a cross-fade, and a frame must not be empty between a headline
  and its first item. Text that swaps in the same place: finish the first fade before the second starts.
- `P(x, y, z)` projects with the camera of the last 3D draw; take projected points after it.
- Text drawn before the 3D layer is painted over by it; draw text after the plate, and anything in the
  bottom scrim (y 1330–1500) in `over()`. Signage stays above y 1370.
- White props blow out under bloom: lower albedo, env and coat. A count-up must be right-aligned on its
  final width. A stretched `scale.y` on a thin part reads as a bar.
- The sandbox is re-provisioned without warning: `/tmp`, `node_modules` and `studio/out` are gone.
  Recover with `tools/net.sh git fetch origin <branch> && git reset --mixed origin/<branch>` and `npm ci`.
  Commit scene work before the long render.
- The sandbox reaches only `github.com`, `codeload.github.com`, `api.github.com`, `registry.npmjs.org`,
  `pypi.org` and `files.pythonhosted.org`. Actions artifacts, release assets and the edge-tts endpoint
  are not reachable from it; `gh run download` fails with `EOF`.
- The Google Drive connector: tool arguments go inside one `input` object (`upload_file`, `create_file`,
  `get_file`, `list_files`); `list_files` needs `corpora=user` and
  `q="'0AJnk4lgOPidqUk9PVA' in parents and trashed = false"`; `get_file` accepts only
  `include_permissions_for_view: "published"`; `download_file` fails. Upload the MP4 first, then the
  text file (the connector rate-limits uploads per reply).
- A 1080×1920 render with grain reached 107 MB at CRF 18. The final encode uses CRF 20 and `qa.py`
  fails above 100 MB.
- `gh workflow run` needs the workflow file on the branch (`--ref`); push first.

## Open issue: repository size

GitHub reports the repository at about 1.95 GB (`size` 1,952,714 KB) although the history of the
working branch is about 56 MB. The cause is 30 old snapshot tags (`studio-out-*`, `render-files-*`)
and 21 Releases that hold the finished MP4s and voice-overs of videos #1–#21. All 21 finished videos
are in Google Drive. Deleting those tags and releases is a destructive action that needs the owner's
explicit go-ahead; the rules above apply from video #22 onward.
