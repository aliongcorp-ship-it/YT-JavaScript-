# Motion engine (`studio/motion/`): the default for reference-style Shorts

> New shorts use the flat editorial engine instead (see the 2026-12-23 section in MEMORY.md). This guide covers the older cloud-storage and gps-tanpa-kuota shorts.

Built 23 December 2026 after the owner asked for professional motion-graphics quality in the style of
the reference video (dark cinematic navy, amber accent, word-by-word captions, numbered chapters,
watermark JavaScript-28 top left). Verified examples: `topics/gps-tanpa-kuota`, `topics/cloud-storage`.

Where the older rules (no full-screen transitions, text only fades, no glow, six chapters, 2:30-2:59)
conflict with that reference style, topics with their own `render.mjs` follow the reference style.
All other rules (no image generation, no WAV, GitHub-only production, Drive gets video + package) stay.

## Make a new video
1. `topics/<slug>/script.json`: ~8 chapters, one-line `title`, about 190 words (70-85 s), 60 fps.
   Last chapter = summary + follow call. One surprising, sourced fact per video.
2. `topics/<slug>/render.mjs`: `const K = E.load(dir)`, one scene function per chapter,
   `await E.run({ K, tag, scenes, events })`. Never re-implement chrome, captions or transitions.
3. `topics/<slug>/youtube.md`: Judul, Deskripsi (with sources), Hashtag, Tag.
4. `gh workflow run studio.yml --ref <branch> -f topic=<slug> -f preview=true`, read the stills,
   fix, then run again without `preview`.

## Modules
- `engine.mjs`: easing, `card chip headline rise pop trace check`, `backdrop floorGrid`, bloom,
  grain, zoom-through chapter transitions, captions, chapter header and timeline, CLI.
- `three.mjs`: shaded extruded 3D with canvas textures. `models.mjs`: satellite, phone (live screen),
  mapArt, locator, tower, rack, building, lock, chunk, photo. Add new hero objects here.
- `globe.mjs`: dot globe (world-atlas), great-circle arcs, orbits.
- `publish.py`: preview sheets as check runs named `preview-<slug_>_<sheet>-<part>`.

## Scene quality rules (each one was a real defect in preview)
- Layer at least: background, floor/stars, hero object (3D or detailed), data card or number.
- Every spoken idea gets a visual change on its word (`wt`); numbers count up.
- Swap sections inside a chapter at `st(next) - 0.1` with `out(t, sw - 0.1, 0.25)`. Earlier swaps
  blank the screen while the previous sentence is still being spoken.
- Summary rows enter at the start of their sentence, not on its last words.
- Keep graphics above y = 1380 (three-line captions start near 1420).
- Fonts are latin subsets: `≈ ≠ ●` render as garbage. Write words or draw shapes.
- `wt()` matches the display form, lower case, punctuation stripped. A wrong word throws on the runner.
- Label illustrations and design targets as such (e.g. S3 durability is a design figure).

## Reading previews
Stills are taken mid-sentence and 0.05 s before each sentence ends. The check-run text is base64 JPEG;
fetch with `gh api repos/<repo>/commits/<sha>/check-runs?per_page=100&filter=all` and join the parts.
Stills prove layout only, not motion or sound.
