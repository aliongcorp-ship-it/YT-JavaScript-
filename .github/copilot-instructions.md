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
- Before a live-3D render, `node tools/check3d.mjs <slug>` must list no prop that passes through
  another; fix the props it reports as cut by the frame in a settled shot or as covering each other.
- No media, voice-over, tags, Releases or workflow artifacts in the repository. The whole production
  runs in one GitHub Actions job on one GitHub-hosted runner. The chat agent writes text only (script,
  scene code, configuration) and never renders, receives, stores or sends audio or video.
- One atomic commit per task, descriptive message, `[skip ci]` for docs-only changes, all network calls
  through `studio/tools/net.sh`.
- Delivery: one Google Drive folder per video with exactly `<slug>.mp4` and `Paket-Video.txt`
  (Judul, Deskripsi, Hashtag, Tag only). The runner uploads as a Google account (OAuth refresh
  token), verifies size and
  `md5Checksum`, then deletes every media file.

## Where things are

- `studio/` is the current pipeline; `video/` is the older v1 pipeline kept for reference only.
- Engine: `studio/web/engine/` (`gfx.js`, `hud.js`, `fx.js`, `engine.js`, `plates.js`, `pro3d.js`,
  `r3d.js`, `rig.js`).
- Topic: `studio/topics/<slug>/` (`script.json`, scene code, `youtube.md`). The voice-over in `vo/` is
  built on the runner and never committed.
- Pipeline: `studio/pipeline/` (`vo.py`, `render.mjs`, `assemble.py`, `qa.py`, `package.py`,
  `drive_upload.py`, `summary.py`, `build.py`).
- Tools: `studio/tools/` (`step.sh`, `still.mjs`, `check3d.mjs`, `probe.mjs`, `scan.mjs`, `net.sh`).
- Workflow: `.github/workflows/studio.yml` — one job: voice-over, render, package, upload, cleanup.

## Build, run, verify

The agent pushes text and starts the run; the runner does the work:

```bash
cd studio
tools/net.sh git push origin <branch>
tools/net.sh gh workflow run studio.yml --ref <branch> -f topic=<slug> -f shards=4
tools/net.sh gh run watch <run-id> --exit-status --interval 30
tools/net.sh gh run view <run-id> --json status,conclusion
tools/net.sh gh run view <run-id> --json jobs --jq '.jobs[0] | {conclusion, steps: [.steps[] | {name, conclusion}]}'
```

`qa.py` must pass and `scan.mjs` must exit 0 before the upload. Use 4 shards (the default) for both
kinds of topic; 16 shards were used for #23 and were not shown to be faster. A plate run takes
about 10 minutes (#22), a live-3D run about 2 hours (#23). `gh run watch` can exit 0 while the run
is still going: trust only `status: completed` from `gh run view`. The API returns no job summary
for a successful run: read the step conclusions; a failed step writes its reason into an annotation
(`gh api <check-run-url>/annotations`).

## Style

- Scene code: one block per idea, keyed to sentence ids (`s0(id)`, `K.wt(id, word, nth)`); text at
  least 40 px at 1080 wide, high contrast, in clear space or on its own card.
- Chapter modules return `{ draw(t), over(t) }`; anything in the bottom scrim (y 1330–1500) goes in
  `over()`. Signage stays above y 1370.
- Sound kinds are limited to `pop, keypop, tick, ding, thud, error, chime, whoosh, click`.
- Channel identity: chapter title top-left, yellow current-word captions in a dark box, accent pill
  labels, `JavaScript-28` watermark. No page numbers, chapter counter or progress bar.
- 3D is either rendered live for every frame with the camera rig, or once per composition as a plate
  (the frame plus a 108 px margin, 2x2 supersampling, PBR materials, soft shadows, AO, depth of
  field) over which the 2D scene moves a slow camera.
- Chapter change is a film dissolve of the picture; never a wipe, shutter, sweep or flash.
- Do not leave a frame empty while the narrator talks, and never let two layouts overlap in a
  cross-fade. Every shot fades in and out over about 0.3 s.
- A small repeating prop (token, plaque, card) stands beside the large prop, never in front of its
  base; a prop that pops in or out is hidden below 12 % of its size; a cap overlaps the part it
  covers; a fingertip fades out towards the hand; a screen never shows the same sentence twice.
- Verify any number shown on screen against a source first.
- Keep instructions and docs short; prefer editing existing files over adding new ones.
- Prefer purposeful, varied, quiet sound cues over repeated synthetic beeps; audition the actual
  mix and verify narration clarity. Procedural effects are not recorded foley.
- Give hero 3D objects recognizable construction and materials; check close-ups and collisions.
- Inspect custom hero geometry manually: the prop checker cannot see unregistered zone children.
- Device repair stories must show safe steps and data-loss caveats, backed by platform documentation;
  build close-ups around the narrated action rather than repeating a static overview.
- Use multiple distinct, story-motivated 3D scenes per video; changing captions on one repeated
  composition is not enough. Inspect each shot for framing, contact and visual accuracy.
