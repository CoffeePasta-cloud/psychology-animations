/* Psychology-animation engine: GSAP + inline SVG.
 * Exposes window.PA = { stage, scene(), stickman(), bigText(), build(), seek() }.
 * Everything is driven by ONE paused GSAP timeline, so the renderer can seek frame-exactly.
 */
(function () {
  const W = 1920, H = 1080;
  const NS = 'http://www.w3.org/2000/svg';
  const STYLE = {
    bg: '#D97757',          // Claude orange
    ink: '#3E4A5C',         // stickman: dark gray with a hint of navy blue
    mouth: '#1E2430',
    limb: 48,               // limb thickness (exit-sign style, thick)
    torso: 88,              // torso thickness
    headR: 58,
    headGap: 18,            // gap between head and body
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

  // ---------- stickman rig (forward kinematics, state tweened by GSAP) ----------
  // Angles in degrees. 0 = limb hanging straight down, positive = rotate counter-clockwise (toward +x for left side).
  function stickman(parent, opts = {}) {
    const s = Object.assign({
      x: W / 2, y: 900, scale: 1, lean: 0, headTilt: 0, facing: 0,
      lSh: 12, lEl: 0, rSh: -12, rEl: 0,
      lHip: 6, lKnee: 0, rHip: -6, rKnee: 0,
      bob: 0, mouth: 0, mouthW: 1, opacity: 1,
    }, opts);
    const color = opts.color || STYLE.ink;
    const g = el('g', {}, parent);
    const cap = { stroke: color, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', fill: 'none' };
    const mk = (w) => el('path', Object.assign({}, cap, { 'stroke-width': w }), g);
    const legL = mk(STYLE.limb + 4), legR = mk(STYLE.limb + 4);
    const torso = mk(STYLE.torso);
    const armL = mk(STYLE.limb), armR = mk(STYLE.limb);
    const head = el('circle', { r: STYLE.headR, fill: color }, g);
    const mouth = el('ellipse', { fill: STYLE.mouth }, g);

    const L = { torso: 150, up: 92, fore: 86, thigh: 108, shin: 104 };
    const rad = (d) => (d * Math.PI) / 180;
    const step = (p, ang, len) => [p[0] + Math.sin(rad(ang)) * len, p[1] + Math.cos(rad(ang)) * len];
    const P = (...pts) => 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');

    function render() {
      const hip = [0, 0];
      const neck = step(hip, 180 + s.lean, L.torso);
      const sh = step(hip, 180 + s.lean, L.torso - 14);
      // arms
      const lE = step(sh, s.lSh + s.lean, L.up), lH = step(lE, s.lSh + s.lEl + s.lean, L.fore);
      const rE = step(sh, s.rSh + s.lean, L.up), rH = step(rE, s.rSh + s.rEl + s.lean, L.fore);
      // legs
      const lK = step(hip, s.lHip, L.thigh), lF = step(lK, s.lHip + s.lKnee, L.shin);
      const rK = step(hip, s.rHip, L.thigh), rF = step(rK, s.rHip + s.rKnee, L.shin);
      const hc = step(neck, 180 + s.lean + s.headTilt, STYLE.torso / 2 + STYLE.headGap + STYLE.headR - 22);
      torso.setAttribute('d', P(hip, neck));
      armL.setAttribute('d', P(sh, lE, lH)); armR.setAttribute('d', P(sh, rE, rH));
      legL.setAttribute('d', P(hip, lK, lF)); legR.setAttribute('d', P(hip, rK, rF));
      head.setAttribute('cx', hc[0]); head.setAttribute('cy', hc[1]);
      const open = Math.max(0, Math.min(1, s.mouth));
      mouth.setAttribute('cx', hc[0] + s.facing * 18);
      mouth.setAttribute('cy', hc[1] + 24);
      mouth.setAttribute('rx', (13 + open * 5) * s.mouthW);
      mouth.setAttribute('ry', 3.5 + open * 13);
      const footY = (L.thigh + L.shin);
      g.setAttribute('transform', `translate(${s.x} ${s.y - footY * s.scale + s.bob}) scale(${s.scale})`);
      g.setAttribute('opacity', s.opacity);
    }
    render();
    s.render = render;
    s.node = g;
    return s;
  }

  // ---------- poses (merge into a gsap.to) ----------
  const POSES = {
    stand:   { lSh: 12, lEl: 0, rSh: -12, rEl: 0, lHip: 6, lKnee: 0, rHip: -6, rKnee: 0, lean: 0 },
    explain: { lSh: 40, lEl: 70, rSh: -14, rEl: 0, lean: -3 },
    shrug:   { lSh: 70, lEl: 80, rSh: -70, rEl: -80 },
    think:   { lSh: 28, lEl: 150, rSh: -30, rEl: -100, headTilt: 10 },
    point:   { lSh: 95, lEl: 0, rSh: -12, rEl: 0, lean: -4 },
    sad:     { lSh: 6, lEl: 0, rSh: -6, rEl: 0, lean: 12, headTilt: 18 },
    cheer:   { lSh: 160, lEl: 10, rSh: -160, rEl: -10 },
    sit:     { lHip: 90, lKnee: -90, rHip: 80, rKnee: -80 },
    walkA:   { lHip: 28, lKnee: -10, rHip: -26, rKnee: -30, lSh: -22, rSh: 22, lEl: 20, rEl: 20 },
    walkB:   { lHip: -26, lKnee: -30, rHip: 28, rKnee: -10, lSh: 22, rSh: -22, lEl: 20, rEl: 20 },
  };

  // Attach a man to the timeline so it re-renders whenever the timeline moves.
  function rig(man) { rigs.push(man); return man; }
  const rigs = [];

  // ---------- lip sync from mouth envelope (array of 0..1 at `fps`) ----------
  function talk(tl, man, at, dur, env, envFps = 60) {
    const proxy = { t: 0 };
    tl.to(proxy, {
      t: dur, duration: dur, ease: 'none',
      onUpdate() {
        if (!env) { man.mouth = 0.5 + 0.5 * Math.sin(proxy.t * 22); return; }
        const i = Math.floor((at + proxy.t) * envFps);
        man.mouth = env[Math.min(env.length - 1, Math.max(0, i))] || 0;
      },
      onComplete() { man.mouth = 0; },
    }, at);
  }

  // ---------- huge text ----------
  // mode: 'behind' (huge, behind characters), 'top', 'side' (rotated 90°), 'free'
  function bigText(layer, str, o = {}) {
    const mode = o.mode || 'behind';
    const t = el('text', {
      'font-family': o.font || 'Anton, "Archivo Black", Impact, sans-serif',
      'text-anchor': 'middle', 'dominant-baseline': 'central',
      fill: TEXT_COLORS[o.color] || o.color || TEXT_COLORS.ghost,
      'letter-spacing': o.spacing ?? 4,
    }, layer);
    t.textContent = str;
    let x = W / 2, y = H / 2, size = 380, rot = 0;
    if (mode === 'behind') { size = o.size || 420; y = o.y ?? 470; }
    if (mode === 'top') { size = o.size || 150; y = o.y ?? 150; }
    if (mode === 'side') { size = o.size || 230; rot = o.rot ?? -90; x = o.x ?? 170; y = o.y ?? H / 2; }
    if (mode === 'free') { size = o.size || 200; x = o.x ?? x; y = o.y ?? y; rot = o.rot || 0; }
    t.setAttribute('font-size', size);
    t.setAttribute('transform', `translate(${x} ${y}) rotate(${rot})`);
    if (o.stroke) { t.setAttribute('stroke', TEXT_COLORS[o.stroke] || o.stroke); t.setAttribute('stroke-width', o.strokeWidth || 6); t.setAttribute('fill', o.fill || 'none'); }
    return t;
  }

  // ---------- scenes ----------
  // scene(dur, {transition:'slide'|'cut'}, build(ctx)) ; ctx = {bg, mid, fg, tl, t0, stickman, bigText, talk}
  function scene(duration, opts, build) {
    if (duration > 6) throw new Error('A scene/cut must be <= 6 seconds (got ' + duration + ')');
    const root = el('g', { opacity: scenes.length ? 0 : 1 }, camera);
    const bg = el('g', {}, root), mid = el('g', {}, root), fg = el('g', {}, root);
    scenes.push({ duration, opts: opts || {}, build, root, bg, mid, fg });
  }

  const cam = { vx: 0, vy: 0 };
  const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];

  function build(o = {}) {
    seed = o.seed || 7;
    const SLIDE = o.slide || 0.7;
    let t = 0;
    scenes.forEach((sc, i) => {
      const ctx = {
        bg: sc.bg, mid: sc.mid, fg: sc.fg, tl: master, t0: t, dur: sc.duration, W, H,
        stickman: (p, opt) => rig(stickman(p, opt)),
        bigText, talk: (man, at, dur, env) => talk(master, man, t + at, dur, env, o.envFps),
        POSES,
      };
      sc.build(ctx);
      if (i > 0) {
        const prev = scenes[i - 1];
        const kind = sc.opts.transition || 'slide';
        if (kind === 'cut') {
          master.set(prev.root, { attr: { opacity: 0 } }, t);
          master.set(sc.root, { attr: { opacity: 1 } }, t);
        } else {
          // camera slide: outgoing moves out, incoming moves in, both with sine.inOut
          const d = sc.opts.dir || DIRS[Math.floor(rand() * DIRS.length)];
          const dx = d[0] * W, dy = d[1] * H;
          const s0 = t - SLIDE / 2;
          master.set(sc.root, { attr: { opacity: 1, transform: `translate(${dx} ${dy})` } }, s0);
          master.fromTo(prev.root, { attr: { transform: 'translate(0 0)' } }, { attr: { transform: `translate(${-dx} ${-dy})` }, duration: SLIDE, ease: 'sine.inOut' }, s0);
          master.fromTo(sc.root, { attr: { transform: `translate(${dx} ${dy})` } }, { attr: { transform: 'translate(0 0)' }, duration: SLIDE, ease: 'sine.inOut', immediateRender: false }, s0);
          master.set(prev.root, { attr: { opacity: 0 } }, s0 + SLIDE);
          // camera velocity curve for motion blur (derivative of sine.inOut = sin(pi*u))
          const blurProxy = { u: 0 };
          master.fromTo(blurProxy, { u: 0 }, {
            u: 1, duration: SLIDE, ease: 'none', immediateRender: false,
            onUpdate() { const k = Math.sin(Math.PI * blurProxy.u); cam.vx = Math.abs(d[0]) * k; cam.vy = Math.abs(d[1]) * k; },
            onComplete() { cam.vx = cam.vy = 0; }, onReverseComplete() { cam.vx = cam.vy = 0; },
          }, s0);
        }
      }
      t += sc.duration;
    });
    master.duration(); // finalize
    master.eventCallback('onUpdate', draw);
    master.set({}, {}, t); // pad to exact total length
    return t;
  }

  function draw() {
    rigs.forEach((m) => m.render());
    const maxBlur = 60; // px at peak camera speed
    const bx = cam.vx * maxBlur, by = cam.vy * maxBlur;
    if (bx + by > 0.5) { blurNode.setAttribute('stdDeviation', `${bx.toFixed(1)} ${by.toFixed(1)}`); camera.setAttribute('filter', 'url(#mblur)'); }
    else camera.removeAttribute('filter');
  }

  function seek(t) { master.seek(t, false); draw(); }

  window.PA = { W, H, STYLE, TEXT_COLORS, POSES, scene, build, seek, master, stickman, bigText, el };
})();
