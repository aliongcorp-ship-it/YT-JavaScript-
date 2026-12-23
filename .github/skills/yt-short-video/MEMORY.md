# Production memory — yt-short-video

Durable, verified facts from completed runs (video #23, kenapa-harga-naik, 16 December 2026;
video #24, dolar-berapa-rupiah, 17 December 2026 — first full-2D build;
video #25, juice-jacking-bandara, 20 December 2026; video #26, apa-itu-api, 21 December 2026 —
full-2D with the pro-motion art library; video #27, enkripsi-end-to-end, 21 December 2026 —
matte/no-neon detailed art layer, run 50938226900 all-green).
Read before starting a topic; keep it current after every run that cost time. Gotcha-style lessons
also live in `AGENTS.md` → "Lessons that cost time".

## Timing (edge-tts, `id-ID-ArdiNeural`) — measured

- Speech: **0.335 s/word at `+4%`**, **0.349 s/word at `+0%`** (333 words → 111.7 s / 116.1 s).
- Total = `lead + speech + gap×(sentences − chapters) + chapterGap×(chapters − 1) + tail`,
  rounded up to a frame. Video #23 final knobs: lead 0.8, gap 0.95, chapterGap 2.8, tail 7.5,
  rate `+0%` → **158.4 s** (band 150–179 s; aim ≈158 for margin on both sides).
- `vo.py --require 150 179` fails the run **before** rendering. Fix `meta` only —
  `rate / lead / gap / chapterGap / tail` — never re-draft a final script to fix timing.
- Stand-in `vo/vo.json` for local stills (the sandbox cannot run edge-tts): use the committed
  `studio/mkstandin.py` (`python3 mkstandin.py <slug>` from `studio/` — mirrors vo.py: per-unit
  duration = 0.335 × `words(say)` at +4%, chapter start = `(prev_end + t + chapterGap)/2`,
  `gap` between sentences, `total = ceil((t + tail) × fps)/fps`). `vo/` is gitignored, never
  committed. Re-run it after ANY script.json edit and keep ≥ 4 s margin over 150.
- #28 (`cookie-pelacak`) knob set: lead 0.8, gap 1.25, chapterGap 3.0, tail 11.0 → stand-in
  **157.67 s / 4730 frames**. Sentence spans printed by the builder (e.g. c6s3 135.42–138.44,
  `sasaran` at 138.10) are the ground truth for beat anchors — hand estimates were 4 s off.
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
- #27 (`enkripsi-end-to-end`, 30 say-units) knob set: lead 0.8, gap 1.1, chapterGap 2.8,
  tail 10.0 → stand-in **156.40 s / 4692 frames** (first attempt with gap 1.0 / tail 8.0 gave
  only 152.00 s — 2 s above the floor). **Keep ≥ 4 s stand-in margin above 150 before dispatch**;
  fix via `meta` only.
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
- **Matte/no-neon detailed art layer (#27 `enkripsi-end-to-end/art.js`)** — the current best
  copy source when the owner asks for more detailed main objects ("lebih detail, jangan neon"):
  `chatPhone` (live two-sided thread), `chatBubble`, `sealedLetter` (wax seal), `keyDetail`
  (ornate key + tag), `padlock`, `cipherCard` (live scramble + reveal boundary), `eyeBan`,
  `metadataTag`, `shieldPlate`, `serverRack`, `appTile`, `flowPath` (array endpoints + explicit
  `bow`), `netGrid`, `glyphField`, `chevrons`, plus `hx()` — see the color contract below.
  All shadows are `rgba(0,0,0,…)` only; no coloured `shadowBlur`, no glowing text.
- **Purposeful-motion layer (#28 `cookie-pelacak`, owner: "jangan seperti buatan AI")** — copy
  when the owner wants motion that EXPLAINS: `cookieJar` (cookie count via fractional
  `o.cookies`, empties sentence-by-sentence), `ticketStub` (rows deal with `shown` = count ×
  outExpo), `profileCard`, `auctionBoard` (bids race `p` once, winner badge at the spoken word),
  `consentBanner`, `fingerPrint`, `trailCrumbs` (dashes build, erase left→right via `o.gone`),
  `browserWin`+`adCard`+`flowPath`. Anti-slop rules: elements travel their real path, count/rank
  animation is restrained and one-shot, no decorative float/pulse loops. Kit `stamp` rim glow
  replaced with black depth shadow (colored stroke kept).
- **Color contract**: `script.json` accents are `#hex` strings (verified #27/#28: `#5b9cf5`);
  kit stamps/pills/strokes and `K.rgba` all take that hex directly. The old `'r,g,b'` form is
  obsolete. Any kit fn that assigns `ctx.fillStyle = color` directly (e.g. `K.toggle`) silently
  renders nothing/wrong on an invalid value — canvas ignores an invalid fillStyle — so probes
  must check the RENDERED color, not just ink.
- **`stage.row` signature**: `row(K, x, y, w, k, { h, icon, title, sub, color })` — passing an
  options object as the 2nd argument throws `NumberExpected` deep inside `K.card`, and only at
  the times that row is visible (module `node --check`s fine). Render EVERY chapter's probe
  times individually before building sheets (see #27: c6 rows crashed only at t ≥ 130).
- `stage.pills` renders strings as-is — **write pill text UPPERCASE** (kit does not
  `toUpperCase()`).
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
  (every `wt` must resolve — throws at init otherwise), (3) **per-time crash isolation** — render
  each probe time to its own file first (`for t in …; still.mjs --t $t`), because a wrong helper
  call crashes only in the frames that use it; then contact sheets at each sentence start /
  beat (`--sheet 3 --scale 0.45 --out /tmp/<fresh>`; fresh dir per viewer rule),
  (4) objective `getImageData` **region scans** (box → any pixel within tol of the expected
  color; viewer images can be stale/foreign even on a fresh filename — #27: a brand-new sheet
  read returned the previous sheet, probes are ground truth; compute probe boxes from the real
  geometry, e.g. `metadataTag` h = `96 + rows·52 + 26`, not from memory), (5) full `--diff`
  sweep — a single 0–end run exceeds the 900 s bash timeout at ~0.2 s/frame, so run **6
  chapter-aligned segments in parallel** (`… --diff a,b > f.txt &` ×6, `wait`, ~12 min), then
  apply the real scan rule `d > 6·m + 2.5` in python over all files → must be 0 (#26: 0/4661,
  max 6.96; #27: 0/4692, max 6.55 — every top-10 spike is one of the 5 chapter dissolve ramps).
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
- **Before every commit, compare `git log -1 --oneline` with `origin/<branch>`** — a sandbox
  re-clone can leave the local branch on the old base while the remote advanced (#27: local sat
  on `de67854` with the whole #25/#26 content as uncommitted/untracked leftovers while remote
  had `b915b1f`+`c2cbcee`; a commit onto the stale base is then rejected non-fast-forward).
  Recovery that loses nothing: `git fetch origin <branch>` → verify each leftover is byte-identical
  to the remote (`git diff FETCH_HEAD -- <file>` for tracked mods; `git show FETCH_HEAD:<f> |
  cmp - <f>` for untracked topic dirs) → `git checkout --` / `rm -rf` the duplicates →
  `git rebase FETCH_HEAD` → push. Never push before this check. Fast variant when the local
  branch has NO commits past the base (HEAD at base, origin ahead, content only in the
  worktree): `git fetch origin <branch>` then `git reset FETCH_HEAD` (mixed — keeps files);
  `git status` then shows only true deltas (video #28 recovered from `de67854` vs `f99d7ac`).
- Shell precedence trap: `mkdir -p D && a > D/f1 & b > D/f2 &` backgrounds `mkdir && a` as one
  job, so b… open redirects before D exists (video #28 lost 5/6 diff segments). `mkdir -p D`
  first as its own statement, then launch the jobs.

## Delivery

- Drive folder `<slug>` holds exactly `<slug>.mp4` + `Paket-Video.txt`. Verify with the Drive
  connector: `search_files name contains '<slug>'`, `list_files` in the folder, check size +
  `md5Checksum`, read the Paket text (Judul / Deskripsi / Hashtag / Tag only).
- Layout: one folder per slug inside `GOOGLE_DRIVE_FOLDER_ID` (root `12gMQcNPpU7-sENof86B77YXDY0EMPN1G`).
  Find a slug folder with `list_files` q `name = '<slug>' and mimeType =
  'application/vnd.google-apps.folder' and trashed = false` (the slug folder id changes per topic —
  #26 was `1ppGyxI2TSZKUS2dvE7Nc-keiAL7_JgLZ`, #27 is `1hzA6L8Uhh38x95jeQXD40Nv9i5HGzHrk`).
- #27 final: `enkripsi-end-to-end.mp4` 24,806,093 B md5 `2273dea46e8bf7a30aad17ac2bb7a85e`;
  `Paket-Video.txt` 2,500 B md5 `fbe5a23a7428d753b8a9464df16d3216`; Paket content read back
  correct (Judul 66 ch, timestamps 00:00/00:26/00:50/01:14/01:38/02:04 = vo chapter starts).
- #28 final: run `51253928866` all 4 jobs green (4730 frames, 157.67 s); slug folder
  `1XYssbCxtNj-3IHrQClIR4rTYzx9yJgjN`; `cookie-pelacak.mp4` 26,324,007 B md5
  `d923353fd32b372b1d53a8bed58d958b`; `Paket-Video.txt` 2,485 B md5
  `3927ef8bc754691bf0a75fa791afba87`; Paket read back = youtube.md (Judul 47 ch, timestamps
  00:00/00:25/00:51/01:17/01:40/02:05 = chapter starts).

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
