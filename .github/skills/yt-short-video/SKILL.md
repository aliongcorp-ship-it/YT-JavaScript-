---
name: yt-short-video
description: Produce a JavaScript-28 YouTube Short end to end in this repository - topic script, persisted Indonesian voice-over, code-drawn scenes, render, quality gate, release and the YouTube upload package. Use when asked to make a new video, change an existing topic, or fix a failed render.
license: MIT
---

# JavaScript-28 Short: end-to-end

Follow the standing rules in `AGENTS.md` (no generated images, no WAV, male Indonesian voice, 2:30–2:59, full frame, one timing source, persisted voice-over).

## 1. Topic and script

Pick a topic with broad, evergreen demand (a surprising JavaScript behaviour that beginners meet). Write `studio/topics/<slug>/script.json`:

- 6 chapters, 30–40 sentences, about 350 spoken words. Open with the surprise in the first sentence.
- `text` uses `[spoken|display]` so numbers are spoken naturally (`[Nol koma satu|0.1]`) and `^` for superscripts in captions.
- One `label` per sentence (short uppercase pill). `title` is two lines; `accent` is a hex colour.

## 2. Voice-over first

```bash
gh workflow run studio.yml --ref <branch> -f topic=<slug> -f mode=vo
```

Check the printed duration. If it is outside 2:30–2:59, change `gap`, `chapterGap`, `tail` or the script and run again. The VO is committed by the workflow and must not be re-synthesized afterwards.

## 3. Scenes

Create `kit.js` (shared components), `scenes.js` (block list) and `c1.js … cN.js` next to `script.json`. Reuse `studio/topics/nol-koma-satu/` as the reference implementation.

- Timing: `s0(id)`, `s1(id)`, `w0(id, unitIndex)` from `vo.json`.
- Sound: `ev('pop' | 'keypop' | 'tick' | 'ding' | 'thud' | 'error' | 'chime' | 'whoosh' | 'click', t)`.
- Blocks: `{ a, b, draw }`; use `endT` for late payoffs and `hold: true` for the final card.
- Iterate locally: `cd studio && node tools/still.mjs <slug> --t 1,5,9 --sheet 3 --scale 0.4 --out /tmp/stills`.

## 4. Render and verify

```bash
gh workflow run studio.yml --ref <branch> -f topic=<slug> -f mode=preview -f shards=4   # contact sheets
gh workflow run studio.yml --ref <branch> -f topic=<slug> -f mode=stills -f frames=1,9.3,13.2
gh workflow run studio.yml --ref <branch> -f topic=<slug> -f mode=full -f shards=8
gh run watch <run-id> --exit-status
```

`qa.py` must be green. If a later step fails, read the check-run annotations for the assemble job:
`gh api /repos/<owner>/<repo>/check-runs/<job-id>/annotations`.
Fetch the mp4 from the release: `gh release download studio-<slug> --dir studio/out/final`. The tag `studio-out-<run-id>` holds only the JSON reports.

## 5. Deliver

- Write `studio/topics/<slug>/youtube.md` (title ≤ 100 characters with the keyword first, description with chapter timestamps, hashtags, tags ≤ 500 characters) and `release-notes.md`.
- Upload the MP4 to Google Drive and hand over the upload package together with the Drive link.
- Record anything that cost time in `AGENTS.md` under "Lessons that cost time".
