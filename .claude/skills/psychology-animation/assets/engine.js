/* Psychology-animation engine: GSAP + inline SVG.
 * Exposes window.PA = { scene(), build(), seek(), stickman(), bigText(), el(), POSES, EXPR, ... }.
 * Everything is driven by ONE paused GSAP timeline, so the renderer can seek frame-exactly.
 */
(function () {
  // 16:9 by default; a project's format.json (via render.mjs) can make it 9:16 (1080x1920)
  const W = (window.PA_FORMAT && window.PA_FORMAT.W) || 1920, H = (window.PA_FORMAT && window.PA_FORMAT.H) || 1080;
  const NS = 'http://www.w3.org/2000/svg';
  const STYLE = {
    bg: '#D97757',          // Claude orange
    ink: '#3E4A5C',         // dark navy-gray: outlines, mouths on light bodies, props
    outline: '#D97757',     // outline around every stickman and big word: the background orange (a cut-out look)
    mouthDark: '#2E3542',   // mouth on light bodies
    outlineW: 12,           // outline thickness (added to the limb thickness)
    mouth: '#FFFFFF',       // mouth on a dark body; light bodies get a dark mouth automatically
    arm: 40,                // arm thickness
    leg: 40,                // leg thickness
    torso: 40,              // torso: same thickness as the limbs
    headR: 58,
    headGap: 10,
    textOutline: true,      // huge text gets a thick outline so it reads over detailed backgrounds            // small gap between head and body (head is detached)
  };
  // Light character colors. Alex/Sam-style leads get one fixed color each; everyone else without a
  // color cycles through CAST, so a crowd is always mixed.
  const CHAR_COLORS = {
    sky: '#A9D6F5', mint: '#A8E6C4', lilac: '#CDBDF5', butter: '#F8E59A',
    rose: '#F7B9CF', aqua: '#9FE3E0', cloud: '#F3F1EC',
  };
  const CAST = ['lilac', 'butter', 'rose', 'aqua', 'cloud'].map((k) => CHAR_COLORS[k]);
  let castN = 0;
  const isLight = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255 > 0.6; };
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
  const shakeG = el('g', { id: 'shake' }, svg);      // screen shake moves everything
  const camera = el('g', { id: 'camera' }, shakeG);  // motion blur is applied here
  const flashRect = el('rect', { x: -50, y: -50, width: W + 100, height: H + 100, fill: '#FFFFFF', opacity: 0 }, svg);
  const shakeState = { amp: 0 };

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
    const color = opts.color || CAST[castN++ % CAST.length];
    const mouthC = opts.mouth || (isLight(color) ? STYLE.mouthDark : STYLE.mouth);
    const id = 'man' + uid++;
    const g = el('g', {}, parent);

    const cap = { 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' };
    const ow = opts.outline === false ? 0 : STYLE.outlineW;
    const mk = (w, c) => el('path', Object.assign({}, cap, { stroke: c, 'stroke-width': w }), g);
    // tie outline sits behind the whole body, so it only shows where the tie swings past the body
    const tieBack = el('g', {}, g);
    // outline first (one merged silhouette), then the colored body on top
    const outl = ow ? [mk(STYLE.leg + ow, STYLE.outline), mk(STYLE.leg + ow, STYLE.outline), mk(STYLE.arm + ow, STYLE.outline), mk(STYLE.arm + ow, STYLE.outline), mk(STYLE.torso + ow, STYLE.outline)] : [];
    // z-order: limbs behind, torso in front, then tie, then head + mouth
    const legL = mk(STYLE.leg, color), legR = mk(STYLE.leg, color);
    const armL = mk(STYLE.arm, color), armR = mk(STYLE.arm, color);
    const torso = mk(STYLE.torso, color);
    const tieG = el('g', {}, g);
    const head = el('circle', { r: STYLE.headR - ow / 4, fill: color, stroke: ow ? STYLE.outline : 'none', 'stroke-width': ow / 2 }, g);
    const face = el('g', {}, g);
    const mouthLine = el('path', { fill: 'none', stroke: mouthC, 'stroke-width': 9, 'stroke-linecap': 'round' }, face);
    const mouthOval = el('ellipse', { fill: mouthC }, face);
    const mouthGrin = el('path', { fill: mouthC }, face);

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
      if (outl.length) [legL, legR, armL, armR, torso].forEach((n, k) => outl[k].setAttribute('d', n.getAttribute('d')));
      s._neck = neck; s._hip = hip;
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
    if (opts.tie) necktie(s, tieG, opts.tie, tieBack);
    return s;
  }

  // ---------- necktie with 2D cloth physics ----------
  // A verlet chain hanging from the collar. It is simulated in the scene's own space (camera slides
  // don't move it; walking, hops, leaning, punch zooms and falls do), stepped by seek() frame by
  // frame. Seeking out of order (previews) re-runs the last 0.8 s first, so a frame looks the same.
  const ties = [];
  function necktie(man, tg, col, back) {
    const color = col === true ? '#D9534F' : col;
    const N = 7, SEG = 17;                                   // 6 segments, ~100 px long
    const W8 = [9, 12, 14, 16, 18, 19, 0];                   // half width along the blade, pointed tip
    const ow = { fill: STYLE.outline, stroke: STYLE.outline, 'stroke-width': STYLE.outlineW, 'stroke-linejoin': 'round' };
    const knotB = el('path', ow, back), bladeB = el('path', ow, back);   // outline copies, behind the body
    const knot = el('path', { fill: color }, tg);                      // the tie itself has no stroke
    const blade = el('path', { fill: color }, tg);
    const stripe = el('path', { fill: 'none', stroke: '#FFFFFF', 'stroke-opacity': 0.35, 'stroke-width': 4, 'stroke-linecap': 'round' }, tg);
    let root = null, pts = null, prev = null, last = null;
    const rad = (d) => (d * Math.PI) / 180;
    // knot (collar) and the torso's downward direction, in local coordinates
    const local = () => {
      const n = man._neck, hp = man._hip, len = Math.hypot(n[0] - hp[0], n[1] - hp[1]);
      const dx = (hp[0] - n[0]) / len, dy = (hp[1] - n[1]) / len;
      return { k: [n[0] + dx * 22 + man.facing * 5, n[1] + dy * 22], d: [dx, dy] };
    };
    const M = () => {
      if (!root) { root = man.node; while (root.parentNode && root.parentNode !== camera) root = root.parentNode; }
      return root.getCTM().inverse().multiply(man.node.getCTM());
    };
    const ap = (m, p) => { const q = new DOMPoint(p[0], p[1]).matrixTransform(m); return [q.x, q.y]; };
    const anchor = () => {
      const m = M(), L0 = local(), k = ap(m, L0.k), e = ap(m, [L0.k[0] + L0.d[0] * 10, L0.k[1] + L0.d[1] * 10]);
      const sc = Math.hypot(e[0] - k[0], e[1] - k[1]) / 10;
      return { k, d: [(e[0] - k[0]) / (10 * sc), (e[1] - k[1]) / (10 * sc)], sc, m };
    };
    const t = {
      reset() {
        const a = anchor();
        pts = Array.from({ length: N }, (_, i) => [a.k[0] + a.d[0] * SEG * a.sc * i, a.k[1] + a.d[1] * SEG * a.sc * i]);
        prev = pts.map((p) => p.slice()); last = a;
      },
      // advance dt seconds; the collar moves from its last position to the current one across the substeps
      step(dt) {
        if (!pts) return t.reset();
        const a = anchor(), sub = Math.max(1, Math.ceil(dt / (1 / 240))), h = dt / sub, G = 2600 * a.sc;
        for (let s2 = 1; s2 <= sub; s2++) {
          const u = s2 / sub, k = [last.k[0] + (a.k[0] - last.k[0]) * u, last.k[1] + (a.k[1] - last.k[1]) * u];
          for (let i = 1; i < N; i++) {
            const p = pts[i], q = prev[i], vx = (p[0] - q[0]) * 0.985, vy = (p[1] - q[1]) * 0.985;
            q[0] = p[0]; q[1] = p[1];
            p[0] += vx; p[1] += vy + G * h * h;
          }
          pts[0] = k.slice(); prev[0] = k.slice();
          const L = SEG * a.sc;
          for (let it = 0; it < 10; it++) {
            // the first segment leaves the collar along the chest (a tie is tucked under the collar)
            const tx = k[0] + a.d[0] * L, ty = k[1] + a.d[1] * L;
            pts[1][0] += (tx - pts[1][0]) * 0.6; pts[1][1] += (ty - pts[1][1]) * 0.6;
            for (let i = 1; i < N; i++) {
              const p = pts[i - 1], q = pts[i], dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || 1e-6, f = (d - L) / d;
              if (i === 1) { q[0] -= dx * f; q[1] -= dy * f; }
              else { p[0] += dx * f * 0.5; p[1] += dy * f * 0.5; q[0] -= dx * f * 0.5; q[1] -= dy * f * 0.5; }
            }
            pts[0] = k.slice();
          }
        }
        last = a;
      },
      draw() {
        if (!pts) return;
        const inv = M().inverse(), lp = pts.map((p) => ap(inv, p));
        const L0 = local(), kx = L0.k[0], ky = L0.k[1], dx = L0.d[0], dy = L0.d[1], nx = -dy, ny = dx;
        // knot: small trapezoid just under the head
        const kp = (a, b) => `${(kx + nx * a + dx * b).toFixed(1)} ${(ky + ny * a + dy * b).toFixed(1)}`;
        knot.setAttribute('d', `M${kp(-13, -14)} L${kp(13, -14)} L${kp(8, 6)} L${kp(-8, 6)}Z`);
        knotB.setAttribute('d', knot.getAttribute('d'));
        const side = (sgn) => lp.map((p, i) => {
          const a = lp[Math.max(0, i - 1)], b = lp[Math.min(N - 1, i + 1)];
          let tx = b[0] - a[0], ty = b[1] - a[1]; const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
          const w = i === N - 1 ? 0 : W8[i];
          return [p[0] - ty * w * sgn, p[1] + tx * w * sgn];
        });
        const l = side(1), r = side(-1).reverse();
        blade.setAttribute('d', 'M' + l.concat(r.slice(1)).map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + 'Z');
        bladeB.setAttribute('d', blade.getAttribute('d'));
        stripe.setAttribute('d', 'M' + lp.slice(1, N - 1).map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L'));
      },
    };
    ties.push(t);
    return t;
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
    // little dust puffs at the feet every other step
    for (let i = 1; i < n; i += 2) burst(tl, man.node.parentNode, fromX + (toX - fromX) * (i / n) - dir * 30 * man.scale, man.y, at + i * st, { kind: 'dust', n: 3, size: [12, 22], speed: [60, 140] });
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
    else if (o.outline ?? STYLE.textOutline) {
      // over a detailed set: 'ghost' becomes a sand word, every word gets an outline drawn under its fill
      const col = o.color || 'ghost';
      if (col === 'ghost') t.setAttribute('fill', TEXT_COLORS.sand);
      t.setAttribute('stroke', STYLE.outline);
      t.setAttribute('stroke-width', Math.max(8, size * (col === 'ghost' ? 0.035 : 0.06)));
      t.setAttribute('stroke-linejoin', 'round'); t.setAttribute('paint-order', 'stroke');
    }
    return t; // animate the <text> itself (scale/opacity/y) — its parent <g> holds the placement
  }

  // ---------- effects (all deterministic: driven by the master timeline) ----------
  const FX_COLORS = ['#FBEBD9', '#F2B48F', '#3E4A5C', '#8E3B22', '#FFFFFF'];
  function fxRand(n) { let s = (n * 9301 + 49297) % 233280 || 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  let fxSeed = 1;

  // Screen shake: amp px, decaying to 0 over dur.
  function shake(tl, at, amp = 30, dur = 0.5) {
    tl.fromTo(shakeState, { amp }, { amp: 0, duration: dur, ease: 'power2.out', immediateRender: false }, at);
  }
  // Full-screen flash.
  function flash(tl, at, color = '#FFFFFF', peak = 0.85, dur = 0.35) {
    tl.set(flashRect, { attr: { fill: color } }, at);
    tl.fromTo(flashRect, { attr: { opacity: peak } }, { attr: { opacity: 0 }, duration: dur, ease: 'power2.out', immediateRender: false }, at);
  }
  // Particle burst. kind: confetti | spark | dust | star | heart | smoke | debris
  function burst(tl, layer, x, y, at, o = {}) {
    const kind = o.kind || 'confetti';
    const D = {
      confetti: { n: 36, speed: [500, 1100], life: 1.6, grav: 1400, size: [14, 24], spread: [200, 340], drag: 1.2 },
      spark:    { n: 16, speed: [700, 1300], life: 0.5, grav: 0, size: [26, 46], spread: [0, 360], drag: 4 },
      dust:     { n: 10, speed: [120, 300], life: 0.8, grav: -60, size: [18, 38], spread: [150, 390], drag: 3 },
      star:     { n: 9, speed: [250, 520], life: 0.9, grav: 200, size: [22, 40], spread: [0, 360], drag: 2.5 },
      heart:    { n: 7, speed: [150, 320], life: 1.4, grav: -260, size: [26, 42], spread: [220, 320], drag: 2 },
      smoke:    { n: 12, speed: [80, 260], life: 1.6, grav: -180, size: [40, 80], spread: [0, 360], drag: 2 },
      debris:   { n: 22, speed: [700, 1400], life: 1.3, grav: 1800, size: [16, 34], spread: [180, 360], drag: 1 },
    }[kind];
    const c = Object.assign({}, D, o);
    const rnd = fxRand(fxSeed++ * 7919);
    const r = (a) => a[0] + rnd() * (a[1] - a[0]);
    const colors = o.colors || (kind === 'smoke' || kind === 'dust' ? ['#F2B48F', '#FBEBD9'] : kind === 'heart' ? ['#FBEBD9', '#F2B48F'] : kind === 'spark' || kind === 'star' ? ['#FBEBD9', '#FFFFFF', '#F2B48F'] : FX_COLORS);
    const g = el('g', { opacity: 0 }, layer);
    const parts = [];
    for (let i = 0; i < c.n; i++) {
      const col = colors[i % colors.length], sz = r(c.size), ang = r(c.spread) * Math.PI / 180, sp = r(c.speed) * (o.power || 1);
      let n;
      if (kind === 'confetti' || kind === 'debris') n = el('rect', { x: -sz / 2, y: -sz / 4, width: sz, height: sz / 2, rx: 3, fill: kind === 'debris' ? (i % 2 ? '#3E4A5C' : '#8E3B22') : col }, g);
      else if (kind === 'spark') n = el('line', { x1: -sz / 2, y1: 0, x2: sz / 2, y2: 0, stroke: col, 'stroke-width': 8, 'stroke-linecap': 'round' }, g);
      else if (kind === 'star') n = el('path', { d: `M0 ${-sz}L${sz * .25} ${-sz * .25}L${sz} 0L${sz * .25} ${sz * .25}L0 ${sz}L${-sz * .25} ${sz * .25}L${-sz} 0L${-sz * .25} ${-sz * .25}Z`, fill: col }, g);
      else if (kind === 'heart') n = el('path', { d: `M0 ${sz * .35}C${-sz} ${-sz * .3} ${-sz * .4} ${-sz} 0 ${-sz * .45}C${sz * .4} ${-sz} ${sz} ${-sz * .3} 0 ${sz * .35}Z`, fill: col }, g);
      else n = el('circle', { r: sz / 2, fill: col, opacity: kind === 'smoke' ? 0.7 : 0.9 }, g);
      parts.push({ n, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, rot: r([-720, 720]), ang: ang * 180 / Math.PI, grow: kind === 'smoke' || kind === 'dust' ? 1.8 : 1, life: c.life * (0.7 + 0.3 * rnd()) });
    }
    const st = { t: 0 };
    tl.set(g, { attr: { opacity: 1 } }, at);
    tl.to({}, { duration: Math.min(0.4, c.life) }, at);   // the scene change waits only for the burst itself
    tl.fromTo(st, { t: 0 }, {
      t: c.life, duration: c.life, ease: 'none', immediateRender: false, data: 'ambient',
      onUpdate() {
        parts.forEach((q) => {
          const t = Math.min(st.t, q.life), k = c.drag, e = (1 - Math.exp(-k * t)) / k;
          const px = x + q.vx * e, py = y + q.vy * e + 0.5 * c.grav * t * t;
          const life = t / q.life, a = life < 0.7 ? 1 : 1 - (life - 0.7) / 0.3;
          const sc = (kind === 'star' ? Math.sin(Math.min(1, life * 1.2) * Math.PI) : 1) * (1 + (q.grow - 1) * life);
          const rot = kind === 'spark' ? q.ang : q.rot * t;
          q.n.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${Math.max(0.01, sc).toFixed(3)})`);
          q.n.style.opacity = Math.max(0, a) * (kind === 'smoke' ? 0.7 : 1);
        });
      },
    }, at);
    tl.set(g, { attr: { opacity: 0 }, data: 'ambient' }, at + c.life);
    return g;
  }
  // Expanding shockwave ring.
  function ring(tl, layer, x, y, at, o = {}) {
    const c = el('circle', { cx: x, cy: y, r: 10, fill: 'none', stroke: o.color || '#FBEBD9', 'stroke-width': o.width || 14, opacity: 0 }, layer);
    tl.fromTo(c, { attr: { r: 10, opacity: 0.9, 'stroke-width': o.width || 14 } }, { attr: { r: o.r || 220, opacity: 0, 'stroke-width': 2 }, duration: o.dur || 0.55, ease: 'power2.out', immediateRender: false }, at);
    return c;
  }
  // Speed lines streaking across the frame (dir 1 = moving right).
  function speedLines(tl, layer, at, dur = 1, o = {}) {
    const rnd = fxRand(fxSeed++ * 104729), dir = o.dir || 1, n = o.n || 14;
    const g = el('g', { opacity: 0 }, layer);
    tl.set(g, { attr: { opacity: 1 } }, at);
    for (let i = 0; i < n; i++) {
      const y = (o.y0 ?? 80) + rnd() * ((o.y1 ?? 1000) - (o.y0 ?? 80)), len = 160 + rnd() * 320;
      const ln = el('line', { x1: 0, y1: y, x2: len, y2: y, stroke: o.color || '#FBEBD9', 'stroke-width': 6 + rnd() * 6, 'stroke-linecap': 'round', opacity: 0.55 }, g);
      const d0 = rnd() * dur * 0.6;
      tl.fromTo(ln, { x: dir > 0 ? -len - 50 : W + 50 }, { x: dir > 0 ? W + 50 : -len - 50, duration: 0.35 + rnd() * 0.25, ease: 'none', immediateRender: false, data: 'ambient', repeat: Math.max(0, Math.floor((dur - d0) / 0.5) - 1) }, at + d0);
    }
    tl.set(g, { attr: { opacity: 0 }, data: 'ambient' }, at + dur);
    return g;
  }

  // centre of a node's bounding box, in its parent's coordinates
  function center(n) {
    const b = n.getBBox(), cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    const tr = n.transform && n.transform.baseVal.consolidate();
    if (!tr) return [cx, cy];
    const m = tr.matrix; return [m.a * cx + m.c * cy + m.e, m.b * cx + m.d * cy + m.f];
  }

  // ---------- split screen ----------
  // c.split(o) -> { L, R, div, take(side, at, d), merge(at) }. Two panels with a cream divider; each panel has
  // bg/mid/fg layers whose content is authored full-frame (centre x = 960) and shown centred in its half.
  // take('L'|'R', at) sweeps one side over the whole screen (its content slides to the true centre);
  // merge(at) shatters the divider and shows both panels' content full-frame (still offset by -480/+480).
  // o.at: when the divider drops in (default 0.05); o.tintL / o.tintR: panel background colours.
  let splitN = 0;
  function splitScreen(c, o = {}) {
    const id = 'split' + splitN++;
    const defs = el('defs', {}, c.bg);
    const rl = el('rect', { x: -400, y: -400, width: 1360, height: H + 800 }, el('clipPath', { id: id + 'L' }, defs));
    const rr = el('rect', { x: 960, y: -400, width: 1360, height: H + 800 }, el('clipPath', { id: id + 'R' }, defs));
    const panel = (clip, dx, tint) => {
      const outer = el('g', { 'clip-path': `url(#${clip})` }, c.mid);
      const inner = el('g', { transform: `translate(${dx} 0)` }, outer);
      const bgRect = el('rect', { x: -1200, y: -400, width: 4320, height: H + 800, fill: tint }, inner);
      return { bgRect, inner, bg: el('g', {}, inner), mid: el('g', {}, inner), fg: el('g', {}, inner) };
    };
    const L = panel(id + 'L', -480, o.tintL || '#D27052'), Rp = panel(id + 'R', 480, o.tintR || '#DE8160');
    const div = el('g', { transform: 'translate(960 0)' }, c.fg);
    el('rect', { x: -5, y: -60, width: 22, height: H + 120, fill: '#3E4A5C', opacity: 0.35 }, div);
    el('rect', { x: -11, y: -60, width: 22, height: H + 120, rx: 11, fill: '#FBEBD9' }, div);
    const tl = c.tl, T = (at) => c.t0 + at;
    // divider drops in
    tl.fromTo(div, { scaleY: 0, svgOrigin: '960 0' }, { scaleY: 1, svgOrigin: '960 0', duration: 0.45, ease: 'power3.out', immediateRender: true }, T(o.at ?? 0.05));
    const take = (side, at, d = 0.8) => {
      const e = 'power3.inOut', L1 = side === 'L';
      tl.to(rl, { attr: L1 ? { width: 2720 } : { width: 0 }, duration: d, ease: e }, T(at));
      tl.to(rr, { attr: L1 ? { x: 2320, width: 0 } : { x: -400, width: 2720 }, duration: d, ease: e }, T(at));
      tl.to(L.inner, { x: L1 ? 0 : -1440, duration: d, ease: e }, T(at));
      tl.to(Rp.inner, { x: L1 ? 1440 : 0, duration: d, ease: e }, T(at));
      tl.to(div, { x: L1 ? 2000 : -80, duration: d, ease: e }, T(at));
      tl.to((L1 ? L : Rp).bgRect, { attr: { fill: STYLE.bg }, duration: d, ease: 'sine.inOut' }, T(at));   // winner's tint fades to the normal background
      c.speedLines(c.fg, at, d * 0.9, { dir: L1 ? 1 : -1, n: 10 });
    };
    const merge = (at) => {
      c.flash(at, '#FFFFFF', 0.6, 0.3); c.shake(at, 30, 0.5);
      c.burst(c.fg, 960, 300, at, { kind: 'debris', n: 14, colors: ['#FBEBD9'] });
      c.burst(c.fg, 960, 750, at, { kind: 'debris', n: 14, colors: ['#FBEBD9'] });
      tl.to(div, { opacity: 0, duration: 0.1 }, T(at));
      tl.to([L.bgRect, Rp.bgRect], { opacity: 0, duration: 0.15 }, T(at));   // panel tints vanish so both sides show
      tl.to(rl, { attr: { width: 2720 }, duration: 0.01 }, T(at));
      tl.to(rr, { attr: { x: -400, width: 2720 }, duration: 0.01 }, T(at));
    };
    return { L, R: Rp, div, take, merge };
  }

  // ---------- scenes ----------
  // scene(dur, {transition:'slide'|'fade'|'cut', dir:[dx,dy]}, build(ctx))
  // No hard length cap, but something must change (motion / text / expression) every 2–4 s.
  function scene(duration, opts, build) {
    const root = el('g', { opacity: scenes.length ? 0 : 1 }, camera);
    const kb = el('g', {}, root);        // slow push-in for the whole scene (ambient)
    const punchG = el('g', {}, kb);      // quick punch-in zooms on key moments
    const bg = el('g', {}, punchG), mid = el('g', {}, punchG), fg = el('g', {}, punchG);
    scenes.push({ duration, opts: opts || {}, build, root, kb, punchG, bg, mid, fg, firstLine: pendingLine });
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
        bg: sc.bg, mid: sc.mid, fg: sc.fg, root: sc.root, tl: master, t0: t, dur: sc.duration, W, H, POSES, EXPR,
        stickman: (p, opt) => rig(stickman(p, opt)),
        bigText,
        expr: (man, name, at, d) => expr(master, man, name, t + at, d),
        at: (i, sub, off) => cue(i, sub, off) - t,          // local time of a narration cue
        walk: (man, toX, at, d, stepT) => walk(master, man, toX, t + at, d, stepT),
        idle: (man, at = 0, d = sc.duration, amp, period) => idle(master, man, t + at, d, amp, period),
        // pop/slam text in at a local time ('slam' also gives a small screen shake)
        textIn: (node, at, kind = 'pop', fx) => {
          const from = { pop: { scale: 0.6, opacity: 0 }, rise: { y: 80, opacity: 0 }, slam: { scale: 1.6, opacity: 0 }, fade: { opacity: 0 } }[kind];
          master.fromTo(node, { ...from, transformOrigin: '50% 50%' }, { scale: 1, y: 0, opacity: 1, duration: 0.45, ease: kind === 'fade' ? 'sine.out' : 'back.out(1.8)', immediateRender: true }, t + at);
          // automatic halo ring (+ small shake for slams) at the word's position (fx === false to skip)
          const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(node.parentNode.getAttribute('transform') || '');
          if (fx !== false && m) {
            const x = +m[1], y = +m[2], layer = node.parentNode.parentNode;
            if (kind === 'slam') { shake(master, t + at + 0.12, 14, 0.4); ring(master, layer, x, y, t + at + 0.12, { r: 340 }); }
            if (kind === 'pop') ring(master, layer, x, y, t + at + 0.1, { r: 200, width: 10 });
          }
        },
        // pop a prop in (scale from 0) with a halo ring at its centre
        popIn: (g, at, s = 1, fx = true) => {
          master.fromTo(g, { scale: 0, transformOrigin: '50% 50%' }, { scale: s, duration: 0.4, ease: 'back.out(2.5)', immediateRender: true }, t + at);
          if (fx) { const p = center(g); ring(master, g.parentNode, p[0], p[1], t + at + 0.1, { r: 180, width: 10 }); }
        },
        // effects (times are scene-local)
        shake: (at, amp, d) => shake(master, t + at, amp, d),
        flash: (at, color, peak, d) => flash(master, t + at, color, peak, d),
        burst: (layer, x, y, at, o) => burst(master, layer, x, y, t + at, o),
        ring: (layer, x, y, at, o) => ring(master, layer, x, y, t + at, o),
        speedLines: (layer, at, d, o) => speedLines(master, layer, t + at, d, o),
        // quick zoom punch toward (x, y)
        punch: (at, amount = 0.08, x = W / 2, y = H / 2) => {
          master.fromTo(sc.punchG, { scale: 1 }, { scale: 1 + amount, svgOrigin: `${x} ${y}`, duration: 0.12, ease: 'power2.out', immediateRender: false }, t + at);
          master.to(sc.punchG, { scale: 1, svgOrigin: `${x} ${y}`, duration: 0.5, ease: 'power2.inOut' }, t + at + 0.12);
        },
        // character hop with squash and a dust puff on landing
        hop: (man, at, height = 90, d = 0.45) => {
          master.to(man, { y: `-=${height}`, duration: d / 2, ease: 'power2.out', yoyo: true, repeat: 1 }, t + at);
          master.to(man, { lKnee: -40, rKnee: -40, lHip: 30, rHip: -30, duration: d / 2, ease: 'sine.out', yoyo: true, repeat: 1 }, t + at);
          burst(master, man.node.parentNode, man._planX ?? man.x, man.y, t + at + d, { kind: 'dust', n: 6 });
        },
      };
      ctx.split = (o) => splitScreen(ctx, o);
      if (sc.opts.motion !== false) {
        // slow push-in so no frame is ever fully still
        master.fromTo(sc.kb, { scale: 1 }, { scale: 1.04, svgOrigin: `${W / 2} ${H / 2}`, duration: sc.duration + SLIDE, ease: 'none', immediateRender: true, data: 'ambient' }, Math.max(0, t - SLIDE / 2));
        // drifting dust motes
        const rnd = fxRand(i * 31 + 5);
        for (let k = 0; k < 14; k++) {
          const m = el('circle', { cx: rnd() * W, cy: rnd() * H, r: 4 + rnd() * 7, fill: '#FBEBD9', opacity: 0.12 + rnd() * 0.2 }, sc.bg);
          master.to(m, { x: (rnd() - 0.5) * 160, y: -60 - rnd() * 120, duration: sc.duration + SLIDE, ease: 'sine.inOut', data: 'ambient' }, Math.max(0, t - SLIDE / 2));
        }
      }
      // every tween the scene adds must finish before the scene changes; tweens marked
      // data:'ambient' (idle breathing, spinning wheels...) may keep running through the transition
      const before = new Set(master.getChildren(false, true, true));
      sc.build(ctx);
      sc.settle = t;
      master.getChildren(false, true, true).forEach((tw) => {
        if (!before.has(tw) && tw.data !== 'ambient') { const e = tw.startTime() + tw.totalDuration(); if (e > sc.settle) { sc.settle = e; sc.settleBy = { start: +(tw.startTime() - t).toFixed(2), dur: +tw.totalDuration().toFixed(2), vars: Object.keys(tw.vars).filter((k) => !['duration', 'ease', 'immediateRender'].includes(k)).join(',') }; } }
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
    window.BREAKS = scenes.slice(1).map((sc, i) => ({ line: sc.firstLine, kind: sc.opts.transition || 'slide', settle: scenes[i].settle, by: scenes[i].settleBy }));
    window.LAST_SETTLE = scenes.length ? scenes[scenes.length - 1].settle : 0;
    window.SLIDE = SLIDE; window.FADE = FADE;
    master.eventCallback('onUpdate', draw);
    master.set({}, {}, t); // pad to exact total length
    return t;
  }

  function draw() {
    rigs.forEach((m) => m.render());
    const tt = master.time(), a = shakeState.amp;
    if (a > 0.3) shakeG.setAttribute('transform', `translate(${(a * (Math.sin(tt * 97) * 0.6 + Math.sin(tt * 61) * 0.4)).toFixed(1)} ${(a * (Math.sin(tt * 83) * 0.6 + Math.sin(tt * 47) * 0.4)).toFixed(1)}) rotate(${(a * 0.03 * Math.sin(tt * 71)).toFixed(2)} ${W / 2} ${H / 2})`);
    else shakeG.removeAttribute('transform');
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

  let simT = null;
  const FRAME = 1 / 30;
  function seek(t) {
    if (ties.length && (simT === null || t < simT - 1e-6 || t - simT > 0.2)) {
      // out-of-order seek: warm the cloth up over the previous 0.8 s
      let u = Math.max(0, t - 0.8);
      master.seek(u, false); draw(); ties.forEach((x) => x.reset());
      for (u += FRAME; u < t - 1e-6; u += FRAME) { master.seek(u, false); draw(); ties.forEach((x) => x.step(FRAME)); }
      simT = u - FRAME;
    }
    master.seek(t, false); draw();
    if (ties.length) { const dt = t - simT; if (dt > 0) ties.forEach((x) => x.step(dt)); simT = t; ties.forEach((x) => x.draw()); }
  }

  window.PA = { CHAR_COLORS, center, burst, shake, flash, ring, speedLines, cue, lines, TIMINGS, W, H, STYLE, TEXT_COLORS, POSES, EXPR, scene, build, seek, master, stickman, bigText, el };
})();
