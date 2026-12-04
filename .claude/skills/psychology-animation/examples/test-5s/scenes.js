// 5-second test: slide transition (random direction) + a hard cut. Every scene <= 6 s.
const env = window.MOUTH_ENV;               // lip-sync envelope from tts.py (or null)
const { POSES } = PA;

// Scene 1 — huge tone-on-tone word BEHIND the character
PA.scene(2.0, {}, (c) => {
  c.bigText(c.bg, 'OVERTHINK', { mode: 'behind', color: 'ghost', size: 440 });
  const man = c.stickman(c.mid, { x: 960, y: 1000, scale: 1.4 });
  c.tl.to(man, { ...POSES.explain, duration: 0.6, ease: 'sine.inOut' }, c.t0 + 0.2);
  c.tl.to(man, { bob: -6, duration: 0.9, ease: 'sine.inOut', yoyo: true, repeat: 1 }, c.t0);
  c.talk(man, 0, 2.0, env);
});

// Scene 2 — slide in (random direction, sine in/out + motion blur); word rotated 90°
PA.scene(1.3, { transition: 'slide' }, (c) => {
  c.bigText(c.bg, 'ENEMY?', { mode: 'side', color: 'cream', x: 250, size: 300 });
  const man = c.stickman(c.mid, { x: 1150, y: 990, scale: 1.4, ...POSES.think });
  c.tl.fromTo(man, { headTilt: 0 }, { headTilt: 14, duration: 0.8, ease: 'sine.inOut' }, c.t0 + 0.3);
  c.talk(man, 0, 1.3, env);
});

// Scene 3 — HARD CUT; outlined word at the top, two characters
PA.scene(1.7, { transition: 'cut' }, (c) => {
  c.bigText(c.bg, 'IT PROTECTS YOU', { mode: 'top', color: 'navy', size: 160, y: 160 });
  const sage = c.stickman(c.mid, { x: 720, y: 1010, scale: 1.4, ...POSES.stand });
  const kid  = c.stickman(c.mid, { x: 1250, y: 1010, scale: 1.0, ...POSES.sad, color: '#4A576B' });
  c.tl.to(sage, { lSh: 55, lEl: 40, lean: -4, duration: 0.5, ease: 'sine.out' }, c.t0 + 0.1);
  c.tl.to(kid, { lean: 0, headTilt: 0, duration: 0.6, ease: 'sine.inOut' }, c.t0 + 0.5);
  c.talk(sage, 0, 1.7, env);
});

window.TOTAL = PA.build({ seed: 11, slide: 0.7 });
