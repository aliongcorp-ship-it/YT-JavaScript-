# Production memory — yt-short-video

Durable, verified facts from completed runs (video #23, kenapa-harga-naik, 16 December 2026;
video #24, dolar-berapa-rupiah, 17 December 2026 — first full-2D build; video #25,
streaming-tanpa-download, 28 December 2026 — full 2D at 60 fps, 10,077 frames).
Read before starting a topic; keep it current after every run that cost time. Gotcha-style lessons
also live in `AGENTS.md` → "Lessons that cost time".

## Timing (edge-tts, `id-ID-ArdiNeural`) — measured

- Speech: **0.335 s/word at `+4%`**, **0.349 s/word at `+0%`** (333 words → 111.7 s / 116.1 s).
- Total = `lead + speech + gap×(sentences − chapters) + chapterGap×(chapters − 1) + tail`,
  rounded up to a frame. Video #23 final knobs: lead 0.8, gap 0.95, chapterGap 2.8, tail 7.5,
  rate `+0%` → **158.4 s** (band 150–179 s; aim ≈158 for margin on both sides).
- `vo.py --require 150 179` fails the run **before** rendering. Fix `meta` only —
  `rate / lead / gap / chapterGap / tail` — never re-draft a final script to fix timing.
- Stand-in `vo/vo.json` for local stills (the sandbox cannot run edge-tts): per-sentence
  duration = 0.349 × unit count, timeline mirroring vo.py (`t = lead`; chapter start =
  `(prev_end + t + chapterGap)/2`; `t += chapterGap`; between sentences `t += gap`;
  `total = ceil((t + tail) × fps)/fps`). `vo/` is gitignored, never committed.
- Chapter windows shift whenever meta changes — never hardcode times. Everything derives from
  `vo.json` at run time via `s0(id)` and `K.wt(id, word)`.
- Formula re-verified on #24: 345 say-words at `+4%` with the same knobs (lead 0.8, gap 0.95,
  chapterGap 2.8, tail 7.5) → **161.6 s** (0.335 × 345 + 0.8 + 0.95 × 25 + 2.8 × 5 + 7.5).
- **Technical text is slower than prose.** #25 (`streaming-tanpa-download`, 354 say-words of
  codec/CDN jargon) measured **0.3806 s/word at `+4%`** (134.73 s of speech), not 0.335 — the
  0.335 calibration came from prose. A jargon-heavy topic budgeted at 0.335 fails
  `vo.py --require` before rendering (the first #25 attempt measured 184.53 s). Knobs for #25:
  gap 0.65, chapterGap 2.3, tail 4.0 → **167.95 s** (2:47.95).
- **Anchor entrances at `s0(sentence) ± pad`, never at `K.wt(last word)`** — a chart whose
  reveal was tied to the sentence's last word sat on an empty frame for the first two seconds
  of its sentence (#24 c5). `wt` is for beat-synced accents (marks, stamps), `s0` for entrances.
- Elements are sentence-scoped (`span`): to screenshot one, find its window first with
  `node tools/still.mjs <slug> --events` (dumps every `K.ev` with times; pops/ticks mark the beats).

## Frame-jump scan (`tools/scan.mjs`) — rule and the fix pattern

- Fails **only** on spikes: `d[f] > 6 × mean(neighbours ±8) + 2.5` (90×160 gray, mean abs
  frame diff). The "isolated changes to review" list never fails.
- Spike class = large element + `outExpo` rise + `clamp(k × 2.2..3)` alpha: opacity saturates
  in 1–2 frames on the way in, and the visible out-fade compresses into the last `dout/3`
  frames. Observed on #23: c6 stamp in 8.03 / out 6.17 against calm 0.35 neighbours.
- Fix (topic-local `kit.js` / `stage.js`): single-element alphas → `clamp(k)`; `span` `dout`
  0.45. Keep `clamp(k×N)` only inside staggered/cascade helpers where `N` staggers items.
- **Spike class 2 = an unbalanced `ctx.save()`/`ctx.restore()` in a drawing helper.** A per-cell
  restore after a marker closed the *outer* alpha save, so every cell after the first drew at
  alpha 1; the group stayed at full opacity until `k` hit 0 and then vanished in one frame
  (#25 `frameGrid`: 2.78 against 0.01 neighbours at t=105.533 s, identical across three runs
  because it was scene code, not the HUD). Fix: balance the saves. Quick static check — count
  `ctx.save()` vs `ctx.restore()` per top-level function; a mismatch is a bug (conditionals can
  hide a real imbalance, so confirm with `--diff`).
- **Spike class 3 = a hard caption swap.** Two caption chunks that swap in the same frame read as
  a one-frame pop on a still shot. `web/engine/hud.js` now cross-dissolves: the outgoing chunk
  starts fading 0.16 s before the next appears. When adding a field to a chunk test `== null`,
  not `=== undefined` — `prog(t, null, …)` clamps to 1 and silently draws the chunk at alpha 0
  (#25: sentence-final captions were invisible for two runs before the check was fixed).
- Verify locally before dispatch (no audio needed):

  ```bash
  node tools/still.mjs <slug> --diff a,b > /tmp/d.txt   # per-frame diffs of a window
  # then per frame: m = mean of ±8 neighbours (excluding the frame); spike if d > 6m + 2.5
  ```

  Sweep every chapter boundary, every in-chapter view cut, and the calm interiors of all chapters.

## Full-2D topic pattern (video #24, `dolar-berapa-rupiah`)

- Copy only `kit.js`, `stage.js`, `look.js` from a 2D precedent — **never** `models.js`,
  `set.js`, or the pro3d/plate path. New file: `art.js`, a library of Canvas-2D hero objects
  (`dollarBill`, `rupiahFan`, `fedBuilding`, `staircase`, `basket`, `receipt`, `house`,
  `historyChart`, `balanceScale`), each `(x, y, s, opts)` + local coordinates. Chapters stay
  thin: windows (`s0`, `span`, `rise`) + `stage`/`kit` helpers around `art.*`.
- Layout zones: art y 300–1360 (bg paints −48 px overscan), title y < 300, pills y 392,
  captions y > 1380. `stage.figure` draws the number over a dark veil so figures may sit on
  art; floor at 1348 keeps them clear of the caption. Every figure/stamp/pill needs a still
  check against the art beneath it (2 collisions found and fixed this way: receipt vs
  figure, scale coins vs stat cards).
- `kit ico()` accepts a fixed icon list — unknown names are not validated at init and break
  (or blank) at render time. Grep the `ico()` call sites in `kit.js` for the current names.
- Verification loop before dispatch: (1) `node --check` every file, (2) `still.mjs --events`
  (every `wt` must resolve — throws at init otherwise), (3) contact sheets at each sentence
  start / beat (`--sheet 3 --scale 0.45 --out /tmp/<fresh>`; fresh dir per viewer rule),
  (4) full `--diff` sweep in ~8 s ranges (21 ranges for 162 s), concatenate the per-frame
  values and apply the real scan rule `d > 6·m + 2.5` in python → must be 0 (#24: worst
  margin −1.29; 2D motion has big headroom).
- #25 split the art library by family: `art.js` (hero objects), `art2.js` (instruments:
  `frameGrid`, `sizeCompare`, `regionMap`, `qualityLadder`, `serverRack`, `playerCard`) and
  `art3.js` (small shared primitives: `segmentQueue`, `latencyRuler`, `note`, `qualityCompare`).
  Chapters stay a list of `s0`/`span`/`rise` windows plus calls into those files.
- CI end-to-end for 4,849 frames: **7 m 36 s** with 4 shards (scene check + render + QA +
  scan + upload) — much faster than plates. #25 at 10,077 frames (60 fps) took **~13 min** with
  the same 4 shards. Folder on Drive is `<slug>` with `<slug>.mp4` + `Paket-Video.txt`
  (26.5 MB for #24 and #25).

## Geometry / Raster gotchas (`pro3d.js`)

- `cyl(r,h,seg,r2)` and `lathe([r,z]…)` revolve around **+Z**: `rotation.x = -π/2` makes a part
  vertical, `rotation.y = π/2` lies it along X, leans via `set(-π/2, 0, lean, 'ZYX')`. `cyl`'s
  cap (z = +h/2) uses `r2`, the base uses `r`.
- `new THREE.LatheGeometry(plainArrays)` is **invisible** (it reads `.x/.y`, plain arrays give
  NaN), and `THREE.SphereGeometry` renders as scattered shards in this Raster. Build round
  things with pro3d `lathe(circleProfile(r))` — scale the profile with
  `.map(([r,z]) => [r, z*k])` for ovals. Proven solid (tomatoes, eggs, baguette).
- `mat({ tex: mipsOf(...) })` crashes at `pro3d.js:1146`. Mips are floor-only:
  `mat({ floor:{}, double:true })` then `mesh.material.floor = { …, mipsOf(cv, px) }`.
- Verified `mat` keys: `color, rough, metal, env, nrm, nrmK, nrmScale, rgh, bump, coat,
  fresnel, glow, floor, aniso, brush, double, emissive, alpha, tex`. (`unlit` and
  `normal:{canvas}` are ignored dead keys.)
- `Raster`: `new Raster(PW, PH, 2)`; `setCamera(orbitPos(look, yaw, pitch, dist), look, fov)`;
  `lights({key, fill, rim, sky, gnd})`; `.softboxes = [{n,c,a,b,ha,hb,col}]`; `.rimK`;
  `render(root, {floorY, shadow, blur, reflectBlur, ao, aoRadius, dof:{focus,strength,max},
  spots, sm, vol})`; `blit(ctx, {alpha:1})`.
- Portrait framing at fov 30: frame width ≈ **0.301 × distance** (hero d28 ≈ 8.4 units wide).
- Plates auto-invalidate: `sourceHash(topic)` covers every topic `.js/.json` plus the engine and
  `bootstrap.mjs`/`render.mjs`, so editing models or camera cfg rebuilds the plates — no manual
  cache delete is needed (verified: an edit rebuilt `macro.rgba` seconds later).

## Workflow / GitHub

- `gh workflow run studio.yml` **without `--ref` builds main**: the checkout follows the dispatch
  ref, so a topic that exists only on the working branch dies at the input check
  ("Unknown topic … not on this branch"). Always `--ref <branch>`.
- Actions log downloads end with `EOF` from the sandbox (`results-receiver.actions.githubusercontent.com`
  and `*.blob.core.windows.net` are not allowed hosts). Read failures from step conclusions +
  annotations instead:
  `tools/net.sh gh run view <id> --json jobs --jq '.jobs[0] | {conclusion, steps: […]}'`, then
  `tools/net.sh gh api <check_run_url>/annotations --jq '.[] | {path, message}'`.
- `gh run watch --exit-status` has returned 0 while a run was still going; confirm the end with
  `gh run view <id> --json status,conclusion` (trust only `completed` + conclusion `success`).
- Drive preflight can fail with `HTTP 409 Conflict` on the delete of the write probe (file
  created, delete refused — #24 run 49950898287, one-off). Recovery: connector `search_files
  name contains '.studio-preflight'`, `trash_file` the orphan, re-dispatch — the probe name
  embeds the run id, so a new run never collides.
- **A runner-only timing bug is reproducible locally.** The runner's `vo.json` cannot be
  downloaded, but the scan annotation names the frame. Print the real chapter/sentence
  boundaries once as an `::error` annotation from `build.py` (delete the block afterwards),
  rebuild a stand-in `vo.json` with those exact boundaries and even unit distribution, and the
  chapter-edge pop reproduces at the same frame. #25: the runner's 105.533 s jump reproduced
  locally as 2.82 s at frame 6332 and the cause (the `frameGrid` restore) was found in minutes.
- Every git/gh call goes through `studio/tools/net.sh` (≥ 6 s apart, no parallel calls).
- Docs / skill / memory commits carry `[skip ci]`.

## Delivery

- Drive folder `<slug>` holds exactly `<slug>.mp4` + `Paket-Video.txt`. Verify with the Drive
  connector: `search_files name contains '<slug>'`, `list_files` in the folder, check size +
  `md5Checksum`, read the Paket text (Judul / Deskripsi / Hashtag / Tag only).

## Caption sync

- Captions are karaoke units from `vo.json` (dark box, current word yellow, accent pill per
  sentence). `K.wt(id, word)` matches the **display** form (`[spoken|shown]` → shown). List the
  caption words before coding scenes (snippet in `AGENTS.md`).
- `units_exact=False` in the vo log only means edge-tts word boundaries did not map 1:1 onto the
  units; bounds are clamped (`max(b, a+0.06)`) and captions stay in sync. Prefer simple tokens —
  no punctuation inside `[spoken|shown]` that would split differently.

## Sandbox environment (Arena)

- The file viewer serves **stale** images on re-read: write crops/sheets to a fresh filename
  every time before reading them.
- The viewer center-crops very tall images: split a 4×3 contact sheet into quadrants or strips
  no taller than ≈1920 px.
- The sandbox is re-provisioned without warning: recover with
  `git fetch origin <branch> && git reset --hard origin/<branch>` (gitignored files such as
  `vo/` and `out/` survive only if still present), then `npm ci` in `studio/`.
- No audio, no video, no image generation in the sandbox: VO is built only by the runner,
  every visual is drawn with code, and the pipeline never writes WAV.
