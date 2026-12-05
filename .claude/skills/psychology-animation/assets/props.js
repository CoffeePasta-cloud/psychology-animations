/* Props in the same thick, rounded pictogram style. window.PROPS.
 * Every prop returns { g, ... } where g is an <g> placed with translate(x y) scale(s).
 * Animate g (or the returned parts) with c.tl, using transformOrigin / svgOrigin for rotation.
 */
(function () {
  const { el, TEXT_COLORS: C } = PA;
  const NAVY = '#3E4A5C', CREAM = C.cream, SAND = C.sand, DEEP = C.deep, GHOST = C.ghost;
  const FONT = 'Anton, "Archivo Black", Impact, sans-serif';
  const grp = (p, x, y, s = 1) => el('g', { transform: `translate(${x} ${y}) scale(${s})` }, p);
  const line = (g, x1, y1, x2, y2, w = 14, c = NAVY) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' }, g);
  const txt = (g, x, y, str, size, fill = NAVY, extra = {}) => { const t = el('text', Object.assign({ x, y, 'text-anchor': 'middle', 'dominant-baseline': 'central', 'font-family': FONT, 'font-size': size, fill, 'letter-spacing': 2 }, extra), g); t.textContent = str; return t; };

  const P = {
    COLORS: { NAVY, CREAM, SAND, DEEP, GHOST, ALT: '#55637A' },
    text: txt,

    bulb(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      el('circle', { r: 42, fill: SAND }, g);
      el('rect', { x: -20, y: 36, width: 40, height: 26, rx: 8, fill: NAVY }, g);
      [-60, -30, 0, 30, 60].forEach((a) => line(g, 0, -62, 0, -86, 10, CREAM).setAttribute('transform', `rotate(${a})`));
      return { g };
    },

    heart(p, x, y, s = 1, fill = CREAM) {
      const g = grp(p, x, y, s);
      el('path', { d: 'M0 30 C-70 -20 -40 -80 0 -45 C40 -80 70 -20 0 30Z', fill, stroke: fill, 'stroke-width': 10, 'stroke-linejoin': 'round' }, g);
      return { g };
    },

    table(p, x, y, w = 560) {
      const g = grp(p, x, y);
      el('rect', { x: -w / 2, y: 0, width: w, height: 30, rx: 15, fill: DEEP }, g);
      el('rect', { x: -w / 2 + 40, y: 20, width: 26, height: 150, rx: 13, fill: DEEP }, g);
      el('rect', { x: w / 2 - 66, y: 20, width: 26, height: 150, rx: 13, fill: DEEP }, g);
      return { g };
    },

    clock(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      el('circle', { r: 120, fill: CREAM, stroke: NAVY, 'stroke-width': 18 }, g);
      const minute = line(g, 0, 0, 0, -88, 14), hour = line(g, 0, 0, 52, 0, 16);
      return { g, minute, hour };
    },

    door(p, x, y, label = '') {
      const g = grp(p, x, y);
      el('rect', { x: -160, y: -680, width: 320, height: 680, rx: 14, fill: 'none', stroke: NAVY, 'stroke-width': 22 }, g);
      const panel = el('rect', { x: -149, y: -669, width: 298, height: 658, fill: DEEP }, g);
      if (label) { el('rect', { x: -130, y: -760, width: 260, height: 66, rx: 12, fill: CREAM }, g); txt(g, 0, -727, label, 44); }
      return { g, panel };
    },

    // speech bubble; tail: 'left' | 'right' | 'down'
    bubble(p, x, y, str, o = {}) {
      const w = o.w || 360, h = o.h || 150, g = grp(p, x, y, o.s || 1);
      const fill = o.fill || CREAM;
      el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: h / 2.4, fill }, g);
      const tl = o.tail || 'down', tx = tl === 'left' ? -w / 4 : tl === 'right' ? w / 4 : 0;
      el('path', { d: `M${tx - 26} ${h / 2 - 6} L${tx + (tl === 'left' ? -40 : tl === 'right' ? 40 : 0)} ${h / 2 + 50} L${tx + 26} ${h / 2 - 6}Z`, fill }, g);
      const t = txt(g, 0, 2, str, o.size || 64, o.color || NAVY);
      return { g, t };
    },

    // a lone floating head with an expression (for emotions, faces in bubbles)
    face(p, x, y, r = 40, expr = 'happy', color = NAVY) {
      const g = grp(p, x, y);
      el('circle', { r, fill: color }, g);
      const e = PA.EXPR[expr] || PA.EXPR.neutral, w = r * 0.42 * e.mouthW, cy = r * 0.3;
      if (e.open > 0.3 && e.smile <= 0.3) el('ellipse', { cx: 0, cy: cy + 2, rx: w * 0.6, ry: r * 0.12 + e.open * r * 0.22, fill: '#fff' }, g);
      else el('path', { d: `M${-w} ${cy - e.smile * r * 0.12} Q0 ${cy + e.smile * r * 0.38} ${w} ${cy - e.smile * r * 0.12}`, fill: 'none', stroke: '#fff', 'stroke-width': r * 0.14, 'stroke-linecap': 'round' }, g);
      return { g };
    },

    // bell curve that can draw itself: tween path's strokeDashoffset from len to 0
    bellCurve(p, x, y, w = 1100, h = 420) {
      const g = grp(p, x, y);
      let d = '';
      for (let i = 0; i <= 100; i++) { const u = i / 100, xx = -w / 2 + u * w, z = (u - 0.5) * 6; d += (i ? 'L' : 'M') + xx.toFixed(1) + ' ' + (-h * Math.exp(-z * z / 2)).toFixed(1); }
      const fillArea = el('path', { d: d + `L${w / 2} 0 L${-w / 2} 0Z`, fill: GHOST, opacity: 0 }, g);
      line(g, -w / 2 - 20, 0, w / 2 + 20, 0, 14);
      const path = el('path', { d, fill: 'none', stroke: NAVY, 'stroke-width': 16, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      const len = path.getTotalLength();
      path.setAttribute('stroke-dasharray', len); path.setAttribute('stroke-dashoffset', len);
      // middle band (±1 SD) highlight
      const band = el('rect', { x: -w / 6, y: -h - 10, width: w / 3, height: h + 10, fill: CREAM, opacity: 0 }, g);
      g.insertBefore(band, g.firstChild);
      return { g, path, len, band, fillArea };
    },

    // horizontal bar split in two labeled halves
    splitBar(p, x, y, w = 1000, h = 130, a = 'A', b = 'B') {
      const g = grp(p, x, y);
      const left = el('rect', { x: -w / 2, y: -h / 2, width: w / 2, height: h, rx: 20, fill: NAVY }, g);
      const right = el('rect', { x: 0, y: -h / 2, width: w / 2, height: h, rx: 20, fill: CREAM }, g);
      const ta = txt(g, -w / 4, 0, a, h * 0.5, CREAM), tb = txt(g, w / 4, 0, b, h * 0.5, NAVY);
      return { g, left, right, ta, tb };
    },

    book(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      el('path', { d: 'M0 -60 Q-60 -80 -120 -60 L-120 60 Q-60 40 0 60Z', fill: CREAM, stroke: NAVY, 'stroke-width': 12, 'stroke-linejoin': 'round' }, g);
      el('path', { d: 'M0 -60 Q60 -80 120 -60 L120 60 Q60 40 0 60Z', fill: CREAM, stroke: NAVY, 'stroke-width': 12, 'stroke-linejoin': 'round' }, g);
      [-20, 0, 20].forEach((yy) => { line(g, -95, yy - 10, -25, yy - 14, 6, SAND); line(g, 25, yy - 14, 95, yy - 10, 6, SAND); });
      return { g };
    },

    note(p, x, y, s = 1, c = CREAM) {
      const g = grp(p, x, y, s);
      el('ellipse', { cx: -20, cy: 40, rx: 26, ry: 20, fill: c, transform: 'rotate(-20 -20 40)' }, g);
      line(g, 4, 34, 4, -60, 10, c); line(g, 4, -60, 44, -40, 10, c);
      return { g };
    },

    zzz(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      const zs = [[0, 0, 70], [60, -70, 54], [105, -130, 40]].map(([a, b, size]) => txt(g, a, b, 'Z', size, CREAM));
      return { g, zs };
    },

    moon(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      el('path', { d: 'M20 -70 A75 75 0 1 0 20 70 A58 58 0 1 1 20 -70Z', fill: CREAM }, g);
      return { g };
    },

    bed(p, x, y, w = 520) {
      const g = grp(p, x, y);
      el('rect', { x: -w / 2, y: -40, width: w, height: 40, rx: 14, fill: '#6B3524' }, g);
      el('rect', { x: -w / 2 + 20, y: -62, width: w - 40, height: 34, rx: 16, fill: '#EDE7DE' }, g);
      el('rect', { x: -w / 2, y: -170, width: 34, height: 210, rx: 15, fill: '#6B3524' }, g);
      el('rect', { x: w / 2 - 34, y: -110, width: 34, height: 150, rx: 15, fill: '#6B3524' }, g);
      el('rect', { x: -w / 2 + 40, y: -100, width: 130, height: 44, rx: 20, fill: CREAM }, g);
      el('rect', { x: -w / 2 + 180, y: -24, width: w - 220, height: 20, rx: 8, fill: '#5B8BB5' }, g);
      return { g };
    },

    // balance scale: rotate `beam` (svgOrigin '0 0' in g space) to tilt
    balance(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      el('path', { d: 'M-90 0 L90 0 L0 -40Z', fill: NAVY }, g);
      line(g, 0, -20, 0, -380, 22);
      const beam = el('g', { transform: 'translate(0 -380)' }, g);
      line(beam, -330, 0, 330, 0, 20);
      const pans = [-1, 1].map((sd) => { const pg = el('g', { transform: `translate(${sd * 330} 0)` }, beam); line(pg, 0, 0, -70, 150, 8); line(pg, 0, 0, 70, 150, 8); el('path', { d: 'M-110 150 L110 150 Q0 230 -110 150Z', fill: NAVY }, pg); return pg; });
      return { g, beam, pans };
    },

    car(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      el('path', { d: 'M-300 0 L-300 -90 Q-290 -120 -250 -125 L-150 -130 L-80 -220 L120 -220 L200 -130 L280 -120 Q310 -110 310 -80 L310 0Z', fill: CREAM, stroke: NAVY, 'stroke-width': 16, 'stroke-linejoin': 'round' }, g);
      el('path', { d: 'M-60 -200 L100 -200 L160 -135 L-120 -135Z', fill: SAND }, g);
      const wheels = [-180, 190].map((wx) => { const w = el('g', { transform: `translate(${wx} 10)` }, g); el('circle', { r: 66, fill: NAVY }, w); line(w, -40, 0, 40, 0, 10, CREAM); line(w, 0, -40, 0, 40, 10, CREAM); return w; });
      return { g, wheels };
    },

    // loose tyre: spin `spin` (svgOrigin '0 0' in tyre space), move `g`
    tire(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      const spin = el('g', {}, g);
      el('circle', { r: 70, fill: NAVY }, spin);
      el('circle', { r: 34, fill: CREAM }, spin);
      line(spin, -30, 0, 30, 0, 9, NAVY); line(spin, 0, -30, 0, 30, 9, NAVY);
      el('circle', { r: 8, cx: 0, cy: -54, fill: '#55637A' }, spin);
      return { g, spin };
    },

    // steering wheel
    steering(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      el('circle', { r: 70, fill: 'none', stroke: NAVY, 'stroke-width': 18 }, g);
      el('circle', { r: 18, fill: NAVY }, g);
      line(g, -64, 8, 64, 8, 14, NAVY); line(g, 0, 8, 0, 64, 14, NAVY);
      return { g };
    },

    stairs(p, x, y, n = 4, sw = 180, sh = 90) {
      const g = grp(p, x, y);
      for (let i = 0; i < n; i++) el('rect', { x: i * sw, y: -(i + 1) * sh, width: sw * (n - i), height: sh, fill: i % 2 ? DEEP : '#9A4429' }, g);
      return { g };
    },

    bike(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      const wheels = [-170, 170].map((wx) => { const w = el('g', { transform: `translate(${wx} 0)` }, g); el('circle', { r: 95, fill: 'none', stroke: NAVY, 'stroke-width': 18 }, w); line(w, -70, 0, 70, 0, 8, NAVY); line(w, 0, -70, 0, 70, 8, NAVY); return w; });
      el('path', { d: 'M-170 0 L-40 -150 L120 -150 L170 0 M-40 -150 L-10 0 L120 -150 M-40 -150 L-60 -200 M120 -150 L110 -220', fill: 'none', stroke: DEEP, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      line(g, -95, -200, -25, -200, 20, NAVY); // seat
      return { g, wheels };
    },

    // two rounded puzzle-ish blocks that click together
    puzzle(p, x, y, s = 1) {
      const g = grp(p, x, y, s);
      const b = el('g', {}, g), a = el('g', {}, g); // a's knob sits in b's socket
      el('rect', { x: -170, y: -80, width: 170, height: 160, rx: 22, fill: CREAM }, a);
      el('circle', { cx: 0, cy: 0, r: 34, fill: CREAM }, a);
      el('rect', { x: 0, y: -80, width: 170, height: 160, rx: 22, fill: SAND }, b);
      el('circle', { cx: 0, cy: 0, r: 40, fill: PA.STYLE.bg }, b);
      return { g, a, b };
    },

    // simple line chart; draw it like the bell curve
    chart(p, x, y, w = 800, h = 380, pts = [0, 0.15, 0.2, 0.35, 0.45, 0.6, 0.7, 0.85]) {
      const g = grp(p, x, y);
      line(g, -w / 2, 0, w / 2, 0, 14); line(g, -w / 2, 0, -w / 2, -h, 14);
      const d = pts.map((v, i) => (i ? 'L' : 'M') + (-w / 2 + 40 + (i / (pts.length - 1)) * (w - 80)).toFixed(1) + ' ' + (-30 - v * (h - 60)).toFixed(1)).join(' ');
      const path = el('path', { d, fill: 'none', stroke: CREAM, 'stroke-width': 18, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      const len = path.getTotalLength();
      path.setAttribute('stroke-dasharray', len); path.setAttribute('stroke-dashoffset', len);
      return { g, path, len };
    },

    pause(p, x, y, s = 1, c = CREAM) {
      const g = grp(p, x, y, s);
      el('rect', { x: -60, y: -80, width: 40, height: 160, rx: 14, fill: c }, g);
      el('rect', { x: 20, y: -80, width: 40, height: 160, rx: 14, fill: c }, g);
      return { g };
    },

    // stress scribble
    scribble(p, x, y, s = 1, c = NAVY) {
      const g = grp(p, x, y, s);
      el('path', { d: 'M-60 0 C-60 -50 40 -50 40 -10 C40 30 -40 30 -40 -10 C-40 -40 50 -40 60 0 C70 40 -20 50 -30 10', fill: 'none', stroke: c, 'stroke-width': 9, 'stroke-linecap': 'round' }, g);
      return { g };
    },

    paper(p, x, y, str = '2+2=?', s = 1) {
      const g = grp(p, x, y, s);
      el('rect', { x: -110, y: -140, width: 220, height: 280, rx: 14, fill: CREAM }, g);
      txt(g, 0, -60, str, 60, DEEP);
      [10, 50, 90].forEach((yy) => line(g, -70, yy, 70, yy, 8, SAND));
      return { g };
    },
  };
  window.PROPS = P;
})();
