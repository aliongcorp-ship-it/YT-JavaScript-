# AGENTS.md — JavaScript-28

Channel **JavaScript-28** (YouTube Shorts, Indonesian). This repository renders vertical explainer
videos entirely from code: script → persisted voice-over → code-drawn scenes → MP4 → release.

## Standing rules (set by the channel owner)

- **No generated or downloaded images.** Every visual is drawn with code (Canvas 2D). Textures are procedural.
- **Audio deliverables are final formats only** (MP3 for the voice-over, AAC inside the MP4). The pipeline never writes a WAV file.
- **Voice-over:** male, Indonesian, `id-ID-ArdiNeural` (edge-tts), rate `+4%`. It must stay clearly audible: speech ≥ 12 dB above music (QA enforces it).
- **Every video:** `2:30 < duration ≤ 2:59`, 1080×1920, full frame. 30 fps by default; 60 fps when the request asks for it (`meta.fps: 60` in `script.json`, `-f shards=32`). No white bars at the top, bottom or sides (QA samples frames).
- **Visual identity:** full-bleed 3D frame (no header or footer panels), two-line chapter title top-left (white, then accent), karaoke captions in a dark box with the current word in yellow, one accent pill label per sentence, `JavaScript-28` watermark. **No UI clutter:** no page numbers, no chapter counter, no progress bar, no viewfinder brackets.
- **2D text is locked.** Type only fades in and out (opacity, about 0.3 s). No scale pops, slides, shakes or springs on text, and its position never moves; motion belongs to the 3D scene.
- **One set per video.** Every topic builds its own 3D environment, backdrop and colour palette (`set.js`, `look.js`) that fit its subject. Never reuse another topic's stage; only the phone model (`models.js` / `props.js`) is shared.
- **PBR and studio lighting.** Metal/rough GGX shading, glass with Fresnel and clearcoat, emissive light sources, a rim light, screen-space ambient occlusion, soft contact shadows on the support plane and a planar reflection.
- **Real 3D FX.** Particles and volumetrics are depth-tested 3D sprites and ray-marched light inside the rasteriser, never 2D overlays drawn on top.
- **Cinematic camera rig.** Every shot is a trajectory from `rig.js` with cubic-bezier easing (slow orbit, dolly, macro close-up) and carries a focus distance and an aperture; macro shots use shallow depth of field with bokeh.
- **Look: product film, not neon.** Bloom, grain and chromatic aberration stay low and props stay muted; the chapter colour is an accent on type, never a wash over the set.
- **One timing source.** Captions, animations and sound effects are driven by `vo.json`, which is generated together with the voice-over.
- **Persist the voice-over.** Once it is final, `studio/topics/<slug>/vo/` (MP3 + JSON) is committed and reused on every later run; it is only rebuilt when the spoken text, voice or pacing changes.
- **Delivery.** After a render: upload to Google Drive and hand over title, description, hashtags and tags as one package. After a re-render, check the new upload's `md5Checksum` against the local file, then move the superseded MP4 to the Drive trash (`trash_file`) so the folder does not hold two files with the same name.

## Layout

| Path | Purpose |
| --- | --- |
| `studio/` | Current pipeline (v2). One folder per topic under `studio/topics/<slug>/`. |
| `studio/pipeline/` | `vo.py` (voice-over), `render.mjs` (headless Chrome), `assemble.py` (audio mix + mux), `qa.py` (quality gate). |
| `studio/web/engine/` | Reusable engine: `gfx.js` (drawing toolkit), `hud.js` (title, captions, labels), `fx.js` (backdrop, wipes, grain), `engine.js`, `main.js`. |
| `studio/tools/still.mjs` | Local stills and contact sheets without a browser (`@napi-rs/canvas`). |
| `video/` | v1 pipeline used for video #1. Keep for reference; do not extend. |
| `.github/workflows/studio.yml` | `workflow_dispatch` with modes `vo`, `preview`, `stills`, `full`. |

## Commands (validated)

```bash
# local stills / contact sheet (fast iteration, no browser)
cd studio && PUPPETEER_SKIP_DOWNLOAD=1 npm install
node tools/still.mjs <slug> --t 1.2,9.3,13.2 --sheet 3 --scale 0.4 --out /tmp/stills
node tools/still.mjs <slug> --events --out /tmp/studio_out          # SFX event list
node tools/still.mjs <slug> --diff 70.0,71.0                         # frame-to-frame diff of a range (in-process)

# pipeline pieces (need ffmpeg; python needs numpy + imageio-ffmpeg, edge-tts, gTTS)
python studio/pipeline/vo.py --topic <slug>
node studio/pipeline/render.mjs --topic <slug> --mode preview|stills|full --shard 0 --shards 1 [--frames 1,2,3]
python studio/pipeline/assemble.py --topic <slug> --mode preview|stills|full [--audio-only]
python studio/pipeline/qa.py --topic <slug> --mode preview|stills|full

# GitHub Actions (the real renderer)
gh workflow run studio.yml --ref <branch> -f topic=<slug> -f mode=full -f shards=8   # 32 shards for 60 fps
gh run watch <run-id> --exit-status
git fetch origin tag studio-out-<run-id>          # output snapshot (mp4, vo.json, qa.json)
FFMPEG=<ffmpeg> node tools/scan.mjs <file.mp4> --shards 32   # one-frame jumps in the finished file
```

Release assets live on the tag `studio-<slug>` (the mp4 is downloaded from there with `gh release download`).
The tag `studio-out-<run-id>` holds the JSON reports and the mp4 itself when it is under 90 MB (a larger one
is split into 45 MB parts with a manifest), so it is the way to get the output when artifact downloads fail.

## Adding a topic

1. `studio/topics/<slug>/script.json`: `meta` (`slug`, `title`, `voice`, `rate`, `fps`, `lead`, `gap`, `chapterGap`, `tail`, `file`) and `chapters` (`id`, `title: [line1, line2]`, `accent`, `sentences: [{id, label, text}]`).
   In `text`, `[spoken|display]` sets how a token is spoken versus shown (`[Nol koma satu|0.1]`). `^` starts a superscript in captions (`10^-17`).
2. Run mode `vo`. Check the printed duration; adjust `gap`, `chapterGap`, `tail` or the script until it is inside 2:30–2:59. Commit the VO.
3. Write `scenes.js`, `kit.js`, `set.js` and `c1.js … cN.js` for the 3D & cinematography standard above.
   Copy the structure of the newest finished topic: `studio/topics/hp-3-4-juta/` (30 fps, a showroom bench
   with seven zones; models in `models.js`, stage helpers in `stage.js`, its own HUD and stage effects in
   `look.js`) or `studio/topics/sinyal-hilang-di-lift/` (30 fps, a dark stage with zones, `look.js` as well).
   The older ones are organised differently: `studio/topics/baterai-hp-kembung/` and
   `studio/topics/hp-kena-air/` keep models in `props.js` (re-exported by `models.js`) and the stage in
   `hero.js` (`ST.begin({ phone, glass, … })` shows a group unless its flag is `false`, `ST.screen(name, ui)`
   sets the phone screen, `ST.at(part, x, y, z)` maps a point on a part to the screen);
   `studio/topics/cas-hp-semalaman/` is the 60 fps one. Every chapter module is
   `cN(K, ST)` returning `{ draw(t), over(t) }`, `over()` is drawn after the HUD (use it for anything in the
   bottom scrim, y 1330–1500), and `kit.js` is `createKit({ ctx, W, H, vo, G, ev, hud, assets })`.
   Timing: `s0(id)` for a sentence, `K.wt(id, word, nth)` for the moment a word is spoken, `ev(type, t)` for
   sound effects (`pop`, `keypop`, `tick`, `ding`, `thud`, `error`, `chime`, `whoosh`, `click`).
   Engine v5 (shared by every topic): `gfx.js` adds `spring, shake, count, trace, card, gauge, beam, dust,
   bloom, chroma, grade`; `fx.js` is `createFx(...)` → `{ drawBackdrop, drawWipe, drawBrackets, drawPost,
   pulseAt }` (neutral sweep, one dark chapter wipe with a hairline edge, restrained lens stack:
   bloom 0.14 above 0.82, chromatic aberration 0.45, grade 0.45, vignette, grain 0.04); `hud.js` is
   `createHud(...)` → `{ draw, accentAt, chunks, labels }` with a thin progress bar. `draw3d` defaults to
   bloom 0.22 above 0.82 and a floor reflection of 0.3; pass `floor: { reflect }` for read-outs under a model.
   `pro3d.js` `mat()` takes `fresnel` (0..1: the rim and the reflections stay visible on a see-through body, for
   glass and water) and a mesh can set `userData.shadow` (0..1) so a transparent prop casts a lighter shadow.
4. `preview` → `stills` → `full`. QA must be green before delivery. The preview is the first real-browser
   check (about 6 minutes, one frame every 2 s); the full render takes 25–80 minutes with 8 shards at 30 fps
   (video #13, 4,888 frames: about 50 minutes; video #12, 4,654 frames: about 80 minutes; the 25-minute figure
   is from an older, lighter topic),
   about 15 minutes with 32 shards at 30 fps (5,231 frames, same older topic) and about 30 minutes at 60 fps.

## 3D & cinematography standard

The renderer is `studio/web/engine/pro3d.js` (software rasteriser, 2x2 supersampling). Every new topic
switches the full stack on; older topics keep their look because the options default to off.

```js
r3d.render(root, {
  floorY: 0, shadow: 0.6, blur: 5, reflectBlur: 2,   // soft projected shadow + planar reflection on the support plane
  ao: 0.9, aoRadius: 0.7,                           // screen-space ambient occlusion (depth pre-pass)
  dof: { focus: 9.5, strength: 120, max: 18 },      // thin-lens depth of field with bokeh; strength 0 = off
  fog: { color: [r, g, b], density: 0.02, height: 3, falloff: 1 },   // height fog
  spots: [{ pos, dir, cos0, cos1, col, range }],     // spot lights: direct light + volumetric cone
  vol: { density: 1, anisotropy: 0.5, time: t, noise: 0.5 },         // ray-marched in-scattering, shadow-mapped
  sprites: [{ p: [x, y, z], r, col: [r, g, b], a, add }],            // depth-tested 3D particles
});
```

Camera: `import { createRig, bezier, MOVE } from '../../web/engine/rig.js'`. Keys are orbit parameters
`{ t, look, yaw, pitch, dist, fov, focus, blur, ease }`; `focus` is a distance or a world point and `ease`
is a cubic-bezier `[x1, y1, x2, y2]`. `createRig(keys, { flow: true })` passes through the keys on one eased
spline (a slow orbit over a whole shot). `cam(t)` returns `{ pos, target, fov, dof }`.

Checklist for a new topic:

- [ ] new environment in `set.js` and palette in `look.js`; no stage code copied from another topic
- [ ] every prop has a PBR material (`metal`, `rough`, `env`, `coat`, `bump`); glass is `alpha` + `fresnel` + `coat`; lamps are emissive meshes
- [ ] key, fill and rim light, plus a spot with `vol` when the set has a lamp or a window
- [ ] `ao`, `dof` and `sprites` switched on in `draw3d`; the support plane shows a contact shadow
- [ ] every shot is a rig trajectory with cubic-bezier easing, with at least one macro (bokeh) and one slow orbit
- [ ] HUD has no page number, chapter counter or progress bar; text fades only

## Lessons that cost time

- `gh workflow run` on a new branch returns 404 until the workflow file exists on that branch; push first.
- The `vo` job pushes to the branch whenever `vo.json` changes (for example after editing labels). Always `git pull --rebase origin <branch>` before pushing, and cancel a run that was started from a commit you are about to replace.
- A placeholder guarded by `if (k <= 0)` never appeared because `outBack(0)` is a tiny positive number. `pop()` in `gfx.js` now returns exact `0`; keep that guard when editing easings.
- The font subset has no `≠` or `≈`. `drawText`, `textWidth` and `pill` draw them as vector strokes; never call `ctx.fillText` with them.
- A plain 48 kHz limiter leaves true peaks. The mix is oversampled to 192 kHz before `alimiter` so −14 LUFS lands with TP ≈ −2.4 dBTP.
- Do not leave cards empty while the narrator talks: show ghost text or an early element. Give a payoff that lands at the end of a sentence an `endT`, and keep the last block on screen with `hold: true`.
- `0.1 + 0.2` facts used on screen are verified in Node; re-check any new number with `node -e` before putting it in a scene.
- A 1080×1920 render with grain reached 107 MB at CRF 18, over the 100 MB limit of GitHub and the Drive connector. The final encode uses CRF 20 and `qa.py` fails above 100 MB.
- The render job can fail after the mp4 is built (snapshot or release step). Read the reason from the check-run annotations: `gh api /repos/<owner>/<repo>/check-runs/<job-id>/annotations`; job logs are not always downloadable.
- `reuse_run=<run-id>` re-runs only the assemble job from an earlier render. It needs `actions: read` and `actions/download-artifact` with `run-id`; `gh run download` was unreliable in the runner.
- `K.wt(id, word, nth)` **throws** when the word is not in that sentence, so a `?? fallback` never runs. List the words of a sentence before using it:
  `python3 -c "import json;v=json.load(open('topics/<slug>/vo/vo.json'));[print(s['id'],' '.join('%s@%.2f'%(u['show'],u['s']) for u in s['units'])) for c in v['chapters'] for s in c['sentences']]"` (from `studio/`).
- `spring`, `shake` and `count` are `gfx.js` helpers (`G.count`), not kit methods. `G.burst` accepts only `n, life, r, s, seed`. InterTight has no `→` (tofu box): use plain words, `K.arrow`, or JetBrains Mono.
- Scene state carries over between shots: `ST.begin()` hides groups but does not reset positions or the phone screen. Set positions in every shot, and call `setScreen` in every shot that shows the phone, otherwise `still.mjs` and the first frame of a shard differ from the sequential render.
- `still.mjs` jumps straight to a time; the preview and full renders play through. When a still disagrees with the preview, look for state left by an earlier shot before changing the scene.
- `still.mjs --sheet` only writes the sheet, and a sheet is too small to judge overlaps. Render single frames (`--t 104.6`) and crop them before accepting a layout.
- Python patch scripts that `assert` on exact text abort on a whitespace mismatch and write nothing. Check for `ok` in the output before assuming a patch landed.
- `git pull --rebase` refuses to run with unstaged engine changes: `git stash push <files>` → pull → `git stash pop`.
- 60 fps (`meta.fps: 60`) touches every stage: `qa.py` hard-coded 30, `vo.py` did not rewrite `fps`/`frames` when only `meta.fps` changed, and `assemble.py` sorted `seg_*.mp4` as text so `seg_10` came before `seg_2`. All three are fixed. Render time and file size roughly double, and the encoder caps the bitrate so the mp4 stays under 100 MB. 16 shards took 59 min of wall time for 9,779 frames because one scene was slow; 32 shards took 26 min (20 jobs run at once, the rest queue). Use `-f shards=32` for 60 fps and scan the splices afterwards.
- `K.wt(id, word)` needs the full caption unit: pass `4,2 V`, `30 °C`, `80 %`, `300–500`, not `4,2`.
- White props under bloom blow out to pure white. Lower albedo, env and coat for chargers, cables, bedding and table tops.
- The default floor reflection is too strong for read-outs under a model: pass `floor: { r0, r1, reflect: 0.14 }`.
- Text drawn in `draw()` is painted over by the 3D layer. Put labels that sit on or under a model in `over()`.
- A callout that crosses a model edge looks sloppy: anchor it on the part's edge (`ST.at(part, -0.5, 0.12, 0)`), put the text in empty space, and pass `right: false` to left-align it at the label point.
- Moving props must clear the label line (y ≈ 372) and the title. Check the settled frame, not only a mid-motion one.
- Preview sheets are 1440×1920 with 12 cells of 360×640 and the time label in the bottom-right corner of each cell. Crop a cell before judging an overlap.
- Stills and contact sheets cannot show a one-frame pop. Scan the finished mp4 with `tools/scan.mjs` before delivery (exit 1 on a jump; the review list holds designed pops such as words and stamps). Most review entries are caption-unit swaps, which change the caption band (y > 1500) only: compare the caption and stage bands of the two frames before calling one a defect. `still.mjs --diff a,b` renders every frame in-process, so keep the range to about a second.
- A state switch at a shot boundary pops in one frame: a camera picked with `t >= X ? … : …`, or a value written as `if (t < B0) wave; else settled`. Keep one continuous function across the boundary and ease over about a second.
- The phone's graphite sheet, charging coil and vapor chamber sit in front of the cell. Hide `L.graph` and `L.vc` together with `L.back` when the cell is pulled out, otherwise it pops through them.
- A section kicker and the caption label must change together: the HUD label switches at `s0(id) + 0.05`, so start the kicker there too.
- A headline under a model must clear the model's base, not only its top: check the settled frame at full size.
- Commit `release-notes.md` before starting the full render. The assemble job checks out the run's head commit, and `gh release create --notes-file` fails on a missing file, so the run ends with exit 1 after the mp4 is already built. The release step now falls back to generated notes and prints gh's error as an annotation.
- Objects that pass through each other are the first thing a viewer notices. Compute clearances when props are placed: a phone under a pillow needs the pillow hinged on its far edge with its underside above the phone; a plug wider than a lying phone must stop outside the edge, in line with the phone's axis; a cable crossing a mattress edge must clear the mattress top and stay in front of the fold. Check the settled frame and one mid-motion frame at full size.
- A prop can be cut by the frame edge without touching the centre of the shot (a phone at x = −0.95 with the camera 12.6 away). Check both side edges on the settled frame.
- The 3D layer paints over text drawn before it, so a headline placed on a model must be drawn after `K.draw3d` in the same shot. `over()` is only needed for the bottom scrim.
- Ions lined up along the view axis merge into blobs; stagger them in depth and raise the sphere resolution. A stretched bright pull tab reads as a white bar under the phone.
- A count-up centred on the current string jitters as digits are added: measure the final string and right-align.
- Two layouts that overlap during a cross-fade read as a glitch: end one shot's fade at the boundary and start the next there. A frame that is empty between the headline and the first item reads as a hole: land the first row with the headline, or start the counter on the first frame of the shot.
- A stretched `scale.y` on a thin tab, a cable with 44 segments and a 1.06 overlap, and flat saturated fabrics were all visible at full size. Render the changed scene at 1080×1920 and look at it before the long render.
- A stage group is shown unless its flag is explicitly `false`: `ST.begin({ board: true })` still shows the phone. Write `ST.begin({ phone: false, board: true })`.
- Run `node --check <file>` after every patch. A syntax error makes a still run produce no frames, and the reason disappears when the output is piped through `tail`: print the full stderr.
- A name exported by both `K` and `ST` (the chapter table `CH` and a stage charger `CH`) is a `SyntaxError` as soon as both are destructured. Alias one of them.
- Helpers that come from `gfx.js` are on `G`, not on `K` (`G.mixHex`, `G.glow`, `G.pop`, `G.hash`, `G.count`, `G.burst`). A missing `K.<name>` only fails at draw time, in the frame that uses it.
- `assemble.py` raises on an unknown sound kind, so a typo in `K.ev('…')` fails the whole render after every shard is done. List the kinds before the full render: `grep -ho "K.ev('[a-z]*'" c*.js | sort | uniq -c`.
- `callout()` keeps its sub-label under the title and only left-aligns it with `right: false`; there is no left-side or above variant. Place the label point so the whole block clears the model and the frame edge, and read the frame at full size: a label that looks fine on a contact sheet can run off the edge.
- The phone screen survives across chapters. A shot that shows the phone without `ST.screen` keeps the last UI (a "waiting to dry" screen on a phone under water). Call `ST.screen` in every phone shot, even when the phone is only a prop.
- The `preview` run writes contact sheets to `studio/out/final/sheet_NN.jpg` on the snapshot tag (one frame every 2 s, 12 cells per sheet, the time under each cell). View all of them before the full render: they are the only check of the real browser, and they catch stale state that stills from a clean start do not.
- A shot that ends with a 0.01 s fade is a hard cut. The scan of video #9 flagged it as a one-frame jump at 52.13 s: the phone and the myth list vanished in one frame while the next shot was already fully in. Give the first shot of every chapter the same 0.3 s fade as the others (`shot(t, A0 - 0.5, B0 + 0.2, fn, 0.3, 0.3)`).
- `scan.mjs` reads the frame rate from the file. It used to print `frame / 60`, which is half the real time on a 30 fps video, so every reported jump had to be converted before it could be found in the scenes.
- The Drive connector rate-limits file uploads per reply: after the 51 MB MP4 of video #9 went up, the 4 KB package `.txt` in the same reply was rejected (`Merge is rate-limiting file uploads`). Upload the MP4 first, then the package; if the package is rejected, it has to wait for the next reply. `upload_file` takes its arguments in one `input` object (`file_path`, `name`, `parents`, `content_mime_type`, `target_mime_type`, `description`, `starred`, `fields`, `supports_all_drives`). Arguments sent at the top level are rejected with `This connector has no tool with this name`, while `list_files` takes its arguments at the top level.
- The sandbox can be re-provisioned mid-session: `/tmp` and `node_modules` are gone and the local clone sits at the base commit with the files untracked. The remote branch is intact: `git fetch origin <branch>` then `git reset --mixed origin/<branch>` (the working tree is kept), then `PUPPETEER_SKIP_DOWNLOAD=1 npm ci` in `studio/`.
- `P(x, y, z)` projects with the camera of the last `draw3d` call. A point taken before `draw3d` in the same shot lands on the previous frame's camera: invisible inside a shot, but the first frame of a shard (the page boots with a draw at t = 0) and the first still of a `still.mjs` run are wrong. Take projected points after `draw3d`.
- The caption band's hazard stripe starts at y ≈ 1390, not 1500. A plate, tag or stamp that ends below about 1370 is hidden behind it (a stamp at y 1330 with a slight rotation was clipped). Keep signage above 1370, or draw it in `over()`.
- `gh run download` fails in the sandbox: the redirect goes to a blob host that is not reachable (`EOF`). Use the snapshot tag: `git fetch origin tag studio-out-<run-id> --depth 1`, then `git archive <tag> studio/out/final | tar -x -C /tmp/out`.
- The ffmpeg from imageio-ffmpeg 9 has no `-vsync`; extract frames with `-vf "select='between(n,a,b)'" -fps_mode passthrough`. `xstack` fails with 18 or more inputs, so build sheets with `-pattern_type glob -i 'f_*.jpg' -vf "scale=400:-1,tile=8x4" -frames:v 1`.
- Two texts that swap in the same place must not cross-fade: finish the first fade before the second starts, or both are readable for two or three frames (a plate under a card at 141.9 s in video #10).
- The bench mat texture repeats every 8 world units, so a second mat shows at the back of the stage on low camera angles. Put a card behind text that lands on it.
- A topic can replace the shared HUD and stage effects: `scenes.js` re-exports `createHud` / `createFx` from `look.js` (`studio/topics/baterai-hp-kembung/`). Topics that do not export them keep the v5 look.
- Kit signatures differ between topics. Read a helper before calling it: `badge(icon, x, y, r, k, color)` takes the icon name first, `thermo(x, y, h, frac, color, k)` takes absolute coordinates, `stamp()` is centred on `(x, y)` with a height of `size × 1.7`.
- In `scenes.js`, `active(t)` returns the chapter index and `edge(i, t)` reads `vo.chapters[i]`. Passing the chapter module (`{ draw, over }`) to `edge` makes `ch.start` undefined, `prog` returns NaN, `ctx.globalAlpha = NaN` is ignored, and the fade at the chapter edges silently never happens: the 3D pops in at full opacity at every chapter start (the scan of video #13 flagged 9 one-frame jumps). Write the guard as `if (!(a > 0.001)) return;` so a NaN shows up as a missing frame instead of a pop.
- A wipe band with a fixed soft edge is still a stripe when its half-height reaches zero, so it appears and vanishes in one frame. Scale the soft edge with the half-height (`Math.min(70, hh * 0.9)`) and ease both ends (`inOutCubic`, not `outExpo`).
- A set with several zones along x needs the camera moved to the zone in every shot: `r3d.render()` has no zone offset. Bake the zone x into the rig `look` (video #12) or wrap the rig camera in a `ST.cam(c)` helper that adds the zone x to `pos` and `target` (video #13, `set.js`). A shot that renders a zone without the offset shows an empty stage, and a projected point must go through the same helper (`ST.pt(x, y, z)`).
- Parts that lie in their own XZ plane (a chip, a RAM module, an app tile) show their dark underside when they are seated like a phone. Lean them on the stand instead: `rotation.x = Math.PI / 2 - th`, top face to the camera (`lean()` in `set.js` of video #13).
- `q4(a, b, c, d, n, uv)` in a topic's `geo.js` takes `uv = [u0, vTop, u1, vBottom]`. The six uv pairs are a→(u0, vBottom), b→(u1, vBottom), c→(u1, vTop), a→(u0, vBottom), c→(u1, vTop), d→(u0, vTop). A wrong last pair garbles the texture of every textured quad (the tent cards of video #13); it is not `flipU` in `pro3d.js`.
- `scale.setScalar()` returns the vector, not the object: `a.scale.setScalar(b.scale.setScalar(k))` sets `a.scale` to NaN and `a` disappears. Use two statements.
- Check screen bounding boxes before rendering stills: project the zone's children with `Raster.project` and print their x/y ranges. It takes seconds and shows which props cross a frame edge or a label line; a contact sheet at half size hides both.
- `K.wt(id, word)` matches the caption form (`show`) of a unit in `vo.json`, not the spoken form (`say`). `vo.json` sentences have `id`, `show`, `s`, `e` and `units`; there is no `text` key. The title of `script.json` is `meta.title`.
- A helper declared beside `draw(t)` that reads `t` (`const step01 = (t0) => prog(t, t0, …)` at the top of `c1.js` in video #17) throws `ReferenceError: t is not defined` only in the frames that call it, and those are the short cross-fade windows. Preview sheets (one frame every 2 s) and stills missed all three windows, and `node --check` passes; the full render failed in shards 0 and 1 after 2 and 6 minutes while the other 14 shards kept running. Before the full render, list identifiers that no scope declares (`acorn` + `eslint-scope`: references in `globalScope.through` that are not standard globals) and draw every frame once at 270×480 with the Node backend (`createEngine` with a small canvas; about 0.3 s per frame, 25 minutes for 5,000 frames). `console.log` progress does not reach a pipe until a synchronous loop ends, so have the script write a status file.
