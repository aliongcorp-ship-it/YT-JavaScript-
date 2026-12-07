# Repository custom instructions — JavaScript-28

Vertical YouTube Shorts about JavaScript, rendered from code. Read `AGENTS.md` for the full rules and the command list.

## Non-negotiable constraints

- Visuals are drawn with code only. Never generate, download or embed bitmap images.
- Audio deliverables are MP3 (voice-over) and AAC in MP4. Never write or ship WAV files.
- Voice-over: male Indonesian `id-ID-ArdiNeural` (edge-tts). It must be at least 12 dB above the music.
- Duration: more than 2:30 and at most 2:59. 1080×1920, full frame, no white bars. 30 fps by default; 60 fps on request (`meta.fps: 60`, `shards=32`).
- Captions, animation and sound effects must come from `studio/topics/<slug>/vo/vo.json`; never hand-time them.
- The final voice-over is committed under `studio/topics/<slug>/vo/` and reused. Do not re-synthesize unless the spoken text, voice or pacing changed.

## Where things are

- `studio/` is the current pipeline; `video/` is the older v1 pipeline kept for reference only.
- Engine: `studio/web/engine/` (`gfx.js`, `hud.js`, `fx.js`, `engine.js`, `main.js`). v5 keeps the lens stack in `fx.js` (bloom, chromatic aberration, grade, vignette, grain) turned down to a product-film look, a neutral sweep without dust or light shafts, the HUD progress bar, and the `spring, shake, count, trace, card, gauge, beam, dust` helpers in `gfx.js`.
- Topic: `studio/topics/<slug>/` (`script.json`, `vo/`, `kit.js`, `scenes.js`, `c1.js … cN.js`, `release-notes.md`, `youtube.md`).
- Pipeline: `studio/pipeline/` (`vo.py`, `render.mjs`, `assemble.py`, `qa.py`).
- Workflow: `.github/workflows/studio.yml` (`vo`, `preview`, `stills`, `full`).

## Build, run, verify

```bash
cd studio && PUPPETEER_SKIP_DOWNLOAD=1 npm install
node tools/still.mjs <slug> --t 1.2,9.3 --sheet 3 --scale 0.4 --out /tmp/stills   # local contact sheet
python studio/pipeline/vo.py --topic <slug>                                         # build or reuse VO
python studio/pipeline/assemble.py --topic <slug> --mode full --audio-only          # check the mix
python studio/pipeline/qa.py --topic <slug> --mode full                             # quality gate
gh workflow run studio.yml --ref <branch> -f topic=<slug> -f mode=full -f shards=8  # real render (32 shards for 60 fps)
```

`qa.py` must pass: duration window, stream format, −14 LUFS ± 0.6, true peak ≤ −1 dBTP, no silence ≥ 0.5 s, speech-to-music ≥ 12 dB, no white bars, not black.
After the render, scan the mp4 for one-frame jumps: `FFMPEG=<ffmpeg> node tools/scan.mjs <file.mp4> --shards 32` (exit 1 on a jump; the time comes from the file's frame rate). Stills and sheets cannot show them. The review list holds designed pops and caption-unit swaps (caption band only); check which band changed before treating an entry as a defect.

## Style

- Scene code: one block per idea, keyed to sentence ids (`s0(id)`, `K.wt(id, word, nth)`); keep text large (≥ 40 px at 1080 wide) and high contrast.
- Chapter modules return `{ draw(t), over(t) }`. Draw anything in the bottom scrim (y 1330–1500) in `over()`, and set object positions and the phone screen in every shot, because `ST.begin()` does not reset them (a group is hidden only by an explicit `false` flag).
- `K` holds the kit helpers, `G` the `gfx.js` ones (`G.mixHex`, `G.glow`, `G.pop`, `G.count`, `G.burst`). Check a helper's source before using it. Run `node --check` on every scene file after a patch, and read the full stderr of a still run.
- Sound kinds are limited to `pop, keypop, tick, ding, thud, error, chime, whoosh, click`; an unknown kind fails the render at assembly.
- Keep the channel identity: chapter title top-left, yellow current-word captions in a dark box, accent pill labels, `JavaScript-28` watermark. No page numbers, chapter counter or progress bar; 2D text only fades, it never pops, slides or shakes.
- Every topic has its own 3D environment, backdrop and palette (`set.js`, `look.js`); never reuse another topic's stage.
- Render with the PBR stack: GGX metal/rough shading, glass Fresnel + clearcoat, emissive lamps, rim light, screen-space AO, soft contact shadows, planar reflection, 3D particle sprites, volumetric spot light and depth of field (see `AGENTS.md`, "3D & cinematography standard").
- Every shot is a `rig.js` camera trajectory with cubic-bezier easing (slow orbit, dolly, macro with bokeh).
- The look is a product film: low bloom and grain, muted props, no neon, no glowing stamps or cards.
- Nothing may pass through another object: compute clearances for props that touch (a pillow over a phone, a plug at a lying phone, a cable over a mattress edge) and check the settled and mid-motion frames at full size, including both frame edges.
- Do not leave a frame empty while the narrator talks, and never let two layouts overlap during a cross-fade. Every shot fades in and out over about 0.3 s; a 0.01 s fade is a hard cut and the scan flags it.
- Verify any number shown on screen with `node -e` first.
- Take projected points (`P()`) after `draw3d`, which sets the camera, and keep signage above y 1370: the caption band starts at about 1390.
- Labels that sit on or under a 3D model belong in `over()`; text drawn in `draw()` is covered by the model. Keep white props dark enough not to blow out under bloom, and keep moving props out of the label line (y ≈ 372) and the title.
- Start from the newest finished topic (`studio/topics/hp-3-4-juta/`, then `studio/topics/sinyal-hilang-di-lift/`): their sets have several zones, and every shot must offset the camera to its zone (`ST.cam(c)`), because `r3d.render()` has no zone offset.
- Commit `release-notes.md` before the full render: the release step reads it from the run's head commit.
- Keep instructions and docs short; prefer editing existing files over adding new ones.
