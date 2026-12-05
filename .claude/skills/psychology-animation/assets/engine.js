/* Psychology-animation engine: GSAP + inline SVG.
 * Exposes window.PA = { scene(), build(), seek(), stickman(), bigText(), el(), POSES, EXPR, ... }.
 * Everything is driven by ONE paused GSAP timeline, so the renderer can seek frame-exactly.
 */
(function () {
  const W = 1920, H = 1080;
  const NS = 'http://www.w3.org/2000/svg';
  const STYLE = {
    bg: '#D97757',          // Claude orange
    ink: '#3E4A5C',         // stickman: dark gray with a hint of navy blue
    mouth: '#FFFFFF',       // white mouth (the only facial feature)
    arm: 40,                // arm thickness
    leg: 40,                // leg thickness
    torso: 40,              // torso: same thickness as the limbs
    headR: 58,
    headGap: 10,            // small gap between head and body (head is detached)
  };
  // Text palettes that read well on the orange background.
  const TEXT_COLORS = {
    ghost: '#C4623F',       // tone-on-tone, for huge background words
    cream: '#FBEBD9',
    navy: '#3E4A5C',
    deep: '#8E3B22',
    sand: '#F2B48F',
    white: '#FFFFFF',
  };

  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };

  // ---------- seeded RNG (reproducible random slide directions) ----------
  let seed = 1;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

  // ---------- stage ----------
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, width: W, height: H, id: 'stage' });
  document.body.appendChild(svg);
  const defs = el('defs', {}, svg);
  const blur = el('filter', { id: 'mblur', x: '-20%', y: '-20%', width: '140%', height: '140%', 'color-interpolation-filters': 'sRGB' }, defs);
  const blurNode = el('feGaussianBlur', { stdDeviation: '0 0' }, blur);
  el('rect', { width: W, height: H, fill: STYLE.bg }, svg);
  const camera = el('g', { id: 'camera' }, svg);   // motion blur is applied here

  const master = gsap.timeline({ paused: true });
  const scenes = [];
  const rigs = [];
  let uid = 0;

  // ---------- facial expressions (mouth only) ----------
  // smile: -1 (frown) .. 1 (big smile); open: 0..1 (mouth opening); mouthW: width multiplier
  const EXPR = {
    neutral:   { smile: 0,    open: 0,    mouthW: 1 },
    happy:     { smile: 0.8,  open: 0,    mouthW: 1.05 },
    grin:      { smile: 1,    open: 0.55, mouthW: 1.2 },
    laugh:     { smile: 1,    open: 1,    mouthW: 1.15 },
    sad:       { smile: -0.9, open: 0,    mouthW: 0.95 },
    worried:   { smile: -0.5, open: 0,    mouthW: 0.75 },
    surprised: { smile: 0,    open: 1,    mouthW: 0.8 },
    shocked:   { smile: -0.3, open: 1,    mouthW: 0.85 },
    unsure:    { smile: -0.2, open: 0,    mouthW: 0.7 },
  };

  // ---------- stickman rig (forward kinematics, state tweened by GSAP) ----------
  // Angles in degrees. 0 = limb hanging straight down, positive = toward +x.
  function stickman(parent, opts = {}) {
    const s = Object.assign({
      x: W / 2, y: 900, scale: 1, rot: 0, lean: 0, headTilt: 0, facing: 0,
      lSh: 20, lEl: -4, rSh: -20, rEl: 4,
      lHip: 6, lKnee: 0, rHip: -6, rKnee: 0,
      bob: 0, opacity: 1, ...EXPR.neutral,
    }, opts.expr ? EXPR[opts.expr] : {}, opts);
    const color = opts.color || STYLE.ink;
    const id = 'man' + uid++;
    const g = el('g', {}, parent);

    const cap = { stroke: color, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' };
    const mk = (w) => el('path', Object.assign({}, cap, { 'stroke-width': w }), g);
    // z-order: limbs behind, torso in front, then head + mouth
    const legL = mk(STYLE.leg), legR = mk(STYLE.leg);
    const armL = mk(STYLE.arm), armR = mk(STYLE.arm);
    const torso = mk(STYLE.torso);
    const head = el('circle', { r: STYLE.headR, fill: color }, g);
    const face = el('g', {}, g);
    const mouthLine = el('path', { fill: 'none', stroke: STYLE.mouth, 'stroke-width': 9, 'stroke-linecap': 'round' }, face);
    const mouthOval = el('ellipse', { fill: STYLE.mouth }, face);
    const mouthGrin = el('path', { fill: STYLE.mouth }, face);

    const L = { torso: 150, up: 90, fore: 84, thigh: 108, shin: 104 };
    const rad = (d) => (d * Math.PI) / 180;
    const step = (p, ang, len) => [p[0] + Math.sin(rad(ang)) * len, p[1] + Math.cos(rad(ang)) * len];
    const P = (...pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');

    function render() {
      const hip = [0, 0];
      const neck = step(hip, 180 + s.lean, L.torso);
      const sh = step(hip, 180 + s.lean, L.torso - 6);
      const lE = step(sh, s.lSh + s.lean, L.up), lH = step(lE, s.lSh + s.lEl + s.lean, L.fore);
      const rE = step(sh, s.rSh + s.lean, L.up), rH = step(rE, s.rSh + s.rEl + s.lean, L.fore);
      const lK = step(hip, s.lHip, L.thigh), lF = step(lK, s.lHip + s.lKnee, L.shin);
      const rK = step(hip, s.rHip, L.thigh), rF = step(rK, s.rHip + s.rKnee, L.shin);
      // head floats above the torso's rounded top with a small gap
      const hc = step(neck, 180 + s.lean + s.headTilt * 0.3, STYLE.torso / 2 + STYLE.headGap + STYLE.headR);
      torso.setAttribute('d', P(hip, neck));
      armL.setAttribute('d', P(sh, lE, lH)); armR.setAttribute('d', P(sh, rE, rH));
      legL.setAttribute('d', P(hip, lK, lF)); legR.setAttribute('d', P(hip, rK, rF));
      head.setAttribute('cx', hc[0]); head.setAttribute('cy', hc[1]);

      // mouth: closed = curved line; open + smiling = grin (D shape); open otherwise = perfect oval
      const w = 24 * s.mouthW, sm = s.smile, op = Math.max(0, Math.min(1, s.open));
      const cx = hc[0] + s.facing * 20, cy = hc[1] + 18;
      const lineA = 1 - Math.min(1, Math.max(0, (op - 0.08) / 0.15));   // crossfade line -> open shape
      const grinK = Math.min(1, Math.max(0, sm * 3));                       // how much the open mouth is a grin
      mouthLine.setAttribute('d', `M${cx - w} ${cy - sm * 7} Q${cx} ${cy + sm * 22} ${cx + w} ${cy - sm * 7}`);
      mouthLine.setAttribute('opacity', lineA);
      const ry = 6 + op * 18, rx = w * (0.55 + 0.25 * op);
      mouthOval.setAttribute('cx', cx); mouthOval.setAttribute('cy', cy + 4);
      mouthOval.setAttribute('rx', rx); mouthOval.setAttribute('ry', ry);
      mouthOval.setAttribute('opacity', (1 - lineA) * (1 - grinK));
      const gw = w * 1.05, gh = 10 + op * 22;
      mouthGrin.setAttribute('d', `M${cx - gw} ${cy - 4} Q${cx} ${cy + 2} ${cx + gw} ${cy - 4} A${gw} ${gh} 0 0 1 ${cx - gw} ${cy - 4}Z`);
      mouthGrin.setAttribute('opacity', (1 - lineA) * grinK);
      face.setAttribute('transform', `rotate(${s.headTilt} ${hc[0]} ${hc[1]})`);

      const footY = L.thigh + L.shin;
      g.setAttribute('transform', `translate(${s.x} ${s.y - footY * s.scale + s.bob}) rotate(${s.rot}) scale(${s.scale})`);
      g.setAttribute('opacity', s.opacity);
    }
    render();
    s.render = render;
    s.node = g;
    return s;
  }

  // ---------- poses (merge into a gsap.to) ----------
  const POSES = {
    stand:   { lSh: 20, lEl: -4, rSh: -20, rEl: 4, lHip: 6, lKnee: 0, rHip: -6, rKnee: 0, lean: 0, headTilt: 0 },
    hips:    { lSh: 62, lEl: -100, rSh: -62, rEl: 100 },                 // hands on hips
    explain: { lSh: 45, lEl: 70, rSh: -20, rEl: 4, lean: -3 },
    shrug:   { lSh: 70, lEl: 80, rSh: -70, rEl: -80 },
    think:   { lSh: 30, lEl: 150, rSh: -35, rEl: -100, headTilt: 10 },
    point:   { lSh: 95, lEl: 0, rSh: -20, rEl: 4, lean: -4 },
    sad:     { lSh: 10, lEl: 0, rSh: -10, rEl: 0, lean: 10, headTilt: 16 },
    cheer:   { lSh: 145, lEl: 20, rSh: -145, rEl: -20 },
    wave:    { lSh: 140, lEl: 30, rSh: -20, rEl: 4 },
    sit:     { lHip: 90, lKnee: -90, rHip: 80, rKnee: -80 },
    walkA:   { lHip: 28, lKnee: -10, rHip: -26, rKnee: -30, lSh: -22, rSh: 22, lEl: 20, rEl: 20 },
    walkB:   { lHip: -26, lKnee: -30, rHip: 28, rKnee: -10, lSh: 22, rSh: -22, lEl: 20, rEl: 20 },
  };

  function rig(man) { rigs.push(man); return man; }

  // Expression change with a tiny head "pop" so the change reads.
  function expr(tl, man, name, at, dur = 0.25) {
    tl.to(man, { ...EXPR[name], duration: dur, ease: 'back.out(2)' }, at);
    tl.to(man, { bob: -10, duration: dur / 2, ease: 'sine.out', yoyo: true, repeat: 1 }, at);
  }

  // Walk from the current x to toX: the character turns to face the way it walks (facing -1/1,
  // walk poses mirrored for leftward walks, so nobody moonwalks), alternates walkA/walkB, then settles.
  function walk(tl, man, toX, at, dur, stepT = 0.3) {
    const fromX = man._planX ?? man.x;
    const dir = toX >= fromX ? 1 : -1;
    man._planX = toX;
    const mirror = (p) => Object.fromEntries(Object.entries(p).map(([k, v]) => [k, v * dir]));
    tl.to(man, { facing: dir, duration: 0.15, ease: 'sine.out' }, at);
    tl.to(man, { x: toX, duration: dur, ease: 'none' }, at);
    const n = Math.max(1, Math.round(dur / stepT)), st = dur / n;
    for (let i = 0; i < n; i++) tl.to(man, { ...mirror(i % 2 ? POSES.walkB : POSES.walkA), duration: st, ease: 'sine.inOut' }, at + i * st);
    const { lHip, lKnee, rHip, rKnee, lSh, lEl, rSh, rEl } = POSES.stand;
    tl.to(man, { lHip, lKnee, rHip, rKnee, lSh, lEl, rSh, rEl, duration: 0.25, ease: 'sine.out' }, at + dur);
  }

  // Idle life: gentle breathing bob for the whole scene.
  function idle(tl, man, at, dur, amp = 6, period = 1.6) {
    const n = Math.max(1, Math.round(dur / period));
    tl.fromTo(man, { bob: 0 }, { bob: -amp, duration: dur / (2 * n), ease: 'sine.inOut', yoyo: true, repeat: 2 * n - 1, data: 'ambient' }, at);
  }

  // ---------- huge text ----------
  // mode: 'behind' (huge, behind characters), 'top', 'side' (rotated 90°), 'free'
  function bigText(layer, str, o = {}) {
    const mode = o.mode || 'behind';
    const wrap = el('g', {}, layer);
    const t = el('text', {
      'font-family': o.font || 'Anton, "Archivo Black", Impact, sans-serif',
      'text-anchor': 'middle', 'dominant-baseline': 'central',
      fill: TEXT_COLORS[o.color] || o.color || TEXT_COLORS.ghost,
      'letter-spacing': o.spacing ?? 4,
    }, wrap);
    t.textContent = str;
    let x = W / 2, y = H / 2, size = 380, rot = 0;
    if (mode === 'behind') { size = o.size || 420; y = o.y ?? 470; x = o.x ?? x; }
    if (mode === 'top') { size = o.size || 150; y = o.y ?? 150; x = o.x ?? x; }
    if (mode === 'side') { size = o.size || 230; rot = o.rot ?? -90; x = o.x ?? 170; y = o.y ?? H / 2; }
    if (mode === 'free') { size = o.size || 200; x = o.x ?? x; y = o.y ?? y; rot = o.rot || 0; }
    t.setAttribute('font-size', size);
    wrap.setAttribute('transform', `translate(${x} ${y}) rotate(${rot})`);
    if (o.stroke) { t.setAttribute('stroke', TEXT_COLORS[o.stroke] || o.stroke); t.setAttribute('stroke-width', o.strokeWidth || 6); t.setAttribute('fill', o.fill || 'none'); }
    return t; // animate the <text> itself (scale/opacity/y) — its parent <g> holds the placement
  }

  // ---------- scenes ----------
  // scene(dur, {transition:'slide'|'fade'|'cut', dir:[dx,dy]}, build(ctx))
  // No hard length cap, but something must change (motion / text / expression) every 2–4 s.
  function scene(duration, opts, build) {
    const root = el('g', { opacity: scenes.length ? 0 : 1 }, camera);
    const bg = el('g', {}, root), mid = el('g', {}, root), fg = el('g', {}, root);
    scenes.push({ duration, opts: opts || {}, build, root, bg, mid, fg, firstLine: pendingLine });
    pendingLine = null;
  }

  let pendingLine = null; // set by lines(), read by the next scene()
  const cam = { vx: 0, vy: 0 };
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];

  function build(o = {}) {
    seed = o.seed || 7;
    const SLIDE = o.slide || 1.0;          // seconds for a camera slide
    const DIST = o.distance || 2.6;        // how far the camera travels (in screen widths/heights)
    const EASE = o.ease || 'power3.inOut';
    const FADE = o.fade || 0.5;            // seconds for a crossfade // very slow start, accelerating, then decelerating to a very slow stop
    let t = 0;
    scenes.forEach((sc, i) => {
      const ctx = {
        bg: sc.bg, mid: sc.mid, fg: sc.fg, tl: master, t0: t, dur: sc.duration, W, H, POSES, EXPR,
        stickman: (p, opt) => rig(stickman(p, opt)),
        bigText,
        expr: (man, name, at, d) => expr(master, man, name, t + at, d),
        at: (i, sub, off) => cue(i, sub, off) - t,          // local time of a narration cue
        walk: (man, toX, at, d, stepT) => walk(master, man, toX, t + at, d, stepT),
        idle: (man, at = 0, d = sc.duration, amp, period) => idle(master, man, t + at, d, amp, period),
        // pop/slam text in at a local time
        textIn: (node, at, kind = 'pop') => {
          const from = { pop: { scale: 0.6, opacity: 0 }, rise: { y: 80, opacity: 0 }, slam: { scale: 1.6, opacity: 0 }, fade: { opacity: 0 } }[kind];
          master.fromTo(node, { ...from, transformOrigin: '50% 50%' }, { scale: 1, y: 0, opacity: 1, duration: 0.45, ease: kind === 'fade' ? 'sine.out' : 'back.out(1.8)', immediateRender: true }, t + at);
        },
      };
      // every tween the scene adds must finish before the scene changes; tweens marked
      // data:'ambient' (idle breathing, spinning wheels...) may keep running through the transition
      const before = new Set(master.getChildren(false, true, true));
      sc.build(ctx);
      sc.settle = t;
      master.getChildren(false, true, true).forEach((tw) => {
        if (!before.has(tw) && tw.data !== 'ambient') sc.settle = Math.max(sc.settle, tw.startTime() + tw.totalDuration());
      });
      if (i > 0) {
        const prev = scenes[i - 1];
        const kind = sc.opts.transition || 'slide';
        if (kind === 'cut') {
          master.set(prev.root, { attr: { opacity: 0 } }, t);
          master.set(sc.root, { attr: { opacity: 1 } }, t);
        } else if (kind === 'fade') {
          // crossfade centred on the cut point
          const f0 = t - FADE / 2;
          master.fromTo(prev.root, { attr: { opacity: 1 } }, { attr: { opacity: 0 }, duration: FADE, ease: 'sine.inOut', immediateRender: false }, f0);
          master.fromTo(sc.root, { attr: { opacity: 0 } }, { attr: { opacity: 1 }, duration: FADE, ease: 'sine.inOut', immediateRender: false }, f0);
        } else {
          // camera slide: the next scene sits far away (DIST screens); both move together, quad in/out
          const d = sc.opts.dir || DIRS[Math.floor(rand() * DIRS.length)];
          const dx = d[0] * W * DIST, dy = d[1] * H * DIST;
          const s0 = t - SLIDE / 2;
          const pos = { u: 0 };
          const place = () => {
            const u = pos.u;
            prev.root.setAttribute('transform', `translate(${-dx * u} ${-dy * u})`);
            sc.root.setAttribute('transform', `translate(${dx * (1 - u)} ${dy * (1 - u)})`);
          };
          master.set(sc.root, { attr: { opacity: 1 } }, s0);
          master.fromTo(pos, { u: 0 }, { u: 1, duration: SLIDE, ease: EASE, immediateRender: false, onUpdate: place, onStart: place }, s0);
          master.set(prev.root, { attr: { opacity: 0 } }, s0 + SLIDE);
          // camera speed for motion blur = derivative of the ease
          const ease = gsap.parseEase(EASE);
          let peak = 0; for (let j = 0; j < 200; j++) peak = Math.max(peak, (ease((j + 1) / 200) - ease(j / 200)) * 200);
          const bp = { u: 0 };
          master.fromTo(bp, { u: 0 }, {
            u: 1, duration: SLIDE, ease: 'none', immediateRender: false,
            onUpdate() {
              const h = 0.01, u = bp.u;
              const v = (ease(Math.min(1, u + h)) - ease(Math.max(0, u - h))) / (Math.min(1, u + h) - Math.max(0, u - h));
              const k = v / peak; // 0..1 of peak camera speed
              cam.vx = Math.abs(d[0]) * k; cam.vy = Math.abs(d[1]) * k;
            },
            onComplete() { cam.vx = cam.vy = 0; }, onReverseComplete() { cam.vx = cam.vy = 0; },
          }, s0);
        }
      }
      t += sc.duration;
    });
    // scene changes, for respace.mjs (sets the narration gaps so every animation finishes before its scene changes)
    window.BREAKS = scenes.slice(1).map((sc, i) => ({ line: sc.firstLine, kind: sc.opts.transition || 'slide', settle: scenes[i].settle }));
    window.LAST_SETTLE = scenes.length ? scenes[scenes.length - 1].settle : 0;
    window.SLIDE = SLIDE; window.FADE = FADE;
    master.eventCallback('onUpdate', draw);
    master.set({}, {}, t); // pad to exact total length
    return t;
  }

  function draw() {
    rigs.forEach((m) => m.render());
    const maxBlur = 140; // px at peak camera speed (strong drag)
    const bx = cam.vx * maxBlur, by = cam.vy * maxBlur;
    if (bx + by > 0.5) { blurNode.setAttribute('stdDeviation', `${bx.toFixed(1)} ${by.toFixed(1)}`); camera.setAttribute('filter', 'url(#mblur)'); }
    else camera.removeAttribute('filter');
  }

  // ---------- narration timing ----------
  // TIMINGS = [{text,start,end}] from tts.py. cue(i, 'word') estimates when that word is spoken
  // (proportional to its character position in line i).
  const TIMINGS = window.TIMINGS || [];
  function cue(i, sub, off = 0) {
    const L = TIMINGS[i]; if (!L) return 0;
    if (sub && L.text.indexOf(sub) < 0) throw new Error(`cue "${sub}" not found in narration line ${i}: "${L.text}"`);
    const k = sub ? L.text.indexOf(sub) / L.text.length : 0;
    return L.start + k * (L.end - L.start) + off;
  }
  // Duration of a scene that covers narration lines i..j (inclusive). Scenes cut 0.2 s before their first line;
  // the last scene holds `tail` s after the narration ends.
  function lines(i, j = i, tail = 1.6) {
    pendingLine = i;
    const b = (n) => (n === 0 ? 0 : TIMINGS[n].start - 0.2);
    const e = j + 1 < TIMINGS.length ? b(j + 1) : TIMINGS[j].end + tail;
    return e - b(i);
  }

  function seek(t) { master.seek(t, false); draw(); }

  window.PA = { cue, lines, TIMINGS, W, H, STYLE, TEXT_COLORS, POSES, EXPR, scene, build, seek, master, stickman, bigText, el };
})();
