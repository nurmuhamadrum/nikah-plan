---
name: nikahplan-promo-video
description: Make a NikahPlan promo video (Instagram Reels 9:16, Bahasa Indonesia voice-over) from just a theme. Use when the user asks for a new NikahPlan video, reel, ad or promo ("buat video promo tentang X", "video iklan tema X"), or wants to revise the existing one in video/.
---

# NikahPlan promo video

The user gives a **theme** (for example "fitur undangan digital", "promo bulan madu" or "ajakan coba demo"). Produce a finished MP4 in the same style as the approved reel `NikahPlanReel`, with no further setup questions. Ask only if the theme is too unclear to write a script.

Load `remotion-best-practices` for Remotion API details. This file holds the house rules.

## Where things live (all in `video/`, a Remotion 4 project)
- `src/ui.tsx`: brand tokens `C` (from DESIGN.md), plus `PopIn`, `usePop`, `useProgress`, `SceneChip`, `Card` and `rupiah`. Reuse them; never hard-code new colors.
- `src/fonts.ts`: loads Poppins (all UI) and Allura (only on invitation mockups).
- `src/scenes/*.tsx`: scenes from the approved reel. `Hook`, `Brand` and `Cta` are generic; copy them and adapt the copy.
- `src/PromoReel.tsx`: the pattern to follow. It is a `TransitionSeries` of named scenes plus a `Track name="Voice over"` holding one `<Audio>` per line.
- `scripts/vo-script.json`: the voice-over script, voice settings and pronunciation dictionary. `scripts/make-vo.py` generates the clips **and** fits the timeline.
- `public/brand/…` → `public/logo-mark-{dark,light}.svg`.

## Approved style (keep unless the user says otherwise)
- **Format:** 1080×1920, 30 fps, about 30–40 s. Keep key text 90 px from the sides and out of the bottom ~420 px (Reels UI).
- **Structure:** Hook (a pain point, with sticky notes in status colors) → Brand ("NikahPlan", "Tanpa Drama" pill) → 3–4 feature scenes (`SceneChip` "0N · Label", a 96 px Poppins 700 headline with a primary-colored accent phrase, an animated mock card) → CTA ("Siap nikah, tanpa drama.", feature checklist, yellow "Coba demo gratis →" button, "Link di bio", pill "atau kunjungi **nikahplan.id**", logo).
- **Colors:** use only the tokens. Backgrounds alternate white, mist, ink, lavender and primary.
- **Transitions:** 15 frames (wipe → slides → fade into CTA).
- **No prices on screen or in the voice-over.**
- Say **"website"**, never "aplikasi".

## Voice-over (free, approved)
- Edge TTS `id-ID-GadisNeural` (female, native Indonesian), with a slightly upbeat rate and pitch per line.
- One line per scene, ~0.5 s of silence between lines, ~1 s of silence at the end.
- The pronunciation dictionary in `vo-script.json` rewrites only the spoken text: `budget→bajet`, `website→websait`, `nikahplan.id→nikahplan dot id`. Add new loanwords there, and write numbers as words ("dua belas").
- Edge TTS is an unofficial endpoint. It is fine for organic posts. For **paid ads**, suggest regenerating the same voice through Azure Speech (free F0 tier).

## Workflow for a new theme
1. Write a 6–8 line script in Indonesian: hook, brand, features and CTA. Each line should be short, about 2–5 s spoken. Show it to the user only if the theme is ambiguous; otherwise proceed.
2. Create `src/<Slug>/` with scene components and `<Slug>Reel.tsx`, copied from `PromoReel.tsx`. Register a new `<Composition id="<Slug>Reel">` in `src/Root.tsx` inside `<Folder name="Instagram">`. Do not modify the approved `NikahPlanReel`.
3. Create `scripts/vo-<slug>.json` by copying `vo-script.json`. Set `composition`, `compositionId` and `"voDir": "vo-<slug>"`. Its `scene`/`audio` names must match the `name=` props in the new reel, and `<Audio src={staticFile("vo-<slug>/…")}>`.
4. Generate the clips and fit the timeline:
   ```bash
   cd video && .venv/bin/python scripts/make-vo.py --config=scripts/vo-<slug>.json --apply --verify
   ```
   If `.venv` is missing: `python3 -m venv .venv && .venv/bin/pip install edge-tts`. `--verify` transcribes each clip (it needs `ELEVENLABS_API_KEY` in `video/.env`). Regenerate any line whose transcript has wrong words. Note that STT normalizes spellings, so it cannot judge accents.
5. Time in-scene reveals that match spoken words, like the nikahplan.id pill, to the clip (see `Cta.tsx`, `PopIn delay`).
6. Check stills with `npx remotion still <Id> <png> --frame=N --scale=0.5` (fonts, overlaps, safe area), then render:
   ```bash
   npx remotion render <Id> out/<slug>-reel.mp4 --codec=h264 --crf=18
   ```
7. Verify with `ffprobe` (duration, both streams), `ffmpeg silencedetect` (the gaps between lines) and a full-video STT transcript. Send the MP4 with `SendUserFile`.

## Preview
`.claude/launch.json` → `remotion-studio` (port 3100) opens Remotion Studio for live edits.
