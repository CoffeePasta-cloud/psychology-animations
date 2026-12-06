// IQ vs EQ: vertical Short (1080x1920, see format.json). The intro of the full video, ending on
// "who gets the team leader job?" with Alex and Sam side by side, then a call to watch the full video.
// Layout: floor line y 1260, feet y 1340, heads around y 750-800, so the action sits at the centre of the frame.
// Labels at y ~300, big words behind the characters at y ~560. Nothing important in the bottom 380 px
// or the right 140 px (the Shorts caption and buttons sit there).
const R = PROPS;
const { POSES, el, TEXT_COLORS: C } = PA;
const pop = (c, g, at, s = 1) => c.popIn(g, at, s);
const pose = (c, man, P, at, d = 0.4, ease = 'back.out(1.6)') => c.tl.to(man, { ...P, duration: d, ease }, c.t0 + at);
const CC = PA.CHAR_COLORS, BD = BACKDROPS;
const ALEX = { color: CC.sky, tie: '#D9534F' }, SAM = { color: CC.mint, tie: '#3F6FD8' };
const NAVY = '#3E4A5C', CREAM = C.cream, SAND = C.sand, DEEP = C.deep;
const FEET = 1340, CX = 540;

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

// 0 "Imagine two people. They start work at the same office on the same Monday morning."
// 1 "The first one is Alex. Alex is a genius."   -> Sam steps out, Alex takes the centre
PA.scene(PA.lines(0, 1), {}, (c) => {
  BD['office'](c.bg);
  const img = c.bigText(c.fg, 'IMAGINE...', { mode: 'free', color: 'cream', x: CX, y: 300, size: 150, rot: -3 });
  const mon = c.bigText(c.fg, 'MONDAY 9:00', { mode: 'free', color: 'navy', x: CX, y: 450, size: 90, rot: 2 });
  const alex = c.stickman(c.mid, { ...ALEX, x: -150, y: FEET, scale: 1.4, expr: 'neutral', facing: 1 });
  const sam = c.stickman(c.mid, { ...SAM, x: 1230, y: FEET, scale: 1.4, expr: 'neutral', facing: -1 });
  c.textIn(img, 0.15, 'slam');
  c.walk(alex, 300, 0.3, 1.5); c.walk(sam, 780, 0.3, 1.5);
  c.idle(alex, 1.9, c.dur - 1.9); c.idle(sam, 1.9, 2);
  c.textIn(mon, c.at(0, 'Monday'), 'pop');
  c.expr(alex, 'happy', c.at(0, 'Monday', 0.1)); c.expr(sam, 'happy', c.at(0, 'Monday', 0.3));
  c.hop(alex, c.at(0, 'Monday', 0.1), 70); c.hop(sam, c.at(0, 'Monday', 0.3), 70);
  // "The first one is Alex": Sam walks off, Alex moves to the centre
  const tk = c.at(1, 'first');
  c.tl.to([img, mon], { opacity: 0, duration: 0.3 }, c.t0 + tk);
  c.walk(sam, 1300, tk, 0.9);
  c.walk(alex, CX, tk + 0.1, 0.8);
  const name = c.bigText(c.bg, 'ALEX', { mode: 'free', color: 'cream', x: CX, y: 300, size: 220 });
  const gen = c.bigText(c.bg, 'GENIUS', { mode: 'behind', color: 'ghost', size: 270, x: CX, y: 560 });
  c.textIn(name, c.at(1, 'Alex'), 'rise');
  c.textIn(gen, c.at(1, 'genius'), 'slam');
  pose(c, alex, POSES.hips, c.at(1, 'genius'), 0.45);
  c.expr(alex, 'grin', c.at(1, 'genius'));
  c.punch(c.at(1, 'genius'), 0.07, CX, 800);
  const b = R.bulb(c.fg, 800, 650, 0.8);
  pop(c, b.g, c.at(1, 'genius', 0.2));
  c.burst(c.fg, 800, 650, c.at(1, 'genius', 0.35), { kind: 'spark' });
  c.ring(c.fg, 800, 650, c.at(1, 'genius', 0.35), { r: 220 });
});

// 2 "Alex can solve a hard problem in ten minutes. Other people need a whole week."
PA.scene(PA.lines(2), { transition: 'fade' }, (c) => {
  BD['office'](c.bg);
  const clock = el('g', { transform: 'translate(300 400)' }, c.mid);
  el('circle', { r: 110, fill: CREAM, stroke: NAVY, 'stroke-width': 18 }, clock);
  const minute = el('line', { x1: 0, y1: 0, x2: 0, y2: -80, stroke: NAVY, 'stroke-width': 14, 'stroke-linecap': 'round' }, clock);
  const hour = el('line', { x1: 0, y1: 0, x2: 48, y2: 0, stroke: NAVY, 'stroke-width': 16, 'stroke-linecap': 'round' }, clock);
  c.tl.fromTo(minute, { rotation: 0, svgOrigin: '0 0' }, { rotation: 720, svgOrigin: '0 0', duration: 1.4, ease: 'power2.inOut' }, c.t0 + 0.2);
  c.tl.fromTo(hour, { rotation: 0, svgOrigin: '0 0' }, { rotation: 60, svgOrigin: '0 0', duration: 1.4, ease: 'power2.inOut' }, c.t0 + 0.2);
  const ten = c.bigText(c.bg, '10 MIN', { mode: 'free', color: 'deep', x: 690, y: 400, size: 130, rot: -4 });
  const week = c.bigText(c.bg, '1 WEEK', { mode: 'behind', color: 'ghost', x: CX, y: 620, size: 250 });
  const alex = c.stickman(c.mid, { ...ALEX, x: 230, y: FEET, scale: 1.4, expr: 'neutral', ...POSES.think });
  const o1 = c.stickman(c.mid, { x: 610, y: FEET, scale: 1.15, expr: 'neutral', facing: -1 });
  const o2 = c.stickman(c.mid, { x: 860, y: FEET, scale: 1.15, expr: 'neutral', facing: -1 });
  c.idle(alex); c.idle(o1, 0, c.dur, 5, 1.4); c.idle(o2, 0, c.dur, 5, 1.8);
  c.textIn(ten, c.at(2, 'ten'), 'pop');
  c.tl.to(alex, { ...POSES.cheer, headTilt: 0, duration: 0.4, ease: 'back.out(2)' }, c.t0 + c.at(2, 'minutes'));
  c.expr(alex, 'laugh', c.at(2, 'minutes'));
  c.hop(alex, c.at(2, 'minutes'), 80);
  c.textIn(week, c.at(2, 'week'), 'slam');
  c.expr(o1, 'shocked', c.at(2, 'week', 0.1)); c.expr(o2, 'surprised', c.at(2, 'week', 0.2));
  c.tl.to([o1, o2], { ...POSES.shrug, duration: 0.4, ease: 'sine.inOut' }, c.t0 + c.at(2, 'week', 0.1));
  c.burst(c.mid, 300, 400, 0.3, { kind: 'spark' });
  c.ring(c.mid, 300, 400, 1.5, { r: 230 });
  c.burst(c.fg, 735, 620, c.at(2, 'week', 0.2), { kind: 'smoke', n: 8, colors: ['#FBEBD9'] });
});

// 3 "In a team meeting, a coworker shares an idea. And Alex says, "That's a dumb idea.""
PA.scene(PA.lines(3), { transition: 'slide' }, (c) => {
  BD['meeting'](c.bg);
  const meet = c.bigText(c.bg, 'TEAM MEETING', { mode: 'free', color: 'cream', x: CX, y: 300, size: 115 });
  const dumb = c.bigText(c.bg, '"DUMB."', { mode: 'behind', color: 'deep', x: CX, y: 560, size: 230 });
  table(c.bg, CX, 1090, 340);
  const alex = c.stickman(c.mid, { ...ALEX, x: 250, y: FEET, scale: 1.45, expr: 'neutral', facing: 1 });
  const cw = c.stickman(c.mid, { x: 830, y: FEET, scale: 1.4, expr: 'happy', facing: -1 });
  c.idle(alex); c.idle(cw, 0, c.dur, 6, 1.3);
  c.textIn(meet, 0.2, 'rise');
  const b = bulb(c.fg, 830, 600, 0.9);
  c.tl.fromTo(b, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(2.5)', immediateRender: true }, c.t0 + c.at(3, 'shares'));
  c.tl.to(cw, { ...POSES.explain, lSh: -45, lEl: -70, rSh: -20, duration: 0.45, ease: 'back.out(1.6)' }, c.t0 + c.at(3, 'shares'));
  c.expr(cw, 'grin', c.at(3, 'shares', 0.1));
  c.expr(alex, 'unsure', c.at(3, 'And Alex'));
  c.tl.to(alex, { ...POSES.point, duration: 0.3, ease: 'power2.out' }, c.t0 + c.at(3, 'dumb'));
  c.textIn(dumb, c.at(3, 'dumb', 0.1), 'slam');
  c.tl.to(b, { y: 280, rotation: 40, opacity: 0, duration: 0.4, ease: 'power2.in' }, c.t0 + c.at(3, 'dumb', 0.25));
  c.expr(cw, 'sad', c.at(3, 'dumb', 0.3));
  c.tl.to(cw, { ...POSES.sad, duration: 0.6, ease: 'sine.inOut' }, c.t0 + c.at(3, 'dumb', 0.3));
  c.punch(c.at(3, 'dumb', 0.1), 0.1, CX, 600);
  c.burst(c.fg, 830, 880, c.at(3, 'dumb', 0.65), { kind: 'debris', n: 14, power: 0.5, colors: ['#F2B48F'] });
  c.burst(c.fg, 830, 880, c.at(3, 'dumb', 0.65), { kind: 'spark', n: 10 });
});

// 4 "The room goes quiet. After that, people stop sharing ideas with Alex. And nobody asks Alex to lunch anymore."
PA.scene(PA.lines(4), { transition: 'fade' }, (c) => {
  BD['breakroom'](c.bg);
  const sil = c.bigText(c.bg, 'SILENCE', { mode: 'free', color: 'sand', x: CX, y: 300, size: 170 });
  const lunch = c.bigText(c.bg, 'NO LUNCH INVITES', { mode: 'free', color: 'ghost', x: CX, y: 500, size: 105, rot: -3 });
  const alex = c.stickman(c.mid, { ...ALEX, x: 220, y: FEET, scale: 1.45, expr: 'neutral', facing: 1 });
  const ws = [540, 730, 920].map((x) => c.stickman(c.mid, { x, y: FEET, scale: 1.15, expr: 'unsure', facing: -1 }));
  c.idle(alex);
  c.textIn(sil, 0.25, 'fade');
  c.expr(alex, 'unsure', c.at(4, 'quiet'));
  ws.forEach((w, i) => c.walk(w, 1300 + i * 180, c.at(4, 'people') + i * 0.15, 1.6));
  c.textIn(lunch, c.at(4, 'lunch'), 'pop');
  c.expr(alex, 'sad', c.at(4, 'lunch', 0.1));
  c.tl.to(alex, { ...POSES.sad, x: CX, duration: 0.8, ease: 'sine.inOut' }, c.t0 + c.at(4, 'lunch', 0.1));
  c.burst(c.fg, CX, 650, c.at(4, 'lunch'), { kind: 'smoke', n: 12, colors: ['#3E4A5C', '#55637A'], grav: 0, speed: [30, 110], life: 2.4 });
});

// 5 "Then a team leader job opens up. Alex doesn't get it, and Alex doesn't know why."
PA.scene(PA.lines(5, 5, 1.0), { transition: 'slide' }, (c) => {
  BD['office'](c.bg);
  const why = c.bigText(c.bg, 'WHY?', { mode: 'free', color: 'cream', x: CX, y: 360, size: 300 });
  const door = el('g', {}, c.mid);
  const dx = 110, dy = FEET - 680;
  el('rect', { x: dx, y: dy, width: 300, height: 680, rx: 14, fill: 'none', stroke: NAVY, 'stroke-width': 22 }, door);
  const panel = el('rect', { x: dx + 11, y: dy + 11, width: 278, height: 658, fill: DEEP }, door);
  el('rect', { x: dx + 20, y: dy - 80, width: 260, height: 66, rx: 12, fill: CREAM }, door);
  const sign = el('text', { x: dx + 150, y: dy - 46, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': 'Anton', 'font-size': 44, fill: NAVY, 'letter-spacing': 2 }, door);
  sign.textContent = 'TEAM LEAD';
  c.tl.fromTo(panel, { scaleX: 0.15, transformOrigin: '0% 50%' }, { scaleX: 1, duration: 0.35, ease: 'power3.in', immediateRender: true }, c.t0 + c.at(5, "doesn't"));
  const alex = c.stickman(c.mid, { ...ALEX, x: 740, y: FEET, scale: 1.5, expr: 'happy', facing: -1 });
  c.idle(alex);
  c.tl.to(alex, { ...POSES.point, lSh: -95, lean: 4, duration: 0.35 }, c.t0 + 0.4);
  c.expr(alex, 'surprised', c.at(5, "doesn't", 0.35));
  c.tl.to(alex, { ...POSES.stand, duration: 0.3 }, c.t0 + c.at(5, "doesn't", 0.35));
  c.textIn(why, c.at(5, 'why'), 'slam');
  c.tl.to(alex, { ...POSES.shrug, duration: 0.45, ease: 'back.out(1.6)' }, c.t0 + c.at(5, 'why'));
  c.expr(alex, 'unsure', c.at(5, 'why', 0.05));
  c.shake(c.at(5, "doesn't"), 26, 0.5);
  c.burst(c.mid, 260, FEET - 10, c.at(5, "doesn't", 0.3), { kind: 'dust', n: 14, power: 1.5 });
  c.punch(c.at(5, 'why'), 0.08, CX, 600);
});

// 6 "Now meet Sam. Sam was an average student. Sam was never good at math."
PA.scene(PA.lines(6), { transition: 'slide' }, (c) => {
  BD['classroom'](c.bg, { board: 'blank' });
  const name = c.bigText(c.bg, 'SAM', { mode: 'free', color: 'cream', x: CX, y: 300, size: 220 });
  const avg = c.bigText(c.bg, 'AVERAGE', { mode: 'behind', color: 'ghost', x: CX, y: 560, size: 230 });
  const math = c.bigText(c.fg, 'MATH?!', { mode: 'free', color: 'deep', x: 790, y: 820, size: 120, rot: 10 });
  const sam = c.stickman(c.mid, { ...SAM, x: 330, y: FEET, scale: 1.45, expr: 'happy', facing: 1 });
  const tb = R.table(c.bg, 790, 1090, 320);
  const paper = R.paper(c.fg, 820, 1030, '2+2=?', 0.6);
  c.idle(sam);
  pose(c, sam, POSES.wave, 0.2);
  c.textIn(name, c.at(6, 'Sam.'), 'rise');
  c.tl.fromTo(tb.g || tb, { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: true }, c.t0 + c.at(6, 'average'));
  c.textIn(avg, c.at(6, 'average'), 'slam');
  pose(c, sam, POSES.stand, c.at(6, 'average'));
  pop(c, paper.g, c.at(6, 'math'), 1);
  c.textIn(math, c.at(6, 'math', 0.2), 'pop');
  pose(c, sam, POSES.think, c.at(6, 'math'));
  c.expr(sam, 'worried', c.at(6, 'math'));
  c.burst(c.fg, 820, 980, c.at(6, 'math', 0.3), { kind: 'smoke', n: 6, colors: ['#FBEBD9'] });
});

// 7 "But Sam notices things. When a coworker looks stressed, Sam walks over and asks, "Hey, are you okay?""
PA.scene(PA.lines(7), { transition: 'slide' }, (c) => {
  BD['office'](c.bg);
  const top = c.bigText(c.bg, 'SAM NOTICES', { mode: 'free', color: 'cream', x: CX, y: 300, size: 120 });
  const sam = c.stickman(c.mid, { ...SAM, x: 160, y: FEET, scale: 1.4, expr: 'neutral', facing: 1 });
  const cw = c.stickman(c.mid, { x: 800, y: FEET, scale: 1.4, expr: 'worried', ...POSES.sad });
  const scr = R.scribble(c.fg, 820, 640, 1.2);
  c.idle(sam); c.idle(cw, 0, c.dur, 4, 1.2);
  c.textIn(top, 0.2, 'rise');
  c.tl.to(scr.g, { rotation: 20, svgOrigin: '820 640', duration: 0.25, yoyo: true, repeat: 15, ease: 'sine.inOut' }, c.t0);
  pop(c, scr.g, c.at(7, 'stressed'), 1.2);
  c.burst(c.fg, 820, 640, c.at(7, 'stressed'), { kind: 'smoke', n: 8, colors: ['#8E3B22', '#C4623F'], grav: -80 });
  c.expr(sam, 'unsure', c.at(7, 'stressed'));
  c.walk(sam, 430, c.at(7, 'walks'), 1.0);
  const b = R.bubble(c.fg, 400, 540, 'YOU OKAY?', { tail: 'right', w: 400 });
  pop(c, b.g, c.at(7, 'Hey'));
  c.expr(sam, 'happy', c.at(7, 'Hey'));
  pose(c, sam, POSES.explain, c.at(7, 'Hey'));
  c.tl.to(scr.g, { opacity: 0, duration: 0.3 }, c.t0 + c.at(7, 'okay', 0.3));
  c.expr(cw, 'happy', c.at(7, 'okay', 0.3));
  pose(c, cw, POSES.stand, c.at(7, 'okay', 0.3), 0.5);
  c.burst(c.fg, 800, 760, c.at(7, 'okay'), { kind: 'heart' });
});

// 8 "An angry customer shouts at Sam. Sam stays calm and listens. And by the end, the customer is smiling."
PA.scene(PA.lines(8), { transition: 'fade' }, (c) => {
  BD['lobby'](c.bg);
  const calm = c.bigText(c.bg, 'CALM', { mode: 'behind', color: 'ghost', x: CX, y: 560, size: 330 });
  const yell = c.bigText(c.fg, '!!!', { mode: 'free', color: 'deep', x: 790, y: 420, size: 200, rot: 12 });
  const cust = c.stickman(c.mid, { x: 780, y: FEET, scale: 1.45, expr: 'shocked', facing: -1, lean: -8, ...POSES.shrug });
  const sam = c.stickman(c.mid, { ...SAM, x: 290, y: FEET, scale: 1.45, expr: 'neutral', facing: 1 });
  c.idle(sam);
  c.textIn(yell, 0.2, 'slam');
  c.tl.to(cust, { bob: -14, duration: 0.12, yoyo: true, repeat: 11, ease: 'sine.inOut' }, c.t0 + 0.2);
  c.shake(c.at(8, 'shouts'), 20, 0.7);
  c.burst(c.fg, 780, 700, c.at(8, 'shouts'), { kind: 'spark', colors: ['#8E3B22', '#FBEBD9'] });
  c.textIn(calm, c.at(8, 'calm'), 'fade');
  c.ring(c.bg, 290, 950, c.at(8, 'calm'), { r: 380, color: '#F2B48F', dur: 1.2 });
  pose(c, sam, POSES.hips, c.at(8, 'calm'));
  c.expr(sam, 'happy', c.at(8, 'listens'));
  pose(c, sam, POSES.explain, c.at(8, 'listens'));
  c.tl.to(yell, { opacity: 0, duration: 0.3 }, c.t0 + c.at(8, 'by the end'));
  pose(c, cust, { ...POSES.stand, lean: 0 }, c.at(8, 'by the end'), 0.5);
  c.expr(cust, 'grin', c.at(8, 'smiling'));
  c.burst(c.fg, 780, 720, c.at(8, 'smiling'), { kind: 'heart' });
});

// 9 "People trust Sam and like working with Sam. So who gets the team leader job?"
// 10 "If you want to know, watch the full video on my channel!"
PA.scene(PA.lines(9, 10), { transition: 'slide' }, (c) => {
  BD['meeting'](c.bg);
  const trust = c.bigText(c.bg, 'TRUST', { mode: 'free', color: 'sand', x: CX, y: 300, size: 200 });
  const sam = c.stickman(c.mid, { ...SAM, x: CX, y: FEET, scale: 1.45, expr: 'happy' });
  const team = [[-150, 230], [1230, 850]].map(([x0, x]) => ({ m: c.stickman(c.mid, { x: x0, y: FEET, scale: 1.15, expr: 'happy', facing: x0 < 0 ? 1 : -1 }), x, x0 }));
  c.idle(sam);
  c.textIn(trust, 0.2, 'rise');
  team.forEach(({ m, x }, i) => c.walk(m, x, 0.2 + i * 0.15, 1.2));
  team.forEach(({ m }, i) => { pose(c, m, POSES.cheer, c.at(9, 'like', i * 0.1)); c.expr(m, 'grin', c.at(9, 'like', i * 0.1)); });
  c.burst(c.fg, CX, 720, c.at(9, 'like'), { kind: 'heart' });
  // "So who gets the team leader job?": the team leaves, Alex walks in next to Sam
  const q = c.at(9, 'So who');
  c.tl.to(trust, { opacity: 0, duration: 0.3 }, c.t0 + q);
  team.forEach(({ m, x0 }, i) => { pose(c, m, POSES.stand, q, 0.3); c.walk(m, x0 < 0 ? -200 : 1280, q + i * 0.1, 0.9); });
  const alex = c.stickman(c.mid, { ...ALEX, x: -150, y: FEET, scale: 1.45, expr: 'happy', facing: 1 });
  c.walk(alex, 290, q, 1.0);
  c.walk(sam, 790, q, 0.8);
  const sign = R.bubble(c.fg, CX, 300, 'TEAM LEAD', { w: 440, h: 120, size: 64, fill: R.COLORS.CREAM });
  pop(c, sign.g, c.at(9, 'team leader'));
  const qm = c.bigText(c.bg, '?', { mode: 'behind', color: 'cream', x: CX, y: 640, size: 460 });
  c.textIn(qm, c.at(9, 'job'), 'slam');
  pose(c, alex, POSES.hips, c.at(9, 'job')); pose(c, sam, POSES.shrug, c.at(9, 'job', 0.1));
  c.expr(alex, 'grin', c.at(9, 'job')); c.expr(sam, 'unsure', c.at(9, 'job', 0.1));
  c.punch(c.at(9, 'job'), 0.06, CX, 640);
  // "watch the full video on my channel!": the question mark becomes a play button
  const w = c.at(10, 'watch');
  c.tl.to(qm, { scale: 0, opacity: 0, transformOrigin: '50% 50%', duration: 0.3, ease: 'back.in(2)' }, c.t0 + w - 0.3);
  const play = el('g', {}, el('g', { transform: `translate(${CX} 720)` }, c.fg));   // between Alex and Sam
  el('rect', { x: -120, y: -85, width: 240, height: 170, rx: 50, fill: '#E5484D', stroke: PA.STYLE.outline, 'stroke-width': 12, 'paint-order': 'stroke' }, play);
  el('path', { d: 'M-30 -46 L54 0 L-30 46 Z', fill: '#FFFFFF', 'stroke-linejoin': 'round' }, play);
  pop(c, play, w);
  const full = c.bigText(c.fg, 'FULL VIDEO', { mode: 'free', color: 'cream', x: CX, y: 290, size: 150 });
  const chan = c.bigText(c.fg, 'ON MY CHANNEL', { mode: 'free', color: 'navy', x: CX, y: 440, size: 95, rot: -2 });
  c.tl.to(sign.g, { opacity: 0, duration: 0.25 }, c.t0 + w - 0.2);
  c.textIn(full, c.at(10, 'full'), 'slam');
  c.textIn(chan, c.at(10, 'channel'), 'pop');
  pose(c, alex, POSES.cheer, c.at(10, 'full')); pose(c, sam, POSES.cheer, c.at(10, 'full', 0.08));
  c.expr(alex, 'laugh', c.at(10, 'full')); c.expr(sam, 'laugh', c.at(10, 'full', 0.08));
  c.hop(alex, c.at(10, 'channel'), 80); c.hop(sam, c.at(10, 'channel', 0.1), 80);
  c.burst(c.fg, 200, FEET, c.at(10, 'channel'), { kind: 'confetti', n: 40, spread: [280, 320], speed: [900, 1500] });
  c.burst(c.fg, 880, FEET, c.at(10, 'channel'), { kind: 'confetti', n: 40, spread: [220, 260], speed: [900, 1500] });
});

window.TOTAL = PA.build({ seed: 11 });
