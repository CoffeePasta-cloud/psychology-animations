/* Detailed scene backgrounds (sets). window.BACKDROPS.
 * Usage inside a scene:  BACKDROPS.office(c.bg)  (or a split panel: BACKDROPS.office(sp.L.bg))
 * Each set is drawn full-frame (1920x1080 plus overscan for push-in/shake) and inserted UNDER
 * everything else in the layer. Interiors: back wall down to y 930, floor below; characters stand at
 * y 1010 (feet on the floor). Warm orange-family colors so the light, outlined characters and the
 * huge cream/navy text stay on top visually. Options: { flip: true } mirrors the set,
 * { dim: 0.15 } darkens it a little more (for busy text scenes), { seed } varies books/windows.
 * Sets: office, meeting, breakroom, lobby, classroom, library, living, bedroom, street, park.
 */
(function () {
  const { el } = PA;
  const W = 1920, H = 1080, FLOOR = 930;   // sets are always drawn in 16:9 coordinates
  // vertical video (9:16): the middle of the set is scaled up and centred, floor line at y 1260 (feet at y 1340), so characters sit at the centre of the frame
  const VERT = PA.H > PA.W, VK = 1.2, VFLOOR = 1260;
  let clipN = 0;
  const B = {
    wall: '#D97757', wall2: '#CF6E4F', wains: '#BE6143', trim: '#F2B48F', base: '#8E3B22',
    floor: '#874731', floor2: '#7A3F2B', floorHi: '#96523A',
    wood: '#A0573A', woodD: '#7A3B26', woodL: '#B86A48',
    navy: '#3E4A5C', navy2: '#55637A', metal: '#8A94A6',
    cream: '#FBEBD9', paper: '#FFF4E6', sand: '#F2B48F', deep: '#8E3B22', ghost: '#C4623F',
    glass: '#F7CDB0', glass2: '#F3BE9C', city: '#E8A07C', city2: '#DD9068', sky: '#F9D9BF',
    leaf: '#6F9A6B', leaf2: '#5C8458', pot: '#E9DCCB', screen: '#BFE3F0', screen2: '#9CCFE2',
    books: ['#5B8BB5', '#7FA86E', '#E8C15A', '#C95D5D', '#8C77B8', '#F3F1EC', '#3E4A5C', '#E58F5B'],
    shadow: '#000000',
  };

  // ---- tiny drawing helpers ----
  const R = (g, x, y, w, h, fill, o = {}) => el('rect', Object.assign({ x, y, width: w, height: h, fill }, o), g);
  const C = (g, cx, cy, r, fill, o = {}) => el('circle', Object.assign({ cx, cy, r, fill }, o), g);
  const E = (g, cx, cy, rx, ry, fill, o = {}) => el('ellipse', Object.assign({ cx, cy, rx, ry, fill }, o), g);
  const Pt = (g, d, fill, o = {}) => el('path', Object.assign({ d, fill }, o), g);
  const L = (g, x1, y1, x2, y2, stroke, w = 6, o = {}) => el('line', Object.assign({ x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round' }, o), g);
  const T = (g, x, y, s) => el('g', { transform: `translate(${x} ${y}) scale(${s})` }, g);
  const rng = (seed) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  const shadow = (g, cx, w, y = FLOOR + 6) => E(g, cx, y, w / 2, 14, B.shadow, { opacity: 0.12 });

  // ---- shared pieces ----
  function room(g, o = {}) {
    R(g, -300, -300, W + 600, FLOOR + 300, o.wall || B.wall, { 'data-surface': 1 });
    // soft vertical wall panels
    for (let x = -240; x < W + 300; x += 320) R(g, x, -300, 6, 1060 + 300, B.wall2, { opacity: 0.6, 'data-surface': 1 });
    R(g, -300, 760, W + 600, FLOOR - 760, o.wains || B.wains, { 'data-surface': 1 });
    R(g, -300, 752, W + 600, 14, B.trim);
    for (let x = -260; x < W + 300; x += 120) R(g, x, 790, 90, 110, B.wall2, { rx: 6, opacity: 0.55 });
    R(g, -300, FLOOR - 16, W + 600, 18, B.base);
    // floor with planks
    R(g, -300, FLOOR, W + 600, H - FLOOR + 300, o.floor || B.floor, { 'data-surface': 1 });
    const rows = [FLOOR, 962, 1002, 1052, 1112, 1190];
    rows.forEach((y, i) => {
      if (i) L(g, -300, y, W + 300, y, B.floor2, 4);
      const step = 260 + i * 70;
      for (let x = -300 + (i % 2) * step / 2; x < W + 300; x += step) L(g, x, y, x, rows[i + 1] || y + 120, B.floor2, 4);
    });
    R(g, -300, FLOOR, W + 600, 6, B.floorHi, { 'data-surface': 1 });
  }

  function windowView(g, x, y, w, h, view = 'city', seed = 3, moon = true) {
    const r = rng(seed);
    R(g, x - 18, y - 18, w + 36, h + 36, B.cream, { rx: 8 });
    const clip = 'wv' + (clipN++);
    el('rect', { x, y, width: w, height: h }, el('clipPath', { id: clip }, el('defs', {}, g)));
    const v = el('g', { 'clip-path': `url(#${clip})` }, g);
    if (view === 'night') {
      R(v, x, y, w, h, '#3A3F63');
      if (moon) { C(v, x + w * 0.72, y + h * 0.28, Math.min(w, h) * 0.12, '#FFF1C9'); C(v, x + w * 0.72 + 18, y + h * 0.28 - 10, Math.min(w, h) * 0.11, '#3A3F63'); }
      for (let k = 0; k < 14; k++) C(v, x + r() * w, y + r() * h * 0.6, 2 + r() * 3, '#FFF1C9', { opacity: 0.8 });
      for (let bx = x - 20; bx < x + w; bx += 50 + r() * 50) R(v, bx, y + h - 40 - r() * h * 0.35, 46 + r() * 30, h, '#2C3050');
    } else {
      R(v, x, y, w, h, B.sky);
      C(v, x + w * 0.78, y + h * 0.25, Math.min(w, h) * 0.11, '#FFE7C2');
      E(v, x + w * 0.25, y + h * 0.22, 70, 22, '#FFF4E6', { opacity: 0.9 });
      E(v, x + w * 0.32, y + h * 0.18, 44, 22, '#FFF4E6', { opacity: 0.9 });
      if (view === 'city') {
        for (let bx = x - 30; bx < x + w + 30; bx += 60 + r() * 40) {
          const bh = h * (0.3 + r() * 0.45), bw = 50 + r() * 40, top = y + h - bh;
          R(v, bx, top, bw, bh, r() > 0.5 ? B.city : B.city2);
          for (let wy = top + 16; wy < y + h - 10; wy += 26) for (let wx = bx + 10; wx < bx + bw - 12; wx += 18) R(v, wx, wy, 8, 12, '#F9D9BF', { opacity: 0.7 });
        }
      } else {
        Pt(v, `M${x - 20} ${y + h} Q${x + w * 0.3} ${y + h * 0.55} ${x + w * 0.6} ${y + h * 0.8} T${x + w + 20} ${y + h * 0.7} V${y + h + 20}Z`, '#9DBF84');
        Pt(v, `M${x - 20} ${y + h} Q${x + w * 0.5} ${y + h * 0.7} ${x + w + 20} ${y + h * 0.9} V${y + h + 20}Z`, '#86AD70');
      }
    }
    // mullions + sill
    L(g, x + w / 2, y, x + w / 2, y + h, B.cream, 12);
    L(g, x, y + h * 0.45, x + w, y + h * 0.45, B.cream, 10);
    R(g, x - 34, y + h + 14, w + 68, 18, B.trim, { rx: 6 });
    // reflection streaks
    L(g, x + w * 0.12, y + h * 0.75, x + w * 0.3, y + h * 0.55, '#FFFFFF', 8, { opacity: 0.25 });
  }

  function pendant(g, x, len = 150, col = B.navy) {
    L(g, x, -300, x, len, B.navy, 4);
    Pt(g, `M${x - 70} ${len + 60} L${x - 28} ${len} L${x + 28} ${len} L${x + 70} ${len + 60}Z`, col);
    E(g, x, len + 62, 52, 10, '#FFE7C2');
    Pt(g, `M${x - 70} ${len + 64} L${x - 190} ${len + 420} L${x + 190} ${len + 420} L${x + 70} ${len + 64}Z`, '#FFE7C2', { opacity: 0.07 });
  }

  function plant(g, x, y = FLOOR, s = 1) {
    const p = T(g, x, y, s);
    shadow(p, 0, 140, 6);
    const leaves = [[-60, -150, -35], [60, -160, 35], [-30, -210, -12], [30, -230, 14], [0, -190, 0], [-80, -110, -60], [80, -115, 60]];
    leaves.forEach(([lx, ly, a], i) => E(p, lx, ly, 26, 70, i % 2 ? B.leaf : B.leaf2, { transform: `rotate(${a} ${lx} ${ly})` }));
    Pt(p, 'M-60 -90 L60 -90 L46 0 L-46 0Z', B.pot);
    R(p, -66, -100, 132, 20, '#DCCDB9', { rx: 6 });
  }

  function frame(g, x, y, w, h, kind = 'hills', seed = 1) {
    const r = rng(seed);
    R(g, x - 12, y - 12, w + 24, h + 24, B.woodD, { rx: 4 });
    R(g, x, y, w, h, B.paper);
    if (kind === 'hills') {
      Pt(g, `M${x} ${y + h} L${x + w * 0.35} ${y + h * 0.4} L${x + w * 0.6} ${y + h * 0.75} L${x + w * 0.8} ${y + h * 0.5} L${x + w} ${y + h}Z`, '#E8A07C');
      C(g, x + w * 0.75, y + h * 0.28, Math.min(w, h) * 0.1, '#E8C15A');
    } else if (kind === 'chart') {
      for (let k = 0; k < 4; k++) { const bh = h * (0.25 + r() * 0.55); R(g, x + 14 + k * (w - 28) / 4, y + h - 12 - bh, (w - 28) / 4 - 10, bh, B.books[k]); }
    } else {
      C(g, x + w * 0.4, y + h * 0.45, Math.min(w, h) * 0.25, '#7FA86E');
      R(g, x + w * 0.45, y + h * 0.3, w * 0.35, h * 0.45, '#5B8BB5', { opacity: 0.8 });
    }
  }

  function wallClock(g, x, y, r = 60) {
    C(g, x, y, r + 10, B.navy); C(g, x, y, r, B.cream);
    for (let k = 0; k < 12; k++) { const a = (k / 12) * Math.PI * 2; L(g, x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78, x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9, B.navy, 4); }
    L(g, x, y, x, y - r * 0.65, B.navy, 6); L(g, x, y, x + r * 0.45, y + r * 0.1, B.navy, 7); C(g, x, y, 6, B.deep);
  }

  function bookshelf(g, x, y, w, h, seed = 2, rows = 4) {
    const r = rng(seed);
    R(g, x - 14, y - 14, w + 28, h + 28, B.woodD, { rx: 6 });
    R(g, x, y, w, h, '#5E2E1E');
    const rh = h / rows;
    for (let k = 0; k < rows; k++) {
      const by = y + k * rh;
      let bx = x + 8;
      while (bx < x + w - 30) {
        const bw = 18 + r() * 22, bh = rh * (0.6 + r() * 0.32);
        if (r() < 0.1) { bx += 26; continue; }
        const tilt = r() < 0.08 && bx < x + w - 80;
        R(g, bx, by + rh - 10 - bh, bw, bh, B.books[Math.floor(r() * B.books.length)], { rx: 3, transform: tilt ? `rotate(12 ${bx} ${by + rh - 10})` : '' });
        L(g, bx + 4, by + rh - 10 - bh + 14, bx + bw - 4, by + rh - 10 - bh + 14, '#FFFFFF', 3, { opacity: 0.35 });
        bx += bw + 3 + (tilt ? 16 : 0);
      }
      R(g, x - 4, by + rh - 12, w + 8, 14, B.wood);
    }
  }

  function desk(g, x, w = 420, o = {}) {
    const top = 790;
    shadow(g, x, w + 60);
    R(g, x - w / 2, top, w, 22, B.woodL, { rx: 6 });
    R(g, x - w / 2 + 18, top + 22, 18, FLOOR - top - 22, B.woodD);
    R(g, x + w / 2 - 36, top + 22, 18, FLOOR - top - 22, B.woodD);
    R(g, x + w / 2 - 150, top + 22, 120, 90, B.wood, { rx: 4 });
    L(g, x + w / 2 - 110, top + 66, x + w / 2 - 70, top + 66, B.cream, 6);
    if (o.monitor !== false) {
      R(g, x - 14, top - 60, 28, 60, B.navy2);
      R(g, x - 60, top - 8, 120, 10, B.navy2, { rx: 4 });
      R(g, x - 120, top - 200, 240, 150, B.navy, { rx: 10 });
      R(g, x - 106, top - 186, 212, 122, B.screen, { rx: 4 });
      for (let k = 0; k < 4; k++) R(g, x - 90, top - 170 + k * 26, 80 + ((k * 53) % 90), 12, B.screen2, { rx: 6 });
      R(g, x - 150, top - 14, 110, 14, B.navy2, { rx: 4 });
    }
    if (o.mug !== false) { R(g, x + 120, top - 44, 34, 44, B.cream, { rx: 6 }); C(g, x + 160, top - 24, 12, 'none', { stroke: B.cream, 'stroke-width': 7 }); }
    // chair (back)
    if (o.chair !== false) {
      R(g, x - 70, top - 30 + 60, 140, 130, B.navy2, { rx: 24 });
      R(g, x - 8, top + 190, 16, FLOOR - top - 205, B.navy);
      L(g, x - 60, FLOOR - 8, x + 60, FLOOR - 8, B.navy, 10);
    }
  }

  function board(g, x, y, w, h, kind = 'white', seed = 4) {
    const r = rng(seed), dark = kind !== 'white';   // 'black' (with chalk notes) or 'blank'
    R(g, x - 16, y - 16, w + 32, h + 32, dark ? B.woodD : B.metal, { rx: 8 });
    R(g, x, y, w, h, dark ? '#36584A' : '#FDF8F2', { rx: 4 });
    const ink = dark ? '#EAF2EA' : '#5B8BB5', ink2 = dark ? '#E8C15A' : '#C95D5D';
    if (kind === 'white') {
      Pt(g, `M${x + 40} ${y + h - 40} L${x + 40} ${y + 40} M${x + 40} ${y + h - 40} L${x + w * 0.5} ${y + h - 40}`, 'none', { stroke: B.navy, 'stroke-width': 5 });
      Pt(g, `M${x + 50} ${y + h - 60} L${x + 110} ${y + h - 110} L${x + 170} ${y + h - 90} L${x + 240} ${y + 70}`, 'none', { stroke: ink2, 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      for (let k = 0; k < 4; k++) L(g, x + w * 0.58, y + 50 + k * 42, x + w * 0.58 + 80 + r() * (w * 0.3), y + 50 + k * 42, k ? ink : ink2, 7, { opacity: 0.8 });
      C(g, x + w * 0.62 + 40, y + h - 70, 30, 'none', { stroke: ink, 'stroke-width': 6 });
    } else if (kind === 'black') {
      for (let k = 0; k < 3; k++) L(g, x + 40, y + 50 + k * 56, x + 140 + r() * (w * 0.4), y + 50 + k * 56, ink, 6, { opacity: 0.85 });
      Pt(g, `M${x + w * 0.6} ${y + h - 40} Q${x + w * 0.72} ${y + 40} ${x + w * 0.84} ${y + h - 40}`, 'none', { stroke: ink2, 'stroke-width': 6 });
      L(g, x + w * 0.55, y + h - 40, x + w - 30, y + h - 40, ink, 5);
      L(g, x + 40, y + h - 60, x + 200, y + h - 60, ink, 5, { opacity: 0.8 });
    }
    R(g, x + w * 0.1, y + h + 8, w * 0.8, 12, dark ? B.woodD : B.metal, { rx: 4 });
    R(g, x + w * 0.2, y + h + 2, 40, 8, ink2, { rx: 3 });
  }

  function sofa(g, x, w = 520, col = '#5B8BB5') {
    shadow(g, x, w + 40);
    R(g, x - w / 2, 690, w, 160, col, { rx: 40 });
    R(g, x - w / 2 - 40, 760, 90, 170, col, { rx: 34 });
    R(g, x + w / 2 - 50, 760, 90, 170, col, { rx: 34 });
    R(g, x - w / 2 + 30, 800, w - 60, 90, '#6F9AC2', { rx: 22 });
    L(g, x, 810, x, 880, '#4E7AA2', 5);
    R(g, x - w / 2 + 60, 720, 110, 90, '#E8C15A', { rx: 20, transform: `rotate(-8 ${x - w / 2 + 115} 765)` });
    R(g, x - w / 2 - 20, 920, 20, 14, B.woodD); R(g, x + w / 2, 920, 20, 14, B.woodD);
  }

  function floorLamp(g, x) {
    shadow(g, x, 120);
    L(g, x, 470, x, FLOOR - 6, B.navy, 10);
    E(g, x, FLOOR - 4, 50, 10, B.navy);
    Pt(g, `M${x - 70} 470 L${x - 40} 360 L${x + 40} 360 L${x + 70} 470Z`, '#F8E59A');
    Pt(g, `M${x - 70} 470 L${x - 200} 930 L${x + 200} 930 L${x + 70} 470Z`, '#FFE7C2', { opacity: 0.08 });
  }

  function rug(g, x, w, col = '#C95D5D') {
    E(g, x, 1000, w / 2, 46, col, { opacity: 0.85 });
    E(g, x, 1000, w / 2 - 30, 30, 'none', { stroke: '#F8E59A', 'stroke-width': 5, opacity: 0.7 });
  }

  const SETS = {
    office(g, o) {
      room(g);
      windowView(g, 140, 150, 420, 420, 'city', o.seed || 5);
      wallClock(g, 960, 210);
      frame(g, 1300, 170, 200, 140, 'chart', 3);
      frame(g, 1560, 190, 150, 110, 'hills', 2);
      bookshelf(g, 1530, 400, 260, 330, 7, 3);
      pendant(g, 760, 40); pendant(g, 1180, 40);
      desk(g, 560, 440); desk(g, 1180, 440, { mug: false });
      plant(g, 1850, FLOOR, 1.1); plant(g, -10, FLOOR, 0.9);
    },
    meeting(g, o) {
      room(g);
      board(g, 560, 180, 800, 420, 'white', o.seed || 4);
      pendant(g, 760, 40, B.navy2); pendant(g, 1160, 40, B.navy2);
      windowView(g, 1580, 150, 300, 440, 'city', 9);
      frame(g, 150, 220, 220, 160, 'chart', 5);
      // long table seen from the side with chairs behind it
      [620, 820, 1020, 1220, 1420].forEach((x) => { R(g, x - 55, 700, 110, 120, B.navy2, { rx: 22 }); });
      shadow(g, 1020, 1100);
      R(g, 460, 800, 1120, 30, B.woodL, { rx: 10 });
      R(g, 500, 830, 26, 100, B.woodD); R(g, 1514, 830, 26, 100, B.woodD);
      R(g, 640, 770, 70, 30, B.paper, { rx: 4 }); R(g, 1100, 776, 90, 24, B.navy, { rx: 4 }); R(g, 1300, 770, 34, 30, B.cream, { rx: 6 });
      plant(g, 200, FLOOR, 1);
    },
    breakroom(g, o) {
      room(g);
      // tiled backsplash + counter + cabinets
      for (let y = 470; y < 760; y += 48) for (let x = 860; x < 1900; x += 64) R(g, x + ((y / 48) % 2) * 32, y, 60, 44, '#F3D9C2', { rx: 4, opacity: 0.85 });
      R(g, 860, 200, 1040, 230, B.woodL, { rx: 8 });
      for (let x = 870; x < 1880; x += 208) { R(g, x, 212, 196, 206, B.wood, { rx: 6 }); R(g, x + 160, 300, 10, 40, B.cream, { rx: 4 }); }
      R(g, 840, 740, 1080, 30, B.cream, { rx: 6 });
      R(g, 860, 770, 1040, 160, B.woodL);
      for (let x = 870; x < 1880; x += 208) { R(g, x, 784, 196, 134, B.wood, { rx: 6 }); R(g, x + 80, 800, 40, 10, B.cream, { rx: 4 }); }
      // coffee machine, kettle, fruit bowl
      R(g, 1000, 600, 130, 140, B.navy, { rx: 12 }); R(g, 1020, 620, 90, 40, B.navy2, { rx: 6 }); R(g, 1045, 690, 40, 50, B.cream, { rx: 6 });
      Pt(g, 'M1300 740 Q1300 650 1360 650 Q1420 650 1420 740Z', '#C95D5D');
      E(g, 1620, 730, 90, 20, B.cream); C(g, 1590, 706, 26, '#E8C15A'); C(g, 1640, 704, 24, '#C95D5D'); C(g, 1615, 690, 22, '#7FA86E');
      // fridge
      R(g, 600, 330, 230, 600, '#EDE7DE', { rx: 18 }); L(g, 600, 560, 830, 560, '#CFC6B8', 6); R(g, 790, 400, 14, 90, B.metal, { rx: 6 }); R(g, 790, 600, 14, 120, B.metal, { rx: 6 });
      R(g, 640, 380, 60, 70, '#F8E59A', { transform: 'rotate(-6 670 415)' }); R(g, 710, 400, 50, 50, '#A9D6F5', { transform: 'rotate(5 735 425)' });
      windowView(g, 150, 170, 330, 360, 'garden', 6);
      wallClock(g, 690, 190, 50);
      plant(g, 100, FLOOR, 0.9);
    },
    lobby(g, o) {
      room(g);
      // glass entrance doors
      R(g, 120, 200, 460, 730, B.cream, { rx: 6 });
      R(g, 140, 220, 200, 710, B.glass, { opacity: 0.95 }); R(g, 360, 220, 200, 710, B.glass2, { opacity: 0.95 });
      L(g, 320, 520, 320, 640, B.metal, 10); L(g, 380, 520, 380, 640, B.metal, 10);
      L(g, 180, 600, 280, 300, '#FFFFFF', 10, { opacity: 0.25 });
      // logo + reception desk
      C(g, 1220, 300, 90, B.navy); Pt(g, 'M1180 330 L1220 250 L1260 330Z', B.sand); R(g, 1080, 410, 280, 40, B.navy, { rx: 8 });
      shadow(g, 1220, 760);
      R(g, 840, 720, 760, 40, B.cream, { rx: 10 });
      R(g, 860, 760, 720, 170, B.wood, { rx: 6 });
      for (let x = 880; x < 1560; x += 140) R(g, x, 780, 120, 130, B.woodL, { rx: 6 });
      R(g, 1380, 650, 120, 70, B.navy, { rx: 8 }); R(g, 1392, 660, 96, 50, B.screen, { rx: 4 });
      Pt(g, 'M1000 720 L1010 680 L1060 680 L1070 720Z', '#7FA86E');
      plant(g, 700, FLOOR, 1.1); plant(g, 1780, FLOOR, 1.2);
      frame(g, 1640, 230, 170, 220, 'abstract', 3);
    },
    classroom(g, o) {
      room(g, { wall: '#D97757' });
      board(g, 420, 170, 1080, 470, o.board || 'black', o.seed || 8);
      wallClock(g, 1700, 200, 60);
      // alphabet / poster strip
      ['A', 'B', 'C'].forEach((ch, i) => { R(g, 120 + i * 90, 120, 76, 90, B.books[i], { rx: 8 }); const t = el('text', { x: 158 + i * 90, y: 182, 'text-anchor': 'middle', 'font-family': 'Anton, sans-serif', 'font-size': 56, fill: B.cream }, g); t.textContent = ch; });
      frame(g, 130, 300, 230, 170, 'hills', 4);
      // globe on a shelf
      R(g, 1600, 470, 260, 20, B.woodL, { rx: 6 });
      C(g, 1680, 400, 60, '#5B8BB5'); Pt(g, 'M1650 370 Q1680 350 1700 380 Q1690 410 1660 420Z', '#7FA86E'); L(g, 1680, 460, 1680, 470, B.navy, 10);
      R(g, 1770, 380, 30, 90, B.books[2]); R(g, 1802, 392, 26, 78, B.books[0]); R(g, 1830, 386, 24, 84, B.books[3]);
      // student desks in the back row
      [380, 760, 1160, 1540].forEach((x) => { shadow(g, x, 300); R(g, x - 130, 820, 260, 22, B.woodL, { rx: 6 }); R(g, x - 110, 842, 16, 88, B.woodD); R(g, x + 94, 842, 16, 88, B.woodD); R(g, x - 50, 800, 90, 20, B.paper, { rx: 3 }); });
    },
    library(g, o) {
      room(g, { wall: '#CF6E4F' });
      bookshelf(g, 60, 120, 520, 800, (o.seed || 1) * 3 + 1, 5);
      bookshelf(g, 1340, 120, 520, 800, (o.seed || 1) * 5 + 2, 5);
      windowView(g, 760, 150, 400, 420, 'garden', 11);
      // ladder
      L(g, 520, 140, 600, 930, B.woodL, 14); L(g, 600, 140, 680, 930, B.woodL, 14);
      for (let k = 1; k < 9; k++) { const y = 140 + k * 88; L(g, 520 + (y - 140) * 0.1, y, 600 + (y - 140) * 0.1, y, B.woodL, 10); }
      // reading table with lamp
      shadow(g, 960, 520);
      R(g, 720, 800, 480, 24, B.woodL, { rx: 6 }); R(g, 750, 824, 22, 106, B.woodD); R(g, 1148, 824, 22, 106, B.woodD);
      L(g, 1100, 800, 1100, 700, B.navy, 8); Pt(g, 'M1050 700 L1080 650 L1120 650 L1150 700Z', '#7FA86E'); E(g, 1100, 702, 50, 8, '#FFE7C2');
      R(g, 820, 780, 120, 20, B.books[0], { rx: 3 }); R(g, 830, 762, 100, 18, B.books[2], { rx: 3 });
    },
    living(g, o) {
      room(g, { wall: '#D97757' });
      windowView(g, 1380, 170, 420, 400, 'garden', o.seed || 7);
      frame(g, 620, 230, 300, 200, 'hills', 6); frame(g, 960, 260, 150, 150, 'abstract', 2);
      sofa(g, 860, 560);
      floorLamp(g, 330);
      plant(g, 1320, FLOOR, 1);
      // side table with books
      R(g, 1600, 780, 200, 20, B.woodL, { rx: 6 }); R(g, 1690, 800, 20, 130, B.woodD);
      R(g, 1630, 752, 120, 28, B.books[4], { rx: 4 }); R(g, 1650, 728, 90, 24, B.books[1], { rx: 4 });
      // shelf with trinkets
      R(g, 120, 300, 280, 18, B.woodL, { rx: 6 }); C(g, 180, 268, 30, '#7FA86E'); R(g, 250, 240, 40, 60, B.books[2], { rx: 6 }); R(g, 310, 250, 50, 50, B.books[0], { rx: 25 });
      rug(g, 960, 1000, '#8C77B8');
    },
    bedroom(g, o) {
      room(g, { wall: '#B9654B', wains: '#A8583F' });
      windowView(g, 1360, 160, 420, 380, 'night', o.seed || 5, o.moon !== false);   // { moon: false } to animate your own moon at (1662, 266)
      frame(g, 600, 230, 260, 180, 'hills', 8);
      if (o.bed !== false) {
      // bed (headboard on the left, blanket)
      shadow(g, 760, 900);
      R(g, 300, 560, 60, 370, B.woodD, { rx: 16 });
      R(g, 320, 760, 900, 90, '#EDE7DE', { rx: 20 });
      R(g, 380, 720, 220, 70, B.paper, { rx: 30 });
      Pt(g, 'M560 760 L1220 760 Q1240 760 1240 800 L1240 860 L560 860Z', '#5B8BB5');
      for (let x = 600; x < 1220; x += 80) L(g, x, 770, x, 855, '#6F9AC2', 6);
      R(g, 1200, 700, 50, 230, B.woodD, { rx: 14 });
      R(g, 330, 850, 20, 80, B.woodD); R(g, 1190, 850, 20, 80, B.woodD);
      }
      // nightstand + lamp + alarm clock
      R(g, 1290, 760, 170, 170, B.wood, { rx: 8 }); R(g, 1310, 790, 130, 50, B.woodL, { rx: 4 });
      L(g, 1340, 760, 1340, 690, B.navy, 6); Pt(g, 'M1300 690 L1320 640 L1360 640 L1380 690Z', '#F8E59A');
      R(g, 1390, 720, 54, 40, B.navy, { rx: 8 }); R(g, 1398, 728, 38, 22, '#C95D5D', { rx: 3 });
      rug(g, 1500, 520, '#8C77B8');
    },
    street(g, o) {
      const gy = o.ground ?? FLOOR;
      R(g, -300, -300, W + 600, gy + 300, '#F2B48F', { 'data-surface': 1 });
      C(g, 1600, 220, 90, '#FFE7C2'); E(g, 400, 200, 120, 34, B.paper, { opacity: 0.9 }); E(g, 470, 176, 70, 30, B.paper, { opacity: 0.9 }); E(g, 1200, 150, 100, 26, B.paper, { opacity: 0.8 });
      const r = rng(o.seed || 12);
      // far skyline then near buildings
      for (let x = -260; x < W + 260; x += 120 + r() * 60) R(g, x, gy - 420 - r() * 260, 110 + r() * 60, 900, B.city, { opacity: 0.7 });
      for (let x = -240; x < W + 240; x += 260 + r() * 80) {
        const bw = 210 + r() * 60, bh = 300 + r() * 280, col = [B.ghost, '#B85A3D', B.wood, '#C76E50'][Math.floor(r() * 4)];
        R(g, x, gy - 70 - bh, bw, bh + 80, col);
        R(g, x - 8, gy - 70 - bh, bw + 16, 16, B.deep);
        for (let wy = gy - 40 - bh; wy < gy - 140; wy += 70) for (let wx = x + 24; wx < x + bw - 40; wx += 62) R(g, wx, wy, 34, 44, r() > 0.3 ? '#F9D9BF' : '#FFE7C2', { rx: 3 });
        R(g, x + bw / 2 - 30, gy - 150, 60, 90, B.woodD, { rx: 4 });
      }
      // sidewalk, curb and trees/lamps
      R(g, -300, gy - 70, W + 600, 70, '#D9B9A0');
      for (let x = -300; x < W + 300; x += 160) L(g, x, gy - 70, x - 30, gy, '#C7A68D', 4);
      [220, 980, 1720].forEach((x) => { L(g, x, gy - 70, x, gy - 420, B.navy, 12); Pt(g, `M${x - 10} ${gy - 420} Q${x + 30} ${gy - 470} ${x + 80} ${gy - 430}`, 'none', { stroke: B.navy, 'stroke-width': 10 }); E(g, x + 80, gy - 422, 28, 12, '#FFE7C2'); });
      [600, 1350].forEach((x) => { R(g, x - 12, gy - 240, 24, 170, B.woodD); C(g, x, gy - 290, 90, B.leaf); C(g, x - 60, gy - 250, 60, B.leaf2); C(g, x + 60, gy - 250, 60, B.leaf2); });
      R(g, -300, gy, W + 600, H - gy + 300, o.road || '#4A4F63');
      for (let x = -260; x < W + 260; x += 260) R(g, x, gy + 60, 140, 14, '#F8E59A', { rx: 7, opacity: 0.8 });
      R(g, -300, gy, W + 600, 10, '#9AA0B2');
    },
    park(g, o) {
      R(g, -300, -300, W + 600, FLOOR + 300, '#F9D2B4', { 'data-surface': 1 });
      C(g, 1520, 230, 110, '#FFE7C2', { opacity: 0.9 });
      E(g, 360, 200, 130, 36, B.paper, { opacity: 0.9 }); E(g, 440, 172, 80, 34, B.paper, { opacity: 0.9 }); E(g, 1000, 140, 110, 28, B.paper, { opacity: 0.8 });
      Pt(g, `M-300 ${FLOOR - 120} Q300 ${FLOOR - 380} 900 ${FLOOR - 160} T2220 ${FLOOR - 200} V${FLOOR + 50} H-300Z`, '#A9C48E');
      Pt(g, `M-300 ${FLOOR - 40} Q600 ${FLOOR - 220} 1300 ${FLOOR - 60} T2220 ${FLOOR - 90} V${FLOOR + 50} H-300Z`, '#8FB676');
      const tree = (x, s) => { const t = T(g, x, FLOOR, s); shadow(t, 0, 220, 6); R(t, -18, -260, 36, 260, B.woodD, { rx: 8 }); C(t, 0, -330, 120, B.leaf); C(t, -90, -270, 80, B.leaf2); C(t, 90, -280, 80, B.leaf2); C(t, 30, -400, 70, '#7FA86E'); };
      tree(160, 1.1); tree(1780, 1.25); tree(1240, 0.7);
      // bench
      R(g, 560, 800, 360, 22, B.wood, { rx: 6 }); R(g, 560, 740, 360, 20, B.wood, { rx: 6 }); R(g, 580, 822, 18, 108, B.navy); R(g, 882, 822, 18, 108, B.navy);
      // grass floor with path
      R(g, -300, FLOOR, W + 600, H - FLOOR + 300, '#7FA86E', { 'data-surface': 1 });
      Pt(g, `M700 ${FLOOR} Q960 ${FLOOR + 40} 1220 ${FLOOR} L1500 1380 L420 1380Z`, '#E3C9A8');
      const r = rng(o.seed || 21);
      for (let k = 0; k < 40; k++) { const x = -200 + r() * (W + 400), y = FLOOR + 20 + r() * 140; if (x > 600 && x < 1350) continue; L(g, x, y, x + 6, y - 18, '#6F9A6B', 5); }
      for (let k = 0; k < 10; k++) { const x = r() * W, y = FLOOR + 30 + r() * 120; if (x > 600 && x < 1350) continue; C(g, x, y, 8, ['#F8E59A', '#F7B9CF', '#FFFFFF'][k % 3]); }
    },
  };

  // Default look ('faded'): the plain background color shows through; the set's walls, floors and skies
  // are dropped and everything else is recolored in the background's own hue (only the brightness changes) and drawn at 30% opacity (70% transparent),
  // so the set reads as a quiet sketch behind the colorful characters and text.
  // BACKDROPS.STYLE = 'full' (or { style: 'full' } per call) draws the full-color set instead.
  // tone-on-tone: every color becomes the background color (hue + saturation) at the brightness of the original
  const hsl = (hex) => {
    const n = parseInt(hex.slice(1), 16), r = (n >> 16) / 255, g2 = ((n >> 8) & 255) / 255, b2 = (n & 255) / 255;
    const mx = Math.max(r, g2, b2), mn = Math.min(r, g2, b2), l = (mx + mn) / 2, d = mx - mn;
    if (!d) return [0, 0, l];
    const sat = d / (1 - Math.abs(2 * l - 1));
    const h = mx === r ? ((g2 - b2) / d + 6) % 6 : mx === g2 ? (b2 - r) / d + 2 : (r - g2) / d + 4;
    return [h * 60, sat, l];
  };
  const toHex = (h, sat, l) => {
    const c = (1 - Math.abs(2 * l - 1)) * sat, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2;
    const [r, g2, b2] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return '#' + [r, g2, b2].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, '0')).join('');
  };
  const tone = (c) => {
    if (!c || c[0] !== '#' || c.length !== 7) return c;
    const [h, sat] = hsl(PA.STYLE.bg), n = parseInt(c.slice(1), 16);
    const y = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    return toHex(h, sat, 0.12 + y * 0.82);   // dark props -> deep orange-brown, light props -> pale peach
  };
  function make(name) {
    return (layer, o = {}) => {
      const g = el('g', {}, null);
      SETS[name](g, o);
      if (o.flip) g.setAttribute('transform', `translate(${W} 0) scale(-1 1)`);
      if ((o.style || window.BACKDROPS.STYLE) === 'full') {
        // keep the set a step behind the action: a light warm haze evens it out
        el('rect', { x: -300, y: -300, width: W + 600, height: H + 600, fill: '#D97757', opacity: o.haze ?? 0.12 }, g);
      } else {
        g.querySelectorAll('[data-surface]').forEach((n) => n.remove());
        g.querySelectorAll('*').forEach((n) => ['fill', 'stroke'].forEach((a) => { const v = n.getAttribute(a); if (v) n.setAttribute(a, tone(v)); }));
        g.setAttribute('opacity', o.opacity ?? 0.3);
      }
      if (o.dim) el('rect', { x: -300, y: -300, width: W + 600, height: H + 600, fill: '#000', opacity: o.dim }, g);
      let top = g;
      if (VERT) { top = el('g', { transform: `translate(${PA.W / 2 - (W / 2) * VK} ${VFLOOR - FLOOR * VK}) scale(${VK})` }, null); top.appendChild(g); }
      layer.insertBefore(top, layer.firstChild);
      return g;
    };
  }
  window.BACKDROPS = Object.fromEntries(Object.keys(SETS).map((k) => [k, make(k)]));
  window.BACKDROPS.FLOOR = VERT ? VFLOOR : FLOOR;
  window.BACKDROPS.STYLE = 'faded';
})();
