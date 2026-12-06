// IQ vs EQ (one project). Every scene is sized to its narration line(s) with PA.lines(),
// and actions are placed on spoken words with c.at(line, 'word').
const R = PROPS, K = R.COLORS;
const pop = (c, g, at, s = 1) => c.popIn(g, at, s);
const draw = (c, path, len, at, dur = 1.2) => c.tl.fromTo(path, { attr: { 'stroke-dashoffset': len } }, { attr: { 'stroke-dashoffset': 0 }, duration: dur, ease: 'power2.inOut' }, c.t0 + at);
const fadeIn = (c, g, at, d = 0.4) => c.tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: d, immediateRender: true }, c.t0 + at);
const pose = (c, man, P, at, d = 0.4, ease = 'back.out(1.6)') => c.tl.to(man, { ...P, duration: d, ease }, c.t0 + at);

const { POSES } = PA;
// Alex and Sam keep one light color and a necktie each; everyone else gets a color from the cast cycle
const CC = PA.CHAR_COLORS, BD = BACKDROPS;
const ALEX = { color: CC.sky, tie: '#D9534F' }, SAM = { color: CC.mint, tie: '#3F6FD8' };

{ // ── PART 1–2: Alex ──
const { POSES, el, TEXT_COLORS: C } = PA;
const NAVY = '#3E4A5C', ALT = '#55637A', CREAM = C.cream, SAND = C.sand, DEEP = C.deep;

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

// ── 1. HOOK: split screen ─────────────────────────────────────────────────
// 0 "Imagine two people. They start work at the same office on the same Monday morning."
// 1 "The first one is Alex. Alex is a genius."   -> Alex's side takes over the screen
PA.scene(PA.lines(0, 1), {}, (c) => {
  const sp = c.split();
  BD['office'](sp.L.bg); BD['office'](sp.R.bg);
  const img = c.bigText(c.fg, 'IMAGINE...', { mode: 'free', color: 'cream', x: 960, y: 140, size: 150, rot: -3 });
  const mon = c.bigText(c.fg, 'MONDAY 9:00', { mode: 'free', color: 'navy', x: 960, y: 290, size: 80, rot: 2 });
  const lA = c.bigText(sp.L.bg, 'ALEX', { mode: 'behind', color: 'ghost', size: 300, y: 560 });
  const lS = c.bigText(sp.R.bg, 'SAM', { mode: 'behind', color: 'ghost', size: 300, y: 560 });
  const alex = c.stickman(sp.L.mid, { ...ALEX, x: 300, y: 1010, scale: 1.1, expr: 'neutral' });
  const sam = c.stickman(sp.R.mid, { ...SAM, x: 1620, y: 1010, scale: 1.1, expr: 'neutral' });
  c.textIn(img, 0.15, 'slam');
  c.walk(alex, 960, 0.3, 1.5); c.walk(sam, 960, 0.3, 1.5);
  c.idle(alex, 1.9, c.dur - 1.9); c.idle(sam, 1.9, 3);
  c.textIn(lA, 0.9, 'fade', false); c.textIn(lS, 1.0, 'fade', false);
  c.textIn(mon, c.at(0, 'Monday'), 'pop');
  c.expr(alex, 'happy', c.at(0, 'Monday', 0.1)); c.expr(sam, 'happy', c.at(0, 'Monday', 0.3));
  c.hop(alex, c.at(0, 'Monday', 0.1), 70); c.hop(sam, c.at(0, 'Monday', 0.3), 70);
  // "The first one is Alex" -> Alex's side sweeps over the whole screen
  const tk = c.at(1, 'first');
  c.tl.to([img, mon], { opacity: 0, duration: 0.3 }, c.t0 + tk);
  sp.take('L', tk);
  c.tl.to(lA, { opacity: 0, duration: 0.3 }, c.t0 + tk + 0.3);
  const name = c.bigText(sp.L.bg, 'ALEX', { mode: 'side', color: 'cream', x: 250, size: 300 });
  const gen = c.bigText(sp.L.bg, 'GENIUS', { mode: 'behind', color: 'ghost', size: 420, x: 1060 });
  c.textIn(name, c.at(1, 'Alex'), 'rise');
  c.textIn(gen, c.at(1, 'genius'), 'slam');
  pose(c, alex, POSES.hips, c.at(1, 'genius'), 0.45);
  c.expr(alex, 'grin', c.at(1, 'genius'));
  c.punch(c.at(1, 'genius'), 0.07, 960, 600);
  const b = R.bulb(sp.L.fg, 960, 175, 1);
  pop(c, b.g, c.at(1, 'genius', 0.2));
  c.burst(sp.L.fg, 960, 175, c.at(1, 'genius', 0.35), { kind: 'spark' });
  c.ring(sp.L.fg, 960, 175, c.at(1, 'genius', 0.35), { r: 260 });
});

// ── 3. "Alex can crack in ten minutes a problem that takes everyone else a week."
PA.scene(PA.lines(2), { transition: 'fade' }, (c) => {
  BD['office'](c.bg);
  // clock
  const clock = el('g', { transform: 'translate(930 330)' }, c.mid);
  el('circle', { r: 120, fill: CREAM, stroke: NAVY, 'stroke-width': 18 }, clock);
  const minute = el('line', { x1: 0, y1: 0, x2: 0, y2: -88, stroke: NAVY, 'stroke-width': 14, 'stroke-linecap': 'round' }, clock);
  const hour = el('line', { x1: 0, y1: 0, x2: 52, y2: 0, stroke: NAVY, 'stroke-width': 16, 'stroke-linecap': 'round' }, clock);
  c.tl.fromTo(minute, { rotation: 0, svgOrigin: '0 0' }, { rotation: 360 * 2, svgOrigin: '0 0', duration: 1.4, ease: 'power2.inOut' }, c.t0 + 0.2);
  c.tl.fromTo(hour, { rotation: 0, svgOrigin: '0 0' }, { rotation: 60, svgOrigin: '0 0', duration: 1.4, ease: 'power2.inOut' }, c.t0 + 0.2);
  const ten = c.bigText(c.bg, '10 MIN', { mode: 'free', color: 'deep', x: 930, y: 560, size: 130, rot: -4 });
  const week = c.bigText(c.bg, '1 WEEK', { mode: 'free', color: 'ghost', x: 1520, y: 300, size: 240, rot: 6 });
  const alex = c.stickman(c.mid, { ...ALEX, x: 560, y: 1010, scale: 1.1, expr: 'neutral', ...POSES.think });
  const o1 = c.stickman(c.mid, { x: 1380, y: 1010, scale: 1.05, expr: 'neutral' });
  const o2 = c.stickman(c.mid, { x: 1660, y: 1010, scale: 1.05, expr: 'neutral' });
  c.idle(alex); c.idle(o1, 0, c.dur, 5, 1.4); c.idle(o2, 0, c.dur, 5, 1.8);
  c.textIn(ten, c.at(2, 'ten'), 'pop');
  c.tl.to(alex, { ...POSES.cheer, headTilt: 0, duration: 0.4, ease: 'back.out(2)' }, c.t0 + c.at(2, 'minutes'));
  c.expr(alex, 'laugh', c.at(2, 'minutes'));
  c.textIn(week, c.at(2, 'week'), 'slam');                               // "...takes everyone else a week"
  c.expr(o1, 'shocked', c.at(2, 'week', 0.1)); c.expr(o2, 'surprised', c.at(2, 'week', 0.2));
  c.tl.to([o1, o2], { ...POSES.shrug, duration: 0.4, ease: 'sine.inOut' }, c.t0 + c.at(2, 'week', 0.1));
  c.burst(c.mid, 930, 330, 0.3, { kind: 'spark' });
  c.ring(c.mid, 930, 330, 1.5, { r: 260 });
  c.hop(alex, c.at(2, 'minutes'), 80);
  c.burst(c.fg, 1520, 500, c.at(2, 'week', 0.2), { kind: 'smoke', n: 8, colors: ['#FBEBD9'] });
});

// ── 4. "Then, in the team meeting, a coworker shares an idea, and Alex says, 'That's a dumb idea.'"
PA.scene(PA.lines(3), { transition: 'slide' }, (c) => {
  BD['meeting'](c.bg);
  const meet = c.bigText(c.bg, 'TEAM MEETING', { mode: 'top', color: 'cream', size: 120, y: 110 });
  const dumb = c.bigText(c.bg, '"DUMB."', { mode: 'behind', color: 'deep', size: 470, y: 430 });
  table(c.bg, 960, 760, 560);
  const alex = c.stickman(c.mid, { ...ALEX, x: 520, y: 1010, scale: 1.25, expr: 'neutral', facing: 1 });
  const cw = c.stickman(c.mid, { x: 1400, y: 1010, scale: 1.2, expr: 'happy', facing: -1 });
  c.idle(alex); c.idle(cw, 0, c.dur, 6, 1.3);
  c.textIn(meet, 0.2, 'rise');
  // coworker shares an idea (~10.9 s)
  const b = bulb(c.fg, 1400, 260, 0.9);
  c.tl.fromTo(b, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)', immediateRender: true }, c.t0 + c.at(3, 'shares'));
  c.tl.to(cw, { ...POSES.explain, lSh: -45, lEl: -70, rSh: -20, duration: 0.45, ease: 'back.out(1.6)' }, c.t0 + c.at(3, 'shares'));
  c.expr(cw, 'grin', c.at(3, 'shares', 0.1));
  c.expr(alex, 'unsure', c.at(3, 'And Alex'));
  // "That's a dumb idea." (~13.6 s)
  c.tl.to(alex, { ...POSES.point, duration: 0.3, ease: 'power2.out' }, c.t0 + c.at(3, 'dumb'));
  c.textIn(dumb, c.at(3, 'dumb', 0.1), 'slam');
  c.tl.to(b, { y: 520, rotation: 40, opacity: 0, duration: 0.4, ease: 'power2.in' }, c.t0 + c.at(3, 'dumb', 0.25));
  c.expr(cw, 'sad', c.at(3, 'dumb', 0.3));
  c.tl.to(cw, { ...POSES.sad, duration: 0.6, ease: 'sine.inOut' }, c.t0 + c.at(3, 'dumb', 0.3));
  c.punch(c.at(3, 'dumb', 0.1), 0.1, 960, 430);
  c.burst(c.fg, 1400, 780, c.at(3, 'dumb', 0.65), { kind: 'debris', n: 14, power: 0.5, colors: ['#F2B48F'] });
  c.burst(c.fg, 1400, 780, c.at(3, 'dumb', 0.65), { kind: 'spark', n: 10 });
});

// ── 5. "The room goes quiet. After that, people stop sharing ideas with Alex, and the lunch invites dry up."
PA.scene(PA.lines(4), { transition: 'fade' }, (c) => {
  BD['breakroom'](c.bg);
  const sil = c.bigText(c.bg, 'SILENCE', { mode: 'side', color: 'sand', x: 1720, size: 260, rot: 90 });
  const lunch = c.bigText(c.bg, 'NO LUNCH INVITES', { mode: 'free', color: 'ghost', x: 820, y: 230, size: 130, rot: -3 });
  const alex = c.stickman(c.mid, { ...ALEX, x: 520, y: 1010, scale: 1.25, expr: 'neutral', facing: 1 });
  const ws = [900, 1130, 1360].map((x, i) => c.stickman(c.mid, { x, y: 1010, scale: 1.05, expr: 'unsure', facing: -1 }));
  c.idle(alex);
  c.textIn(sil, 0.25, 'fade');
  c.expr(alex, 'unsure', c.at(4, 'quiet'));
  // people turn away and walk off (~17 s)
  ws.forEach((w, i) => { c.walk(w, 2150 + i * 200, c.at(4, 'people') + i * 0.15, 1.8); });
  c.textIn(lunch, c.at(4, 'lunch'), 'pop');
  c.expr(alex, 'sad', c.at(4, 'lunch', 0.1));
  c.tl.to(alex, { ...POSES.sad, x: 760, duration: 0.8, ease: 'sine.inOut' }, c.t0 + c.at(4, 'lunch', 0.1));
  c.burst(c.fg, 760, 300, c.at(4, 'lunch'), { kind: 'smoke', n: 12, colors: ['#3E4A5C', '#55637A'], grav: 0, speed: [30, 110], life: 2.4 });
});

// ── 6. "When a team-lead job opens up, Alex doesn't get it, and has no idea why."
PA.scene(PA.lines(5, 5, 1.0), { transition: 'slide' }, (c) => {
  BD['office'](c.bg);
  const why = c.bigText(c.bg, 'WHY?', { mode: 'behind', color: 'cream', size: 520, x: 1180, y: 430 });
  // door with a sign
  const door = el('g', {}, c.mid);
  el('rect', { x: 260, y: 330, width: 320, height: 680, rx: 14, fill: 'none', stroke: NAVY, 'stroke-width': 22 }, door);
  const panel = el('rect', { x: 271, y: 341, width: 298, height: 658, fill: DEEP }, door);
  el('rect', { x: 290, y: 250, width: 260, height: 66, rx: 12, fill: CREAM }, door);
  const sign = el('text', { x: 420, y: 284, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Anton', 'font-size': 44, fill: NAVY, 'letter-spacing': 2 }, door);
  sign.textContent = 'TEAM LEAD';
  c.tl.fromTo(panel, { scaleX: 0.15, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.35, ease: 'power3.in', immediateRender: true }, c.t0 + c.at(5, "doesn't")); // door slams shut
  const alex = c.stickman(c.mid, { ...ALEX, x: 1180, y: 1010, scale: 1.35, expr: 'happy', facing: -1 });
  c.idle(alex);
  c.tl.to(alex, { ...POSES.point, lSh: -95, lean: 4, duration: 0.35 }, c.t0 + 0.4);  // reaches toward the door
  c.expr(alex, 'surprised', c.at(5, "doesn't", 0.35));
  c.tl.to(alex, { ...POSES.stand, duration: 0.3 }, c.t0 + c.at(5, "doesn't", 0.35));
  c.textIn(why, c.at(5, 'why'), 'slam');                                 // "...no idea why"
  c.tl.to(alex, { ...POSES.shrug, duration: 0.45, ease: 'back.out(1.6)' }, c.t0 + c.at(5, 'why'));
  c.expr(alex, 'unsure', c.at(5, 'why', 0.05));
  c.shake(c.at(5, "doesn't"), 26, 0.5);
  c.burst(c.mid, 420, 1000, c.at(5, "doesn't", 0.3), { kind: 'dust', n: 14, power: 1.5 });
  c.punch(c.at(5, 'why'), 0.08, 1180, 430);
});
}

{ // ── PART 3–11: Sam, IQ & EQ ──
const { lines } = PA;


// ── 3. SAM: split screen again, then Sam's side takes over ────────────────
// 0 "Now meet Sam. Sam was an average student. Sam was never good at math."
PA.scene(lines(6), { transition: 'fade' }, (c) => {
  const sp = c.split({ at: 0 });
  BD['office'](sp.L.bg); BD['classroom'](sp.R.bg);
  const lA = c.bigText(sp.L.bg, 'ALEX', { mode: 'behind', color: 'ghost', size: 300, y: 560 });
  const lS = c.bigText(sp.R.bg, 'SAM', { mode: 'behind', color: 'ghost', size: 300, y: 560 });
  const alex = c.stickman(sp.L.mid, { ...ALEX, x: 960, y: 1010, scale: 1.1, expr: 'sad', ...POSES.sad });
  const sam = c.stickman(sp.R.mid, { ...SAM, x: 960, y: 1010, scale: 1.1, expr: 'happy', facing: -1 });
  c.idle(alex, 0, 2); c.idle(sam);
  c.textIn(lS, 0.2, 'pop', false);
  pose(c, sam, POSES.wave, 0.2);
  const tk = c.at(6, 'meet');
  sp.take('R', tk);
  c.tl.to(lS, { opacity: 0, duration: 0.3 }, c.t0 + tk + 0.3);
  // Sam's full-screen layout (panel content is in full-frame coordinates)
  const name = c.bigText(sp.R.bg, 'SAM', { mode: 'side', color: 'cream', x: 230, size: 330 });
  const avg = c.bigText(sp.R.bg, 'AVERAGE', { mode: 'behind', color: 'ghost', size: 380, x: 1060, y: 430 });
  const math = c.bigText(sp.R.fg, 'MATH?!', { mode: 'free', color: 'deep', x: 1580, y: 250, size: 170, rot: 10 });
  const tb = R.table(sp.R.bg, 1300, 760, 420);
  const paper = R.paper(sp.R.fg, 1380, 700, '2+2=?', 0.7);
  c.tl.fromTo(tb.g || tb, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: true }, c.t0 + c.at(6, 'average'));
  c.textIn(name, c.at(6, 'Sam.'), 'rise');
  c.textIn(avg, c.at(6, 'average'), 'slam');
  pose(c, sam, POSES.stand, c.at(6, 'average'));
  pop(c, paper.g, c.at(6, 'math'), 1);
  c.textIn(math, c.at(6, 'math', 0.2), 'pop');
  pose(c, sam, POSES.think, c.at(6, 'math'));
  c.expr(sam, 'worried', c.at(6, 'math'));
  c.burst(sp.R.fg, 1380, 640, c.at(6, 'math', 0.3), { kind: 'smoke', n: 6, colors: ['#FBEBD9'] });
});

// 1 "But Sam notices things. When a coworker looks stressed, Sam walks over and asks, 'Hey, are you okay?'"
PA.scene(lines(7), { transition: 'slide' }, (c) => {
  BD['office'](c.bg);
  const top = c.bigText(c.bg, 'SAM NOTICES', { mode: 'top', color: 'cream', size: 120, y: 110 });
  const sam = c.stickman(c.mid, { ...SAM, x: 450, y: 1010, scale: 1.25, expr: 'neutral', facing: 1 });
  const cw = c.stickman(c.mid, { x: 1400, y: 1010, scale: 1.2, expr: 'worried', ...POSES.sad });
  const scr = R.scribble(c.fg, 1430, 300, 1.4);
  c.idle(sam); c.idle(cw, 0, c.dur, 4, 1.2);
  c.textIn(top, 0.2, 'rise');
  c.tl.to(scr.g, { rotation: 20, svgOrigin: '1430 300', duration: 0.25, yoyo: true, repeat: 15, ease: 'sine.inOut' }, c.t0);
  pop(c, scr.g, c.at(7, 'stressed'), 1.4);
  c.expr(sam, 'unsure', c.at(7, 'stressed'));
  c.walk(sam, 1000, c.at(7, 'walks'), 1.0);
  const b = R.bubble(c.fg, 800, 330, 'YOU OKAY?', { tail: 'right', w: 420 });
  pop(c, b.g, c.at(7, 'Hey'));
  c.expr(sam, 'happy', c.at(7, 'Hey'));
  pose(c, sam, POSES.explain, c.at(7, 'Hey'));
  c.tl.to(scr.g, { opacity: 0, duration: 0.3 }, c.t0 + c.at(7, 'okay', 0.3));
  c.expr(cw, 'happy', c.at(7, 'okay', 0.3));
  pose(c, cw, POSES.stand, c.at(7, 'okay', 0.3), 0.5);
  c.burst(c.fg, 1400, 520, c.at(7, 'okay'), { kind: 'heart' });
  c.burst(c.fg, 1430, 300, c.at(7, 'stressed'), { kind: 'smoke', n: 8, colors: ['#8E3B22', '#C4623F'], grav: -80 });
});

// 2 "An angry customer yells at Sam. Sam stays calm, listens, and by the end the customer is smiling."
PA.scene(lines(8), { transition: 'fade' }, (c) => {
  BD['lobby'](c.bg);
  const calm = c.bigText(c.bg, 'CALM', { mode: 'behind', color: 'ghost', size: 520, y: 450 });
  const yell = c.bigText(c.fg, '!!!', { mode: 'free', color: 'deep', x: 1560, y: 300, size: 220, rot: 12 });
  const cust = c.stickman(c.mid, { x: 1320, y: 1010, scale: 1.25, expr: 'shocked', facing: -1, lean: -8, ...POSES.shrug });
  const sam = c.stickman(c.mid, { ...SAM, x: 600, y: 1010, scale: 1.25, expr: 'neutral', facing: 1 });
  c.idle(sam);
  c.textIn(yell, 0.2, 'slam');
  c.tl.to(cust, { bob: -14, duration: 0.12, yoyo: true, repeat: 11, ease: 'sine.inOut' }, c.t0 + 0.2);   // yelling shake
  c.textIn(calm, c.at(8, 'calm'), 'fade');
  pose(c, sam, POSES.hips, c.at(8, 'calm'));
  c.expr(sam, 'happy', c.at(8, 'listens'));
  pose(c, sam, POSES.explain, c.at(8, 'listens'));
  c.tl.to(yell, { opacity: 0, duration: 0.3 }, c.t0 + c.at(8, 'by the end'));
  pose(c, cust, { ...POSES.stand, lean: 0 }, c.at(8, 'by the end'), 0.5);
  c.expr(cust, 'grin', c.at(8, 'smiling'));
  c.shake(c.at(8, 'shouts'), 20, 0.7);
  c.burst(c.fg, 1320, 420, c.at(8, 'shouts'), { kind: 'spark', colors: ['#8E3B22', '#FBEBD9'] });
  c.ring(c.bg, 600, 650, c.at(8, 'calm'), { r: 420, color: '#F2B48F', dur: 1.2 });
  c.burst(c.fg, 1320, 450, c.at(8, 'smiling'), { kind: 'heart' });
});

// 3 "People trust Sam and want to work with Sam. So guess who gets the team-lead job?"
PA.scene(lines(9), { transition: 'slide' }, (c) => {
  BD['meeting'](c.bg);
  const big = c.bigText(c.bg, 'SAM!', { mode: 'behind', color: 'cream', size: 520, y: 430 });
  const trust = c.bigText(c.bg, 'TRUST', { mode: 'side', color: 'sand', x: 1760, size: 240, rot: 90 });
  const sam = c.stickman(c.mid, { ...SAM, x: 960, y: 1010, scale: 1.3, expr: 'happy' });
  const team = [[-200, 420], [2120, 1500], [-200, 220], [2120, 1700]].map(([x0], i) => c.stickman(c.mid, { x: x0, y: 1010, scale: 1.0, expr: 'happy', facing: x0 < 0 ? 1 : -1 }));
  c.idle(sam);
  c.textIn(trust, 0.2, 'rise');
  [[420, 0.2], [1500, 0.35], [220, 0.5], [1700, 0.65]].forEach(([x, d], i) => c.walk(team[i], x, d, 1.3));
  const sign = R.bubble(c.fg, 960, 150, 'TEAM LEAD', { w: 420, h: 120, size: 64, fill: R.COLORS.CREAM });
  pop(c, sign.g, c.at(9, 'team leader'));
  c.textIn(big, c.at(9, 'team leader'), 'slam');
  pose(c, sam, POSES.cheer, c.at(9, 'team leader'));
  c.expr(sam, 'laugh', c.at(9, 'team leader'));
  team.forEach((m, i) => { pose(c, m, POSES.cheer, c.at(9, 'team leader', 0.1 + i * 0.08)); c.expr(m, 'grin', c.at(9, 'team leader', 0.1 + i * 0.08)); });
  c.punch(c.at(9, 'team leader'), 0.08, 960, 500);
  c.burst(c.fg, 300, 1080, c.at(9, 'team leader', 0.2), { kind: 'confetti', n: 50, spread: [280, 320], speed: [900, 1500] });
  c.burst(c.fg, 1620, 1080, c.at(9, 'team leader', 0.2), { kind: 'confetti', n: 50, spread: [220, 260], speed: [900, 1500] });
  c.hop(sam, c.at(9, 'team leader', 0.25), 110);
});


// 4 "What's the difference between these two people? IQ and EQ."  (split screen, no takeover)
PA.scene(lines(10), { transition: 'fade' }, (c) => {
  const sp = c.split({ at: 0 });
  BD['classroom'](sp.L.bg); BD['living'](sp.R.bg);
  const iq = c.bigText(sp.L.fg, 'IQ', { mode: 'free', color: 'cream', x: 960, y: 170, size: 260 });
  const eq = c.bigText(sp.R.fg, 'EQ', { mode: 'free', color: 'cream', x: 960, y: 170, size: 260 });
  const vs = c.bigText(c.fg, 'VS', { mode: 'free', color: 'navy', x: 960, y: 560, size: 150, rot: -8 });
  const alex = c.stickman(sp.L.mid, { ...ALEX, x: 960, y: 1010, scale: 1.05, expr: 'unsure', ...POSES.hips });
  const sam = c.stickman(sp.R.mid, { ...SAM, x: 960, y: 1010, scale: 1.05, expr: 'happy' });
  c.idle(alex); c.idle(sam, 0, c.dur, 6, 1.3);
  const b = R.bulb(sp.L.fg, 960, 410, 0.6), h = R.heart(sp.R.fg, 960, 420, 0.6);
  pop(c, b.g, 0.2, 0.6); pop(c, h.g, 0.35, 0.6);
  c.hop(alex, c.at(10, 'difference'), 60); c.hop(sam, c.at(10, 'difference', 0.15), 60);
  c.textIn(iq, c.at(10, 'IQ'), 'slam');
  c.burst(sp.L.fg, 960, 410, c.at(10, 'IQ', 0.1), { kind: 'spark' });
  c.textIn(vs, c.at(10, 'IQ', 0.35), 'pop');
  c.textIn(eq, c.at(10, 'EQ'), 'slam');
  c.burst(sp.R.fg, 960, 420, c.at(10, 'EQ', 0.1), { kind: 'heart' });
  pose(c, sam, POSES.cheer, c.at(10, 'EQ'));
  c.expr(sam, 'grin', c.at(10, 'EQ'));
});

// ── 4. WHAT IS IQ ─────────────────────────────────────────────────────────
// 5 "IQ stands for intelligence quotient. It measures how well you reason, solve problems, spot patterns, and pick up new things."
PA.scene(lines(11), { transition: 'slide' }, (c) => {
  BD['classroom'](c.bg);
  const iq = c.bigText(c.bg, 'IQ', { mode: 'behind', color: 'ghost', size: 620, x: 620, y: 470 });
  const sub = c.bigText(c.bg, 'INTELLIGENCE QUOTIENT', { mode: 'top', color: 'cream', size: 100, y: 100 });
  const man = c.stickman(c.mid, { x: 620, y: 1010, scale: 1.3, expr: 'neutral', ...POSES.think });
  c.idle(man);
  c.textIn(iq, 0.1, 'slam');
  c.textIn(sub, c.at(11, 'intelligence'), 'rise');
  const words = [['THINK', 'think'], ['SOLVE', 'solve'], ['PATTERNS', 'patterns'], ['LEARN', 'learn new']];
  words.forEach(([w, cue], i) => {
    const t = c.bigText(c.fg, w, { mode: 'free', color: i % 2 ? 'navy' : 'deep', x: 1420, y: 330 + i * 150, size: 120, rot: -3 + i * 2 });
    c.textIn(t, c.at(11, cue), 'pop');
  });
  const pz = R.puzzle(c.fg, 620, 210, 0.6);
  c.tl.fromTo(pz.a, { x: -120 }, { x: 0, duration: 0.5, ease: 'back.out(2)' }, c.t0 + c.at(11, 'patterns'));
  c.tl.fromTo(pz.b, { x: 120 }, { x: 0, duration: 0.5, ease: 'back.out(2)' }, c.t0 + c.at(11, 'patterns'));
  fadeIn(c, pz.g, c.at(11, 'solve'));
  c.expr(man, 'happy', c.at(11, 'patterns', 0.4));
  pose(c, man, POSES.cheer, c.at(11, 'learn new'));
  c.expr(man, 'grin', c.at(11, 'learn new'));
  c.burst(c.fg, 620, 210, c.at(11, 'patterns', 0.5), { kind: 'spark' });
  c.ring(c.fg, 620, 210, c.at(11, 'patterns', 0.5), { r: 200 });
});

// 6 "The average score is 100, and most people land somewhere between 85 and 115."
PA.scene(lines(12), { transition: 'fade' }, (c) => {
  BD['classroom'](c.bg, { board: 'blank' });
  const bc = R.bellCurve(c.mid, 1060, 860, 1300, 520);
  const n100 = c.bigText(c.fg, '100', { mode: 'free', color: 'cream', x: 1060, y: 230, size: 170 });
  const n85 = c.bigText(c.fg, '85', { mode: 'free', color: 'navy', x: 1060 - 217, y: 930, size: 90 });
  const n115 = c.bigText(c.fg, '115', { mode: 'free', color: 'navy', x: 1060 + 217, y: 930, size: 90 });
  const man = c.stickman(c.mid, { x: 230, y: 1010, scale: 1.0, expr: 'happy', facing: 1 });
  c.idle(man);
  draw(c, bc.path, bc.len, 0.1, 1.2);
  c.textIn(n100, c.at(12, '100'), 'slam');
  pose(c, man, { ...POSES.point, lSh: 120 }, c.at(12, '100'));
  c.tl.to(bc.band, { opacity: 0.35, duration: 0.5 }, c.t0 + c.at(12, 'between'));
  c.textIn(n85, c.at(12, '85'), 'pop');
  c.textIn(n115, c.at(12, '115'), 'pop');
  c.expr(man, 'grin', c.at(12, 'Most'));
});

// ── 5. WHAT IS EQ ─────────────────────────────────────────────────────────
// 7 "EQ stands for emotional intelligence: how well you notice, understand, and handle emotions, your own and other people's."
PA.scene(lines(13), { transition: 'slide' }, (c) => {
  BD['living'](c.bg);
  const eq = c.bigText(c.bg, 'EQ', { mode: 'behind', color: 'ghost', size: 620, y: 470 });
  const sub = c.bigText(c.bg, 'EMOTIONAL INTELLIGENCE', { mode: 'side', color: 'cream', x: 130, size: 86 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.3, expr: 'happy' });
  c.idle(man);
  const h = R.heart(c.fg, 960, 600, 0.7);
  c.textIn(eq, 0.1, 'slam');
  c.textIn(sub, c.at(13, 'emotional'), 'rise');
  pop(c, h.g, c.at(13, 'emotional'), 0.7);
  c.tl.to(h.g, { scale: 0.85, duration: 0.3, yoyo: true, repeat: 9, ease: 'sine.inOut' }, c.t0 + c.at(13, 'emotional', 0.5));
  const faces = [[480, 380, 'happy', 'notice'], [1440, 360, 'sad', 'understand'], [400, 720, 'shocked', 'control'], [1520, 700, 'worried', 'control']];
  faces.forEach(([x, y, e, cue], i) => { const f = R.face(c.fg, x, y, 60, e, i % 2 ? K.ALT : K.NAVY); pop(c, f.g, c.at(13, cue, i === 3 ? 0.25 : 0)); c.tl.to(f.g, { y: '-=24', duration: 0.9, yoyo: true, repeat: 5, ease: 'sine.inOut' }, c.t0 + 0.2 + i * 0.2); });
  pose(c, man, POSES.explain, c.at(13, 'Your own'));
  pose(c, man, { ...POSES.explain, lSh: -45, lEl: -70, rSh: -20 }, c.at(13, 'other people'));
  c.burst(c.fg, 960, 600, c.at(13, 'emotional'), { kind: 'heart', n: 10 });
});

// 8 "Psychologist Daniel Goleman made the idea famous. He splits it into five parts: self-awareness, self-control, motivation, empathy, and social skills."
PA.scene(lines(14), { transition: 'fade' }, (c) => {
  BD['library'](c.bg);
  const five = c.bigText(c.bg, '5', { mode: 'behind', color: 'ghost', size: 760, y: 500 });
  const gol = c.bigText(c.bg, 'GOLEMAN', { mode: 'top', color: 'cream', size: 120, y: 100 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.2, expr: 'happy' });
  c.idle(man);
  c.textIn(gol, c.at(14, 'Goleman'), 'rise');
  c.textIn(five, c.at(14, 'five'), 'slam');
  pose(c, man, POSES.shrug, c.at(14, 'five'));
  const parts = [['SELF-AWARENESS', 'knowing', 380, 360], ['SELF-CONTROL', 'controlling', 1560, 360], ['MOTIVATION', 'motivation', 360, 620], ['EMPATHY', 'empathy', 1560, 620], ['SOCIAL SKILLS', 'social', 960, 170]];
  parts.forEach(([w, cue, x, y], i) => { const t = c.bigText(c.fg, w, { mode: 'free', color: i % 2 ? 'navy' : 'cream', x, y, size: 84, rot: (i % 2 ? 4 : -4) }); c.textIn(t, c.at(14, cue), 'pop'); });
  c.tl.to(gol, { opacity: 0, duration: 0.3 }, c.t0 + c.at(14, 'social', -0.3));
  c.expr(man, 'grin', c.at(14, 'empathy'));
  pose(c, man, POSES.cheer, c.at(14, 'social'));
});

// ── 6. BORN OR BUILT ──────────────────────────────────────────────────────
// 9 "So, are you born with it? Honestly, a bit of both!"
PA.scene(lines(15), { transition: 'slide' }, (c) => {
  BD['living'](c.bg);
  const q = c.bigText(c.bg, 'BORN OR BUILT?', { mode: 'top', color: 'cream', size: 150, y: 140 });
  const both = c.bigText(c.bg, 'BOTH!', { mode: 'behind', color: 'ghost', size: 500, y: 520 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 0.55, expr: 'surprised' });
  c.idle(man, 0, c.dur, 4, 1);
  c.textIn(q, 0.1, 'pop');
  c.tl.to(man, { scale: 1.3, duration: 0.9, ease: 'back.out(1.4)' }, c.t0 + c.at(15, 'Well'));   // baby grows up
  c.textIn(both, c.at(15, 'both'), 'slam');
  pose(c, man, POSES.shrug, c.at(15, 'both'));
  c.expr(man, 'grin', c.at(15, 'both'));
  c.burst(c.fg, 960, 650, c.at(15, 'both'), { kind: 'confetti', n: 40 });
});

// 10 "Twin studies suggest genes explain about half of the differences in IQ between people. The other half comes from things like school, reading, and the world you grow up in."
PA.scene(lines(16), { transition: 'fade' }, (c) => {
  BD['park'](c.bg);
  const twins = c.bigText(c.bg, 'TWINS', { mode: 'side', color: 'sand', x: 150, size: 220 });
  const half = c.bigText(c.bg, '50 / 50', { mode: 'behind', color: 'ghost', size: 330, y: 300 });
  const t1 = c.stickman(c.mid, { x: 560, y: 1010, scale: 0.9, expr: 'happy', facing: 1 });
  const t2 = c.stickman(c.mid, { x: 760, y: 1010, scale: 0.9, expr: 'happy', facing: -1 });
  c.idle(t1); c.idle(t2);
  c.textIn(twins, 0.15, 'rise');
  const bar = R.splitBar(c.fg, 1350, 640, 760, 120, 'GENES', 'LIFE');
  c.tl.fromTo(bar.left, { attr: { width: 0 } }, { attr: { width: 380 }, duration: 0.6, ease: 'power2.out', immediateRender: true }, c.t0 + c.at(16, 'genes'));
  fadeIn(c, bar.ta, c.at(16, 'genes', 0.3));
  c.textIn(half, c.at(16, 'half'), 'slam');
  c.tl.fromTo(bar.right, { attr: { width: 0 } }, { attr: { width: 380 }, duration: 0.6, ease: 'power2.out', immediateRender: true }, c.t0 + c.at(16, 'other half'));
  fadeIn(c, bar.tb, c.at(16, 'other half', 0.3));
  const book = R.book(c.fg, 1350, 880, 0.7);
  pop(c, book.g, c.at(16, 'reading'), 0.7);
  pose(c, t1, POSES.cheer, c.at(16, 'school')); pose(c, t2, POSES.explain, c.at(16, 'reading'));
  c.expr(t2, 'grin', c.at(16, 'world'));
  c.ring(c.fg, 660, 650, c.at(16, 'genes'), { r: 260 });
});

// 11 "EQ is similar. You start out with a certain temperament, but you learn a lot of your emotional skills from the people around you and from what you go through."
PA.scene(lines(17), { transition: 'slide' }, (c) => {
  BD['living'](c.bg);
  const learned = c.bigText(c.bg, 'LEARNED', { mode: 'behind', color: 'ghost', size: 400, y: 380 });
  const temp = c.bigText(c.fg, 'PERSONALITY', { mode: 'top', color: 'cream', size: 110, y: 100 });
  const kid = c.stickman(c.mid, { x: 1180, y: 1010, scale: 0.75, expr: 'unsure', facing: -1 });
  const adult = c.stickman(c.mid, { x: 700, y: 1010, scale: 1.3, expr: 'happy', facing: 1, opacity: 0 });
  c.idle(kid, 0, c.dur, 5, 1.1); c.idle(adult);
  c.textIn(temp, c.at(17, 'personality'), 'rise');
  c.tl.to(adult, { opacity: 1, duration: 0.4 }, c.t0 + c.at(17, 'learn'));
  c.textIn(learned, c.at(17, 'learn'), 'slam');
  pose(c, adult, POSES.explain, c.at(17, 'learn', 0.2));
  const h = R.heart(c.fg, 950, 560, 0.5);
  pop(c, h.g, c.at(17, 'emotional'), 0.5);
  c.tl.to(h.g, { x: 1180, y: 600, duration: 0.8, ease: 'sine.inOut' }, c.t0 + c.at(17, 'people'));
  c.expr(kid, 'happy', c.at(17, 'people', 0.6));
  pose(c, kid, POSES.cheer, c.at(17, 'go through'));
  c.expr(kid, 'grin', c.at(17, 'go through'));
  c.burst(c.fg, 950, 560, c.at(17, 'people'), { kind: 'heart' });
});

// ── 7. WHICH IS BETTER ────────────────────────────────────────────────────
// 12 "So which one is better?"  13 "IQ tends to predict ... EQ shows up more in relationships, teamwork, and leadership."
PA.scene(lines(18, 19), { transition: 'fade' }, (c) => {
  BD['office'](c.bg);
  const which = c.bigText(c.bg, 'WHICH ONE?', { mode: 'top', color: 'cream', size: 150, y: 120 });
  const bal = R.balance(c.mid, 960, 1000, 1);
  const iq = R.text(bal.pans[0], 0, 110, 'IQ', 90, K.CREAM), eq = R.text(bal.pans[1], 0, 110, 'EQ', 90, K.CREAM);
  const s1 = c.bigText(c.fg, 'SCHOOL', { mode: 'free', color: 'navy', x: 330, y: 330, size: 110, rot: -6 });
  const s2 = c.bigText(c.fg, 'TECH WORK', { mode: 'free', color: 'deep', x: 330, y: 470, size: 90, rot: -3 });
  const e1 = c.bigText(c.fg, 'TEAMWORK', { mode: 'free', color: 'navy', x: 1600, y: 330, size: 100, rot: 5 });
  const e2 = c.bigText(c.fg, 'LEADERSHIP', { mode: 'free', color: 'deep', x: 1600, y: 470, size: 90, rot: 3 });
  c.textIn(which, 0.1, 'slam');
  c.tl.fromTo(bal.beam, { rotation: 0, svgOrigin: '0 -380' }, { rotation: -10, svgOrigin: '0 -380', duration: 0.6, ease: 'back.out(2)' }, c.t0 + c.at(19, 'IQ'));
  c.textIn(s1, c.at(19, 'school'), 'pop'); c.textIn(s2, c.at(19, 'technical'), 'pop');
  c.tl.to(bal.beam, { rotation: 10, svgOrigin: '0 -380', duration: 0.8, ease: 'back.out(2)' }, c.t0 + c.at(19, 'EQ'));
  c.textIn(e1, c.at(19, 'teamwork'), 'pop'); c.textIn(e2, c.at(19, 'leadership'), 'pop');
  c.tl.to(bal.beam, { rotation: 0, svgOrigin: '0 -380', duration: 0.6, ease: 'sine.inOut' }, c.t0 + c.at(19, 'leadership', 0.6));   // balanced
});


// 14 "Think of a car. IQ is the engine, and EQ is the steering wheel. A big engine with no steering wheel will crash faster. You want both!"
PA.scene(lines(20), { transition: 'slide' }, (c) => {
  BD['street'](c.bg, { ground: 985 });
  const car = R.car(c.mid, -500, 905, 1.1);
  const eng = c.bigText(c.fg, 'IQ = ENGINE', { mode: 'free', color: 'cream', x: 600, y: 230, size: 120, rot: -4 });
  const whl = c.bigText(c.fg, 'EQ = WHEEL', { mode: 'free', color: 'navy', x: 1340, y: 380, size: 120, rot: 4 });
  const crash = c.bigText(c.fg, 'CRASH!', { mode: 'free', color: 'cream', size: 430, x: 960, y: 470, rot: -7, stroke: 'navy', fill: '#FBEBD9', strokeWidth: 16 });
  const both = c.bigText(c.fg, 'YOU WANT BOTH', { mode: 'top', color: 'cream', size: 130, y: 120 });
  car.wheels.forEach((w, i) => c.tl.to(w, { rotation: 360 * 12, svgOrigin: `${[-180, 190][i]} 10`, duration: c.dur, ease: 'none', data: 'ambient' }, c.t0));
  c.tl.to(car.g, { y: '-=8', duration: 0.15, yoyo: true, repeat: Math.floor(c.dur / 0.15), ease: 'sine.inOut', data: 'ambient' }, c.t0);
  // drives in and stops
  c.tl.to(car.g, { x: 900, duration: 1.1, ease: 'power3.out' }, c.t0 + 0.1);
  c.speedLines(c.bg, 0.1, 0.9, { dir: 1, y0: 650, y1: 960 });
  c.burst(c.fg, 560, 990, 1.1, { kind: 'dust', n: 10 });
  // engine + steering wheel
  c.textIn(eng, c.at(20, 'engine'), 'pop');
  c.burst(c.fg, 1220, 800, c.at(20, 'engine'), { kind: 'spark' });
  c.tl.to(car.g, { rotation: -2, transformOrigin: '50% 100%', duration: 0.07, yoyo: true, repeat: 5 }, c.t0 + c.at(20, 'engine'));
  const sw = R.steering(c.fg, 900, 470, 0.9);   // above the roof, clear of the car
  pop(c, sw.g, c.at(20, 'steering'), 0.9);
  c.textIn(whl, c.at(20, 'steering'), 'pop');
  // "A big engine with no steering wheel": the wheel flies off, the engine revs
  const tA = c.at(20, 'A big'), tN = c.at(20, 'no steering');
  c.tl.to([eng, whl], { opacity: 0, duration: 0.3 }, c.t0 + tA);
  c.tl.to(car.g, { rotation: -3, transformOrigin: '50% 100%', duration: 0.06, yoyo: true, repeat: 9 }, c.t0 + tA);
  c.burst(c.fg, 560, 880, tA, { kind: 'smoke', n: 10, spread: [150, 210] });
  c.burst(c.fg, 560, 880, tA + 0.4, { kind: 'smoke', n: 10, spread: [150, 210] });
  c.tl.to(sw.g, { opacity: 0, duration: 0.5, ease: 'sine.in' }, c.t0 + tN);   // the steering wheel fades away
  // ...and the car rockets off the right side of the screen, swerving
  const tOff = Math.max(tN + 0.5, c.at(20, 'crash') - 0.75);
  c.tl.to(car.g, { x: 2700, rotation: 14, transformOrigin: '50% 100%', duration: 0.75, ease: 'power3.in' }, c.t0 + tOff);
  c.speedLines(c.bg, tOff, 0.8, { dir: -1, n: 18 });
  c.burst(c.fg, 900, 990, tOff, { kind: 'dust', n: 12, spread: [160, 200], power: 2 });
  // CRASH! (off-screen): flash, big shake, debris and smoke flying back in from the edge
  const tc = Math.max(tOff + 0.75, c.at(20, 'crash'));
  c.flash(tc, '#FFFFFF', 0.9, 0.4);
  c.shake(tc, 55, 0.9);
  c.textIn(crash, tc, 'slam', false);
  c.punch(tc, 0.1, 960, 470);
  c.burst(c.fg, 1940, 820, tc, { kind: 'debris', n: 26, spread: [195, 265], power: 1.3 });
  c.burst(c.fg, 1940, 820, tc, { kind: 'spark', n: 18, spread: [150, 270] });
  c.burst(c.fg, 1900, 800, tc + 0.1, { kind: 'smoke', n: 16, colors: ['#3E4A5C', '#55637A', '#8E3B22'], spread: [160, 280] });
  c.ring(c.fg, 1920, 820, tc, { r: 520, width: 22 });
  // a loose tyre bounces and rolls back into the frame
  const tire = R.tire(c.mid, 2150, 420, 1);
  const tt = tc + 0.3, td = 1.5, ground = 985 - 70;
  c.tl.fromTo(tire.g, { x: 2150 }, { x: 1150, duration: td + 0.3, ease: 'power2.out', immediateRender: false }, c.t0 + tt);
  c.tl.fromTo(tire.g, { y: 420 }, { y: ground, duration: td, ease: 'bounce.out', immediateRender: false }, c.t0 + tt);
  c.tl.to(tire.spin, { rotation: -900, svgOrigin: '0 0', duration: td + 0.3, ease: 'power2.out' }, c.t0 + tt);
  [0.3636, 0.7273, 0.9091].forEach((p, i) => c.burst(c.fg, 2150 - 1000 * (1 - Math.pow(1 - p * td / (td + 0.3), 2)), 985, tt + p * td, { kind: 'dust', n: 8 - i * 2 }));
  c.tl.to(tire.g, { rotation: 8, transformOrigin: '50% 100%', duration: 0.15, yoyo: true, repeat: 1, ease: 'sine.inOut' }, c.t0 + tt + td + 0.3);
  // "You want both!"
  const tw = Math.max(tc + 0.6, c.at(20, 'You want'));
  c.tl.to(crash, { opacity: 0, scale: 0.8, transformOrigin: '50% 50%', duration: 0.3 }, c.t0 + tw);
  c.textIn(both, tw, 'slam');
});

// ── 8. CAN YOU RAISE THEM ─────────────────────────────────────────────────
// 15 "OK, so can you raise them? Yes, though they grow differently."
PA.scene(lines(21), { transition: 'fade' }, (c) => {
  BD['park'](c.bg);
  const lvl = c.bigText(c.bg, 'LEVEL UP?', { mode: 'behind', color: 'ghost', size: 360, y: 300 });
  R.stairs(c.bg, 400, 1010, 4, 220, 100);
  const man = c.stickman(c.mid, { x: 250, y: 1010, scale: 1.0, expr: 'happy', facing: 1 });
  c.textIn(lvl, 0.1, 'slam');
  for (let i = 0; i < 4; i++) {
    c.tl.to(man, { x: 510 + i * 220, y: 910 - i * 100, duration: 0.35, ease: 'power2.out' }, c.t0 + c.at(21, 'raise') + i * 0.38);
    c.tl.to(man, { ...(i % 2 ? POSES.walkB : POSES.walkA), duration: 0.19, yoyo: true, repeat: 1, ease: 'sine.inOut' }, c.t0 + c.at(21, 'raise') + i * 0.38);
  }
  pose(c, man, POSES.cheer, c.at(21, 'Yes'));
  c.expr(man, 'laugh', c.at(21, 'Yes'));
  const diff = c.bigText(c.fg, 'DIFFERENTLY', { mode: 'side', color: 'cream', x: 1760, size: 160, rot: 90 });
  c.textIn(diff, c.at(21, 'differently'), 'rise');
  for (let i = 0; i < 4; i++) c.burst(c.fg, 510 + i * 220, 1010 - i * 100, c.at(21, 'raise') + i * 0.38 + 0.3, { kind: 'dust', n: 5 });
  c.burst(c.fg, 1170, 500, c.at(21, 'Yes'), { kind: 'confetti', n: 40 });
});

// 16 "Adult IQ is fairly stable, so you won't jump thirty points overnight. Your knowledge and thinking skills, though, can keep growing your whole life."
PA.scene(lines(22), { transition: 'slide' }, (c) => {
  BD['library'](c.bg);
  const thirty = c.bigText(c.bg, '+30?', { mode: 'behind', color: 'ghost', size: 520, x: 1250, y: 420 });
  const no = c.bigText(c.fg, 'NOT OVERNIGHT', { mode: 'free', color: 'deep', x: 1250, y: 420, size: 140, rot: -8 });
  const slow = c.bigText(c.bg, 'SLOW & STEADY', { mode: 'top', color: 'cream', size: 130, y: 120 });
  const man = c.stickman(c.mid, { x: 380, y: 1010, scale: 1.2, expr: 'neutral', facing: 1 });
  c.idle(man);
  c.textIn(thirty, c.at(22, 'thirty'), 'slam');
  c.textIn(no, c.at(22, 'overnight'), 'slam');
  c.expr(man, 'unsure', c.at(22, 'overnight'));
  pose(c, man, POSES.shrug, c.at(22, 'overnight'));
  c.tl.to([thirty, no], { opacity: 0, duration: 0.3 }, c.t0 + c.at(22, 'your knowledge'));
  const ch = R.chart(c.mid, 1200, 900, 1000, 460);
  fadeIn(c, ch.g, c.at(22, 'your knowledge', 0.1));
  draw(c, ch.path, ch.len, c.at(22, 'your knowledge', 0.2), 2.4);
  c.textIn(slow, c.at(22, 'can grow'), 'pop');
  pose(c, man, { ...POSES.point, lSh: 110 }, c.at(22, 'can grow'));
  c.expr(man, 'grin', c.at(22, 'can grow'));
});

// 17 "EQ is the good news. Studies show emotional-intelligence training works. You can practice it the way you'd practice riding a bike."
PA.scene(lines(23), { transition: 'fade' }, (c) => {
  BD['park'](c.bg);
  const good = c.bigText(c.bg, 'GOOD NEWS', { mode: 'top', color: 'cream', size: 140, y: 120 });
  const tr = c.bigText(c.bg, 'TRAINABLE', { mode: 'behind', color: 'ghost', size: 360, y: 420 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.2, expr: 'happy' });
  c.idle(man);
  c.textIn(good, 0.1, 'pop');
  pose(c, man, POSES.cheer, 0.2);
  c.textIn(tr, c.at(23, 'training'), 'slam');
  pose(c, man, POSES.hips, c.at(23, 'training'));
  c.expr(man, 'grin', c.at(23, 'works'));
  // bike: man hops on and wobbles, then rides steady
  const bikeX = 960, bikeY = 980, bs = 0.9;
  const bike = R.bike(c.bg, bikeX, bikeY, bs);
  const tb = c.at(23, 'riding');
  fadeIn(c, bike.g, tb - 0.4, 0.3);
  c.tl.to(man, { ...POSES.sit, lSh: 60, lEl: 20, rSh: -10, rEl: 60, y: bikeY - 200 * bs + 212 * 1.2 - 12, x: bikeX - 55, duration: 0.3 }, c.t0 + tb - 0.2);
  c.tl.to([bike.g], { rotation: 6, svgOrigin: `${bikeX} ${bikeY}`, duration: 0.2, yoyo: true, repeat: 5, ease: 'sine.inOut' }, c.t0 + tb);
  c.tl.to(man, { lean: 8, duration: 0.2, yoyo: true, repeat: 5, ease: 'sine.inOut' }, c.t0 + tb);
  c.expr(man, 'worried', tb);
  c.expr(man, 'laugh', tb + 1.0);
  bike.wheels.forEach((w, i) => c.tl.to(w, { rotation: 720, svgOrigin: `${[-170, 170][i]} 0`, duration: 2, ease: 'none', data: 'ambient' }, c.t0 + tb));
  c.speedLines(c.bg, c.at(23, 'riding'), 1.2, { dir: -1, y0: 600, y1: 1000 });
});

// ── 9. RAISE YOUR IQ ──────────────────────────────────────────────────────
// 18 "Four ways to sharpen your IQ."
PA.scene(lines(24), { transition: 'slide' }, (c) => {
  BD['classroom'](c.bg);
  const four = c.bigText(c.bg, '4', { mode: 'behind', color: 'ghost', size: 800, x: 560, y: 520 });
  const sharp = c.bigText(c.fg, 'SHARPEN', { mode: 'free', color: 'cream', x: 1300, y: 380, size: 200, rot: -5 });
  const iq = c.bigText(c.fg, 'YOUR IQ', { mode: 'free', color: 'navy', x: 1330, y: 590, size: 160, rot: -5 });
  const man = c.stickman(c.mid, { x: 560, y: 1010, scale: 1.2, expr: 'grin', ...POSES.hips });
  c.idle(man);
  c.textIn(four, 0.05, 'slam');
  c.textIn(sharp, c.at(24, 'sharpen'), 'slam');
  c.textIn(iq, c.at(24, 'IQ'), 'pop');
  pose(c, man, { ...POSES.point, lSh: 100 }, c.at(24, 'sharpen'));
  c.burst(c.fg, 560, 450, c.at(24, 'sharpen'), { kind: 'spark' });
});

// 19 "One: keep learning hard new things, like a language or an instrument."
PA.scene(lines(25), { transition: 'fade' }, (c) => {
  BD['classroom'](c.bg);
  const n = c.bigText(c.bg, '1', { mode: 'side', color: 'cream', x: 170, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'LEARN', { mode: 'behind', color: 'ghost', size: 440, y: 400 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.25, expr: 'happy' });
  c.idle(man);
  c.textIn(t, c.at(25, 'learning'), 'slam');
  const b = R.bubble(c.fg, 1450, 360, 'HOLA!', { tail: 'left', w: 340 });
  pop(c, b.g, c.at(25, 'language'));
  pose(c, man, POSES.explain, c.at(25, 'language'));
  const notes = [R.note(c.fg, 520, 380, 1), R.note(c.fg, 640, 290, 0.8)];
  notes.forEach((nt, i) => pop(c, nt.g, c.at(25, 'instrument', i * 0.15), i ? 0.8 : 1));
  pose(c, man, POSES.cheer, c.at(25, 'instrument'));
  c.expr(man, 'grin', c.at(25, 'instrument'));
  c.hop(man, c.at(25, 'learning'), 70);
});

// 20 "Two: read every day."
PA.scene(lines(26), { transition: 'fade' }, (c) => {
  BD['library'](c.bg);
  const n = c.bigText(c.bg, '2', { mode: 'side', color: 'cream', x: 1750, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'READ', { mode: 'behind', color: 'ghost', size: 500, y: 420 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.25, expr: 'happy', lSh: 60, lEl: 60, rSh: -60, rEl: -60 });
  const bk = R.book(c.fg, 960, 640, 0.75);
  c.idle(man);
  c.textIn(t, c.at(26, 'read'), 'slam');
  pop(c, bk.g, 0.1, 0.75);
  c.tl.to(man, { headTilt: 10, duration: 0.6, yoyo: true, repeat: 1, ease: 'sine.inOut' }, c.t0 + 0.4);
  c.expr(man, 'grin', c.at(26, 'every'));
  c.ring(c.fg, 960, 600, c.at(26, 'read', 0.2), { r: 260 });
});

// 21 "Three: move your body, because exercise helps your brain too."
PA.scene(lines(27), { transition: 'fade' }, (c) => {
  BD['park'](c.bg);
  const n = c.bigText(c.bg, '3', { mode: 'side', color: 'cream', x: 170, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'MOVE', { mode: 'behind', color: 'ghost', size: 520, y: 420 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.25, expr: 'grin' });
  c.textIn(t, c.at(27, 'move'), 'slam');
  // jumping jacks
  const jj = c.at(27, 'move');
  for (let i = 0; i < 6; i++) {
    c.tl.to(man, { ...(i % 2 ? POSES.stand : { ...POSES.cheer, lHip: 25, rHip: -25 }), bob: i % 2 ? 0 : -60, duration: 0.25, ease: 'sine.inOut' }, c.t0 + jj + i * 0.27);
  }
  const brain = R.bulb(c.fg, 960, 210, 0.8);
  pop(c, brain.g, c.at(27, 'brain'), 0.8);
  c.expr(man, 'laugh', c.at(27, 'brain'));
  c.burst(c.fg, 960, 210, c.at(27, 'brain'), { kind: 'spark' });
  c.ring(c.fg, 960, 210, c.at(27, 'brain'), { r: 220 });
});

// 22 "And four: sleep! A tired brain is a slow brain."
PA.scene(lines(28), { transition: 'fade' }, (c) => {
  BD['bedroom'](c.bg, { bed: false, moon: false });
  const n = c.bigText(c.bg, '4', { mode: 'side', color: 'cream', x: 1750, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'SLEEP', { mode: 'behind', color: 'ghost', size: 480, y: 380 });
  R.bed(c.bg, 900, 960, 620);
  const moon = R.moon(c.bg, 1662, 266, 0.45);
  const man = c.stickman(c.mid, { x: 900, y: 1010, scale: 1.1, expr: 'happy', rot: 0 });
  c.textIn(t, c.at(28, 'sleep'), 'slam');
  fadeIn(c, moon.g, c.at(28, 'sleep'));
  // lie down: hip on the mattress, head toward the pillow (left)
  c.tl.to(man, { rot: -90, x: 980, y: 878 + 212 * 1.1, lSh: 10, rSh: -10, lEl: 0, rEl: 0, duration: 0.5, ease: 'power2.inOut' }, c.t0 + c.at(28, 'sleep'));
  c.expr(man, 'neutral', c.at(28, 'sleep', 0.3));
  const z = R.zzz(c.fg, 760, 620, 1);
  z.zs.forEach((zz, i) => c.tl.fromTo(zz, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, immediateRender: true }, c.t0 + c.at(28, 'A tired') + i * 0.25));
  c.tl.to(man, { bob: -6, duration: 0.8, yoyo: true, repeat: 3, ease: 'sine.inOut' }, c.t0 + c.at(28, 'A tired'));
  c.ring(c.bg, 1662, 266, c.at(28, 'sleep'), { r: 200 });
});

// ── 10. GROW YOUR EQ ──────────────────────────────────────────────────────
// 23 "And four ways to grow your EQ."
PA.scene(lines(29), { transition: 'slide' }, (c) => {
  BD['living'](c.bg);
  const grow = c.bigText(c.bg, 'GROW', { mode: 'behind', color: 'ghost', size: 520, x: 1260, y: 400 });
  const eq = c.bigText(c.fg, 'YOUR EQ', { mode: 'free', color: 'cream', x: 1260, y: 700, size: 170, rot: 4 });
  const man = c.stickman(c.mid, { x: 560, y: 1010, scale: 1.2, expr: 'happy' });
  const h = R.heart(c.fg, 560, 580, 0.4);
  c.idle(man);
  c.textIn(grow, c.at(29, 'grow'), 'slam');
  c.tl.fromTo(h.g, { scale: 0.2, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.8, ease: 'back.out(2)', immediateRender: true }, c.t0 + c.at(29, 'grow'));
  c.textIn(eq, c.at(29, 'EQ'), 'pop');
  pose(c, man, POSES.cheer, c.at(29, 'EQ'));
  c.expr(man, 'grin', c.at(29, 'EQ'));
});

// 24 "One: name your feelings. Just saying 'I feel angry' can take some heat out of the feeling."
PA.scene(lines(30), { transition: 'fade' }, (c) => {
  BD['living'](c.bg);
  const n = c.bigText(c.bg, '1', { mode: 'side', color: 'cream', x: 170, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'NAME IT', { mode: 'behind', color: 'ghost', size: 400, y: 380 });
  const man = c.stickman(c.mid, { x: 900, y: 1010, scale: 1.25, expr: 'shocked', ...POSES.shrug });
  const scr = R.scribble(c.fg, 900, 250, 1.5, K.DEEP);
  c.textIn(t, c.at(30, 'name'), 'slam');
  c.tl.to(man, { bob: -10, duration: 0.12, yoyo: true, repeat: 9, ease: 'sine.inOut' }, c.t0 + 0.1);
  const b = R.bubble(c.fg, 1430, 400, 'I FEEL ANGRY', { tail: 'left', w: 520 });
  pop(c, b.g, c.at(30, 'I feel'));
  pose(c, man, POSES.explain, c.at(30, 'I feel'));
  c.tl.to(scr.g, { opacity: 0, scale: 0.3, transformOrigin: '50% 50%', duration: 0.6 }, c.t0 + c.at(30, 'make the'));
  c.expr(man, 'neutral', c.at(30, 'make the'));
  pose(c, man, POSES.stand, c.at(30, 'make the'), 0.6, 'sine.inOut');
  c.expr(man, 'happy', c.at(30, 'smaller'));
  c.burst(c.fg, 900, 250, c.at(30, 'I feel'), { kind: 'smoke', n: 10, colors: ['#8E3B22', '#C4623F'] });
  c.ring(c.fg, 900, 250, c.at(30, 'smaller'), { r: 260 });
});

// 25 "Two: pause before you react, even if it's one deep breath."
PA.scene(lines(31), { transition: 'fade' }, (c) => {
  BD['park'](c.bg);
  const n = c.bigText(c.bg, '2', { mode: 'side', color: 'cream', x: 1750, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'PAUSE', { mode: 'behind', color: 'ghost', size: 480, y: 380 });
  const man = c.stickman(c.mid, { x: 900, y: 1010, scale: 1.25, expr: 'worried' });
  const ps = R.pause(c.fg, 1400, 330, 1);
  c.textIn(t, c.at(31, 'pause'), 'slam');
  pop(c, ps.g, c.at(31, 'pause'));
  const tb = c.at(31, 'deep');
  c.tl.to(man, { lSh: 40, rSh: -40, lEl: 30, rEl: -30, lean: -4, bob: -12, duration: 0.8, ease: 'sine.inOut' }, c.t0 + tb);  // breathe in
  c.tl.to(man, { ...POSES.stand, bob: 0, duration: 0.9, ease: 'sine.inOut' }, c.t0 + tb + 0.9);                   // breathe out
  c.expr(man, 'happy', tb + 0.9);
  const br = c.bigText(c.fg, 'BREATHE', { mode: 'top', color: 'cream', size: 120, y: 110 });
  c.textIn(br, tb, 'fade');
  c.ring(c.bg, 900, 600, c.at(31, 'deep'), { r: 520, color: '#F2B48F', dur: 1.3, width: 20 });
});

// 26 "Three: when someone talks, listen until you get what they mean before you plan your answer."
PA.scene(lines(32), { transition: 'fade' }, (c) => {
  BD['breakroom'](c.bg);
  const n = c.bigText(c.bg, '3', { mode: 'side', color: 'cream', x: 170, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'LISTEN', { mode: 'behind', color: 'ghost', size: 440, y: 380 });
  const talker = c.stickman(c.mid, { x: 1350, y: 1010, scale: 1.2, expr: 'happy', facing: -1 });
  const you = c.stickman(c.mid, { x: 720, y: 1010, scale: 1.25, expr: 'neutral', facing: 1 });
  c.idle(talker); c.idle(you);
  const b = R.bubble(c.fg, 1450, 330, '...', { tail: 'left', w: 260, size: 90 });
  pop(c, b.g, c.at(32, 'talks'));
  pose(c, talker, { ...POSES.explain, lSh: -45, lEl: -70, rSh: -20 }, c.at(32, 'talks'));
  c.textIn(t, c.at(32, 'listen'), 'slam');
  pose(c, you, { lean: 10, headTilt: 12 }, c.at(32, 'listen'), 0.5, 'sine.inOut');
  c.expr(you, 'happy', c.at(32, 'mean'));
  const ok = R.bubble(c.fg, 560, 360, 'I GET IT', { tail: 'right', w: 360 });
  pop(c, ok.g, c.at(32, 'answer'));
  pose(c, you, { lean: 0, headTilt: 0, ...POSES.explain }, c.at(32, 'answer'));
  c.burst(c.fg, 1350, 450, c.at(32, 'mean'), { kind: 'heart' });
});

// 27 "And four: ask people for honest feedback, then use it."
PA.scene(lines(33), { transition: 'fade' }, (c) => {
  BD['meeting'](c.bg);
  const n = c.bigText(c.bg, '4', { mode: 'side', color: 'cream', x: 1750, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'ASK', { mode: 'behind', color: 'ghost', size: 560, y: 400 });
  const you = c.stickman(c.mid, { x: 700, y: 1010, scale: 1.25, expr: 'happy', facing: 1 });
  const fr = c.stickman(c.mid, { x: 1260, y: 1010, scale: 1.15, expr: 'neutral', facing: -1 });
  c.idle(you); c.idle(fr);
  c.textIn(t, c.at(33, 'ask'), 'slam');
  const q = R.bubble(c.fg, 560, 330, 'HOW AM I DOING?', { tail: 'right', w: 560, size: 58 });
  pop(c, q.g, c.at(33, 'ask'));
  pose(c, you, POSES.shrug, c.at(33, 'ask'));
  const fb = R.bubble(c.fg, 1380, 330, 'BE KINDER', { tail: 'left', w: 400, size: 64 });
  pop(c, fb.g, c.at(33, 'feedback'));
  pose(c, fr, { ...POSES.explain, lSh: -45, lEl: -70, rSh: -20 }, c.at(33, 'feedback'));
  pose(c, you, POSES.cheer, c.at(33, 'use it'));
  c.expr(you, 'grin', c.at(33, 'use it'));
  c.ring(c.fg, 1380, 330, c.at(33, 'feedback'), { r: 260 });
});


// ── 11. OUTRO: split screen breaks, Alex and Sam become one ───────────────
// 28 "Remember Alex and Sam? The best version of you has Alex's brain and Sam's heart."
PA.scene(lines(34), { transition: 'slide' }, (c) => {
  const sp = c.split({ at: 0.1 });
  BD['office'](sp.L.bg); BD['office'](sp.R.bg);
  const nA = c.bigText(sp.L.fg, 'ALEX', { mode: 'free', color: 'cream', x: 960, y: 250, size: 160 });
  const nS = c.bigText(sp.R.fg, 'SAM', { mode: 'free', color: 'cream', x: 960, y: 250, size: 160 });
  const be = c.bigText(c.bg, 'BE BOTH', { mode: 'behind', color: 'ghost', size: 440, y: 380 });
  const alex = c.stickman(sp.L.mid, { ...ALEX, x: 960, y: 1010, scale: 1.15, expr: 'unsure' });
  const sam = c.stickman(sp.R.mid, { ...SAM, x: 960, y: 1010, scale: 1.15, expr: 'happy' });
  const you = c.stickman(c.fg, { x: 960, y: 1010, scale: 1.35, tie: '#E8B03A', expr: 'grin', opacity: 0 });
  c.idle(alex); c.idle(sam);
  c.textIn(nA, c.at(34, 'Alex'), 'pop'); c.textIn(nS, c.at(34, 'Sam?'), 'pop');
  const tm = c.at(34, 'The best');
  c.tl.to([nA, nS], { opacity: 0, duration: 0.3 }, c.t0 + tm);
  sp.merge(tm);
  // panel content stays offset by ±480, so walking to content x 1440 / 480 meets at screen centre
  c.walk(alex, 1440, tm + 0.2, 1.0); c.walk(sam, 480, tm + 0.2, 1.0);
  c.tl.to([alex, sam], { opacity: 0, duration: 0.2 }, c.t0 + tm + 1.15);
  c.tl.to(you, { opacity: 1, duration: 0.2 }, c.t0 + tm + 1.15);
  c.flash(tm + 1.15, '#FBEBD9', 0.7, 0.4);
  c.ring(c.fg, 960, 700, tm + 1.15, { r: 600, width: 24 });
  c.ring(c.fg, 960, 700, tm + 1.15, { r: 260 });
  c.textIn(be, tm + 1.15, 'slam');
  const b = R.bulb(c.fg, 800, 330, 0.8), h = R.heart(c.fg, 1120, 340, 0.6);
  pop(c, b.g, c.at(34, 'brain'), 0.8);
  pop(c, h.g, c.at(34, 'heart'), 0.6);
  pose(c, you, POSES.cheer, c.at(34, 'heart'));
  c.expr(you, 'laugh', c.at(34, 'heart'));
  c.hop(you, c.at(34, 'heart'), 110);
  c.burst(c.fg, 960, 200, c.at(34, 'heart', 0.2), { kind: 'confetti', n: 60 });
});

// 29 "So keep learning, keep caring, and I'll see you in the next one!"
PA.scene(lines(35, 35, 1.6), { transition: 'slide' }, (c) => {
  BD['street'](c.bg);
  const kl = c.bigText(c.bg, 'KEEP LEARNING', { mode: 'free', color: 'cream', x: 960, y: 200, size: 140, rot: -3 });
  const kc = c.bigText(c.bg, 'KEEP CARING', { mode: 'free', color: 'navy', x: 960, y: 360, size: 140, rot: 3 });
  const bye = c.bigText(c.bg, 'SEE YA!', { mode: 'behind', color: 'ghost', size: 480, y: 470 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.3, expr: 'happy' });
  c.idle(man);
  c.textIn(kl, c.at(35, 'learning'), 'pop');
  c.textIn(kc, c.at(35, 'caring'), 'pop');
  const tw = c.at(35, 'see you');
  c.tl.to([kl, kc], { opacity: 0, duration: 0.3 }, c.t0 + tw);
  c.textIn(bye, tw, 'slam');
  pose(c, man, POSES.wave, tw);
  c.tl.to(man, { lEl: 60, duration: 0.18, ease: 'sine.inOut', yoyo: true, repeat: 7 }, c.t0 + tw + 0.35);
  c.expr(man, 'grin', tw);
  c.burst(c.fg, 200, 1080, c.at(35, 'see you'), { kind: 'confetti', n: 60, spread: [285, 320], speed: [1000, 1600] });
  c.burst(c.fg, 1720, 1080, c.at(35, 'see you'), { kind: 'confetti', n: 60, spread: [220, 255], speed: [1000, 1600] });
  c.hop(man, c.at(35, 'see you'), 90);
});
}

window.TOTAL = PA.build({ seed: 47 });
