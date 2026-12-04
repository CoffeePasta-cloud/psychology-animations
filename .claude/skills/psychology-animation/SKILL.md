---
name: psychology-animation
description: Make 2D stickman explainer animations for psychology YouTube videos (16:9, 1920x1080, Claude-orange background, thick navy-gray exit-sign stickmen with a mouth only, Chatterbox wise-old-man ASMR narration, GSAP + inline SVG, camera-slide or hard-cut transitions with motion blur, huge creative typography). Use when asked for a psychology video, explainer animation, stickman animation, or a scene/cut for this channel.
---

# Psychology stickman animation

Pipeline: **script.txt → `tts.py` (Chatterbox) → `scenes.js` (GSAP + inline SVG) → `render.mjs` (Playwright frame-exact) → MP4.**

## Style rules (always)
- **Format:** 16:9, 1920×1080, 30 fps, H.264 + AAC.
- **Background:** plain Claude orange `#D97757`. Nothing else in the background except huge text.
- **Stickman:** `#3E4A5C` (dark gray with a hint of navy — never near-black). Thick like the green EXIT-sign pictogram: torso 88 px, limbs 48 px, round caps. **Head detached** with a small gap (18 px) above the torso. **No face — only a mouth**, lip-synced to the voice.
- Characters are big: `scale ≈ 1.3–1.5` (~65% of frame height) for the main character; smaller (0.8–1.0) for secondary ones (a variant color like `#4A576B` is fine).
- **Scene/cut length: never more than 6 s.** `PA.scene()` throws if > 6. Aim for 1.5–4 s per cut.
- **Transitions:** default is a **camera slide** in a *random* direction (8 directions, seeded) with `sine.inOut`, 0.6–0.8 s, with **directional motion blur** proportional to camera speed. Use a **hard cut** (`{transition:'cut'}`) when it's punchier: a beat/contrast/punchline, a sudden thought, or after two slides in a row. Mix roughly 60% slide / 40% cut.
- **No subtitles at the bottom. Ever.**
- **Huge text, be creative**, vary it every scene (`c.bigText(layer, str, opts)`):
  - `mode:'behind'` — giant word *behind* the characters (put it on `c.bg`), tone-on-tone `ghost` color works best.
  - `mode:'top'` — headline at the top of the frame.
  - `mode:'side'` — rotated 90° (`rot:-90` or `90`) along the left/right edge.
  - `mode:'free'` — any x/y/rot/size (tilted words, stacked words, etc).
  - Colors (`PA.TEXT_COLORS`): `ghost #C4623F`, `cream #FBEBD9`, `navy #3E4A5C`, `deep #8E3B22`, `sand #F2B48F`, `white`. Also `stroke:'cream'` for outlined text. Use 1–3 words, ALL CAPS, Anton font. Animate it sometimes (fade/scale/slide in, letter-spacing tween), and pick words that carry the *emotion* of the line, not a transcript.
- Keep character motion alive: idle bob, pose changes with `sine.inOut`, never fully frozen.

## Voice (Chatterbox, wise old man, ASMR)
`scripts/tts.py <projectDir>` reads `script.txt` (one line ≈ one scene) and writes `voice.wav`, `mouth.json` (60 fps lip-sync envelope) and `timings.json` (start/end per line — use them to size the scenes).
- Delivery: `exaggeration 0.3`, `cfg 0.3` (slow, calm), `temperature 0.7`.
- Wise-man/ASMR chain (ffmpeg): pitch −3 semitones (deeper, older), tempo ×0.94–0.97, chest-warmth EQ (+4 dB @140 Hz), soft harshness/de-ess cuts, breathy air shelf, gentle compression, tiny intimate room, loudnorm −16 LUFS.
- For a better wise-old-man timbre pass `--ref old_man.wav` (5–15 s clean clip of a calm, deep, older male voice the user has rights to). Write lines short and calm, with commas for pauses.
- Options: `--pitch -3 --tempo 0.95 --pause 0.35 --lead 0.1 --seed 42`.

## Setup (once)
```bash
npm i gsap @fontsource/anton @fontsource/archivo-black   # in the repo root; playwright is preinstalled (else npm i playwright)
python3 -m venv .venv && .venv/bin/pip install chatterbox-tts "setuptools<81" soundfile
# setuptools<81 keeps pkg_resources, which Chatterbox's watermarker (resemble-perth) needs.
```
Chatterbox runs on CPU (~30 s per short line) — GPU/MPS used automatically if present.

## Making a video
1. Create `videos/<name>/script.txt` (narration lines).
2. `.venv/bin/python .claude/skills/psychology-animation/scripts/tts.py videos/<name>`
3. Write `videos/<name>/scenes.js` sized to `timings.json` (copy `examples/test-5s/scenes.js`).
4. `node .claude/skills/psychology-animation/scripts/render.mjs videos/<name> --out videos/<name>/video.mp4`
5. Check a contact sheet of a few frames (`ffmpeg -vf "select=...,tile=2x2"`), fix, re-render.

## scenes.js API
```js
const env = window.MOUTH_ENV;        // lip-sync envelope (null → fake talking)
const { POSES } = PA;                 // stand, explain, shrug, think, point, sad, cheer, sit, walkA, walkB
PA.scene(2.5, { transition: 'slide' /* or 'cut' */, dir: [1,0] /* optional; random otherwise */ }, (c) => {
  // c.bg (behind), c.mid (characters), c.fg (front); c.tl = master timeline; c.t0 = scene start (s)
  c.bigText(c.bg, 'FEAR', { mode: 'behind', color: 'ghost', size: 440 });
  const man = c.stickman(c.mid, { x: 960, y: 1000, scale: 1.4, ...POSES.stand });
  c.tl.to(man, { ...POSES.explain, duration: 0.6, ease: 'sine.inOut' }, c.t0 + 0.2);
  c.talk(man, 0, 2.5, env);          // mouth follows the voice for this scene
});
window.TOTAL = PA.build({ seed: 11, slide: 0.7 });
```
Rig state (all tweenable with GSAP): `x, y` (feet), `scale, lean, headTilt, facing (-1..1, shifts mouth), lSh, lEl, rSh, rEl, lHip, lKnee, rHip, rKnee, bob, mouth, opacity`. Angles in degrees, 0 = hanging down. Walk: tween `x` while yoyo-ing between `POSES.walkA/walkB`. Props (chairs, arrows, hearts, thought bubbles) → draw inline SVG with `PA.el(tag, attrs, c.mid)` in navy/cream/deep, same thick rounded style.

Rules for the timeline: only animate through `c.tl` at absolute times (`c.t0 + …`) so rendering is frame-exact; never use `setTimeout`/`requestAnimationFrame`. Preview live by opening the generated `index.html?play` in a browser.

## Files
- `assets/engine.js` — stage, stickman rig, poses, text, scenes, slide/cut transitions, motion blur, `PA.seek(t)`.
- `assets/template.html` — page shell (render.mjs fills in GSAP, fonts, engine, scenes, mouth envelope).
- `scripts/tts.py` — Chatterbox narration + ASMR chain + lip-sync envelope + timings.
- `scripts/render.mjs` — Playwright → PNG frames → ffmpeg (muxes `voice.wav`).
- `examples/test-5s/` — 5 s test (slide with blur, hard cut, behind/side/top text, lip sync) + `test-5s.mp4`.
