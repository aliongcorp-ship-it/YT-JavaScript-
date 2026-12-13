# Repository custom instructions — JavaScript-28

Educational video-production automation: vertical YouTube Shorts rendered from code and delivered to
Google Drive. Read `AGENTS.md` for the full rules and the command list.

## Non-negotiable constraints

- Visuals are drawn with code only (Canvas 2D and the software 3D rasteriser). Never generate,
  download or embed bitmap images.
- Audio deliverables are MP3 (voice-over) and AAC in MP4. Never write or ship WAV files.
- Voice-over: male Indonesian `id-ID-ArdiNeural` (edge-tts), at least 12 dB above the music.
- Duration: more than 2:30 and at most 2:59. 1080×1920, full frame, no white bars. 30 fps by default,
  60 fps on request.
- Captions, animation and sound effects come from `studio/topics/<slug>/vo/vo.json`; never hand-time them.
- Nothing penetrates or overlaps another visual object; models are well shaped; the look is natural and
  muted (no neon); no full-screen transitions; text only fades.
- No media, voice-over, tags or Releases in the repository. No heavy rendering on GitHub runners.
  One atomic commit per task, descriptive message, `[skip ci]` for docs-only changes, all network calls
  through `studio/tools/net.sh`.
- Delivery: one Google Drive folder per video with exactly `<slug>.mp4` and `Paket-Video.txt`
  (Judul, Deskripsi, Hashtag, Tag only). Verify the upload, then delete all temporary files.

## Where things are

- `studio/` is the current pipeline; `video/` is the older v1 pipeline kept for reference only.
- Engine: `studio/web/engine/` (`gfx.js`, `hud.js`, `fx.js`, `engine.js`, `plates.js`, `pro3d.js`,
  `r3d.js`, `rig.js`).
- Topic: `studio/topics/<slug>/` (`script.json`, scene code, `youtube.md`). The voice-over in `vo/` is
  temporary and ignored by git.
- Pipeline: `studio/pipeline/` (`vo.py`, `render.mjs`, `assemble.py`, `qa.py`, `package.py`, `build.py`).
- Tools: `studio/tools/` (`still.mjs`, `probe.mjs`, `scan.mjs`, `net.sh`, `vo_relay.mjs`).
- Workflow: `.github/workflows/studio.yml` — one light job (voice-over + scene check).

## Build, run, verify

```bash
cd studio && npm ci --no-audit --no-fund
node tools/still.mjs <slug> --t 1.2,9.3 --sheet 3 --scale 0.4 --out /tmp/stills   # contact sheet
node pipeline/render.mjs --topic <slug> --mode smoke --step 10                  # every 10th frame draws
python pipeline/build.py --topic <slug> --shards 2                              # render, assemble, QA, scan, package
python pipeline/build.py --topic <slug> --clean                                 # after the verified Drive upload
```

`qa.py` must pass and `scan.mjs` must exit 0 before delivery.

## Style

- Scene code: one block per idea, keyed to sentence ids (`s0(id)`, `K.wt(id, word, nth)`); text at
  least 40 px at 1080 wide, high contrast, in clear space or on its own card.
- Chapter modules return `{ draw(t), over(t) }`; anything in the bottom scrim (y 1330–1500) goes in
  `over()`. Signage stays above y 1370.
- Sound kinds are limited to `pop, keypop, tick, ding, thud, error, chime, whoosh, click`.
- Channel identity: chapter title top-left, yellow current-word captions in a dark box, accent pill
  labels, `JavaScript-28` watermark. No page numbers, chapter counter or progress bar.
- 3D is rendered once per composition as a plate (1.2× frame size, 2x2 supersampling, PBR materials,
  soft shadows, AO, depth of field); the 2D scene moves a slow camera over the plate and animates
  overlays. Object motion is a short series of plates.
- Chapter change is a film dissolve of the picture; never a wipe, shutter, sweep or flash.
- Do not leave a frame empty while the narrator talks, and never let two layouts overlap in a
  cross-fade. Every shot fades in and out over about 0.3 s.
- Verify any number shown on screen against a source first.
- Keep instructions and docs short; prefer editing existing files over adding new ones.
