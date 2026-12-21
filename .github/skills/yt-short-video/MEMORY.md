# Production memory — yt-short-video

Durable, verified facts from completed runs (video #23, kenapa-harga-naik, 16 December 2026;
video #24, dolar-berapa-rupiah, 17 December 2026 — first full-2D build;
video #25, juice-jacking-bandara, 20 December 2026; video #26, apa-itu-api, 21 December 2026 —
full-2D with the pro-motion art library).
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
- #26 (`apa-itu-api`) knob set for ~300 say-words at `+4%`: lead 0.8, gap 1.0, chapterGap 2.8,
  tail 8.0 → stand-in **155.4 s** (0.335 × 289.6 + 0.8 + 1.0 × 24 + 2.8 × 5 + 8.0) — comfortable
  margin above the 150 s floor even if edge-tts runs a few percent fast. Stand-in builder:
  per-unit duration = 0.335 × `words_of(say)` at `+4%` (0.349 at `+0%`), then mirror vo.py's
  timeline exactly (chapter start = `prev_end + chapterGap/2`, speech at `prev_end + chapterGap`,
  `gap` between sentences, `total = ceil((t + tail) × fps)/fps`, `chapters[-1].end = total`,
  earlier `end = next start`).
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
- Verify locally before dispatch (no audio needed):

  ```bash
  node tools/still.mjs <slug> --diff a,b > /tmp/d.txt   # per-frame diffs of a window
  # then per frame: m = mean of ±8 neighbours (excluding the frame); spike if d > 6m + 2.5
  ```

  Sweep every chapter boundary, every in-chapter view cut, and the calm interiors of all chapters.

## Full-2D topic pattern (video #24 `dolar-berapa-rupiah` = canonical template; #26 `apa-itu-api` = tech/motion layer)

- Copy only `kit.js`, `stage.js`, `look.js` from a 2D precedent — **never** `models.js`,
  `set.js`, or the pro3d/plate path. New file: `art.js`, a library of Canvas-2D hero objects
  (`dollarBill`, `rupiahFan`, `fedBuilding`, …; or `phoneUI`, `serverRack`, `browserWin`,
  `jsonCard`, `dbCyl`, `appTile`, `flowPath`, `hub`, `cloche`, `contractDoc`, `chip`,
  `statusCard`, `chevrons` in `apa-itu-api/art.js`), each `(x, y, s, opts)` + local coordinates,
  plus shared `bg/glow/floorLine/shadow/dust/caps/glyphField` helpers. Chapters stay thin:
  windows (`s0`, `span`, `rise`) + `stage`/`kit` helpers around `art.*`.
- **Engine contract**: `createScenes({ ctx, W, H, vo, G, ev, hud, assets })` (one object);
  chapters are factories `export function cN(K)` → `{ draw(t), over(t) }`; `active(t)` picks the
  chapter, `edge()` dissolves in 0.22 s / out 0.16 s (last chapter fades over the final 0.3 s),
  `camera(t)` = `{ z: 1.03 + 0.01·sin, x: 5·sin, y: 4·cos }` (art needs the 48 px overscan).
  The `import * as cN` + `draw(K, t)` shape is NOT the contract — a stale file read suggested it
  once and it renders nothing.
- **Opening rule**: hero reveals at `CH.cN.start + 0.5` (before the first sentence is spoken);
  flows/lanes only after both endpoint objects are on stage. `wt()` is for beat accents
  (stamps, pops), `s0()` for entrances.
- **pills windows** (stage.pills): `a_i = key_i − 0.1/0.15`, `b_i = a_{i+1} + 0.55`, last
  `b = END − 0.5`. Overlap is safe — `pills()` enforces ≥0.9 s between starts and clamps
  `b_i ≤ a_{i+1} − 0.05`; gaps (no pill on screen) are what look broken.
- **script.json schema**: top level `meta` + `chapters` only; sentence key is `text`
  (vo.py line: `parse_units(s["text"])`); meta = slug/title/channel/voice/rate/fps/lead/gap/
  chapterGap/tail/file. Say-forms `[spoken|shown]` live inside `text`; `wt()` matches the
  normalized `show` token (`norm()` strips non-alphanumerics, so `wt(id,'200')` finds `[dua ratus|200]`).
- **SFX**: chapters emit `K.ev(...)` inside the factory; `assemble.py` auto-adds a `whoosh` at
  every chapter start − 0.3 s (`chapters[1:]`) — a chapter whoosh of its own at `start + 0.15`
  stacks with it (shipped precedent). Kinds: tick/pop/keypop/ding/thud/error/chime/whoosh/click.
- `kit ico()` accepts a fixed icon list — unknown names are not validated at init and break
  (or blank) at render time. Current names (grep the `ico()` if-chain in `kit.js`):
  `ads bang bank battery bell bolt book box bug cable calendar call camera check chip clock cloud
  coin comment crack cross disk door download drop eye file film finger folder game gear globe grid
  hash hospital key lamp laptop layers list lock metal mic moon phone photo plane power ram reset
  rocket search shield signal sim speaker speed sun switch thermo tower trash usb video walk wave
  wifi wrench` (86 names; `apa-itu-api/art.js` appTile/`chip` rely on them).
- Layout zones: art y 300–1360 (bg paints −48 px overscan), title y < 300, pills y 392,
  captions y > 1380. `stage.figure` draws the number over a dark veil so figures may sit on
  art; floor at 1348 keeps them clear of the caption. Every figure/stamp/pill needs a still
  check against the art beneath it (2 collisions found and fixed this way: receipt vs
  figure, scale coins vs stat cards).
- Verification loop before dispatch: (1) `node --check` every file, (2) `still.mjs --events`
  (every `wt` must resolve — throws at init otherwise), (3) contact sheets at each sentence
  start / beat (`--sheet 3 --scale 0.45 --out /tmp/<fresh>`; fresh dir per viewer rule),
  (4) objective `getImageData` zone probes — title/art/caption/watermark ink counts at key
  times (viewer images can be stale/foreign; probes are ground truth), (5) full `--diff`
  sweep in ~8–10 s ranges, concatenate the per-frame values and apply the real scan rule
  `d > 6·m + 2.5` in python → must be 0 (#24: worst margin −1.29; #26: 0 violations across
  4661 frames, max d 6.96 on a chapter dissolve ramp — ramps pass, single-frame jumps don't).
- CI end-to-end for 4849 frames: **7 m 36 s** with 4 shards (scene check + render + QA +
  scan + upload) — much faster than plates. #26 (4661 frames) ~8 min. Folder on Drive is
  `<slug>` with `<slug>.mp4` + `Paket-Video.txt` (26.5 MB for #24, 23.2 MB for #25).
- `package.py` validates youtube.md fields (Judul ≤100, Tag ≤500, hashtag format, forbidden
  words) **before** it looks for the final mp4 — running it locally and getting
  "final … not found" means the text passed the lint.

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

- The file viewer serves **stale** images on re-read — and on #26 one contact-sheet cell even
  showed content from a different timestamp than the file it claimed to be. Write crops/sheets
  to a fresh filename every time, but treat the picture as a hint only: confirm with
  `getImageData` zone probes (ink counts per band) + md5 before acting on what you "see".
- The viewer center-crops very tall images: split a 4×3 contact sheet into quadrants or strips
  no taller than ≈1920 px.
- `read_file` once returned another topic's `scenes.js` when asked for the current one — verify
  any file whose content you will copy or derive code from with `bash cat`/`sed` first.
- The sandbox is re-provisioned without warning: recover with
  `git fetch origin <branch> && git reset --hard FETCH_HEAD` (set upstream with
  `git branch --set-upstream-to=origin/<branch>`; diagnose local/remote drift with
  `git reflog` + `git ls-remote`). Gitignored files such as `vo/` and `out/` survive only if
  still present, and `studio/node_modules` is wiped — `cd studio && npm install` restores it
  (registry.npmjs.org is reachable).
- No audio, no video, no image generation in the sandbox: VO is built only by the runner,
  every visual is drawn with code, and the pipeline never writes WAV.
