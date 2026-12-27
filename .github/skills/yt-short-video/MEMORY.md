# Production memory — yt-short-video

Durable, verified facts from completed runs (video #23, kenapa-harga-naik, 16 December 2026;
video #24, dolar-berapa-rupiah, 17 December 2026 — first full-2D build).
Read before starting a topic; keep it current after every run that cost time. Gotcha-style lessons
also live in `AGENTS.md` → "Lessons that cost time".

## Motion engine (23 December 2026)

- Owner asked for top-level motion graphics, detailed hero objects, structured facts, and to persist
  every upgrade in skill and memory. Use `studio/motion/` (see `MOTION-ENGINE.md`).
- `studio.yml -f preview=true` returns stills in about 2 minutes; full runs for 75-80 s at 60 fps took
  8 to 14 minutes including queueing.
- Two previews on one commit used to share check-run names; names now carry the topic.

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
- CI end-to-end for 4849 frames: **7 m 36 s** with 4 shards (scene check + render + QA +
  scan + upload) — much faster than plates. Folder on Drive is `<slug>` with
  `<slug>.mp4` + `Paket-Video.txt` (26.5 MB for #24).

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

- The file viewer serves **stale** images on re-read: write crops/sheets to a fresh filename
  every time before reading them.
- The viewer center-crops very tall images: split a 4×3 contact sheet into quadrants or strips
  no taller than ≈1920 px.
- The sandbox is re-provisioned without warning: recover with
  `git fetch origin <branch> && git reset --hard origin/<branch>` (gitignored files such as
  `vo/` and `out/` survive only if still present), then `npm ci` in `studio/`.
- No audio, no video, no image generation in the sandbox: VO is built only by the runner,
  every visual is drawn with code, and the pipeline never writes WAV.

## 2026-12-23: flat editorial style (owner request, supersedes the 3D/glow look for new shorts)
- Duration above 2:30 and at most 2:59. 1080x1920 at 60 fps only.
- No duration bar, chapter counter or other progress indicator.
- Earth: photographic, textured, flat 2D (never 3D). Motion graphics: simple, professional, no neon.
- Sound effects: real recordings only (no synthesized effects). Keep the caption look unchanged.
- Implementation: `studio/motion/{editorial,earth,flat}.mjs`, `studio/tools/fetch_assets.sh`, `"sfx": "recorded"` in
  script.json. Reference topic: `studio/topics/internet-satelit/`. Full run took about 12.5 minutes.

## 2026-12-23: visuals follow the topic (owner request)
- The owner asked that visuals not stay the same: each chapter must look like what is being said, so viewers do not get bored.
- `studio/topics/cara-kerja-qris/render.mjs` is the reference: one world per chapter (stall, blueprint, poster, table top, receipt, route map, burst, evidence board, real map, notebook), own palette, and per-chapter `themes` (header ink and transition).

## 2026-12-24: voice-over like the owner's reference video (owner request and choice)
- The owner wants the narrator of the Drive video "CPI - Naysi" (id in `meta.convert.ref`), produced by the pipeline and not with chat voice tools.
- Chosen by the owner from samples: `en-US-BrianMultilingualNeural` plus tone-colour conversion (`studio/pipeline/voice_convert.py`). Use `"voice"` and `"convert"` exactly as in `studio/topics/cara-kerja-noise-cancelling/script.json`.
- The preview run also runs speech recognition over the narration (`studio/tools/vo_check.py`); read its annotations before the full run.
- The voice print lives in Drive folder `contoh-suara`; never commit it or the reference audio (public repository).

## 2026-12-24: native-accent voice clone and pro motion (owner request, supersedes the Brian + conversion voice)
- The owner rejected Brian + tone conversion: unclear, words mispronounced, not an Indonesian accent. Do not use it for new videos.
- New shorts: `meta.voice: "voxcpm"`, `meta.clone.ref: "1BnhFxc_VoviNabTF-cuechrwziJXiZud"`, no `convert`. VoxCPM2 clones the reference narrator natively in Indonesian (`studio/pipeline/voice_clone.py`, `voice_job.py`, jobs `voice-prepare` and `voice` in `studio.yml`).
- CPU synthesis is about 30x real time: 6 parallel shards; accepted sentences are cached in Drive `cache-voxcpm`, so a re-run is cheap. Each sentence is checked by speech recognition and retried (up to 6 takes).
- Historical note (superseded for the current APK/deleted-files productions by the 2026-12-26 rule below): earlier voice-lab experiments used phonetic spellings such as `[es es de|SSD]` and `[ha pe|HP]`. Current production narration must read the display text as written and use identity `say = show`; read the "Voice <id>" and "Narration" annotations before the full run.
- Prompt audio stays in Drive (`contoh-suara`); the repository is public.
- Motion standard for new shorts: `studio/motion/pro.mjs` (spring entrances, virtual camera, kinetic text, callouts, layered depth, detailed objects: phone, SD card, SIM, PCB, cloud). Reference: `studio/topics/ke-mana-file-yang-dihapus/render.mjs`. Check contact sheets for overlaps and a dense still run for runtime errors before pushing.
- Owner standing rule: after every improvement, update these skill and memory files and push them.
- The voice runners (16 GB) run out of memory without extra swap (the `voice` job adds 16 GB). ASR slips seen: "rak", "HP modern" at a sentence edge; reword rather than accept.

## 2026-12-24: lessons from `apk-undangan-penipuan` (170.25 s, delivered)
- Put punctuation inside spoken-spelling brackets: `[a pe ka.|APK.]`. `[a pe ka|APK].` shows "APK ." with a stray space in captions.
- `Heard <id>` annotations compare against the spoken spelling, so sentences with `[say|show]` score low even when correct. Read the heard text; the `Narration | lowest word match` line is the gate.
- A voice shard can die ("runner lost communication"): `gh run rerun <id> --failed` keeps the other shards and the Drive sentence cache.
- Drive preflight can fail with HTTP 409 when deleting its probe: rerun failed jobs, then trash `.studio-preflight-<run>` with the Drive connector.
- Keep the camera zoom at 1.08 or less when a phone or title sits near the top, otherwise they overlap. Check that chips do not cover numbers or labels.

## 2026-12-24: historical slower VO and pronunciation review (superseded 2026-12-26)
- The owner asked for the APK and deleted-files shorts to be slower and for words such as WhatsApp to be pronounced correctly. Use `meta.tempo` for VoxCPM: `0.95` means about 5% slower, `0.96` about 4% slower. It is included in the VO hash, so changing it rebuilds the narration rather than reusing the old audio.
- Explicit tempo does not disable the duration check. Adjust `lead`, `gap`, `chapterGap`, and `tail` together; the runner still rejects a total outside 150–179 seconds. The two revised topics use tempo `0.95` (APK) and `0.96` (deleted files), with shorter pauses to leave room for the slower speech.
- Separate difficult letter sequences with commas in the spoken form when the model merges them: `[o, te, pe|OTP]`, `[o, je, ka|OJK,]`, `[ha, pe|HP]`. Keep the display form after `|` unchanged. ASR can normalize a wrong pronunciation to the expected word, so read the heard text and ask the owner to listen rather than trusting a high score alone.

## 2026-12-25: historical final slower revisions and MP4 checks (superseded 2026-12-26)
- Final full runs: APK `51802799547` at `meta.tempo: 0.95`, **178.43 s**; deleted-files `51864700595` at `meta.tempo: 0.96`, **178.67 s**. Both passed the 150–179 s gate. `Check the final narration (MP4)` ran large-v3 on the rendered mix before upload; Drive upload then verified size and MD5.
- APK MP4 large-v3 heard APK as E-P-K, WhatsApp, OTP, OJK, and Wi-Fi correctly. Deleted-files MP4 large-v3 heard HP in `e1`, `e6`, `g4`, `h4`, `i1`, and `i5`, plus TRIM, SIM letters, and iPhone correctly. `i3` cache heard `.keluar`; the final mix ASR heard `.ke, lu, ar` (syllable-separated), so retain the owner listening review rather than treating a score alone as proof.
- Final deleted-files spoken forms: `g4=[ha, pe|HP]`, `i1=[ha, pe,|HP,]`, `i3=[ke, lu, ar|Keluar]`; `e6` remains `[ha, pei|HP.]`. Voice-lab rejected `ha, pei` for `g4`/`i1` (H/PI), `ke, luar` (ke luar), and `ke-luar` (bad transcript). APK `[e, pe, ka|APK]` and `[o, te, pe|OTP]` remain verified.
- `studio/tools/vo_check.py` supports `--audio` and `--model large-v3`; `--report-annotation` splits the complete per-sentence JSON report into chunks below GitHub's 4096-character annotation limit. `studio.yml -f check_drive=true` downloads the existing Drive MP4 and checks it without rendering or uploading.
- Both final durations are close to the upper bound. Do not add pauses or lengthen spoken forms without remeasuring the VO and final MP4.

## 2026-12-26: normal VO correction (owner request; current production standard)
- The owner selected **Normalkan semuanya** for both Shorts: normal speed, natural ordinary pronunciation, and no artificial phonetic spelling for HP or other words. Commit `ed015bb` sets `meta.tempo: 1.0` in both scripts and makes every bracketed form identity `say = show` (33 forms total). Display/caption text is unchanged; the forbidden forms `ha, pei`, `ha, pe`, `ke, lu, ar`, `wotsap`, `es em es`, and `gu gul` are absent.
- Final production runs: deleted-files `51884351465` rendered **167.00 s** at tempo **1.000**; APK `51890876928` rendered **163.48 s** at tempo **1.000**. Both are inside the required 150–179 s band. The pre-upload checks read the actual rendered MP4 with large-v3: deleted-files average **0.976**, 1 of 51 sentences flagged; APK average **0.984**, 0 of 49 flagged. All six HP sentences in deleted-files (`e1`, `e6`, `g4`, `h4`, `i1`, `i5`) had score 1.0; TRIM, SIM, and iPhone were also recognized correctly.
- Drive verification runs downloaded the delivered MP4s and repeated large-v3 checks without rendering or uploading: deleted-files `51893000113` (**167.00 s**, average **0.976**, 1 flagged) and APK `51893002386` (**163.48 s**, average **0.986**, 0 flagged). These are MP4 checks, not cached/preview scores or workflow-status-only acceptance.
- Current Drive artifacts (the files were replaced in their existing folders): deleted-files folder `1DQNuy99Q4VHqCreT1eu1E-J1NiuOC0Ex`, MP4 `18KpdqsLtmixypvurD9rFE5mD7qKXqIJU` (**36,281,714 bytes**, MD5 `5a61e0159a81b5e3c657c8e33280d4b0`), package `1S6BFysSIUV7FUiyDa6VP6UTjZZ9FSRDS` (**1,334 bytes**, MD5 `11931c448a6579cee012a81b2585b626`). APK folder `1ck2o52ozK-ppoweGVo1RPWIYtZcA5LG6`, MP4 `1YE8ng_Q2yv7rpsIeyV63xWY2IoUERneK` (**28,959,249 bytes**, MD5 `5b2b8f1f705eaadde197d9129fbfd499`), package `1FFtAX7xODf8Ynh7UflegqRbp62bRT8-k` (**1,351 bytes**, MD5 `f9e3ceb8e30f3aa303a1be9ae85db2a8`). Each folder contains exactly the MP4 and `Paket-Video.txt`; both package texts were read and contain Judul, Deskripsi, Hashtag, and Tag. Package bytes are unchanged because this correction only changed narration, but the packages were uploaded again with the new videos.
- The deleted-files preview run `51876589636` lost runner communication on voice shards 3 and 5. `gh run rerun 51876589636 --failed` retained the successful shards and Drive sentence cache, then completed. This is the recovery pattern to use; do not treat the first failed run as a script error.
- ASR heard text remains a listening aid, not proof that a human approved the narration. In particular, deleted-files `d3` was transcribed as “Google Photo” rather than “Google Foto”, and APK `h5` uses the ordinary word “hape” while ASR transcribed “HP”; do not “fix” either by restoring a phonetic spelling. The final human listening review should use the delivered Drive MP4 links before owner acceptance.

## Self-contained editorial dissolve QA (Hirudo topic)
- A topic-local `render.mjs` using `editorial.mjs` can crossfade two different layouts even when each
  individual scene looks correct at its sentence end. Check frames at `chapter.start + 0.05/0.12/0.21/0.41`
  as well as the ordinary still sweep.
- Fade scene content out before the outgoing chapter ends and in after the incoming chapter starts.
  A small, identical neutral bridge mark (the Hirudo renderer uses a JS circle) can prevent an empty
  frame during the short dissolve; remove it before the main illustration enters. Do not let old and
  new headings, phones, cards, or captions occupy the same space.
- Punctuation belongs inside identity brackets (`[SMS.|SMS.]`, `[Google Play Protect,|Google Play Protect,]`).
  A bracket followed by an outside comma/period creates a separate caption unit and a visible space.
- Local layout QA for `hirudo-aplikasi-bank` covered 30 sentence-end stills, 86 additional frames, and
  exact chapter boundaries. These stills are layout evidence only; the runner's real VoxCPM timeline,
  finished-MP4 `qa.py`/`scan.mjs`, rendered MP4 ASR, and Drive verification remain the acceptance gates.
  The self-contained workflow now runs the finished-MP4 QA before packaging and upload; the chat sandbox
  never downloads or opens the video. Music fades must stay below the 0.5 s silence-QA window;
  `qa.py` now prints `silencedetect` timestamps when a fade or gap needs correction.
- 2026-12-23 bridge v4 local QA (stand-in VO): offscreen opaque plate (pre 0.48 s, full at
  start−0.24 s, hold 0.42 s, post 0.30 s); bridge heading fades in over the first 0.08 s of the
  opaque window, incoming layout over the remaining 0.16 s; outgoing chapter chrome label ends its
  fade at plate-full (`chromeOut` 0.24/0.24, opt-in, default unchanged for other topics). 60 fps diff
  per boundary window: spikes = 0 at all five boundaries (max 4.50 at 48.75); all seven internal
  `stateSwap`s sequential with no overlap (c4 max 3.60 at the midpoint switch). 632-still coarse
  sweep and 79-tile contact sheets clean. Local evidence only — finished-MP4 runner QA still pending
  owner approval to commit/push/produce.
- Caption-highlight pops fail `scan.mjs` spikes in static scenes: when the highlighted word changed
  caption line, the underline bar/glow teleported and word colour swapped in one frame. Fixed in
  `editorial.mjs` `captions()` (commit `381b5cd`): word colour/shadow/offset ease over 0.12 s,
  line-change bar+glow crossfade, same-line glide uses smoothstep not expo. Verify with the scan
  rule itself (`d > 6*mean(±8f) + 2.5`) on consecutive 60 fps stills — per-window medians miss it.
  Run `52128069971` failed on exactly this; local PNG reproduction found the 3 spikes in ch6 captions.
- Hirudo delivered 2026-12-27: run `52135208859` on `381b5cd` success (finished-MP4 QA incl. scan and
  silence gates pass; ASR large-v3 average 0.976, flagged 0; duration 169.27 s). Drive folder
  `1JvTGNncek9EWSGT5fGNIHeJy9p34--2p` contains exactly `hirudo-aplikasi-bank.mp4`
  (`1F0Z_X4mH5CI7MELqsKRJH9QSYyH6NQ1b`, 43,096,601 bytes) and `Paket-Video.txt`
  (`1qsJTHma1dy24ZrVv_ebpCNPjMfkpF2QJ`, 1,751 bytes; Judul/Deskripsi/Hashtag/Tag verified by read-back).
  Note: an older same-name folder from 2026-12-26 (`1Rxl6nMAvxVsB2MbYKF5hKLgJoHewWDGC`, MP4 47,832,965
  bytes) still exists in Drive — cleanup is the owner's call.
