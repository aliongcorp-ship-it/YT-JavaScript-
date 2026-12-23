# AGENTS.md — JavaScript-28

Channel **JavaScript-28** (YouTube Shorts, Indonesian). This repository is educational video-production
automation software: it renders vertical explainer videos entirely from code — script → voice-over →
code-drawn scenes → MP4 → Google Drive. It does no scraping, no spam and no social automation, and it
stores no media. The whole production runs on a GitHub Actions runner.

## Standing rules (set by the channel owner)

### Visual quality

- **Nothing penetrates or overlaps another visual object** — 3D models, props, text, labels, cards, icons.
  Compute clearances for touching props, keep every prop and label inside the frame, put text in clear
  space or on its own solid card, and check the settled frame and a mid-motion frame at full size.
- **3D models must not be defective or badly shaped**: correct proportions, bevelled edges, no holes,
  no stretched parts, no z-fighting, no floating pieces. Look at every plate at full size before using it.
- **Check geometry with numbers, then with a still.** For a live-3D topic
  `node tools/check3d.mjs <slug>` lists, for every visible prop, the props that pass through each
  other, the props cut by an edge of the picture and the props that cover each other in the picture.
  Fix what it lists. An object that enters or leaves the picture during a camera move is not a
  defect; a sliver at the border of a settled shot is. A box is not proof that a prop is visible:
  confirm with a still.
- **Staging rules that keep a repair small**:
  - a small prop that repeats (step token, plaque, card) stands beside the large prop, never in
    front of its base; give it its own place in the picture and widen the shot if the frame has no room;
  - a prop that pops in or out scales to zero and is hidden below 12 % of its size (a speck on the
    desk reads as a defect);
  - when a camera move leaves a subject, slide the neighbouring large prop out with the camera if
    its edge would stay in the picture as a sliver;
  - a cap or lid overlaps the part it covers by a few millimetres, so that no seam shows;
  - a fingertip fades out towards the hand (alpha in its texture) instead of ending in a cut;
  - a screen never shows the same sentence twice.
- **Natural, comfortable-to-the-eye look**: soft key light, muted colours, low bloom and grain. No neon,
  no glowing text, no coloured wash over the set.
- **No full-screen transitions.** A chapter change is a short film dissolve of the picture (the outgoing
  plate stays until the incoming one is fully in). No wipes, shutters, sweeps, bands or flashes.
- **No black lines or bands across the middle of the frame or over words.** Dividers, seams, scrims
  and bars never cut the picture centre and never sit on top of text (owner, 16 December 2026).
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
- **At most 1–2 pushes per large task.** Accumulate and test, then one atomic commit with a
  descriptive semantic message (never "fix", "update", "wip", "test" or "."). No micro-commit chains.
- **`[skip ci]`** on every commit that only changes docs, skill text, memory notes or non-execution config.
- No repeated repository creation, duplication, large forks or deletions. No social automation
  (auto-star, follow, unfollow).
- The repository stays **under 500 MB with no media or large binaries in history** (`.mp4`, `.mov`,
  `.mp3`, `.wav`, raw images, render cache, `node_modules`). Media output and temp cache directories
  are listed in `.gitignore` before `git add`.
- Workflows use least-privilege `permissions`, `timeout-minutes` and `concurrency` with
  cancel-in-progress.
- **The whole production runs inside one GitHub Actions job on one GitHub-hosted runner** (owner's
  decision of 13 December 2026): voice-over → scene check → full-quality 3D render → mix → QA →
  `Paket-Video.txt` → Google Drive upload → deletion of every media file. Nothing is rendered
  anywhere else and no media file is moved anywhere else. The agent may draw single preview stills
  in its own sandbox to check layout (`tools/still.mjs`): they are pictures, not audio or video,
  and they never leave the sandbox.
- **The chat agent writes text only**: script, scene code, `youtube.md`, configuration. It starts the
  workflow and reads its result. **Its sandbox never renders, receives, stores or sends audio or
  video**, and it never uploads to Drive.
- **No GitHub Releases, no release tags, no automatic source archives, no workflow artifacts, no
  video or media in the repository or on Releases pages** (from video #22 onward). The runner writes
  nothing to the repository.
- Keep `README.md` clear and informative: the project is legitimate educational video-production
  automation software.

### Delivery

- Every finished video goes to **Google Drive in its own folder** named `<slug>` inside the Drive
  folder `GOOGLE_DRIVE_FOLDER_ID`; that folder holds exactly two files: `<slug>.mp4` and
  `Paket-Video.txt`.
- `Paket-Video.txt` contains **only Judul, Deskripsi, Hashtag and Tag**, clearly separated — no
  production notes, script outline, duration summary, loudness report or other text.
- The runner uploads as a Google account (repository secrets `GOOGLE_OAUTH_CLIENT_ID`,
  `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REFRESH_TOKEN` and `GOOGLE_DRIVE_FOLDER_ID`), replaces
  a file of the same name instead of duplicating it, and **verifies** every upload (size and
  `md5Checksum` against the local file). Only after a verified upload does it delete the media on
  the runner. A failed upload fails the run.
- A service account (`GOOGLE_SERVICE_ACCOUNT_JSON`) is still accepted, but only for a folder in a
  shared drive: a service account has no Drive storage, so it cannot create a file in a My Drive
  folder however that folder is shared.
- The agent does not upload, download or open media. It reports the step conclusions of the run and
  the metadata of the two Drive files (name, size, `md5Checksum`, duration, 1080×1920); the text of
  `Paket-Video.txt` can be read through the Drive connector. Dropbox is not used.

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

1. **Script** (agent, text) — `studio/topics/<slug>/script.json`: `meta` (`slug`, `title`, `voice`,
   `rate`, `fps`, `lead`, `gap`, `chapterGap`, `tail`, `file`) and `chapters` (`id`,
   `title: [line1, line2]`, `accent`, `sentences: [{ id, label, text }]`). In `text`,
   `[spoken|display]` sets how a token is spoken versus shown (`[delapan koma lima|8,5]`); `^` starts a
   superscript in captions. Six chapters, 25–35 sentences, about 300–350 spoken words; open with the
   surprise in the first sentence. Speech is about 0.35 s per word (measured on video #23:
   0.335 s at `+4%`, 0.349 s at `+0%`); fine-tune the total with `meta.rate / lead / gap /
   chapterGap / tail`, never by re-drafting a final script. Keep the total inside
   2:30–2:59 (aim ≈158 s for margin), because the runner refuses a voice-over outside 150–179 s
   before it renders anything.
2. **Scenes** (agent, text) — `scenes.js`, `kit.js`, `look.js`, `models.js`, `set.js`, `stage.js`,
   `c1.js … cN.js` (see "Rendering model" below). The code holds no absolute times: it asks `vo.json`
   at run time (`s0(id)`, `K.wt(id, word, nth)`), so it is written against the sentence ids and the
   caption words of `script.json`.
3. **Package text** (agent, text) — `studio/topics/<slug>/youtube.md` with the four sections
   `## Judul`, `## Deskripsi`, `## Hashtag`, `## Tag`.
4. **Run** (the agent starts it, the runner does everything):
   ```bash
   tools/net.sh git push origin <branch>
   tools/net.sh gh workflow run studio.yml --ref <branch> -f topic=<slug> -f shards=4
   tools/net.sh gh run watch <run-id> --exit-status --interval 30
   ```
   One job on one runner: Drive preflight → voice-over → scene check → smoke test → plates → render
   shards → assemble → QA → scan → package → upload → job summary → cleanup. A plate topic takes
   about 10 minutes (#22: 9 min, 4 shards); a live-3D topic takes about 2 hours (#23: 2 h 3 min with
   16 shards, 2 h 2 min of it in the render step). More than 4 shards have not been shown to be
   faster, so 4 (the default) is the recommendation.
   `gh run watch` can exit 0 while the run is still going (#23: after 22 minutes): confirm the end
   with `gh run view <run-id> --json status,conclusion`.
5. **Read the result** (agent, text) — the step conclusions are readable through the API:
   ```bash
   tools/net.sh gh run view <run-id> --json jobs --jq '.jobs[0] | {conclusion, steps: [.steps[] | {name, conclusion}]}'
   ```
   The job summary is written to the run page, but the API returns no summary for a successful run
   (`gh api <check-run-url> --jq .output.summary` is null), so read the steps. A failed step writes
   its reason into an annotation:
   ```bash
   tools/net.sh gh api repos/aliongcorp-ship-it/YT-JavaScript-/actions/runs/<run-id>/jobs --jq '.jobs[0].check_run_url'
   tools/net.sh gh api <check-run-url>/annotations --jq '.[] | {path, message}'
   ```
   The two deliverables are then verified in the Drive folder with the Google Drive connector. The
   agent cannot see the picture: the owner reviews the video in Drive.
6. **Remember** — add anything that cost time to "Lessons" below and commit the topic sources
   (no media, no voice-over).

### What the workflow needs from the owner (one-time)

- `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, `GOOGLE_OAUTH_REFRESH_TOKEN`: an OAuth 2.0
  client of a Google Cloud project with the Drive API enabled, and the refresh token from a one-time
  authorization by the account that owns the Drive folder (scope `https://www.googleapis.com/auth/drive`).
  The runner uploads as that account, so the files are owned by a person who has storage. The refresh
  token of an app that is still in "Testing" expires after 7 days: publish the app, or authorize again
  when the preflight reports `invalid_grant`.
- `GOOGLE_DRIVE_FOLDER_ID`: the id of the Drive folder that receives the per-video folders (the part
  after `/folders/` in its address). That account needs Editor on the folder.
- Alternative for a Google Workspace account: `GOOGLE_SERVICE_ACCOUNT_JSON`, the JSON key of a service
  account that is **Content manager** of a shared drive, with `GOOGLE_DRIVE_FOLDER_ID` pointing to a
  folder inside that shared drive. A service account cannot write to a My Drive folder.
- All of these are repository secrets (Settings → Secrets and variables → Actions). They are never
  printed, and the folder id never appears in a log.

## Rendering model: live 3D, plates or full 2D

The software rasteriser in `studio/web/engine/pro3d.js` (PBR shading, soft shadows, AO, depth of field,
2x2 supersampling) needs 6–8 s per 1080×1920 frame. A topic uses it in one of three ways.

- **Live 3D** (videos #20, #21): every frame is rendered in 3D and filmed with the bezier
  camera rig (`web/engine/rig.js`, keys `{ t, look, yaw, pitch, dist, fov, focus, blur, ease }`). The
  topic's `kit.js` runs the 3D layer, `set.js` and `stage.js` build the set in code, `scenes.js`
  returns `{ draw, overlay, camera, K, ST }`. The renderer splits the frames into shards that render
  in parallel.
- **Plates** (videos #22, #23): the 3D set is rendered once per composition as a still **plate**, the frame
  plus a margin of 108 px on every side (1296×2136), so a 2D camera can push in without softening.
  Plates are cached in `studio/out/plates/<slug>/` and keyed by the source hash
  (`web/engine/plates.js`). The 2D scene draws the plate, moves a slow 2D camera over it
  (`scenes.camera(t)`) and animates overlays; object motion is a short series of plates.
- **Full 2D** (owner, 16 December 2026): every visual is drawn with Canvas 2D each frame — no
  `pro3d`, no plates. `scenes.js` exposes `draw / overlay / camera / K`; each chapter draws its own
  detailed illustration (background, hero objects, motion) and cross-dissolves at the chapter edges.
  The `kit.js` / `stage.js` overlay stack (pills, figures, cards) is 2D already and is reused
  unchanged; older 2D precedents: `nol-koma-satu`, `cas-hp-100w`.
- All three modes: `engine.js` composes backdrop → stage camera → `scenes.draw(t)` → `fx.drawWipe` (no-op in
  new topics) → lens stack → HUD → `scenes.overlay(t)`. The renderer is the Node canvas backend
  (`@napi-rs/canvas`); no browser is involved.

Checklist for the human review: hero object complete and well proportioned · nothing intersects ·
props inside the frame · soft key light with a rim light · contact shadow and AO on · depth of field
on macro shots · the title area (y < 300) and the caption area (y > 1380) left calm.

## Layout

| Path | Purpose |
| --- | --- |
| `studio/topics/<slug>/` | One folder per video: `script.json`, scene code, `youtube.md`. |
| `studio/pipeline/` | `vo.py` (voice-over), `render.mjs` (renderer), `assemble.py` (audio mix + mux), `qa.py` (quality gate), `package.py` (Paket-Video.txt), `drive_upload.py` (Google Drive upload + verification), `summary.py` (job summary), `build.py` (smoke, render, assemble, QA, scan, package, cleanup), `bootstrap.mjs`. |
| `studio/web/engine/` | `gfx.js` (drawing toolkit), `hud.js` (title, captions, labels), `fx.js`, `engine.js`, `plates.js`, `pro3d.js` (3D rasteriser), `r3d.js`, `rig.js`. |
| `studio/tools/` | `step.sh` (one workflow step: log + annotation on failure), `still.mjs` (preview stills, contact sheets, `--events`, `--diff`; runs in the sandbox too), `check3d.mjs` (pass-through, frame edges, picture overlap of the props of a live-3D topic), `probe.mjs`, `scan.mjs` (one-frame jumps), `net.sh` (paced GitHub access). |
| `studio/research/` | Candidate topics with their classification. |
| `.github/workflows/studio.yml` | The whole production in one job on one GitHub-hosted runner. |
| `video/` | v1 pipeline of video #1. Reference only; do not extend. |

## Commands

The agent's commands:

```bash
cd studio
npm ci                                             # once per sandbox, for the still tool
tools/net.sh git push origin <branch>
tools/net.sh gh workflow run studio.yml --ref <branch> -f topic=<slug> -f shards=4
tools/net.sh gh run watch <run-id> --exit-status --interval 30
tools/net.sh gh run view <run-id> --json status,conclusion
tools/net.sh gh run view <run-id> --json jobs --jq '.jobs[0] | {conclusion, steps: [.steps[] | {name, conclusion}]}'
node --check topics/<slug>/scenes.js              # syntax only; nothing is drawn
node tools/still.mjs <slug> --t 1,5,9 --out /tmp/stills   # preview stills; needs topics/<slug>/vo/vo.json
node tools/still.mjs <slug> --diff 24.2,25.2      # frame-to-frame differences of a short window
node tools/check3d.mjs <slug>                     # props that pass through each other, are cut by the frame or cover each other
```

Use 4 shards (the workflow default) for both kinds of topic; 16 shards were used for #23 and were not
shown to be faster. The still tool runs in the agent's sandbox as well as on the runner; it draws
pictures with the Node canvas backend and never writes audio or video. `render.mjs` and `build.py`
run only on the GitHub Actions runner:
`node pipeline/render.mjs --topic <slug> --mode full --shard 0 --shards 4`,
`python pipeline/build.py --topic <slug> --shards 4`, `python pipeline/build.py --topic <slug> --clean`.

## Lessons that cost time

- `K.wt(id, word, nth)` throws when the word is not in that sentence, and it matches the caption form
  (`show`), not the spoken form. The caption words come from `script.json` (`[spoken|shown]` → the
  shown form). List them before writing a scene:
  ```bash
  python3 - <<'EOF'
  import json, re
  v = json.load(open('topics/<slug>/script.json'))
  for c in v['chapters']:
      for s in c['sentences']:
          print(s['id'], ' '.join((m.group(1).split('|')[-1] if m.group(1) else m.group(2)) for m in re.finditer(r'\[([^\[\]]+)\]|(\S+)', s['text'])))
  EOF
  ```
- `assemble.py` raises on an unknown sound kind (`pop, keypop, tick, ding, thud, error, chime, whoosh,
  click`). List the kinds before the run: `grep -ho "K.ev('[a-z]*'" c*.js | sort | uniq -c`.
- The agent can run `node --check` and the still tool, not the renderer. A helper that reads `t`
  outside `draw(t)` throws only in the frames that call it, so a few stills do not prove the whole
  video: the runner draws every 45th frame (smoke test) before the long render and reports the first
  error in an annotation.
- The still tool needs `topics/<slug>/vo/vo.json`, and the sandbox has no numpy for `vo.py`: write a
  stand-in `vo.json` with the sentences of `script.json` for layout checks. `vo/` is gitignored and
  never committed; the runner builds the real voice-over.
- Check framing with numbers, not by eye: print the screen box of every visible prop at a few times
  and look for a box that leaves the frame (x < 40 or x > 1040) or reaches the caption area
  (y > 1380). A box does not prove that the prop is visible; confirm with a still.
- An effect that grows from a prop is drawn in front of whatever stands in its way: keep its radius
  below the distance to the neighbouring prop. The speaker's ripple stays under 0.8 for that reason.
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
- `gh workflow run` checks out the branch: the workflow file, `script.json`, the scenes and
  `youtube.md` must be pushed first, or the run fails at the input check or the scene check.
  Always dispatch with `--ref <branch>`: without it the run builds **main**, and a topic that exists
  only on the branch dies at the input check ("Unknown topic … not on this branch").
- The agent's sandbox cannot download Actions logs or artifacts (`gh run view --log` ends with `EOF`).
  A step's reason is only visible when the workflow writes it into an annotation (`tools/step.sh`),
  and the result of a run is read from the step conclusions (the API returns no job summary for a
  successful run).
- `gh run watch --exit-status` is not a reliable end signal: it exited 0 after 22 minutes while #23
  was still rendering. Ask `gh run view <run-id> --json status,conclusion` every few minutes and
  trust only `completed`. A live-3D run takes about 2 hours, so do not start a second one meanwhile.
- A heredoc in a workflow `run` block starts on the line after the command: a failure branch written
  between `<<'PY'` and `PY` is swallowed and the step dies with a shell syntax error (exit 2). Put the
  branch after the terminator.
- No media may enter the chat sandbox, and none can: the sandbox preview answers HTTP 403 without an
  `e2b-traffic-access-token` header and the repository is public, so a relay from the runner into the
  sandbox is impossible. The whole production therefore stays on the runner.
- `drive.file` is not enough for a service account: it cannot see a folder it did not create (404).
  `drive_upload.py` uses the `drive` scope and proves write access with a create-and-delete probe
  before the render starts.
- `pro3d.js` `_shade`: the branch for mip-mapped textures sampled the texture but did not use it, so
  a surface with `tex(..., { mips: true })` kept the base colour (fixed 15 December 2026, video #23).
  After a change in the shading code, render one close-up of a textured prop.
- `vo.py --require 150 179` stops the run before the render when the narration is outside 2:30–2:59.
  Change the script or `meta.gap` / `meta.chapterGap` / `meta.tail`.
- A 1080×1920 render with grain reached 107 MB at CRF 18. The final encode uses CRF 20 and `qa.py`
  fails above 100 MB.
- The agent's sandbox is re-provisioned without warning. Recover with
  `tools/net.sh git fetch origin <branch> && git reset --mixed origin/<branch>`. Files under `/tmp`,
  `node_modules/` and gitignored paths are gone then; `npm ci` restores the modules.
- A full-2D `scenes.js` must match the engine call exactly: `createScenes({ ctx, W, H, vo, G, ev,
  hud, assets })` (one object), chapter modules are factories `export function cN(K)` returning
  `{ draw(t), over(t) }`, and `active(t)` + `edge()` do the per-chapter film dissolve. The shape
  `import * as cN` with `draw(K, t)` never renders — a stale file read once suggested it (#26).
  Verify any file you copy logic from with `bash cat`/`sed` before writing derived code; `read_file`
  has returned another topic's content once.
- Never let a chapter open on an empty stage: start the hero at `CH.cN.start + 0.5` (before the
  first sentence's words), and reveal a flow/lane only after both endpoint objects are on stage
  (#26 `apa-itu-api` c2 and c3 played 4–5 s of narration over bare backdrop until fixed).
- `script.json` top level is `meta` + `chapters` only, and each sentence key is `text`
  (vo.py reads `s["text"]`; `say` is derived). Meta carries slug/title/channel/voice/rate/fps/
  lead/gap/chapterGap/tail/file — `vo.py` exits on any other schema.
- The file viewer can serve stale or foreign image content even on a fresh filename: validate
  stills with objective `getImageData` zone probes (title / art / caption / watermark ink counts)
  plus md5, and only then trust what the picture appears to show (#26: one contact-sheet cell
  displayed another timestamp's content).
- `new THREE.LatheGeometry([r, z] arrays)` is invisible in this Raster (it reads `.x/.y`; plain
  arrays give NaN geometry) and `THREE.SphereGeometry` renders as scattered shards. Round things
  are built with pro3d `lathe(circleProfile(r))` (scale the profile with `.map(([r,z]) => [r, z*k])`
  for ovals) — proven solid for tomatoes, eggs, baguettes (video #23). API facts in `MEMORY.md`.
- A frame-jump spike (`tools/scan.mjs`: `d[f] > 6 × mean(±8 neighbours) + 2.5`) in a 2–3 frame
  window means an element whose alpha saturates (`clamp(k × 2.2..3)`) inside an `outExpo` rise and
  compresses its out-fade into `dout/3` frames. Fix: single-element alphas → `clamp(k)`, `span`
  `dout` 0.45 (video #23: the NYAWA stamp at the c6 view cut). Verify locally with
  `still.mjs --diff a,b` over every chapter boundary and view cut before dispatching — recipe in
  `MEMORY.md`.
- The `vo.py --require 150 179` gate cost a failed run on video #23 (137.7 s < 150 with the
  script's original knobs). Target ≈158 s: 0.35 s/word × ~330 words ≈ 116 s of speech, then set
  `meta.lead / gap / chapterGap / tail` so the total lands mid-band — calibration in `MEMORY.md`.
- Dispatching without `--ref <branch>` builds main (run 49851756241: "Unknown topic … not on this
  branch"). The checkout follows the dispatch ref; always pass it for a branch-only topic.
- The file viewer serves stale images on re-read and center-crops very tall ones: write each crop
  or contact sheet to a fresh filename before reading it, and split sheets into quadrants
  (≤ ≈1920 px tall) — three stills were misread on video #23 before this was noticed.
- Tying an element's entrance to `K.wt(id, lastWord)` leaves the frame empty for the whole first
  part of the sentence (video #24 c5: the history chart stayed blank until its sentence's final
  word). Entrances anchor at `s0(sentence) ± pad`; keep `wt` for beat-synced accents only.
- The Drive preflight probe can fail to delete with `HTTP 409 Conflict` even though the same
  account deletes fine on every other run (video #24, run 49950898287). The run then dies before
  the voice-over. Recovery: connector `search_files name contains '.studio-preflight'` →
  `trash_file` the orphan → re-dispatch; the probe name embeds the run id, so the retry is clean.
- Canvas ignores an invalid `fillStyle`, so a kit helper that assigns a color directly
  (`K.toggle(…, color, …)`) silently draws nothing/wrong when passed the `'r,g,b'` accent string
  from `script.json` (video #27: the auto-lock switch rendered bone instead of purple). Art code
  converts accents with its local `hx()`; raw kit color params get `A.hx(acc)`. Always probe the
  rendered color of such an element, not just "is there ink".
- A wrong helper call can be time-scoped: `stage.row` called with an options object as its 2nd
  argument `node --check`s fine and renders every early frame, then throws `NumberExpected` in
  `K.card` only at the times the row is on screen (video #27: first failure at t = 130 of 156).
  Render each planned probe time to its own still BEFORE building contact sheets — one sheet
  command otherwise dies with no frame output and no obvious culprit.
- A push rejected as non-fast-forward after `git commit` usually means the sandbox branch sat on
  an old base while the origin branch advanced (video #27: local `de67854`, origin `c2cbcee`,
  with #25/#26 content lying around as untracked files). Do not force-push or re-commit blindly:
  `git fetch origin <branch>`, prove every local leftover equals the remote copy
  (`git diff FETCH_HEAD` / `git show FETCH_HEAD:<f> | cmp - <f>`), discard the duplicates, then
  `git rebase FETCH_HEAD` and push. Check `git log -1` against the remote BEFORE committing next time.
- The full-video `still.mjs --diff 0,end` sweep exceeds the 900 s command timeout (~0.2 s/frame
  over 4692 frames) and prints nothing until the loop ends. Run ~6 chapter-aligned `--diff a,b`
  segments as parallel background jobs into files, `wait`, then apply `d > 6·mean(±8) + 2.5` in
  python over the concatenated values (video #27: 0 violations; every top-10 spike was a chapter
  dissolve ramp of 6.0–6.55, which passes because its neighbours ramp with it). But write
  `mkdir -p D` as its own statement first: `mkdir -p D && a > D/f1 & b > D/f2 &` backgrounds the
  whole `mkdir && a` chain by shell precedence, so b… open their redirects before D exists
  (video #28: 5 of 6 diff segments died with "No such file or directory").
- `K.prog(t, t0, t1)` takes the **absolute end time** as its 3rd argument (`rise = (t,t0,d) =>
  outExpo(prog(t, t0, t0 + d))`), never a duration. Passing a duration makes `(t−t0)/(dur−t0)`
  negative → clamped to 0 → the element silently never appears while every gate, `node --check`
  and `--events` still passes (video #28: ticket rows, profile rows and the trail sweep were all
  dead until the probes caught them). When something with `k = 1` is missing, print the computed
  `prog` arguments before suspecting the art helper; use `prog(t, t0, t0 + dur)`.
- Objective probes must test what the pixels actually are: text drawn at 0.5–0.55 alpha over a
  dark panel blends to ~128–140 grey (fails `r > 195`), and fixed-hue fills fail absolute ranges
  (accent `#5b9cf5` has r = 91, g = 156 — fails both `r < 90` and `g < 110`). Prefer hue
  relationships (`b > r + 70`, `r > g + 45`) and calibrate the min count. When a probe returns 0
  for something a sheet appears to show, scan a WIDE region and print the bbox first — the box
  geometry derived from source math is usually off, not the render (video #28: the auction box
  started 60 px below the bars; the "trail still present at t = 140" sheet reading was simply
  wrong — the probe said 0 amber px).
- Single-line copy inside a card must be width-checked against `cardW − textStartX − 2×pad`:
  shorten the sentence first, then drop the font (video #28: a 57-char consent-banner body at
  `w*0.036` touched the right border; 44 chars at `w*0.032` leaves a 70 px margin). Verify with a
  right-edge band probe (≤ 40 ink px) — a text-touching-border defect is invisible in a 0.42-scale
  sheet. Same class of fix for an ad card: headline on its own line, CTA left + short sub right on
  one shared baseline (stacking sub under the headline collided with a bottom-anchored CTA).
- Kit `stamp` drew its rim with `shadowColor = accent; shadowBlur = 26` — a colored glow around
  a prop, i.e. neon-adjacent. The rim now uses a black depth shadow (`rgba(0,0,0,0.6)`, blur 18,
  offsetY 4) and keeps only the stroke colored (video #28). Audit any copied `kit.js` for this
  pattern when the owner restates "jangan neon".
- When local HEAD sits at the branch BASE while origin has advanced and all content lives only in
  the working tree (sandbox re-provision), recover WITHOUT touching file contents:
  `git fetch origin <branch>` then `git reset FETCH_HEAD` (mixed reset keeps the worktree) —
  `git status` immediately shows only the true deltas; add/commit/push from there (video #28:
  recovered `de67854`-based checkout holding #27 content + #28 work against origin `f99d7ac`).
- To debug "why did this word-driven element miss time t", replicate `mkstandin.py`'s unit math
  in a throwaway python one-liner (per-unit `0.335 × words(say)`, spread proportionally inside the
  sentence) and print every unit's start — the `wt` anchor alone hides sentence spans (video #28:
  `sasaran` landed at 138.10, four seconds off the hand estimate).

## Repository size

GitHub reports the repository at 57 MB (`size` 57,168 KB on 14 December 2026). The 21 Releases and
the snapshot tags that held the finished MP4s and voice-overs of videos #1–#21 were deleted with the
owner's go-ahead; four small tags remain. All finished videos are in Google Drive.
