# Production memory — yt-short-video

Durable, verified facts from completed runs (video #23, kenapa-harga-naik, 16 December 2026).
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
- Verify locally before dispatch (no audio needed):

  ```bash
  node tools/still.mjs <slug> --diff a,b > /tmp/d.txt   # per-frame diffs of a window
  # then per frame: m = mean of ±8 neighbours (excluding the frame); spike if d > 6m + 2.5
  ```

  Sweep every chapter boundary, every in-chapter view cut, and the calm interiors of all chapters.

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
