---
name: psychology-animation
description: Make 2D stickman explainer animations for psychology YouTube videos (16:9 1920x1080, or 9:16 Shorts, detailed warm-orange sets (office, classroom, park...), thick light-colored outlined stickmen with a detached head and a mouth only, neckties with cloth physics, energetic Chatterbox narrator, GSAP + inline SVG, long eased camera slides or hard cuts with motion blur, huge creative typography). Use when asked for a psychology video, explainer animation, stickman animation, or a scene/cut for this channel.
---

# Psychology stickman animation

Pipeline: **script.txt → `tts.py` (Chatterbox) → `scenes.js` (GSAP + inline SVG) → `render.mjs` (Playwright frame-exact) → MP4.**

## Style rules (always)
- **Format:** 16:9, 1920×1080, 30 fps, H.264 + AAC.
- **Shorts (9:16, 1080×1920):** put `format.json` with `{ "width": 1080, "height": 1920 }` in the project folder; render.mjs, preview.mjs and the engine (`PA.W`/`PA.H`) follow it. Author the scenes for the tall frame (see `videos/iq-vs-eq-short/scenes.js`): backdrops are scaled 1.2x and centred with the floor line at y 1260, so characters stand at y 1340 (scale ~1.4) and sit at the centre of the frame; labels at y ~300, big words behind the characters at y ~560. Keep the bottom 380 px and the right 140 px free of anything important (Shorts caption and buttons). `c.split()` is 16:9 only. To reuse a long video's voice, copy its `.tts/` folder into the Short's project first: only new or edited lines are generated.
- **Background: a detailed set in every scene.** `BACKDROPS.<set>(c.bg)` (or `(sp.L.bg)` / `(sp.R.bg)` in a split) draws a full room or outdoor place under everything else, in warm Claude-orange tones: `office, meeting, breakroom, lobby, classroom, library, living, bedroom, street, park`. Pick the place the line is about (story at work: office/meeting/breakroom/lobby; learning: classroom/library; feelings and family: living/bedroom; activity: park/street). Interiors: wall down to y 930, floor below; characters stand at y 1010. Options: `{ flip, seed, dim, haze }`, `classroom { board: 'blank' }` (when you draw on the board), `bedroom { bed: false, moon: false }` (when the scene brings its own bed/moon), `street { ground: 985 }` (road top, for vehicles).
- **Stickman: light colors with a dark outline** (`#2E3542`, drawn as one merged silhouette). Colors are `PA.CHAR_COLORS` (`sky, mint, lilac, butter, rose, aqua, cloud`). Give each lead one fixed color for the whole video (e.g. `{ color: CC.sky }`); anyone without a color gets the next one from the cast cycle, so crowds are mixed. Light bodies get a dark mouth automatically. **Neckties:** `c.stickman(p, { tie: '#D9534F' })` adds a tie simulated with 2D verlet cloth physics: it swings on walks, hops, leans and falls (camera slides don't move it). Give office leads a tie each in their own color. Thick, rounded pictogram style: torso, arms and legs are all the **same thickness (40 px)** with round caps. The **torso is drawn in front**, with arms and legs behind it. **Head detached** with a small 10 px gap above the torso.
- **Face: no eyes, only a mouth.** The stickman **never talks** (no lip-sync); the voice is an off-screen narrator. The character reacts by **changing expression**: `c.expr(man, 'grin', at)`.
  - Closed mouths are a **curved line**: `neutral, happy, sad, worried, unsure`.
  - `surprised` and `shocked` are a **perfect oval**.
  - `grin` and `laugh` are an open D-shaped smile.
  - Pair each expression change with a pose change.
- Characters are big: `scale ≈ 1.3–1.5` (~65% of frame height) for the main one; 0.8–1.0 for secondary ones.
- **Animations finish before every scene change, and the wait after the narration is at most 0.5 s.** The fade or slide never starts while anything in the scene is still animating, and `respace.mjs` warns about any scene that keeps animating more than 0.5 s after its narration: start that animation earlier, shorten it, or mark looping/decorative motion `data: 'ambient'`. Particle bursts block a scene change only for their first 0.4 s. The engine records when each scene's last tween ends, and `respace.mjs` widens the narration gap only as much as needed (minimum: fade 0.45 s, slide 0.7 s). Looping background motion (idle breathing, spinning wheels) is marked `data: 'ambient'` and may run through the transition; don't tie other tweens to `c.dur`.
- **Pacing:** there's no maximum scene length, but **something must change every 2–4 s**: a pose, an expression, text appearing, a prop, or a cut. Never leave a still frame longer than 4 s. `c.idle(man)` adds constant breathing motion.
- **Transitions:**
  - **Camera slide** (default): the next scene is placed **far away** (`distance` 2.6 screens) in a *random* direction (8 directions, seeded). It uses `power3.inOut` easing over **1.0 s** (fast): it starts very slow, speeds up, then slows down to a very slow stop. **Heavy directional motion blur** (up to 140 px) follows the camera speed.
  - **Fade** (`{transition:'fade'}`): a 0.5 s crossfade, used **instead of hard cuts**. Use it when it's punchier than a slide, e.g. a punchline, a contrast, a sudden thought, or after two slides in a row. (`'cut'` still exists but don't use it.)
  - Parts joined into one video also crossfade (ffmpeg `xfade` + `acrossfade`, 0.5 s).
- **Lively, fun, lots happening.** Every scene gets a slow push-in and drifting dust motes automatically; text slams add a halo ring (a circle outline that grows) and a small shake; text pops and `c.popIn` add a halo ring (never stars on every pop-in); walks kick up footstep dust. On top of that, give every scene at least one hand-placed effect on a key word: confetti for wins, hearts for kindness, sparks for ideas, smoke for anger or worry, debris plus a flash and a big shake for crashes, speed lines for speed, a hop for excitement, a punch-in zoom for punchlines. Make physical gags physical: things fly off screen, crash off-screen with a shake, and bounce back in.
- **Comparing two characters:** use `c.split()`. Show both side by side with a divider first, then `take('L'|'R')` sweeps the side being talked about over the whole screen. Come back to the split whenever the story switches between them, and `merge()` (the divider shatters) when they come together.
- **No subtitles at the bottom. Ever.**
- **Huge text, be creative.** Vary it every scene with `c.bigText(layer, str, opts)`, then animate it in with `c.textIn(node, at, 'pop'|'slam'|'rise'|'fade')`:
  - `mode:'behind'`: a giant word *behind* the characters (on `c.bg`), usually `ghost`. Every big word gets a thick outline under its fill so it reads over the sets (`PA.STYLE.textOutline`, or `{ outline: false }` per word); with outlines on, `ghost` renders as a sand word with a dark outline.
  - `mode:'top'`: a headline at the top of the frame.
  - `mode:'side'`: rotated 90° (`rot:-90` or `90`) along the left or right edge.
  - `mode:'free'`: any x, y, rotation and size (tilted words, stacked words, in front on `c.fg`).
  - Colors (`PA.TEXT_COLORS`): `ghost #C4623F`, `cream #FBEBD9`, `navy #3E4A5C`, `deep #8E3B22`, `sand #F2B48F`, `white`. Add `stroke:'cream'` for outlined text. Use 1–3 words in ALL CAPS (Anton font). Pick words that carry the *emotion* of the line; don't transcribe it.

## Voice (Qwen3-TTS, older warm narrator) — default
`scripts/tts_qwen.py <projectDir>` reads `script.txt` (one narration line per row) and writes `voice.wav` and `timings.json` (start and end of each line).
- **Voice:** a warm, friendly man in his late fifties, deep and mellow (median pitch ≈ 115 Hz), a cheerful, wise storyteller who speaks clearly and slowly (≈ 165 wpm). VoiceDesign (`--design "..."`) creates `.tts/ref.wav` once; the Base model then clones it for every line, so the voice never changes between lines. Reuse one `ref.wav` across videos (`--ref path --ref-text "..."`) to keep the channel's voice.
- **Clarity check:** faster-whisper transcribes every clip; a clip is regenerated (new seed, up to 4 tries) if a word is wrong, unclear, or a short word is dragged out (> 0.45 s). Listen to any line still reported as flagged.
- **Avoid colons and "The answer is:"-style setups** in narration: they make the model pause and drawl ("is… a bit offf… BOTH!"). Write "Well, it's a bit of both!" instead.
- Clips are cached in `<projectDir>/.tts/`; only new or edited lines are regenerated (`--only 3,7` forces lines, 1-based).
- Post chain (ffmpeg): trims leading/trailing silence, mud cut, presence, de-ess, gentle compression, loudnorm −16 LUFS. CPU: ≈ 7–10× real time; a GPU is used automatically.
- **Simple English, for non-native speakers:** short sentences (one idea each, about 15 words max), common everyday words, no idioms or slang ("dry up", "not my thing", "crack a problem"), no rare words (say "personality", not "temperament"). Explain any technical term right after you say it. Repeat the subject instead of using unclear pronouns.
- Fallback engine: `scripts/tts.py` (Chatterbox; exaggeration 0.5, cfg 0.3, temperature 0.7, tempo 0.82 ≈ 170 wpm).

## Setup (once)
```bash
npm i gsap @fontsource/anton @fontsource/archivo-black   # in the repo root; playwright is preinstalled (else npm i playwright)
python3 -m venv .venv && .venv/bin/pip install torch==2.6.0 torchaudio==2.6.0 qwen-tts faster-whisper   # Qwen3-TTS voice + clarity check
# optional fallback: python3 -m venv .cb && .cb/bin/pip install chatterbox-tts "setuptools<81" soundfile
```


## Making a video
1. Create `videos/<name>/script.txt` (narration lines).
2. `.venv/bin/python .claude/skills/psychology-animation/scripts/tts_qwen.py videos/<name>`
3. Write `videos/<name>/scenes.js`. Size each scene to its narration lines with `PA.lines(i, j)` and place actions on spoken words with `c.at(line, 'word')`. `videos/iq-vs-eq/scenes.js` is the reference; `examples/test-5s/scenes.js` is the minimal version.
4. `node .claude/skills/psychology-animation/scripts/respace.mjs videos/<name>` sets the silence at every scene change so every animation finishes before the scene changes (`--hold 0` adds an extra still moment if wanted). It rewrites `voice.wav` and `timings.json` in place; run it again whenever you add, merge or retime scenes.
5. `node .claude/skills/psychology-animation/scripts/preview.mjs videos/<name>` writes `preview.png`, one frame per narration line, in a few seconds. Fix overlaps and clipped text, then preview again.
6. `node .claude/skills/psychology-animation/scripts/render.mjs videos/<name> --out videos/<name>/video.mp4` (about 2 s of render time per second of video).
7. Prefer one project per video (one `script.txt`, one `scenes.js`), so effects like the split screen can span the story. Long videos can also be made in parts (each with its own `script.txt`) and joined with a 0.5 s `xfade`/`acrossfade`; give the earlier part's last scene `PA.lines(i, i, 1.0)`.

## scenes.js API
```js
const { POSES } = PA;   // stand, hips, explain, shrug, think, point, sad, cheer, wave, sit, walkA, walkB
PA.scene(3.5, { transition: 'slide' /* or 'fade' */, dir: [1,0] /* optional; random otherwise */ }, (c) => {
  // c.bg (behind), c.mid (characters), c.fg (front); c.tl = master timeline; c.t0 = scene start (s)
  const word = c.bigText(c.bg, 'FEAR', { mode: 'behind', color: 'ghost', size: 440 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.4, expr: 'happy' });
  c.idle(man);                                       // breathing bob for the whole scene
  c.tl.to(man, { ...POSES.explain, duration: 0.5, ease: 'back.out(1.6)' }, c.t0 + 0.2);
  c.textIn(word, 1.0, 'slam');                       // change at ~1 s
  c.expr(man, 'shocked', 1.0);                       // react (with a small head pop)
  c.tl.to(man, { ...POSES.shrug, duration: 0.4, ease: 'sine.inOut' }, c.t0 + 2.6);   // change at ~2.6 s
});
window.TOTAL = PA.build({ seed: 11, slide: 1.0, distance: 2.6, ease: 'power3.inOut' });
```
Narration timing (from `timings.json`, injected as `window.TIMINGS`):
- `PA.lines(i, j)` returns the duration of a scene covering narration lines `i` to `j`. Scenes cut 0.2 s before their first line, and the last scene gets 1.6 s of tail. **Size every scene with `PA.lines()`**: `respace.mjs` reads it to know where the scene changes are.
- `c.at(i, 'word', offset)` returns the scene-local time when `'word'` is spoken in line `i`. The word must appear in that line exactly (case-sensitive), or the page throws an error; after editing the script, fix the cues. It's estimated from the word's character position, so it's usually within about 0.3 s.
- Write scenes in terms of these, never hard-coded seconds, so regenerating the voice keeps everything in sync.

Rig state (all tweenable with GSAP) is `x, y` (feet), `scale, rot (whole body, e.g. -90 to lie down), lean, headTilt, facing (-1..1, shifts the mouth), lSh, lEl, rSh, rEl, lHip, lKnee, rHip, rKnee, bob, smile (-1..1), open (0..1), mouthW, opacity`. Angles are in degrees, with 0 hanging straight down.

- **Effects** (scene-local times; all deterministic):
  - `c.burst(layer, x, y, at, { kind, n, power, spread: [deg, deg], speed, colors, grav, life })` — kinds: `confetti, spark, dust, star, heart, smoke, debris` (no `star` bursts on things appearing; use `c.ring` halos). Angles: 0° = right, 90° = down, 270° = up.
  - `c.shake(at, amp=30, dur=0.5)`, `c.flash(at, color, peak, dur)`, `c.ring(layer, x, y, at, { r, color, width, dur })`, `c.speedLines(layer, at, dur, { dir, n, y0, y1 })`, `c.punch(at, amount, x, y)` (quick zoom), `c.hop(man, at, height)` (jump + landing dust), `c.popIn(g, at, scale)` (prop pop with sparkles).
  - `c.textIn(node, at, kind, false)` skips the automatic flair. Mark looping background tweens `data: 'ambient'` so scene changes don't wait for them.
  - `c.split(o)` → `{ L, R, div, take(side, at), merge(at) }`; `L`/`R` have `bg, mid, fg` layers. Author panel content full-frame (centre x 960). Reference: the intro, Sam, difference and outro scenes in `videos/iq-vs-eq/scenes.js`.
- **Walking:** `c.walk(man, toX, at, dur)` turns the character to face the way it walks (`facing` ±1, walk poses mirrored for leftward walks, so it never moonwalks), moves it with a walk cycle and settles into a standing pose. For custom steps (e.g. climbing stairs), mirror `POSES.walkA/walkB` angles yourself when going left. Use `facing` (-1 to 1) to make characters look at each other.
- **Props** (`assets/props.js`, `window.PROPS`): `bulb, heart, table, clock, door, bubble (speech), face (floating head), bellCurve, splitBar, book, note, zzz, moon, bed, balance, car, tire, steering, stairs, bike, puzzle, chart, pause, scribble, paper`.
  - Each returns `{ g, ...parts }`.
  - Pop props in with a scale tween. Draw curves by tweening `stroke-dashoffset` from `len` to 0. Rotate parts with `svgOrigin` given in the *parent's* coordinates (a wheel at `translate(190 10)` spins with `svgOrigin: '190 10'`; `'0 0'` would make it orbit the parent's origin).
  - New props: draw them with `PA.el(tag, attrs, parent)` in navy, cream, sand or deep, in the same thick rounded style, and add them to `props.js` if they're reusable.

Timeline rules: animate only through `c.tl` at absolute times (`c.t0 + …`) so rendering is frame-exact. Never use `setTimeout` or `requestAnimationFrame`. To preview live, open the generated `index.html?play` in a browser.

## Files
- `assets/engine.js`: stage, stickman rig, poses, expressions, text, scenes, slide/cut transitions, motion blur, `PA.seek(t)`.
- `assets/props.js`: reusable props library.
- `assets/backdrops.js`: detailed scene sets (`window.BACKDROPS`).
- `assets/template.html`: page shell (render.mjs fills in GSAP, fonts, timings, engine, props and scenes).
- `scripts/tts_qwen.py`: Qwen3-TTS narration (default), voice chain, timings.
- `scripts/tts.py`: Chatterbox narration (fallback).
- `scripts/render.mjs`: Playwright renders PNG frames, ffmpeg encodes them and muxes in `voice.wav`.
- `scripts/respace.mjs`: sets the narration gaps so every animation finishes before its scene changes.
- `scripts/preview.mjs`: contact sheet of chosen moments, without a full render.
- `examples/test-5s/`: a 5 s test (long blurred slide, expressions, text pop-ins behind, at the side and free) plus `test-5s.mp4`.
