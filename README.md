# BUFFNERF Studio

Automated pipeline for the BUFFNERF YouTube channel: animated second-person "what if" episodes where every buff has a nerf.

## Layout
- `src/episode.ts` — the episode as data (cast, sets, shots, number spine). The only file that changes per episode.
- `src/timing.json` — shot lengths and word cues, generated from the voice track.
- `src/rig/Character.tsx` — the ball-head character rig (moods, poses, props, hero details).
- `src/set/` — sets built from code (café so far).
- `src/overlays.tsx` — HUD, number cards, pop-up words, intro and choice cards.
- `src/brand/` — BUFFNERF brand: mark, logos, banner, avatar, sting, series cards, thumbnail templates.
- `voice.py` — ElevenLabs voice lines with timestamps → `src/timing.json`.
- `export_events.ts` + `mix.py` — sound-effect cues and the final mix (−14 LUFS).

## Run
```
npm ci
python3 voice.py                      # needs ELEVENLABS_API_KEY
npx tsx export_events.ts > out/events.json && python3 mix.py
npx remotion render src/index.ts Pilot out/picture.mp4 --concurrency=1
```

Secrets are never committed. Locally they live outside the repo; in GitHub Actions they are repository secrets.
