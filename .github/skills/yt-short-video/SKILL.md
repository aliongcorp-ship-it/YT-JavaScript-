---
name: yt-short-video
description: Produce a JavaScript-28 YouTube Short end to end in this repository - topic script, persisted Indonesian voice-over, code-drawn scenes, render, quality gate, release and the YouTube upload package. Use when asked to make a new video, change an existing topic, or fix a failed render.
license: MIT
---

# JavaScript-28 Short: end-to-end

Follow the standing rules in `AGENTS.md` (no generated images, no WAV, male Indonesian voice, 2:30–2:59, full frame, one timing source, persisted voice-over).

## 1. Topic and script

Pick a topic with broad, evergreen demand and a title people search for; the recent videos answer everyday HP and battery questions in Indonesian. Write `studio/topics/<slug>/script.json`:

- 6 chapters, 25–35 sentences, about 300–350 spoken words. Open with the surprise in the first sentence.
- `meta.fps` is 30 by default; set 60 when the request asks for 60 fps.
- `text` uses `[spoken|display]` so numbers are spoken naturally (`[Nol koma satu|0.1]`) and `^` for superscripts in captions.
- One `label` per sentence (short uppercase pill). `title` is two lines; `accent` is a hex colour.

## 2. Voice-over first

```bash
gh workflow run studio.yml --ref <branch> -f topic=<slug> -f mode=vo
```

Check the printed duration. If it is outside 2:30–2:59, change `gap`, `chapterGap`, `tail` or the script and run again. The VO is committed by the workflow and must not be re-synthesized afterwards.

## 3. Scenes

Mandatory 3D & cinematography standard (details and API in `AGENTS.md`, "3D & cinematography standard"):

- **Unique set:** build a new 3D environment, backdrop and palette for the topic in `set.js` / `look.js`; never reuse another topic's stage (the phone model is the only shared asset).
- **PBR + lighting:** metal/rough GGX materials, glass with Fresnel and clearcoat, emissive lamps, rim light, screen-space AO, soft contact shadows and a planar reflection on the support plane.
- **Real 3D FX:** steam, dust, droplets and light shafts are depth-tested 3D sprites and ray-marched volumetric light, not 2D overlays.
- **Camera rig:** every shot is a `rig.js` trajectory with cubic-bezier easing (slow orbit, dolly, macro); macro shots have shallow depth of field with bokeh.
- **No UI clutter:** no page number, chapter counter or progress bar. 2D text is locked: it only fades (opacity), never pops, slides or shakes.

Create `kit.js` (shared components), `scenes.js` and `c1.js … cN.js` next to `script.json`. Use the newest finished topic as the reference implementation (`studio/topics/hp-3-4-juta/`, 30 fps, a showroom bench with zones, models in `models.js`, stage helpers in `stage.js`, its own HUD and stage effects in `look.js`; `studio/topics/sinyal-hilang-di-lift/` is the dark-stage one; `studio/topics/baterai-hp-kembung/` and `studio/topics/hp-kena-air/` are older and organised differently; `studio/topics/cas-hp-semalaman/` is the 60 fps one), not the oldest one.

- Each chapter module is `cN(K, ST)` → `{ draw(t), over(t) }`; `over()` is drawn after the HUD, so anything in the bottom scrim (y 1330–1500) belongs there.
- Timing: `s0(id)` for a sentence and `K.wt(id, word, nth)` for the moment a word is spoken. `wt` throws if the word is not in that sentence, so check `vo.json` first.
- Sound: `ev('pop' | 'keypop' | 'tick' | 'ding' | 'thud' | 'error' | 'chime' | 'whoosh' | 'click', t)`. An unknown kind fails the render at assembly; list them with `grep -ho "K.ev('[a-z]*'" c*.js | sort | uniq -c` before the full render.
- Engine v5 is shared: `G.spring/shake/count/trace/card/gauge/beam/dust`, `G.burst` (`n, life, r, s, seed`), `fx` lens stack (kept low), HUD progress bar. Set object positions and the phone screen in every shot; `ST.begin()` hides groups but does not reset them, and a group is hidden only by an explicit `false` flag.
- Helpers from `gfx.js` live on `G`, not on `K` (`G.mixHex`, `G.glow`, `G.pop`, `G.hash`, `G.count`). Run `node --check` on each scene file after a patch, and read the full stderr of a still run (`tail` hides the real error).
- Look: neutral sweep, one soft key pool, muted props, no dust, light shafts, coloured glows or glowing cards. `draw3d` defaults to bloom 0.22 above 0.82 and floor reflection 0.3.
- Geometry: nothing may intersect. Compute clearances for touching props (pillow over phone, plug at a lying phone, cable over a mattress edge), keep props inside both frame edges, and check the settled and mid-motion frames at full size.
- Iterate locally: `cd studio && node tools/still.mjs <slug> --t 1,5,9 --sheet 3 --scale 0.4 --out /tmp/stills`. Check overlaps on single full-size frames (`--t 104.6`), not on the sheet.
- Common fixes: text drawn before `K.draw3d` is covered by the model (draw it after, or use `over()` for the bottom scrim); a point projected with `P()` before `draw3d` uses the previous frame's camera (take it after `draw3d`); the caption band starts at y ≈ 1390, so keep signage above 1370; white props blow out under bloom (lower albedo, env, coat); callouts clip at the frame edge or cross a model (anchor on the part's edge, `right: false`); moving props must clear the label line at y ≈ 372; a count-up must be right-aligned on its final width; a shot must not be empty between its headline and its first item, and two layouts must not overlap in a cross-fade.
- Chapter edges: `active(t)` in `scenes.js` returns the chapter index and `edge(i, t)` reads `vo.chapters[i]` (a module has no `start`, so `prog` returns NaN and `ctx.globalAlpha = NaN` is ignored: no fade, the 3D pops in at every chapter start). Guard with `if (!(a > 0.001)) return;`. A wipe band must shrink to zero thickness (soft edge proportional to its half-height) and be eased at both ends.
- Zones and flat parts: a zoned set needs the camera offset to the zone in every shot (`ST.cam(c)` in `set.js` of `hp-3-4-juta`); a chip, RAM module or tile that lies in its own XZ plane must be leaned on the stand (`rotation.x = Math.PI / 2 - th`), not seated like a phone, or its dark underside faces the camera. Check projected bounding boxes of the props before rendering a sheet: objects that cross a frame edge are invisible on a half-size sheet.
- One-frame pops: never switch state with `t >= X ? a : b` at a shot boundary (ease one continuous function instead), and never end a shot with a 0.01 s fade (it is a hard cut that the scan flags: use `shot(t, a, b, fn, 0.3, 0.3)`); hide `L.graph` and `L.vc` with `L.back` when the cell is pulled out of the phone; start a section kicker at `s0(id) + 0.05` so it changes with the caption label.

## 4. Render and verify

```bash
gh workflow run studio.yml --ref <branch> -f topic=<slug> -f mode=preview -f shards=4   # contact sheets
gh workflow run studio.yml --ref <branch> -f topic=<slug> -f mode=stills -f frames=1,9.3,13.2
gh workflow run studio.yml --ref <branch> -f topic=<slug> -f mode=full -f shards=8   # 32 for 60 fps (about half the wall time of 16)
gh run watch <run-id> --exit-status
```

`qa.py` must be green. Look at every preview sheet before starting the full render (`studio/out/final/sheet_NN.jpg` on the snapshot tag): it is the first real-browser check and takes about 6 minutes, while the full render takes 25–80 minutes (video #12 took about 80; the 25-minute figure is from an older, lighter topic). The `vo` job can recommit `vo.json` during a run, so `git pull --rebase origin <branch>` before pushing. If a later step fails, read the check-run annotations for the assemble job:
`gh api /repos/<owner>/<repo>/check-runs/<job-id>/annotations`.
Fetch the mp4 from the release: `gh release download studio-<slug> --dir studio/out/final`, or from the snapshot tag when artifact downloads fail (`git fetch origin tag studio-out-<run-id>` then `git show <tag>:studio/out/final/<file>`).

Then scan the finished file for one-frame jumps, which no still or sheet can show:

```bash
FFMPEG=$(python3 -c 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())') node tools/scan.mjs <file.mp4> --shards 32
```

Exit 1 means a jump (a camera or state switch that should have been eased). The review list holds designed pops (words, stamps, callouts) and caption-unit swaps, which change the caption band (y > 1500) only: compare the caption and stage bands of the two frames before calling an entry a defect. `node tools/still.mjs <slug> --diff 70.0,71.0` checks a range in-process before the long render; it renders every frame, so keep the range to about a second.

## 5. Deliver

- Write `studio/topics/<slug>/youtube.md` (title ≤ 100 characters with the keyword first, description with chapter timestamps, hashtags, tags ≤ 500 characters) and `release-notes.md`, and commit the notes before the full render: the release step reads them from the run's head commit and fails without them.
- Upload the MP4 to Google Drive and hand over the upload package together with the Drive link. After a re-render, confirm the upload with `get_file` (`md5Checksum` against the local file), then move the superseded MP4 to the Drive trash with `trash_file`.
- Record anything that cost time in `AGENTS.md` under "Lessons that cost time".
