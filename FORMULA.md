# BUFFNERF episode formula

Every script follows this structure, whether a person or the autopilot writes it. It comes from breaking down top "What If" animated stories, measured from a real reference episode: one narrator, about 160–190 words a minute, around 10 minutes.

## What makes a topic work
- **A power that ticks up over time:** every night, every day, every loss. The counter *is* the story.
- **A real fact at every step.** Each upgrade is tied to something true about the body, the brain or the world.
- **A natural finish line:** night 100, level 100, light speed. Reaching it ends the episode. **No Part 2s.** Every episode is complete.
- **A catch that arrives late**, after the fun. Roughly 60% wonder and 40% worry.

Score topics 1–5 on each of these, plus "would someone click this thumbnail?". Only make topics that average 4 or higher.

## The 10 beats (target times for a 10-minute episode)
1. **Cold open at the scariest moment (0:00–0:30).** Show the counter at its peak and the stakes. End with: "Let's rewind to day one."
2. **Normal life (0:30–1:00).** Three small, relatable weaknesses (can't open a ketchup packet, can't do a pull-up, out of breath on stairs). Each one pays off later.
3. **First tick (1:00–2:00).** The first upgrade fixes weakness #1. Then: "And here's the crazy part…" and a real fact.
4. **The rules (2:00–3:00).** Test the power, find what counts and what doesn't. A myth-buster: "Most people think X. Wrong."
5. **The fun part (3:00–5:30), the longest stretch.** Bigger upgrade each step, each with a fact, each shown off in front of the friend character. Pay off weaknesses #2 and #3.
6. **The turn (~5:30).** A visible change, or a door that closes. Wonder becomes worry.
7. **Trying to stop it or fix it, and failing (6:00–7:30).** Funny, relatable attempts.
8. **Climax: back to the cold open (7:30–9:00), with a twist.** The expected outcome doesn't happen. Real science explains something better ("We get it completely backwards…").
9. **Warm ending (9:00–9:40).** Resolve the friend relationship, plus one callback joke, plus a real-world takeaway line.
10. **Comment question about the story (9:40–10:00).** "Which level would you stop at?" Never "comment for Part 2."

## Voice
- **Never voice sound words.** "Ding" in a script is never spoken: the voice step leaves a short gap and a level-up chime plays there, with the caption and DING stamp timed to it.
- **One narrator (Asher, ElevenLabs voice `tMvyQtpCVQ0DkixuYm6J`, model `eleven_v3`)** tells everything, in second person and present tense: "You sit up. Something feels weirdly quiet."
- Other characters' lines are *quoted by the narrator*: "'Bro,' Dex laughs, 'you just got folded by Pip.'"
- Specific and sensory, never vague. Short sentences. One idea per sentence.
- Facts are delivered conversationally ("And here's the crazy part, that's actually real."), about one every 45–60 seconds, each with a source in `sources`.

## Visual rules
- **Never cut to a text card for a fact.** Show it: a zoom bubble, a mini diagram, a crowd shot with people circled, a small pinned tag.
- One counter panel (top-right) tracks the story's number with a progress bar to the finish line.
- Mood lighting follows the story: warm day, golden hour, deep blue night.
- Full-screen cards only for the title and very short chapter stings (no narration over them).

## Ending checklist
- [ ] The counter reaches the finish line.
- [ ] The cold-open moment is resolved.
- [ ] All three normal-life weaknesses paid off.
- [ ] One callback joke.
- [ ] One takeaway the viewer can use in real life.
- [ ] A comment question about a choice inside the story.

## Visual template (every episode)
Every episode uses `style: 'soft'` and the same visual grammar, taken from the reference channel's format with BUFFNERF's own twist. Full write-up: the BUFFNERF Style Guide doc.

**Per beat**
- Cold open: counter near max, power at full strength, then a REWIND badge.
- Each upgrade beat: dressed room, a buff label (green, up arrow) and its nerf label (coral, down arrow), an X-ray or zoom cutaway, then a real-life payoff shot.
- Three time-skip montages (about 2:00, 4:30, 6:30): big centred counter that spins up, then shrinks to the corner.
- Climax: stamp slam over the live scene ("LEVEL UP", "NERFED").
- Ending: pick card ("Which level would you stop at?") with the Subscribe press.

**Per shot**
- Hold 7–10 s with a slow push-in; cut less after minute 5.
- Two or three animated overlays inside each hold (tag, thought cloud, chat bubble, gadget, zoom).
- Eye-level, medium-wide, one to three characters; crowds only when the story needs them.
- At least one full-screen flat diagram per fact.

**Built once, reused:** cast rig and character library, location kit (each room with day and night palettes, clutter and a live clock), X-ray mode, diagram engine, gadget overlays, time-skip system, film finish, stamps, captions, pick card.

**Supplied per episode:** topic and its catch, the counter's two stats, 5–6 locations from the kit (at most one new room), one recurring friend, 6–8 sourced facts, 8–10 cutaway diagrams.

**Never:** a grey-hoodie hero, the reference channel's own characters, navy-and-white UI panels, or "Part 2" endings.

**The friend:** one recurring friend per episode with a signature look no extra ever shares: a coloured accessory (Dex: teal beanie) plus a different outfit cut (Dex: white tank, jumpsuit tied at the waist). Must be spottable in a wide crowd shot at a glance.

**Character look (keep it simple):** every character has the same plain white eyes with a small black pupil: no coloured irises, no highlights. Nobody has hair unless the character is a girl. Nobody wears shoes: legs end in plain dark feet. The MC is told apart by his yellow BUFFNERF hoodie only.

**Hero expressions:** mouth closed by default (neutral line, happy smile, smug smirk). Open mouth only for real shock, a few beats per episode, or while a character is speaking.

## Quality bar (every episode, before render)
The goal is a channel that can run for years: not perfect, but close. Nothing ships that looks clunky or makes no sense.

**Characters must read at a glance.** Black heads and no hair (girls excepted) means identity comes from body and props:
- Age: old characters are smaller, hunched, with a cane, droopy lids and forehead wrinkles (Pip).
- Build: `huge` (Tank), `slim` (Slick), `round` (Hammer) change the whole silhouette, not just the scale.
- One or two signature props each: beanie and tank (Dex), gold shades, chain and toothpick (Slick), scar (Tank), guard cap and uniform (Reyes), glasses.
- Test: in a wide shot with five extras, can you name every story character? If not, add a prop.

**Animation must not look clunky.**
- Runs lean forward, knees drive up, arms pump close to the body. Film races and walks side-on or 3/4, never from behind.
- Sitting characters sit on the seat surface (bunk, bench, chair), never sunk into it or floating.
- No pose snaps: every change of pose eases over a few frames.
- Check every action shot on a strip of 6 frames before the full render.

**Architecture must make sense.**
- Every staircase, door, ladder and walkway leads somewhere you can name (the yard stairs lead to the guard post's door).
- Rooms have walls, a floor and a ceiling line where the camera can see them; no floating platforms, no props through walls.
- Furniture is at real heights: tables at waist height, beds at knee height, windows above the bed.
- Same place, same layout: once a room exists, it does not change between shots unless the story changes it.

## Retention rules (what keeps people watching)
Measured from the reference video's transcript (1,691 words in 10:36, about 160 words a minute) plus published retention research. Every script is checked against this list before voicing.

1. **First 5 seconds:** open mid-crisis with a number and a stakes question. No intro, no "hey guys". The title and thumbnail promise is on screen within 10 seconds.
2. **By 0:30:** the rewind line. The cold-open question stays unanswered until the climax.
3. **Minutes 1 to 3, fast progression:** cover several days or upgrades quickly instead of lingering on day one. Show, don't announce.
4. **Re-engage at about 3:00 and 6:00** with a reveal bigger than the last one: a visible transformation, a shock, or a fact the viewer can test on themselves.
5. **Progress markers every 30 to 60 seconds:** say the counter out loud ("Day 20", "Level 40") and let the numbers escalate.
6. **Hook, then deliver:** before each reveal, a 2-to-4-word question ("Sound fake?", "Wait, how?", "And the worst part?"), answered within 5 seconds.
7. **A real fact every 60 to 90 seconds**, tied to the viewer's own body or life, with at least one "try it right now" moment.
8. **Two or three myth-busters** per video ("Most people think X. Wrong.").
9. **Punch sentences:** one or two words ("Gone.", "Wrong.", "Not anymore.") after a build-up.
10. **The friend reacts for the audience:** shock, jokes, worry.
11. **Skip the boring middle:** "Fast-forward to day 60" instead of showing every day.
12. **A visual change every 5 to 10 seconds:** a new tag, gadget, camera move or cut, always meaning something (no random zooms).
13. **The climax pays off the cold open, and the twist flips the obvious expectation.**
14. **Ending:** tie it back to real life, then one comment question with three concrete options. No long outro.
15. **Length:** about 1,600 to 1,700 words for 10 to 11 minutes.

## Set dressing and objects (every video, every scene)
- **Dress the whole room, not the shot.** Every set is built as a complete place: all walls, floor and ceiling line, and furniture and clutter in every direction the camera could ever look. No empty corners, no bare floor, no blank wall a camera could land on.
- **Fill the depth.** Foreground, middle and background all have something in them (a plant or table edge up front, the action in the middle, shelves, windows, signs and props at the back). Outdoors: buildings, trees, poles, signs and parked things to the horizon.
- **Objects must read as the object.** Each prop gets the details that make it recognizable at a glance. A guitar has its body shape, pickguard, pickups, frets, strings and tuning pegs. A car has windows, doors, mirrors, wheels with hubcaps, bumpers and lights. If a prop could be mistaken for a blob or a box, it isn't done.
- **Use the shared object library** (`src/look/objects.tsx`) so quality carries over between episodes; add new objects there, not inline.
- **No floating, no clipping:** everything rests on a surface, at a real height, and nothing passes through walls or people.
- **Motion stays calm:** no bouncing or bobbing bodies; idle sway is barely visible, walking has a soft step, and talking is a small nod.
- **Check before render:** one wide still of every set from the camera's widest angle; any empty area or unreadable object gets fixed first.

## Rendering rule
Render with `pipeline/render_chunks.sh episodes/<id>` (8 chunks, each its own single-worker renderer, 2 at a time). Never use concurrency 2 inside one render: it tiles random frames 3×3, and patching those leaves overlays (like the phone) jumping between sizes.
If it happens anyway: `python3 pipeline/find_glitches.py picture.mp4 bad.json`, re-render those frames with
`node fix_frames.mjs Episode bad.json out/fix` (one process at a time), then `python3 pipeline/splice_frames.py picture.mp4 bad.json out/fix fixed.mp4`.

## Script ↔ picture rules (learned from EP01 feedback: "pacing a little bad, some bad animations, not enough climax")
Every video, every line. These are checked before any render.

1. **Show exactly what the narrator says, at the moment it's said.** If the line says "chess", we see him at a board
   playing chess with an opponent. "Parallel park" = the car drives into the space. "Backflip" = a real flip
   (`act: backflip`). "Sink" = he drifts down through water (`act: sink`). "Dives in" = the character swims in
   (`act: swimIn`). "Hands shaking" = `act: shake`. "Writes your name" = we see the cup with the name. "Types" = the
   phone types it (`phone.typing`). A tag or a word on screen is never a substitute for the action.
2. **Every skill gained gets a ding.** Every "mastered" moment plays the chime and lights the counter. Time skips where
   the counter jumps (7 → 40) play a fast run of dings that climb in pitch, not silence.
3. **Pacing:** narration at about 150 words a minute (`voiceSpeed: 1.1` with Asher). No shot holds longer than ~4.5s;
   the engine auto-cuts long shots into ~3s pieces with alternating framings (opt out with `hold: true` only when the
   shot needs it). Cut any sentence that doesn't move the story or deliver a fact; keep facts to one short sentence.
4. **Climax checklist** (the last third must feel bigger than everything before it):
   - a ticking clock or countdown with heartbeat sound;
   - a beat of silence (music `none`) right before the payoff, then the big music bed lands on the payoff line;
   - crowd/scene sound (cheer, singing, splash), not just music;
   - motion: walk-ons, camera rising or pushing, lights/phones moving, confetti or another visual burst;
   - the twist gets its own sound (glitch) and a full-screen stamp.
5. **Sound for every physical event:** phone buzz on notifications, splash into water, bubbles underwater, rewind on
   the rewind, popper on confetti, crowd in arenas.
6. **Audit before render:** render one still at 75% of every line that has an action and check it against the text.
   Fix anything that doesn't literally show the line. Then render with `pipeline/render_chunks.sh`, then run
   `pipeline/find_glitches.py` on the result.
