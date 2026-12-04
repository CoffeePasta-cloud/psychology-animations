// 5-second test. The stickman never talks: a narrator speaks, the character reacts with expressions.
// Something changes every 1–4 s (pose, expression, text appearing). Long, quad-eased camera slide with motion blur.
const { POSES } = PA;

// Scene 1 — "Hey! Your brain is not your enemy!"
PA.scene(2.3, {}, (c) => {
  const word = c.bigText(c.bg, 'ENEMY?', { mode: 'behind', color: 'ghost', size: 460 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.4, expr: 'happy' });
  c.idle(man);
  c.tl.to(man, { ...POSES.wave, duration: 0.35, ease: 'back.out(2)' }, c.t0 + 0.05);   // "Hey!"
  c.tl.to(man, { lEl: 60, duration: 0.18, ease: 'sine.inOut', yoyo: true, repeat: 3 }, c.t0 + 0.4);
  c.textIn(word, 1.0, 'slam');                                                      // "...enemy!"
  c.expr(man, 'surprised', 1.0);
  c.tl.to(man, { ...POSES.shrug, duration: 0.4, ease: 'sine.inOut' }, c.t0 + 1.1);
});

// Scene 2 — "It's just trying to protect you!"  (slides in from far away, random direction)
PA.scene(2.7, { transition: 'slide' }, (c) => {
  const side = c.bigText(c.bg, 'PROTECT', { mode: 'side', color: 'cream', x: 230, size: 280 });
  const top  = c.bigText(c.fg, 'YOU', { mode: 'free', color: 'deep', x: 1560, y: 300, size: 260, rot: 8 });
  const man = c.stickman(c.mid, { x: 1000, y: 1010, scale: 1.4, expr: 'unsure', ...POSES.think });
  c.idle(man);
  c.textIn(side, 0.3, 'rise');
  c.expr(man, 'grin', 0.6);
  c.tl.to(man, { ...POSES.hips, headTilt: 0, duration: 0.45, ease: 'back.out(1.6)' }, c.t0 + 0.6);
  c.textIn(top, 1.2, 'pop');
  c.tl.to(man, { ...POSES.cheer, duration: 0.4, ease: 'back.out(2)' }, c.t0 + 1.6);
  c.expr(man, 'laugh', 1.6);
});

window.TOTAL = PA.build({ seed: 5, slide: 1.2, distance: 2.6, ease: 'power1.inOut' });
