// IQ vs EQ, parts 3–11. Every scene is sized to its narration line(s) with PA.lines(),
// and actions are placed on spoken words with c.at(line, 'word').
const { POSES, lines } = PA;
const R = PROPS, K = R.COLORS;
const pop = (c, g, at, s = 1) => c.tl.fromTo(g, { scale: 0, transformOrigin: '50% 50%' }, { scale: s, duration: 0.4, ease: 'back.out(2.5)', immediateRender: true }, c.t0 + at);
const draw = (c, path, len, at, dur = 1.2) => c.tl.fromTo(path, { attr: { 'stroke-dashoffset': len } }, { attr: { 'stroke-dashoffset': 0 }, duration: dur, ease: 'power2.inOut' }, c.t0 + at);
const fadeIn = (c, g, at, d = 0.4) => c.tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: d, immediateRender: true }, c.t0 + at);
const pose = (c, man, P, at, d = 0.4, ease = 'back.out(1.6)') => c.tl.to(man, { ...P, duration: d, ease }, c.t0 + at);

// ── 3. SAM ────────────────────────────────────────────────────────────────
// 0 "Now meet Sam. Sam was an average student, and math was never Sam's thing."
PA.scene(lines(0), {}, (c) => {
  const name = c.bigText(c.bg, 'SAM', { mode: 'side', color: 'cream', x: 230, size: 330 });
  const avg = c.bigText(c.bg, 'AVERAGE', { mode: 'behind', color: 'ghost', size: 380, x: 1060, y: 430 });
  const math = c.bigText(c.fg, 'MATH?!', { mode: 'free', color: 'deep', x: 1580, y: 250, size: 170, rot: 10 });
  R.table(c.bg, 1060, 760, 520);
  const paper = R.paper(c.fg, 1250, 700, '2+2=?', 0.7);
  const sam = c.stickman(c.mid, { x: 880, y: 1010, scale: 1.3, expr: 'happy' });
  c.idle(sam);
  c.textIn(name, 0.1, 'rise');
  pose(c, sam, POSES.wave, c.at(0, 'Sam.'));
  c.textIn(avg, c.at(0, 'average'), 'slam');
  pose(c, sam, POSES.stand, c.at(0, 'average'));
  pop(c, paper.g, c.at(0, 'math'), 1);
  c.textIn(math, c.at(0, 'math', 0.2), 'pop');
  pose(c, sam, POSES.think, c.at(0, 'math'));
  c.expr(sam, 'worried', c.at(0, 'math'));
});

// 1 "But Sam notices things. When a coworker looks stressed, Sam walks over and asks, 'Hey, are you okay?'"
PA.scene(lines(1), { transition: 'slide' }, (c) => {
  const top = c.bigText(c.bg, 'SAM NOTICES', { mode: 'top', color: 'cream', size: 120, y: 110 });
  const sam = c.stickman(c.mid, { x: 450, y: 1010, scale: 1.25, expr: 'neutral', facing: 1 });
  const cw = c.stickman(c.mid, { x: 1400, y: 1010, scale: 1.2, expr: 'worried', color: K.ALT, ...POSES.sad });
  const scr = R.scribble(c.fg, 1430, 300, 1.4);
  c.idle(sam); c.idle(cw, 0, c.dur, 4, 1.2);
  c.textIn(top, 0.2, 'rise');
  c.tl.to(scr.g, { rotation: 20, svgOrigin: '1430 300', duration: 0.25, yoyo: true, repeat: 15, ease: 'sine.inOut' }, c.t0);
  pop(c, scr.g, c.at(1, 'stressed'), 1.4);
  c.expr(sam, 'unsure', c.at(1, 'stressed'));
  c.walk(sam, 1000, c.at(1, 'walks'), 1.0);
  const b = R.bubble(c.fg, 800, 330, 'YOU OKAY?', { tail: 'right', w: 420 });
  pop(c, b.g, c.at(1, 'Hey'));
  c.expr(sam, 'happy', c.at(1, 'Hey'));
  pose(c, sam, POSES.explain, c.at(1, 'Hey'));
  c.tl.to(scr.g, { opacity: 0, duration: 0.3 }, c.t0 + c.at(1, 'okay', 0.3));
  c.expr(cw, 'happy', c.at(1, 'okay', 0.3));
  pose(c, cw, POSES.stand, c.at(1, 'okay', 0.3), 0.5);
});

// 2 "An angry customer yells at Sam. Sam stays calm, listens, and by the end the customer is smiling."
PA.scene(lines(2), { transition: 'fade' }, (c) => {
  const calm = c.bigText(c.bg, 'CALM', { mode: 'behind', color: 'ghost', size: 520, y: 450 });
  const yell = c.bigText(c.fg, '!!!', { mode: 'free', color: 'deep', x: 1560, y: 300, size: 220, rot: 12 });
  const cust = c.stickman(c.mid, { x: 1320, y: 1010, scale: 1.25, expr: 'shocked', facing: -1, color: K.ALT, lean: -8, ...POSES.shrug });
  const sam = c.stickman(c.mid, { x: 600, y: 1010, scale: 1.25, expr: 'neutral', facing: 1 });
  c.idle(sam);
  c.textIn(yell, 0.2, 'slam');
  c.tl.to(cust, { bob: -14, duration: 0.12, yoyo: true, repeat: 11, ease: 'sine.inOut' }, c.t0 + 0.2);   // yelling shake
  c.textIn(calm, c.at(2, 'calm'), 'fade');
  pose(c, sam, POSES.hips, c.at(2, 'calm'));
  c.expr(sam, 'happy', c.at(2, 'listens'));
  pose(c, sam, POSES.explain, c.at(2, 'listens'));
  c.tl.to(yell, { opacity: 0, duration: 0.3 }, c.t0 + c.at(2, 'by the end'));
  pose(c, cust, { ...POSES.stand, lean: 0 }, c.at(2, 'by the end'), 0.5);
  c.expr(cust, 'grin', c.at(2, 'smiling'));
});

// 3 "People trust Sam and want to work with Sam. So guess who gets the team-lead job?"
PA.scene(lines(3), { transition: 'slide' }, (c) => {
  const big = c.bigText(c.bg, 'SAM!', { mode: 'behind', color: 'cream', size: 520, y: 430 });
  const trust = c.bigText(c.bg, 'TRUST', { mode: 'side', color: 'sand', x: 1760, size: 240, rot: 90 });
  const sam = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.3, expr: 'happy' });
  const team = [[-200, 420], [2120, 1500], [-200, 220], [2120, 1700]].map(([x0], i) => c.stickman(c.mid, { x: x0, y: 1010, scale: 1.0, color: K.ALT, expr: 'happy', facing: x0 < 0 ? 1 : -1 }));
  c.idle(sam);
  c.textIn(trust, 0.2, 'rise');
  [[420, 0.2], [1500, 0.35], [220, 0.5], [1700, 0.65]].forEach(([x, d], i) => c.walk(team[i], x, d, 1.3));
  const sign = R.bubble(c.fg, 960, 150, 'TEAM LEAD', { w: 420, h: 120, size: 64, fill: R.COLORS.CREAM });
  pop(c, sign.g, c.at(3, 'team leader'));
  c.textIn(big, c.at(3, 'team leader'), 'slam');
  pose(c, sam, POSES.cheer, c.at(3, 'team leader'));
  c.expr(sam, 'laugh', c.at(3, 'team leader'));
  team.forEach((m, i) => { pose(c, m, POSES.cheer, c.at(3, 'team leader', 0.1 + i * 0.08)); c.expr(m, 'grin', c.at(3, 'team leader', 0.1 + i * 0.08)); });
});

// 4 "What's the difference between these two? IQ and EQ."
PA.scene(lines(4), { transition: 'fade' }, (c) => {
  const iq = c.bigText(c.bg, 'IQ', { mode: 'free', color: 'cream', x: 560, y: 190, size: 300 });
  const vs = c.bigText(c.bg, 'VS', { mode: 'free', color: 'deep', x: 960, y: 220, size: 150, rot: -8 });
  const eq = c.bigText(c.bg, 'EQ', { mode: 'free', color: 'cream', x: 1360, y: 190, size: 300 });
  const alex = c.stickman(c.mid, { x: 560, y: 1010, scale: 1.05, expr: 'unsure', facing: 1, ...POSES.hips });
  const sam = c.stickman(c.mid, { x: 1360, y: 1010, scale: 1.05, expr: 'happy', facing: -1 });
  c.idle(alex); c.idle(sam, 0, c.dur, 6, 1.3);
  const b = R.bulb(c.fg, 560, 410, 0.6), h = R.heart(c.fg, 1360, 420, 0.6);
  fadeIn(c, b.g, 0.1); fadeIn(c, h.g, 0.1);
  c.textIn(iq, c.at(4, 'IQ'), 'slam');
  c.textIn(vs, c.at(4, 'IQ', 0.3), 'pop');
  c.textIn(eq, c.at(4, 'EQ'), 'slam');
  pose(c, sam, POSES.cheer, c.at(4, 'EQ'));
  c.expr(sam, 'grin', c.at(4, 'EQ'));
});

// ── 4. WHAT IS IQ ─────────────────────────────────────────────────────────
// 5 "IQ stands for intelligence quotient. It measures how well you reason, solve problems, spot patterns, and pick up new things."
PA.scene(lines(5), { transition: 'slide' }, (c) => {
  const iq = c.bigText(c.bg, 'IQ', { mode: 'behind', color: 'ghost', size: 620, x: 620, y: 470 });
  const sub = c.bigText(c.bg, 'INTELLIGENCE QUOTIENT', { mode: 'top', color: 'cream', size: 100, y: 100 });
  const man = c.stickman(c.mid, { x: 620, y: 1010, scale: 1.3, expr: 'neutral', ...POSES.think });
  c.idle(man);
  c.textIn(iq, 0.1, 'slam');
  c.textIn(sub, c.at(5, 'intelligence'), 'rise');
  const words = [['REASON', 'reason'], ['SOLVE', 'solve'], ['PATTERNS', 'patterns'], ['LEARN', 'pick up']];
  words.forEach(([w, cue], i) => {
    const t = c.bigText(c.fg, w, { mode: 'free', color: i % 2 ? 'navy' : 'deep', x: 1420, y: 330 + i * 150, size: 120, rot: -3 + i * 2 });
    c.textIn(t, c.at(5, cue), 'pop');
  });
  const pz = R.puzzle(c.fg, 620, 210, 0.6);
  c.tl.fromTo(pz.a, { x: -120 }, { x: 0, duration: 0.5, ease: 'back.out(2)' }, c.t0 + c.at(5, 'patterns'));
  c.tl.fromTo(pz.b, { x: 120 }, { x: 0, duration: 0.5, ease: 'back.out(2)' }, c.t0 + c.at(5, 'patterns'));
  fadeIn(c, pz.g, c.at(5, 'solve'));
  c.expr(man, 'happy', c.at(5, 'patterns', 0.4));
  pose(c, man, POSES.cheer, c.at(5, 'learn new'));
  c.expr(man, 'grin', c.at(5, 'learn new'));
});

// 6 "The average score is 100, and most people land somewhere between 85 and 115."
PA.scene(lines(6), { transition: 'fade' }, (c) => {
  const bc = R.bellCurve(c.mid, 1060, 860, 1300, 520);
  const n100 = c.bigText(c.fg, '100', { mode: 'free', color: 'cream', x: 1060, y: 230, size: 170 });
  const n85 = c.bigText(c.fg, '85', { mode: 'free', color: 'navy', x: 1060 - 217, y: 930, size: 90 });
  const n115 = c.bigText(c.fg, '115', { mode: 'free', color: 'navy', x: 1060 + 217, y: 930, size: 90 });
  const man = c.stickman(c.mid, { x: 230, y: 1010, scale: 1.0, expr: 'happy', facing: 1 });
  c.idle(man);
  draw(c, bc.path, bc.len, 0.1, 1.2);
  c.textIn(n100, c.at(6, '100'), 'slam');
  pose(c, man, { ...POSES.point, lSh: 120 }, c.at(6, '100'));
  c.tl.to(bc.band, { opacity: 0.35, duration: 0.5 }, c.t0 + c.at(6, 'between'));
  c.textIn(n85, c.at(6, '85'), 'pop');
  c.textIn(n115, c.at(6, '115'), 'pop');
  c.expr(man, 'grin', c.at(6, 'Most'));
});

// ── 5. WHAT IS EQ ─────────────────────────────────────────────────────────
// 7 "EQ stands for emotional intelligence: how well you notice, understand, and handle emotions, your own and other people's."
PA.scene(lines(7), { transition: 'slide' }, (c) => {
  const eq = c.bigText(c.bg, 'EQ', { mode: 'behind', color: 'ghost', size: 620, y: 470 });
  const sub = c.bigText(c.bg, 'EMOTIONAL INTELLIGENCE', { mode: 'side', color: 'cream', x: 130, size: 86 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.3, expr: 'happy' });
  c.idle(man);
  const h = R.heart(c.fg, 960, 600, 0.7);
  c.textIn(eq, 0.1, 'slam');
  c.textIn(sub, c.at(7, 'emotional'), 'rise');
  pop(c, h.g, c.at(7, 'emotional'), 0.7);
  c.tl.to(h.g, { scale: 0.85, duration: 0.3, yoyo: true, repeat: 9, ease: 'sine.inOut' }, c.t0 + c.at(7, 'emotional', 0.5));
  const faces = [[480, 380, 'happy', 'notice'], [1440, 360, 'sad', 'understand'], [400, 720, 'shocked', 'handle'], [1520, 700, 'worried', 'handle']];
  faces.forEach(([x, y, e, cue], i) => { const f = R.face(c.fg, x, y, 60, e, i % 2 ? K.ALT : K.NAVY); pop(c, f.g, c.at(7, cue, i === 3 ? 0.25 : 0)); c.tl.to(f.g, { y: '-=24', duration: 0.9, yoyo: true, repeat: 5, ease: 'sine.inOut' }, c.t0 + 0.2 + i * 0.2); });
  pose(c, man, POSES.explain, c.at(7, 'Your own'));
  pose(c, man, { ...POSES.explain, lSh: -45, lEl: -70, rSh: -20 }, c.at(7, 'other people'));
});

// 8 "Psychologist Daniel Goleman made the idea famous. He splits it into five parts: self-awareness, self-control, motivation, empathy, and social skills."
PA.scene(lines(8), { transition: 'fade' }, (c) => {
  const five = c.bigText(c.bg, '5', { mode: 'behind', color: 'ghost', size: 760, y: 500 });
  const gol = c.bigText(c.bg, 'GOLEMAN', { mode: 'top', color: 'cream', size: 120, y: 100 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.2, expr: 'happy' });
  c.idle(man);
  c.textIn(gol, c.at(8, 'Goleman'), 'rise');
  c.textIn(five, c.at(8, 'five'), 'slam');
  pose(c, man, POSES.shrug, c.at(8, 'five'));
  const parts = [['SELF-AWARENESS', 'self-aware', 380, 360], ['SELF-CONTROL', 'self-control', 1560, 360], ['MOTIVATION', 'motivation', 360, 620], ['EMPATHY', 'empathy', 1560, 620], ['SOCIAL SKILLS', 'social', 960, 170]];
  parts.forEach(([w, cue, x, y], i) => { const t = c.bigText(c.fg, w, { mode: 'free', color: i % 2 ? 'navy' : 'cream', x, y, size: 84, rot: (i % 2 ? 4 : -4) }); c.textIn(t, c.at(8, cue), 'pop'); });
  c.tl.to(gol, { opacity: 0, duration: 0.3 }, c.t0 + c.at(8, 'social', -0.3));
  c.expr(man, 'grin', c.at(8, 'empathy'));
  pose(c, man, POSES.cheer, c.at(8, 'social'));
});

// ── 6. BORN OR BUILT ──────────────────────────────────────────────────────
// 9 "So, are you born with it? Honestly, a bit of both!"
PA.scene(lines(9), { transition: 'slide' }, (c) => {
  const q = c.bigText(c.bg, 'BORN OR BUILT?', { mode: 'top', color: 'cream', size: 150, y: 140 });
  const both = c.bigText(c.bg, 'BOTH!', { mode: 'behind', color: 'ghost', size: 500, y: 520 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 0.55, expr: 'surprised' });
  c.idle(man, 0, c.dur, 4, 1);
  c.textIn(q, 0.1, 'pop');
  c.tl.to(man, { scale: 1.3, duration: 0.9, ease: 'back.out(1.4)' }, c.t0 + c.at(9, 'answer'));   // baby grows up
  c.textIn(both, c.at(9, 'both'), 'slam');
  pose(c, man, POSES.shrug, c.at(9, 'both'));
  c.expr(man, 'grin', c.at(9, 'both'));
});

// 10 "Twin studies suggest genes explain about half of the differences in IQ between people. The other half comes from things like school, reading, and the world you grow up in."
PA.scene(lines(10), { transition: 'fade' }, (c) => {
  const twins = c.bigText(c.bg, 'TWINS', { mode: 'side', color: 'sand', x: 150, size: 220 });
  const half = c.bigText(c.bg, '50 / 50', { mode: 'behind', color: 'ghost', size: 330, y: 300 });
  const t1 = c.stickman(c.mid, { x: 560, y: 1010, scale: 0.9, expr: 'happy', facing: 1 });
  const t2 = c.stickman(c.mid, { x: 760, y: 1010, scale: 0.9, expr: 'happy', facing: -1 });
  c.idle(t1); c.idle(t2);
  c.textIn(twins, 0.15, 'rise');
  const bar = R.splitBar(c.fg, 1350, 640, 760, 120, 'GENES', 'LIFE');
  c.tl.fromTo(bar.left, { attr: { width: 0 } }, { attr: { width: 380 }, duration: 0.6, ease: 'power2.out', immediateRender: true }, c.t0 + c.at(10, 'genes'));
  fadeIn(c, bar.ta, c.at(10, 'genes', 0.3));
  c.textIn(half, c.at(10, 'half'), 'slam');
  c.tl.fromTo(bar.right, { attr: { width: 0 } }, { attr: { width: 380 }, duration: 0.6, ease: 'power2.out', immediateRender: true }, c.t0 + c.at(10, 'other half'));
  fadeIn(c, bar.tb, c.at(10, 'other half', 0.3));
  const book = R.book(c.fg, 1350, 880, 0.7);
  pop(c, book.g, c.at(10, 'reading'), 0.7);
  pose(c, t1, POSES.cheer, c.at(10, 'school')); pose(c, t2, POSES.explain, c.at(10, 'reading'));
  c.expr(t2, 'grin', c.at(10, 'world'));
});

// 11 "EQ is similar. You start out with a certain temperament, but you learn a lot of your emotional skills from the people around you and from what you go through."
PA.scene(lines(11), { transition: 'slide' }, (c) => {
  const learned = c.bigText(c.bg, 'LEARNED', { mode: 'behind', color: 'ghost', size: 400, y: 380 });
  const temp = c.bigText(c.fg, 'PERSONALITY', { mode: 'top', color: 'cream', size: 110, y: 100 });
  const kid = c.stickman(c.mid, { x: 1180, y: 1010, scale: 0.75, expr: 'unsure', facing: -1 });
  const adult = c.stickman(c.mid, { x: 700, y: 1010, scale: 1.3, expr: 'happy', facing: 1, opacity: 0 });
  c.idle(kid, 0, c.dur, 5, 1.1); c.idle(adult);
  c.textIn(temp, c.at(11, 'personality'), 'rise');
  c.tl.to(adult, { opacity: 1, duration: 0.4 }, c.t0 + c.at(11, 'learn'));
  c.textIn(learned, c.at(11, 'learn'), 'slam');
  pose(c, adult, POSES.explain, c.at(11, 'learn', 0.2));
  const h = R.heart(c.fg, 950, 560, 0.5);
  pop(c, h.g, c.at(11, 'emotional'), 0.5);
  c.tl.to(h.g, { x: 1180, y: 600, duration: 0.8, ease: 'sine.inOut' }, c.t0 + c.at(11, 'people'));
  c.expr(kid, 'happy', c.at(11, 'people', 0.6));
  pose(c, kid, POSES.cheer, c.at(11, 'go through'));
  c.expr(kid, 'grin', c.at(11, 'go through'));
});

// ── 7. WHICH IS BETTER ────────────────────────────────────────────────────
// 12 "So which one is better?"  13 "IQ tends to predict ... EQ shows up more in relationships, teamwork, and leadership."
PA.scene(lines(12, 13), { transition: 'fade' }, (c) => {
  const which = c.bigText(c.bg, 'WHICH ONE?', { mode: 'top', color: 'cream', size: 150, y: 120 });
  const bal = R.balance(c.mid, 960, 1000, 1);
  const iq = R.text(bal.pans[0], 0, 110, 'IQ', 90, K.CREAM), eq = R.text(bal.pans[1], 0, 110, 'EQ', 90, K.CREAM);
  const s1 = c.bigText(c.fg, 'SCHOOL', { mode: 'free', color: 'navy', x: 330, y: 330, size: 110, rot: -6 });
  const s2 = c.bigText(c.fg, 'TECH WORK', { mode: 'free', color: 'deep', x: 330, y: 470, size: 90, rot: -3 });
  const e1 = c.bigText(c.fg, 'TEAMWORK', { mode: 'free', color: 'navy', x: 1600, y: 330, size: 100, rot: 5 });
  const e2 = c.bigText(c.fg, 'LEADERSHIP', { mode: 'free', color: 'deep', x: 1600, y: 470, size: 90, rot: 3 });
  c.textIn(which, 0.1, 'slam');
  c.tl.fromTo(bal.beam, { rotation: 0, svgOrigin: '0 -380' }, { rotation: -10, svgOrigin: '0 -380', duration: 0.6, ease: 'back.out(2)' }, c.t0 + c.at(13, 'IQ'));
  c.textIn(s1, c.at(13, 'school'), 'pop'); c.textIn(s2, c.at(13, 'technical'), 'pop');
  c.tl.to(bal.beam, { rotation: 10, svgOrigin: '0 -380', duration: 0.8, ease: 'back.out(2)' }, c.t0 + c.at(13, 'EQ'));
  c.textIn(e1, c.at(13, 'teamwork'), 'pop'); c.textIn(e2, c.at(13, 'leadership'), 'pop');
  c.tl.to(bal.beam, { rotation: 0, svgOrigin: '0 -380', duration: 0.6, ease: 'sine.inOut' }, c.t0 + c.at(13, 'leadership', 0.6));   // balanced
});

// 14 "Think of a car. IQ is the engine and EQ is the steering wheel. A huge engine with no steering just gets you into a crash faster. You want both!"
PA.scene(lines(14), { transition: 'slide' }, (c) => {
  const car = R.car(c.mid, 960, 900, 1.1);
  const eng = c.bigText(c.fg, 'IQ = ENGINE', { mode: 'free', color: 'cream', x: 600, y: 230, size: 120, rot: -4 });
  const whl = c.bigText(c.fg, 'EQ = WHEEL', { mode: 'free', color: 'navy', x: 1340, y: 380, size: 120, rot: 4 });
  const crash = c.bigText(c.bg, 'CRASH!', { mode: 'behind', color: 'deep', size: 480, y: 470 });
  const both = c.bigText(c.fg, 'YOU WANT BOTH', { mode: 'top', color: 'cream', size: 130, y: 120 });
  car.wheels.forEach((w, i) => c.tl.to(w, { rotation: 360 * 6, svgOrigin: `${[-180, 190][i]} 10`, duration: c.dur, ease: 'none', data: 'ambient' }, c.t0));
  c.tl.to(car.g, { y: '-=8', duration: 0.15, yoyo: true, repeat: Math.floor(c.dur / 0.15), ease: 'sine.inOut', data: 'ambient' }, c.t0);
  c.textIn(eng, c.at(14, 'engine'), 'pop');
  c.textIn(whl, c.at(14, 'steering'), 'pop');
  c.tl.to([eng, whl], { opacity: 0, duration: 0.3 }, c.t0 + c.at(14, 'A big'));
  c.tl.to(car.g, { x: '+=420', rotation: 18, transformOrigin: '50% 100%', duration: 0.7, ease: 'power3.in' }, c.t0 + c.at(14, 'A big'));     // swerves...
  c.textIn(crash, c.at(14, 'crash'), 'slam');
  c.tl.to(car.g, { x: 960, rotation: 0, duration: 0.6, ease: 'back.out(1.5)' }, c.t0 + c.at(14, 'You want'));   // ...back on track
  c.textIn(both, c.at(14, 'You want'), 'pop');
  c.tl.to(crash, { opacity: 0, duration: 0.3 }, c.t0 + c.at(14, 'You want'));
});

// ── 8. CAN YOU RAISE THEM ─────────────────────────────────────────────────
// 15 "OK, so can you raise them? Yes, though they grow differently."
PA.scene(lines(15), { transition: 'fade' }, (c) => {
  const lvl = c.bigText(c.bg, 'LEVEL UP?', { mode: 'behind', color: 'ghost', size: 360, y: 300 });
  R.stairs(c.bg, 400, 1010, 4, 220, 100);
  const man = c.stickman(c.mid, { x: 250, y: 1010, scale: 1.0, expr: 'happy', facing: 1 });
  c.textIn(lvl, 0.1, 'slam');
  for (let i = 0; i < 4; i++) {
    c.tl.to(man, { x: 510 + i * 220, y: 910 - i * 100, duration: 0.35, ease: 'power2.out' }, c.t0 + c.at(15, 'raise') + i * 0.38);
    c.tl.to(man, { ...(i % 2 ? POSES.walkB : POSES.walkA), duration: 0.19, yoyo: true, repeat: 1, ease: 'sine.inOut' }, c.t0 + c.at(15, 'raise') + i * 0.38);
  }
  pose(c, man, POSES.cheer, c.at(15, 'Yes'));
  c.expr(man, 'laugh', c.at(15, 'Yes'));
  const diff = c.bigText(c.fg, 'DIFFERENTLY', { mode: 'side', color: 'cream', x: 1760, size: 160, rot: 90 });
  c.textIn(diff, c.at(15, 'differently'), 'rise');
});

// 16 "Adult IQ is fairly stable, so you won't jump thirty points overnight. Your knowledge and thinking skills, though, can keep growing your whole life."
PA.scene(lines(16), { transition: 'slide' }, (c) => {
  const thirty = c.bigText(c.bg, '+30?', { mode: 'behind', color: 'ghost', size: 520, x: 1250, y: 420 });
  const no = c.bigText(c.fg, 'NOT OVERNIGHT', { mode: 'free', color: 'deep', x: 1250, y: 420, size: 140, rot: -8 });
  const slow = c.bigText(c.bg, 'SLOW & STEADY', { mode: 'top', color: 'cream', size: 130, y: 120 });
  const man = c.stickman(c.mid, { x: 380, y: 1010, scale: 1.2, expr: 'neutral', facing: 1 });
  c.idle(man);
  c.textIn(thirty, c.at(16, 'thirty'), 'slam');
  c.textIn(no, c.at(16, 'overnight'), 'slam');
  c.expr(man, 'unsure', c.at(16, 'overnight'));
  pose(c, man, POSES.shrug, c.at(16, 'overnight'));
  c.tl.to([thirty, no], { opacity: 0, duration: 0.3 }, c.t0 + c.at(16, 'your knowledge'));
  const ch = R.chart(c.mid, 1200, 900, 1000, 460);
  fadeIn(c, ch.g, c.at(16, 'your knowledge', 0.1));
  draw(c, ch.path, ch.len, c.at(16, 'your knowledge', 0.2), 2.4);
  c.textIn(slow, c.at(16, 'can grow'), 'pop');
  pose(c, man, { ...POSES.point, lSh: 110 }, c.at(16, 'can grow'));
  c.expr(man, 'grin', c.at(16, 'can grow'));
});

// 17 "EQ is the good news. Studies show emotional-intelligence training works. You can practice it the way you'd practice riding a bike."
PA.scene(lines(17), { transition: 'fade' }, (c) => {
  const good = c.bigText(c.bg, 'GOOD NEWS', { mode: 'top', color: 'cream', size: 140, y: 120 });
  const tr = c.bigText(c.bg, 'TRAINABLE', { mode: 'behind', color: 'ghost', size: 360, y: 420 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.2, expr: 'happy' });
  c.idle(man);
  c.textIn(good, 0.1, 'pop');
  pose(c, man, POSES.cheer, 0.2);
  c.textIn(tr, c.at(17, 'training'), 'slam');
  pose(c, man, POSES.hips, c.at(17, 'training'));
  c.expr(man, 'grin', c.at(17, 'works'));
  // bike: man hops on and wobbles, then rides steady
  const bikeX = 960, bikeY = 980, bs = 0.9;
  const bike = R.bike(c.bg, bikeX, bikeY, bs);
  const tb = c.at(17, 'riding');
  fadeIn(c, bike.g, tb - 0.4, 0.3);
  c.tl.to(man, { ...POSES.sit, lSh: 60, lEl: 20, rSh: -10, rEl: 60, y: bikeY - 200 * bs + 212 * 1.2 - 12, x: bikeX - 55, duration: 0.3 }, c.t0 + tb - 0.2);
  c.tl.to([bike.g], { rotation: 6, svgOrigin: `${bikeX} ${bikeY}`, duration: 0.2, yoyo: true, repeat: 5, ease: 'sine.inOut' }, c.t0 + tb);
  c.tl.to(man, { lean: 8, duration: 0.2, yoyo: true, repeat: 5, ease: 'sine.inOut' }, c.t0 + tb);
  c.expr(man, 'worried', tb);
  c.expr(man, 'laugh', tb + 1.2);
  bike.wheels.forEach((w, i) => c.tl.to(w, { rotation: 720, svgOrigin: `${[-170, 170][i]} 0`, duration: 2, ease: 'none' }, c.t0 + tb));
});

// ── 9. RAISE YOUR IQ ──────────────────────────────────────────────────────
// 18 "Four ways to sharpen your IQ."
PA.scene(lines(18), { transition: 'slide' }, (c) => {
  const four = c.bigText(c.bg, '4', { mode: 'behind', color: 'ghost', size: 800, x: 560, y: 520 });
  const sharp = c.bigText(c.fg, 'SHARPEN', { mode: 'free', color: 'cream', x: 1300, y: 380, size: 200, rot: -5 });
  const iq = c.bigText(c.fg, 'YOUR IQ', { mode: 'free', color: 'navy', x: 1330, y: 590, size: 160, rot: -5 });
  const man = c.stickman(c.mid, { x: 560, y: 1010, scale: 1.2, expr: 'grin', ...POSES.hips });
  c.idle(man);
  c.textIn(four, 0.05, 'slam');
  c.textIn(sharp, c.at(18, 'sharpen'), 'slam');
  c.textIn(iq, c.at(18, 'IQ'), 'pop');
  pose(c, man, { ...POSES.point, lSh: 100 }, c.at(18, 'sharpen'));
});

// 19 "One: keep learning hard new things, like a language or an instrument."
PA.scene(lines(19), { transition: 'fade' }, (c) => {
  const n = c.bigText(c.bg, '1', { mode: 'side', color: 'cream', x: 170, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'LEARN', { mode: 'behind', color: 'ghost', size: 440, y: 400 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.25, expr: 'happy' });
  c.idle(man);
  c.textIn(t, c.at(19, 'learning'), 'slam');
  const b = R.bubble(c.fg, 1450, 360, 'HOLA!', { tail: 'left', w: 340 });
  pop(c, b.g, c.at(19, 'language'));
  pose(c, man, POSES.explain, c.at(19, 'language'));
  const notes = [R.note(c.fg, 520, 380, 1), R.note(c.fg, 640, 290, 0.8)];
  notes.forEach((nt, i) => pop(c, nt.g, c.at(19, 'instrument', i * 0.15), i ? 0.8 : 1));
  pose(c, man, POSES.cheer, c.at(19, 'instrument'));
  c.expr(man, 'grin', c.at(19, 'instrument'));
});

// 20 "Two: read every day."
PA.scene(lines(20), { transition: 'fade' }, (c) => {
  const n = c.bigText(c.bg, '2', { mode: 'side', color: 'cream', x: 1750, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'READ', { mode: 'behind', color: 'ghost', size: 500, y: 420 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.25, expr: 'happy', lSh: 60, lEl: 60, rSh: -60, rEl: -60 });
  const bk = R.book(c.fg, 960, 640, 0.75);
  c.idle(man);
  c.textIn(t, c.at(20, 'read'), 'slam');
  pop(c, bk.g, 0.1, 0.75);
  c.tl.to(man, { headTilt: 10, duration: 0.6, yoyo: true, repeat: 1, ease: 'sine.inOut' }, c.t0 + 0.4);
  c.expr(man, 'grin', c.at(20, 'every'));
});

// 21 "Three: move your body, because exercise helps your brain too."
PA.scene(lines(21), { transition: 'fade' }, (c) => {
  const n = c.bigText(c.bg, '3', { mode: 'side', color: 'cream', x: 170, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'MOVE', { mode: 'behind', color: 'ghost', size: 520, y: 420 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.25, expr: 'grin' });
  c.textIn(t, c.at(21, 'move'), 'slam');
  // jumping jacks
  const jj = c.at(21, 'move');
  for (let i = 0; i < 6; i++) {
    c.tl.to(man, { ...(i % 2 ? POSES.stand : { ...POSES.cheer, lHip: 25, rHip: -25 }), bob: i % 2 ? 0 : -60, duration: 0.25, ease: 'sine.inOut' }, c.t0 + jj + i * 0.27);
  }
  const brain = R.bulb(c.fg, 960, 210, 0.8);
  pop(c, brain.g, c.at(21, 'brain'), 0.8);
  c.expr(man, 'laugh', c.at(21, 'brain'));
});

// 22 "And four: sleep! A tired brain is a slow brain."
PA.scene(lines(22), { transition: 'fade' }, (c) => {
  const n = c.bigText(c.bg, '4', { mode: 'side', color: 'cream', x: 1750, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'SLEEP', { mode: 'behind', color: 'ghost', size: 480, y: 380 });
  R.bed(c.bg, 900, 960, 620);
  const moon = R.moon(c.bg, 400, 260, 1);
  const man = c.stickman(c.mid, { x: 900, y: 1010, scale: 1.1, expr: 'happy', rot: 0 });
  c.textIn(t, c.at(22, 'sleep'), 'slam');
  fadeIn(c, moon.g, c.at(22, 'sleep'));
  // lie down: hip on the mattress, head toward the pillow (left)
  c.tl.to(man, { rot: -90, x: 980, y: 878 + 212 * 1.1, lSh: 10, rSh: -10, lEl: 0, rEl: 0, duration: 0.5, ease: 'power2.inOut' }, c.t0 + c.at(22, 'sleep'));
  c.expr(man, 'neutral', c.at(22, 'sleep', 0.3));
  const z = R.zzz(c.fg, 760, 620, 1);
  z.zs.forEach((zz, i) => c.tl.fromTo(zz, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, immediateRender: true }, c.t0 + c.at(22, 'A tired') + i * 0.25));
  c.tl.to(man, { bob: -6, duration: 0.8, yoyo: true, repeat: 3, ease: 'sine.inOut' }, c.t0 + c.at(22, 'A tired'));
});

// ── 10. GROW YOUR EQ ──────────────────────────────────────────────────────
// 23 "And four ways to grow your EQ."
PA.scene(lines(23), { transition: 'slide' }, (c) => {
  const grow = c.bigText(c.bg, 'GROW', { mode: 'behind', color: 'ghost', size: 520, x: 1260, y: 400 });
  const eq = c.bigText(c.fg, 'YOUR EQ', { mode: 'free', color: 'cream', x: 1260, y: 700, size: 170, rot: 4 });
  const man = c.stickman(c.mid, { x: 560, y: 1010, scale: 1.2, expr: 'happy' });
  const h = R.heart(c.fg, 560, 580, 0.4);
  c.idle(man);
  c.textIn(grow, c.at(23, 'grow'), 'slam');
  c.tl.fromTo(h.g, { scale: 0.2, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.8, ease: 'back.out(2)', immediateRender: true }, c.t0 + c.at(23, 'grow'));
  c.textIn(eq, c.at(23, 'EQ'), 'pop');
  pose(c, man, POSES.cheer, c.at(23, 'EQ'));
  c.expr(man, 'grin', c.at(23, 'EQ'));
});

// 24 "One: name your feelings. Just saying 'I feel angry' can take some heat out of the feeling."
PA.scene(lines(24), { transition: 'fade' }, (c) => {
  const n = c.bigText(c.bg, '1', { mode: 'side', color: 'cream', x: 170, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'NAME IT', { mode: 'behind', color: 'ghost', size: 400, y: 380 });
  const man = c.stickman(c.mid, { x: 900, y: 1010, scale: 1.25, expr: 'shocked', ...POSES.shrug });
  const scr = R.scribble(c.fg, 900, 250, 1.5, K.DEEP);
  c.textIn(t, c.at(24, 'name'), 'slam');
  c.tl.to(man, { bob: -10, duration: 0.12, yoyo: true, repeat: 9, ease: 'sine.inOut' }, c.t0 + 0.1);
  const b = R.bubble(c.fg, 1430, 400, 'I FEEL ANGRY', { tail: 'left', w: 520 });
  pop(c, b.g, c.at(24, 'I feel'));
  pose(c, man, POSES.explain, c.at(24, 'I feel'));
  c.tl.to(scr.g, { opacity: 0, scale: 0.3, transformOrigin: '50% 50%', duration: 0.6 }, c.t0 + c.at(24, 'make the'));
  c.expr(man, 'neutral', c.at(24, 'make the'));
  pose(c, man, POSES.stand, c.at(24, 'make the'), 0.6, 'sine.inOut');
  c.expr(man, 'happy', c.at(24, 'smaller'));
});

// 25 "Two: pause before you react, even if it's one deep breath."
PA.scene(lines(25), { transition: 'fade' }, (c) => {
  const n = c.bigText(c.bg, '2', { mode: 'side', color: 'cream', x: 1750, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'PAUSE', { mode: 'behind', color: 'ghost', size: 480, y: 380 });
  const man = c.stickman(c.mid, { x: 900, y: 1010, scale: 1.25, expr: 'worried' });
  const ps = R.pause(c.fg, 1400, 330, 1);
  c.textIn(t, c.at(25, 'pause'), 'slam');
  pop(c, ps.g, c.at(25, 'pause'));
  const tb = c.at(25, 'deep');
  c.tl.to(man, { lSh: 40, rSh: -40, lEl: 30, rEl: -30, lean: -4, bob: -12, duration: 0.8, ease: 'sine.inOut' }, c.t0 + tb);  // breathe in
  c.tl.to(man, { ...POSES.stand, bob: 0, duration: 0.9, ease: 'sine.inOut' }, c.t0 + tb + 0.9);                   // breathe out
  c.expr(man, 'happy', tb + 0.9);
  const br = c.bigText(c.fg, 'BREATHE', { mode: 'top', color: 'cream', size: 120, y: 110 });
  c.textIn(br, tb, 'fade');
});

// 26 "Three: when someone talks, listen until you get what they mean before you plan your answer."
PA.scene(lines(26), { transition: 'fade' }, (c) => {
  const n = c.bigText(c.bg, '3', { mode: 'side', color: 'cream', x: 170, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'LISTEN', { mode: 'behind', color: 'ghost', size: 440, y: 380 });
  const talker = c.stickman(c.mid, { x: 1350, y: 1010, scale: 1.2, expr: 'happy', facing: -1, color: K.ALT });
  const you = c.stickman(c.mid, { x: 720, y: 1010, scale: 1.25, expr: 'neutral', facing: 1 });
  c.idle(talker); c.idle(you);
  const b = R.bubble(c.fg, 1450, 330, '...', { tail: 'left', w: 260, size: 90 });
  pop(c, b.g, c.at(26, 'talks'));
  pose(c, talker, { ...POSES.explain, lSh: -45, lEl: -70, rSh: -20 }, c.at(26, 'talks'));
  c.textIn(t, c.at(26, 'listen'), 'slam');
  pose(c, you, { lean: 10, headTilt: 12 }, c.at(26, 'listen'), 0.5, 'sine.inOut');
  c.expr(you, 'happy', c.at(26, 'mean'));
  const ok = R.bubble(c.fg, 560, 360, 'I GET IT', { tail: 'right', w: 360 });
  pop(c, ok.g, c.at(26, 'answer'));
  pose(c, you, { lean: 0, headTilt: 0, ...POSES.explain }, c.at(26, 'answer'));
});

// 27 "And four: ask people for honest feedback, then use it."
PA.scene(lines(27), { transition: 'fade' }, (c) => {
  const n = c.bigText(c.bg, '4', { mode: 'side', color: 'cream', x: 1750, size: 420, rot: 0 });
  const t = c.bigText(c.bg, 'ASK', { mode: 'behind', color: 'ghost', size: 560, y: 400 });
  const you = c.stickman(c.mid, { x: 700, y: 1010, scale: 1.25, expr: 'happy', facing: 1 });
  const fr = c.stickman(c.mid, { x: 1260, y: 1010, scale: 1.15, expr: 'neutral', facing: -1, color: K.ALT });
  c.idle(you); c.idle(fr);
  c.textIn(t, c.at(27, 'ask'), 'slam');
  const q = R.bubble(c.fg, 560, 330, 'HOW AM I DOING?', { tail: 'right', w: 560, size: 58 });
  pop(c, q.g, c.at(27, 'ask'));
  pose(c, you, POSES.shrug, c.at(27, 'ask'));
  const fb = R.bubble(c.fg, 1380, 330, 'BE KINDER', { tail: 'left', w: 400, size: 64 });
  pop(c, fb.g, c.at(27, 'feedback'));
  pose(c, fr, { ...POSES.explain, lSh: -45, lEl: -70, rSh: -20 }, c.at(27, 'feedback'));
  pose(c, you, POSES.cheer, c.at(27, 'use it'));
  c.expr(you, 'grin', c.at(27, 'use it'));
});

// ── 11. OUTRO ─────────────────────────────────────────────────────────────
// 28 "Remember Alex and Sam? The best version of you has Alex's brain and Sam's heart."
PA.scene(lines(28), { transition: 'slide' }, (c) => {
  const be = c.bigText(c.bg, 'BE BOTH', { mode: 'behind', color: 'ghost', size: 440, y: 380 });
  const nA = c.bigText(c.fg, 'ALEX', { mode: 'free', color: 'cream', x: 400, y: 300, size: 130 });
  const nS = c.bigText(c.fg, 'SAM', { mode: 'free', color: 'cream', x: 1520, y: 300, size: 130 });
  const alex = c.stickman(c.mid, { x: 400, y: 1010, scale: 1.15, expr: 'unsure', facing: 1 });
  const sam = c.stickman(c.mid, { x: 1520, y: 1010, scale: 1.15, expr: 'happy', facing: -1 });
  const you = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.35, expr: 'grin', opacity: 0 });
  c.idle(alex); c.idle(sam);
  c.textIn(nA, c.at(28, 'Alex'), 'pop'); c.textIn(nS, c.at(28, 'Sam?'), 'pop');
  const tm = c.at(28, 'The best');
  c.walk(alex, 960, tm, 1.1); c.walk(sam, 960, tm, 1.1);
  c.tl.to([nA, nS], { opacity: 0, duration: 0.3 }, c.t0 + tm);
  c.tl.to([alex, sam], { opacity: 0, duration: 0.25 }, c.t0 + tm + 1.0);
  c.tl.to(you, { opacity: 1, duration: 0.25 }, c.t0 + tm + 1.0);
  c.textIn(be, tm + 1.0, 'slam');
  const b = R.bulb(c.fg, 820, 330, 0.8), h = R.heart(c.fg, 1100, 340, 0.6);
  pop(c, b.g, c.at(28, 'brain'), 0.8);
  pop(c, h.g, c.at(28, 'heart'), 0.6);
  pose(c, you, POSES.cheer, c.at(28, 'heart'));
  c.expr(you, 'laugh', c.at(28, 'heart'));
});

// 29 "So keep learning, keep caring, and I'll see you in the next one!"
PA.scene(lines(29, 29, 1.6), { transition: 'slide' }, (c) => {
  const kl = c.bigText(c.bg, 'KEEP LEARNING', { mode: 'free', color: 'cream', x: 960, y: 200, size: 140, rot: -3 });
  const kc = c.bigText(c.bg, 'KEEP CARING', { mode: 'free', color: 'navy', x: 960, y: 360, size: 140, rot: 3 });
  const bye = c.bigText(c.bg, 'SEE YA!', { mode: 'behind', color: 'ghost', size: 480, y: 470 });
  const man = c.stickman(c.mid, { x: 960, y: 1010, scale: 1.3, expr: 'happy' });
  c.idle(man);
  c.textIn(kl, c.at(29, 'learning'), 'pop');
  c.textIn(kc, c.at(29, 'caring'), 'pop');
  const tw = c.at(29, 'see you');
  c.tl.to([kl, kc], { opacity: 0, duration: 0.3 }, c.t0 + tw);
  c.textIn(bye, tw, 'slam');
  pose(c, man, POSES.wave, tw);
  c.tl.to(man, { lEl: 60, duration: 0.18, ease: 'sine.inOut', yoyo: true, repeat: 7 }, c.t0 + tw + 0.35);
  c.expr(man, 'grin', tw);
});

window.TOTAL = PA.build({ seed: 47, slide: 1.5 }) // rendered with the older 1.5 s slide;
