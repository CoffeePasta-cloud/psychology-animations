// IQ vs EQ, parts 1–2 (hook + Alex: high IQ, low EQ). Timed to timings.json.
// Scenes are sized with PA.lines(); actions are placed on spoken words with c.at().
const { POSES, el, TEXT_COLORS: C } = PA;
const NAVY = '#3E4A5C', ALT = '#55637A', CREAM = C.cream, SAND = C.sand, DEEP = C.deep;

// simple props in the same thick rounded style
const bulb = (p, x, y, s = 1) => {
  const g = el('g', { transform: `translate(${x} ${y}) scale(${s})` }, p);
  el('circle', { cx: 0, cy: 0, r: 42, fill: SAND }, g);
  el('rect', { x: -20, y: 36, width: 40, height: 26, rx: 8, fill: NAVY }, g);
  [-60, -30, 0, 30, 60].forEach((a) => el('line', { x1: 0, y1: -62, x2: 0, y2: -86, stroke: CREAM, 'stroke-width': 10, 'stroke-linecap': 'round', transform: `rotate(${a})` }, g));
  return g;
};
const table = (p, x, y, w) => {
  const g = el('g', {}, p);
  el('rect', { x: x - w / 2, y, width: w, height: 30, rx: 15, fill: DEEP }, g);
  el('rect', { x: x - w / 2 + 40, y: y + 20, width: 26, height: 150, rx: 13, fill: DEEP }, g);
  el('rect', { x: x + w / 2 - 66, y: y + 20, width: 26, height: 150, rx: 13, fill: DEEP }, g);
  return g;
};

// ── 1. HOOK: "Imagine two people walk into the same office on the same Monday morning."
PA.scene(PA.lines(0), {}, (c) => {
  const word = c.bigText(c.bg, 'IMAGINE', { mode: 'behind', color: 'ghost', size: 430 });
  const mon = c.bigText(c.fg, 'MONDAY 9:00', { mode: 'top', color: 'cream', size: 110, y: 110 });
  const a = c.stickman(c.mid, { x: -150, y: 1010, scale: 1.25, expr: 'neutral' });
  const b = c.stickman(c.mid, { x: 2070, y: 1010, scale: 1.25, expr: 'neutral', color: ALT });
  c.textIn(word, 0.15, 'slam');
  c.walk(a, 700, 0.1, 1.4); c.walk(b, 1220, 0.1, 1.4);
  c.tl.to(a, { facing: 1, duration: 0.2 }, c.t0 + 1.55); c.tl.to(b, { facing: -1, duration: 0.2 }, c.t0 + 1.55);
  c.textIn(mon, c.at(0, 'Monday'), 'rise');                                // "...on the same Monday morning"
  c.expr(a, 'happy', c.at(0, 'Monday', 0.1)); c.expr(b, 'happy', c.at(0, 'Monday', 0.3));
  c.idle(a, 1.7, c.dur - 1.7); c.idle(b, 1.7, c.dur - 1.7);
});

// ── 2. "The first one is Alex. Alex is a genius."
PA.scene(PA.lines(1), { transition: 'slide' }, (c) => {
  const name = c.bigText(c.bg, 'ALEX', { mode: 'side', color: 'cream', x: 250, size: 300 });
  const gen = c.bigText(c.bg, 'GENIUS', { mode: 'behind', color: 'ghost', size: 400, x: 1100 });
  const alex = c.stickman(c.mid, { x: 1100, y: 1010, scale: 1.4, expr: 'neutral' });
  c.idle(alex);
  c.textIn(name, c.at(1, 'Alex'), 'rise');
  c.textIn(gen, c.at(1, 'genius'), 'slam');                                // "...is a genius"
  c.tl.to(alex, { ...POSES.hips, duration: 0.45, ease: 'back.out(1.6)' }, c.t0 + c.at(1, 'genius'));
  c.expr(alex, 'grin', c.at(1, 'genius'));
  const b = bulb(c.fg, 1100, 175, 1);                        // lightbulb pops over Alex's head
  c.tl.fromTo(b, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)', immediateRender: true }, c.t0 + c.at(1, 'genius', 0.2));
});

// ── 3. "Alex can crack in ten minutes a problem that takes everyone else a week."
PA.scene(PA.lines(2), { transition: 'fade' }, (c) => {
  // clock
  const clock = el('g', { transform: 'translate(930 330)' }, c.mid);
  el('circle', { r: 120, fill: CREAM, stroke: NAVY, 'stroke-width': 18 }, clock);
  const minute = el('line', { x1: 0, y1: 0, x2: 0, y2: -88, stroke: NAVY, 'stroke-width': 14, 'stroke-linecap': 'round' }, clock);
  const hour = el('line', { x1: 0, y1: 0, x2: 52, y2: 0, stroke: NAVY, 'stroke-width': 16, 'stroke-linecap': 'round' }, clock);
  c.tl.fromTo(minute, { rotation: 0, svgOrigin: '0 0' }, { rotation: 360 * 2, svgOrigin: '0 0', duration: 1.4, ease: 'power2.inOut' }, c.t0 + 0.2);
  c.tl.fromTo(hour, { rotation: 0, svgOrigin: '0 0' }, { rotation: 60, svgOrigin: '0 0', duration: 1.4, ease: 'power2.inOut' }, c.t0 + 0.2);
  const ten = c.bigText(c.bg, '10 MIN', { mode: 'free', color: 'deep', x: 930, y: 560, size: 130, rot: -4 });
  const week = c.bigText(c.bg, '1 WEEK', { mode: 'free', color: 'ghost', x: 1520, y: 300, size: 240, rot: 6 });
  const alex = c.stickman(c.mid, { x: 560, y: 1010, scale: 1.1, expr: 'neutral', ...POSES.think });
  const o1 = c.stickman(c.mid, { x: 1380, y: 1010, scale: 1.05, expr: 'neutral', color: ALT });
  const o2 = c.stickman(c.mid, { x: 1660, y: 1010, scale: 1.05, expr: 'neutral', color: ALT });
  c.idle(alex); c.idle(o1, 0, c.dur, 5, 1.4); c.idle(o2, 0, c.dur, 5, 1.8);
  c.textIn(ten, c.at(2, 'ten'), 'pop');
  c.tl.to(alex, { ...POSES.cheer, headTilt: 0, duration: 0.4, ease: 'back.out(2)' }, c.t0 + c.at(2, 'minutes'));
  c.expr(alex, 'laugh', c.at(2, 'minutes'));
  c.textIn(week, c.at(2, 'week'), 'slam');                               // "...takes everyone else a week"
  c.expr(o1, 'shocked', c.at(2, 'week', 0.1)); c.expr(o2, 'surprised', c.at(2, 'week', 0.2));
  c.tl.to([o1, o2], { ...POSES.shrug, duration: 0.4, ease: 'sine.inOut' }, c.t0 + c.at(2, 'week', 0.1));
});

// ── 4. "Then, in the team meeting, a coworker shares an idea, and Alex says, 'That's a dumb idea.'"
PA.scene(PA.lines(3), { transition: 'slide' }, (c) => {
  const meet = c.bigText(c.bg, 'TEAM MEETING', { mode: 'top', color: 'cream', size: 120, y: 110 });
  const dumb = c.bigText(c.bg, '"DUMB."', { mode: 'behind', color: 'deep', size: 470, y: 430 });
  table(c.bg, 960, 760, 560);
  const alex = c.stickman(c.mid, { x: 520, y: 1010, scale: 1.25, expr: 'neutral', facing: 1 });
  const cw = c.stickman(c.mid, { x: 1400, y: 1010, scale: 1.2, expr: 'happy', facing: -1, color: ALT });
  c.idle(alex); c.idle(cw, 0, c.dur, 6, 1.3);
  c.textIn(meet, 0.2, 'rise');
  // coworker shares an idea (~10.9 s)
  const b = bulb(c.fg, 1400, 260, 0.9);
  c.tl.fromTo(b, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)', immediateRender: true }, c.t0 + c.at(3, 'shares'));
  c.tl.to(cw, { ...POSES.explain, lSh: -45, lEl: -70, rSh: -20, duration: 0.45, ease: 'back.out(1.6)' }, c.t0 + c.at(3, 'shares'));
  c.expr(cw, 'grin', c.at(3, 'shares', 0.1));
  c.expr(alex, 'unsure', c.at(3, 'and Alex'));
  // "That's a dumb idea." (~13.6 s)
  c.tl.to(alex, { ...POSES.point, duration: 0.3, ease: 'power2.out' }, c.t0 + c.at(3, 'dumb'));
  c.textIn(dumb, c.at(3, 'dumb', 0.1), 'slam');
  c.tl.to(b, { y: 520, rotation: 40, opacity: 0, duration: 0.6, ease: 'power2.in' }, c.t0 + c.at(3, 'dumb', 0.3));
  c.expr(cw, 'sad', c.at(3, 'dumb', 0.3));
  c.tl.to(cw, { ...POSES.sad, duration: 0.6, ease: 'sine.inOut' }, c.t0 + c.at(3, 'dumb', 0.3));
});

// ── 5. "The room goes quiet. After that, people stop sharing ideas with Alex, and the lunch invites dry up."
PA.scene(PA.lines(4), { transition: 'fade' }, (c) => {
  const sil = c.bigText(c.bg, 'SILENCE', { mode: 'side', color: 'sand', x: 1720, size: 260, rot: 90 });
  const lunch = c.bigText(c.bg, 'NO LUNCH INVITES', { mode: 'free', color: 'ghost', x: 820, y: 230, size: 130, rot: -3 });
  const alex = c.stickman(c.mid, { x: 520, y: 1010, scale: 1.25, expr: 'neutral', facing: 1 });
  const ws = [900, 1130, 1360].map((x, i) => c.stickman(c.mid, { x, y: 1010, scale: 1.05, color: ALT, expr: 'unsure', facing: -1 }));
  c.idle(alex);
  c.textIn(sil, 0.25, 'fade');
  c.expr(alex, 'unsure', c.at(4, 'quiet'));
  // people turn away and walk off (~17 s)
  ws.forEach((w, i) => { c.walk(w, 2150 + i * 200, c.at(4, 'people') + i * 0.15, 1.8); });
  c.textIn(lunch, c.at(4, 'lunch'), 'pop');
  c.expr(alex, 'sad', c.at(4, 'lunch', 0.1));
  c.tl.to(alex, { ...POSES.sad, x: 760, duration: 0.8, ease: 'sine.inOut' }, c.t0 + c.at(4, 'lunch', 0.1));
});

// ── 6. "When a team-lead job opens up, Alex doesn't get it, and has no idea why."
PA.scene(PA.lines(5, 5, 1.0), { transition: 'slide' }, (c) => {
  const why = c.bigText(c.bg, 'WHY?', { mode: 'behind', color: 'cream', size: 520, x: 1180, y: 430 });
  // door with a sign
  const door = el('g', {}, c.mid);
  el('rect', { x: 260, y: 330, width: 320, height: 680, rx: 14, fill: 'none', stroke: NAVY, 'stroke-width': 22 }, door);
  const panel = el('rect', { x: 271, y: 341, width: 298, height: 658, fill: DEEP }, door);
  el('rect', { x: 290, y: 250, width: 260, height: 66, rx: 12, fill: CREAM }, door);
  const sign = el('text', { x: 420, y: 284, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Anton', 'font-size': 44, fill: NAVY, 'letter-spacing': 2 }, door);
  sign.textContent = 'TEAM LEAD';
  c.tl.fromTo(panel, { scaleX: 0.15, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.35, ease: 'power3.in', immediateRender: true }, c.t0 + c.at(5, "doesn't")); // door slams shut
  const alex = c.stickman(c.mid, { x: 1180, y: 1010, scale: 1.35, expr: 'happy', facing: -1 });
  c.idle(alex);
  c.tl.to(alex, { ...POSES.point, lSh: -95, lean: 4, duration: 0.35 }, c.t0 + 0.4);  // reaches toward the door
  c.expr(alex, 'surprised', c.at(5, "doesn't", 0.35));
  c.tl.to(alex, { ...POSES.stand, duration: 0.3 }, c.t0 + c.at(5, "doesn't", 0.35));
  c.textIn(why, c.at(5, 'why'), 'slam');                                 // "...no idea why"
  c.tl.to(alex, { ...POSES.shrug, duration: 0.45, ease: 'back.out(1.6)' }, c.t0 + c.at(5, 'why'));
  c.expr(alex, 'unsure', c.at(5, 'why', 0.05));
});

window.TOTAL = PA.build({ seed: 23, slide: 1.5 }) // rendered with the older 1.5 s slide;
