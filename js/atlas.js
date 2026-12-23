/* A paper map of Europe. The cards on the right move it: between two cards the capybara flies on the dragon.
   Coastlines come from Natural Earth, in js/europe.js. One art pixel is 2 screen pixels. */
(function () {
  const { Buf, hash, noise, bayer } = PX, { sheet, mini } = KIT;
  const box = document.getElementById('map'), cv = document.getElementById('atlas'), g = cv.getContext('2d'), stops = [...document.querySelectorAll('.stops li')], bar = document.querySelector('.tabs');
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
  const merc = lat => Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360)) * 180 / Math.PI, img = b => { const c = document.createElement('canvas'); b.to(c, true); return c; };
  /* lon, lat, where the drawing stands next to the point, where the dragon waits */
  const CITY = { ankara: [32.86, 39.93, 9, 6, 12, -38], helsinki: [24.94, 60.17, 0, 0, 52, 2], cambridge: [0.12, 52.2, 0, 2, 58, -14], istanbul: [28.98, 41.02, -13, -3, -16, -50] };
  const INK = '#5a3d33';

  const MARK = {
    ankara: p => { const a = '#d99e70', b = '#e6b384', c = '#bd7c56'; p.ell(23, 45, 21, 5, '#c4ad72'); p.rect(8, 22, 9, 22, a).rect(18, 14, 10, 30, b).rect(29, 24, 9, 20, c).rect(5, 32, 36, 12, a).rect(29, 32, 12, 12, c); [5, 11, 17, 23, 29, 35].forEach(x => p.rect(x, 30, 3, 2, x > 28 ? c : a)); [8, 14].forEach(x => p.rect(x, 20, 3, 2, a)); [18, 22, 26].forEach(x => p.rect(x, 12, 2, 2, b)); [29, 35].forEach(x => p.rect(x, 22, 3, 2, c)); p.rect(18, 37, 8, 7, '#5a342e').rect(19, 36, 6, 1, '#5a342e').rect(11, 25, 2, 4, '#7a4a3a').rect(22, 19, 2, 4, '#7a4a3a').rect(33, 26, 2, 4, '#7a4a3a').rect(23, 2, 1, 11, '#7a5a48').rect(24, 2, 11, 7, '#cf4f48').rect(27, 3, 2, 1, '#fff6e2').rect(26, 4, 1, 3, '#fff6e2').rect(27, 7, 2, 1, '#fff6e2').rect(30, 5, 2, 1, '#fff6e2'); },
    helsinki: p => { const w = '#fdf8ec', d = '#d5d3cf', gr = '#74b497', dk = '#4f8f78'; p.rect(3, 42, 40, 5, d).rect(3, 42, 40, 2, w).rect(8, 26, 30, 16, w).rect(31, 26, 7, 16, d); p.rect(16, 16, 14, 10, w).rect(26, 16, 4, 10, d).ell(23, 14, 8.5, 9, gr).ell(26, 14, 5, 8, dk).ell(20, 12, 3.4, 5, '#9bd0b6').rect(14, 15, 18, 2, w); [[9, 24], [36, 24]].forEach(([x, y]) => p.ell(x, y, 4, 4.4, gr).rect(x - 4, y + 1, 8, 6, w).rect(x + 2, y + 1, 2, 6, d)); p.rect(23, 1, 1, 5, '#d9a445'); [13, 17, 21, 25, 29].forEach(x => p.rect(x, 31, 2, 11, '#8199b8')); for (let i = 0; i < 5; i++) p.rect(11 + i * 2, 30 - i, 22 - i * 4, 1, w); [18, 22, 26].forEach(x => p.rect(x, 18, 1, 6, '#6f8bb0')); },
    cambridge: p => { const a = '#eed6a0', b = '#d3b377', c = '#fbeac2'; p.rect(2, 43, 42, 4, '#a9c47c').rect(6, 24, 36, 19, b); [27, 32, 37, 41].forEach(x => p.rect(x, 18, 1, 8, a)); p.rect(24, 24, 19, 2, a); [26, 31, 36].forEach(x => p.rect(x, 29, 3, 11, '#6f8ea6')); for (let i = 0; i < 6; i++) p.rect(8 + i, 23 - i, 12 - i * 2, 1, a); p.rect(8, 23, 13, 20, a).rect(10, 26, 9, 11, '#6f8ea6').rect(12, 25, 5, 1, '#6f8ea6').rect(12, 26, 1, 11, c).rect(16, 26, 1, 11, c).rect(10, 31, 9, 1, c).rect(13, 39, 3, 4, '#6e4a36'); [4, 20].forEach(x => p.rect(x, 9, 4, 34, a).rect(x + 3, 9, 1, 34, b).ell(x + 2, 9, 2.6, 3.4, c).rect(x + 1, 4, 1, 4, b).rect(x - 1, 17, 6, 1, c).rect(x - 1, 28, 6, 1, c)); },
    istanbul: p => { const m = '#a0565a'; p.rect(2, 43, 43, 5, '#8fbdb8').rect(20, 45, 8, 1, '#cfe3da').rect(33, 46, 7, 1, '#cfe3da'); p.rect(27, 16, 3, 28, m).rect(40, 16, 3, 28, m).rect(17, 34, 28, 2, m); for (let i = 0; i <= 10; i++) { const y = 17 + (1 - ((i - 5) / 5) ** 2) * 13; p.rect(30 + i, y, 1, 2, m); if (i % 3 === 1) p.rect(30 + i, y, 1, 34 - y, '#c58a86'); } for (let i = 0; i < 9; i++) p.rect(26 - i, 18 + i * 1.8, 1, 2, m); p.ell(12, 44, 11, 4, '#a9b377').rect(7, 20, 11, 23, '#eccf9a').rect(14, 20, 4, 23, '#d0a870').rect(6, 19, 13, 2, '#fbe6bd').rect(8, 14, 9, 5, '#eccf9a').rect(9, 15, 1, 3, '#7a4a3a').rect(12, 15, 1, 3, '#7a4a3a').rect(15, 15, 1, 3, '#7a4a3a'); for (let i = 0; i < 11; i++) p.rect(12 - i * 0.55, 3 + i, 1 + i * 1.1, 1, '#6d8fb0'); p.rect(11, 26, 2, 3, '#7a4a3a').rect(11, 34, 2, 3, '#7a4a3a'); }
  };
  const mark = Object.fromEntries(Object.entries(MARK).map(([k, f]) => [k, img(sheet(48, 50, INK, f))]));

  /* the dragon from the story, with a new rider */
  function dragon(t, left) {
    const B = ['#f0a184', '#dd7b69', '#b4585a'], flap = Math.sin(t * 6), Q = []; for (let i = 0; i <= 24; i++) Q.push([5 + i * 2.3, 40 + Math.sin(i * 0.46 - t * 3) * (4.4 - i * 0.1), i < 9 ? 0.9 + i * 0.5 : i < 17 ? 5.2 : 5.2 - (i - 17) * 0.24]);
    /* a wing with an arm, three fingers and skin between them. x, y is the shoulder, c is the skin (light, middle, dark) and the bones.
       Every corner has a place for the raised and for the lowered wing, and moves between the two */
    const wing = (p, x, y, c) => {
      const k = (1 - flap) / 2, at = (a, b, q, w) => [x + a + (q - a) * k, y + b + (w - b) * k], arm = at(-3, -15, -5, -1), tips = [at(-15, -26, -18, 3), at(-26, -16, -28, 12), at(-22, -4, -20, 20)], end = at(-9, 4, -7, 7);
      /* the edge is pulled in between two fingers */
      const pull = (a, b) => [(a[0] + b[0]) / 2 * 0.68 + arm[0] * 0.32, (a[1] + b[1]) / 2 * 0.68 + arm[1] * 0.32], edge = [[x + 1, y], arm, tips[0], pull(tips[0], tips[1]), tips[1], pull(tips[1], tips[2]), tips[2], pull(tips[2], end), end];
      /* row by row: where the edge crosses the row, and the skin between two crossings */
      for (let Y = Math.floor(Math.min(...edge.map(e => e[1]))), low = Math.max(...edge.map(e => e[1])); Y < low; Y++) {
        const hit = [], m = Y + 0.5; for (let i = 0; i < edge.length; i++) { const a = edge[i], b = edge[(i + 1) % edge.length]; if ((a[1] > m) !== (b[1] > m)) hit.push(a[0] + (b[0] - a[0]) * (m - a[1]) / (b[1] - a[1])); }
        hit.sort((a, b) => a - b); for (let n = 0; n + 1 < hit.length; n += 2) for (let X = Math.ceil(hit[n] - 0.5); X + 0.5 < hit[n + 1]; X++) { const u = X - arm[0], v = Y - arm[1], d = u * u + v * v; p.set(X, Y, d < 64 ? c[0] : d < 225 ? c[1] : c[2]); }
      }
      tips.forEach(t => p.line(arm[0], arm[1], t[0], t[1], c[3])); p.line(x, y, arm[0], arm[1], c[3], 2.4).line(arm[0], arm[1], tips[0][0], tips[0][1], c[3], 1.8);
    };
    const [hx, hy] = Q[24], b = sheet(84, 62, '#5c3a4a', p => {
      wing(p, 42, 34, ['#e9b46f', '#dd9f5c', '#cb8a4d', '#a9504f']); Q.forEach(([x, y, r], i) => { if (i % 3 === 0 && i > 2) p.rect(x - 1, y - r - 2, 2, 3, '#f3cc73'); }); Q.forEach(([x, y, r]) => p.disc(x, y, r, B[1])); Q.forEach(([x, y, r]) => p.ell(x, y + r * 0.45, r * 0.8, r * 0.5, '#f7dba6').ell(x, y - r * 0.5, r * 0.7, r * 0.34, B[0]));
      p.line(Q[22][0], Q[22][1], hx + 4, hy - 7, B[1], 7).ell(hx + 6, hy - 9, 6.5, 5, B[1]).ell(hx + 12, hy - 7, 5, 3.4, B[1]).ell(hx + 5, hy - 11, 4.4, 2, B[0]).ell(hx + 11, hy - 5.4, 4.4, 1.5, '#f7dba6').rect(hx + 6, hy - 11, 3, 3, '#fff6e2').rect(hx + 7, hy - 11, 1, 3, '#4a2d24').line(hx + 2, hy - 13, hx - 2, hy - 18, '#f3cc73', 2).line(hx + 5, hy - 14, hx + 3, hy - 19, '#f3cc73', 2);
    });
    b.blit(mini({ walk: 0 }), 29, Q[17][1] - 21); b.blit(sheet(84, 62, '#5c3a4a', p => wing(p, 36, 38, ['#fbdc9a', '#f6c67c', '#eaae62', '#c0605a'])), 0, 0);
    return img(left ? b.flip() : b);
  }
  const DR = [[], []], pose = (l, i) => DR[l][i] || (DR[l][i] = dragon(i / 12 * Math.PI * 2 / 3, !!l));
  const boat = img(sheet(22, 20, INK, p => { p.fill((x, y) => (y > 13 && y < 18 && x > y - 12 && x < 32 - y ? (y < 15 ? '#c98a5b' : '#a06a45') : null)); p.rect(10, 2, 1, 12, '#7a5a48'); for (let i = 0; i < 10; i++) p.rect(11, 2 + i, i * 0.9, 1, '#fffaee').rect(10 - i * 0.6, 3 + i, i * 0.6, 1, '#efd9b0'); }));
  const whale = img(sheet(34, 22, '#3f5f70', p => { p.ell(15, 15, 11, 6, '#7ba0b0').ell(15, 18, 9, 3, '#d9e4dc').line(25, 14, 29, 8, '#7ba0b0', 3).line(29, 8, 32, 6, '#7ba0b0', 2).line(29, 8, 27, 5, '#7ba0b0', 2).rect(8, 14, 1, 2, '#33404a').rect(12, 5, 1, 4, '#cfe3e4').rect(10, 4, 2, 1, '#cfe3e4').rect(13, 4, 2, 1, '#cfe3e4'); }));

  /* ---------- the paper map ---------- */
  let size, work, W, H, S, k, ox, oy, small, tight, paper, seaX;
  const X = lon => ox + lon * k, Y = lat => oy - merc(lat) * k;
  const trace = (c, rings) => { c.beginPath(); rings.forEach(r => { let x = 0, y = 0; r.split(' ').forEach((q, i) => { const [dx, dy] = q.split(','); x += +dx; y += +dy; const px = X(x / 20), py = Y(y / 20); if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.closePath(); }); c.fill('evenodd'); };
  /* land, Turkey, Finland and Britain as four masks, read from two pictures: a colour channel for each country */
  function masks() {
    const read = list => {
      const c = document.createElement('canvas'); c.width = W; c.height = H; const q = c.getContext('2d', { willReadFrequently: true }); q.fillStyle = '#000'; q.fillRect(0, 0, W, H); q.globalCompositeOperation = 'lighter';
      list.forEach(([rings, colour]) => { q.fillStyle = colour; trace(q, rings); });
      const d = q.getImageData(0, 0, W, H).data; return list.map((x, n) => { const m = new Uint8Array(W * H); for (let i = 0, o = n; i < m.length; i++, o += 4) m[i] = d[o] > 120 ? 1 : 0; return m; });
    };
    return read([[EUROPE.land, '#f00'], [EUROPE.tr, '#0f0'], [EUROPE.fi, '#00f']]).concat(read([[EUROPE.gb, '#f00']]));
  }
  /* how far every pixel is from the nearest pixel of the other kind, in thirds of a pixel. There is a rim of one pixel around the map */
  function far(m, on) {
    const w = W + 2, d = new Uint16Array(w * (H + 2)).fill(999), out = new Uint16Array(W * H);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0, o = (y + 1) * w + 1; x < W; x++, i++, o++) {
      let v = 999, q;
      if (m[i] === on) v = 0; else { if ((q = d[o - 1] + 3) < v) v = q; if ((q = d[o - w] + 3) < v) v = q; if ((q = d[o - w - 1] + 4) < v) v = q; if ((q = d[o - w + 1] + 4) < v) v = q; }
      d[o] = v;
    }
    for (let y = H - 1, i = W * H - 1; y >= 0; y--) for (let x = W - 1, o = (y + 1) * w + W; x >= 0; x--, i--, o--) {
      let v = d[o], q;
      if (v) { if ((q = d[o + 1] + 3) < v) v = q; if ((q = d[o + w] + 3) < v) v = q; if ((q = d[o + w + 1] + 4) < v) v = q; if ((q = d[o + w - 1] + 4) < v) v = q; d[o] = v; }
      out[i] = v;
    }
    return out;
  }
  const HILLS = [[46.4, 7], [46.7, 9], [47, 11], [47.1, 13], [44.8, 6.8], [42.7, 0.4], [42.6, 2], [43, -4.5], [40.6, -4.4], [37.2, -3], [48.9, 20], [48.2, 24], [46.6, 25.4], [45.5, 24.5], [43.8, 18], [42.3, 20.3], [42.6, 25], [43.6, 12], [41.8, 14], [61.4, 7.6], [62.6, 9], [64.6, 13], [66.4, 15], [68, 18], [57.2, -4.6], [37.2, 30], [37.2, 35.2], [38.6, 39.5], [40.6, 38], [39.4, 43.5], [42.8, 43], [42.4, 45.6], [33, -5], [35, 1.6], [35.6, 6], [61.6, 59.4], [58.6, 58.8], [55.6, 58.6], [52.6, 58], [36.4, 53], [35.6, 47.4], [34, 49]];
  const WOODS = [[62, 27.4], [63, 25.6], [61.4, 29.4], [64.4, 28], [65.6, 26], [60.6, 14.6], [62.8, 16], [58.4, 14.6], [64.6, 18.5], [51, 10.4], [52.4, 13], [49.6, 8.6], [53.4, 17], [52, 21.6], [54.4, 25], [56.6, 25.6], [58.2, 31], [56, 34], [53.4, 29], [50.4, 30], [51.6, 36], [48.4, 34], [47, 2.6], [48.4, 4.6], [45, 1.4], [44.6, -0.2], [54.2, -2.2], [51.4, -2.4], [53, -8], [40.2, -7.4], [40.6, 31.2], [37.6, 32.4], [44.4, 21.4], [39.6, 22], [46.6, 19], [60, 36], [62.4, 34.4], [57, 43], [54, 47], [60, 47], [50.6, 45], [56.4, 53], [62.4, 53], [58.6, 66], [51.6, 54], [54.4, 64], [48, 60], [63, 66], [47.4, 67]];
  function draw() {
    const vw = document.documentElement.clientWidth, w = box.clientWidth, h = box.clientHeight, key = [vw, w, h].join(); if (!w || !h) return;
    if (key !== size) { size = key; work = build(vw, w, h); }
    if (work) PX.steps(box, work); else scroll();
  }
  function* build(vw, w, h) {
    S = vw > 2200 ? 3 : 2; W = Math.ceil(w / S); H = Math.ceil(h / S); small = matchMedia('(max-width:860px) and (min-height:481px), (max-width:640px)').matches;
    const col = small ? 0 : document.querySelector('.col').offsetWidth + (w - document.querySelector('.col').getBoundingClientRect().right), free = W - col / S, top = small ? 66 : 63.4, low = small ? 33.4 : 36;
    k = Math.min((free - (small ? 40 : 70)) / 38, H / (merc(top) - merc(low))); tight = k < 6; box.classList.toggle('tight', tight); ox = free / 2 - 16.4 * k; oy = H / 2 + (merc(top) + merc(low)) / 2 * k;
    yield;
    const [land, tr, fi, gb] = masks(), east = Math.floor(X(77)); /* the data stops at 78 degrees east, the land does not */
    for (let y = 0; y < H; y++) for (let x = Math.max(0, east); x < W; x++) land[y * W + x] = 1;
    yield;
    const sea = far(land, 1), shore = far(land, 0), b = new Buf(W, H);
    yield;
    b.fill((x, y) => {
      const i = y * W + x, n = noise(x * 0.035, y * 0.05, 2);
      if (!land[i]) { const d = sea[i] / 3; if ((y && land[i - W]) || (x && land[i - 1])) return '#8fb0ac'; if (Math.abs(d - 3.6) < 0.5) return '#93b8b6'; if (Math.abs(d - 7) < 0.5) return bayer(x, y) < 0.75 ? '#a5c6c1' : '#c3d9d0'; if (Math.abs(d - 11.4) < 0.5) return bayer(x, y) < 0.5 ? '#adcbc5' : '#c3d9d0'; return n > 0.56 ? '#c9ddd3' : n < 0.36 ? '#bbd3cb' : '#c3d9d0'; }
      const d = shore[i] / 3, edge = (m, c) => (m[i] && ((x && !m[i - 1]) || (x < W - 1 && !m[i + 1]) || (y && !m[i - W]) || (y < H - 1 && !m[i + W])) ? c : null);
      if (d < 1.2) return '#8a6646';
      const t = tr[i] ? ['#f3c9a0', '#eab98c', '#c98f66'] : fi[i] ? ['#dbe3dc', '#cbd6d2', '#9db0b2'] : gb[i] ? ['#d9e0ae', '#cad49a', '#9daa70'] : ['#f3e4bd', '#ecd9ab', null], e = t[2] && edge(tr[i] ? tr : fi[i] ? fi : gb, t[2]);
      if (e && (x + y) % 3) return e; if (d < 2.4) return t[1]; return n + bayer(x, y) * 0.16 > 0.68 ? t[1] : t[0];
    });
    yield;
    const near = (x, y) => Object.values(CITY).some(c => Math.abs(X(c[0]) + c[2] - x) < 30 && y > Y(c[1]) - 48 && y < Y(c[1]) + 14) , ok = (x, y) => x > 8 && y > 14 && x < W - 8 && y < H - 4 && land[Math.round(y) * W + Math.round(x)] && !near(x, y);
    const things = [...HILLS.map(q => [...q, 1]), ...WOODS.filter((q, i) => i % 5 < 3).map(q => [...q, 0])].map(([a, o, m]) => [X(o), Y(a), m]).filter(q => ok(q[0], q[1])).sort((a, c) => a[1] - c[1]), z = tight ? 0.62 : clamp(k / 9, 0.75, 1.2);
    b.blit(sheet(W, H, '#6b5139', p => things.forEach(([x, y, m], j) => {
      if (m) [[-8, 9], [7, 11], [0, 15]].forEach(([dx, q], a) => { const n = Math.round(q * z); for (let i = 0; i < n; i++) p.rect(x + dx * z - i * 0.8, y - n + i, i * 0.8, 1, i < n * 0.32 ? '#fffaee' : '#e0c18e').rect(x + dx * z, y - n + i, i * 0.8 + 1, 1, i < n * 0.3 ? '#e4dccb' : '#b98f62'); });
      else [[-7, 0], [7, 1], [0, 4]].forEach(([dx, dy], a) => { const cx = x + dx * z, cy = y + dy * z, cold = y < Y(57); p.rect(cx, cy - 3, 1, 5, '#7a5a3c'); if (cold) for (let i = 0; i < 9 * z; i++) { const v = 1 + i % 3 + i * 0.22; p.rect(cx - v + 0.5, cy - 9 * z + i, v, 1, '#93b88a').rect(cx + 0.5, cy - 9 * z + i, v, 1, '#6f9870'); } else p.ell(cx + 0.5, cy - 6 * z, 3.8 * z, 3.8 * z, hash(j, a) > 0.5 ? '#a3b66c' : '#93ab68').ell(cx - 0.6, cy - 7 * z, 2 * z, 1.7 * z, '#c2cf8c'); });
    })), 0, 0);
    yield;
    /* compass */
    if (!small && H > 260) { const cx = 38, cy = H - 40; b.fill((x, y) => { const d = Math.hypot(x - cx, y - cy); return d < 25 ? (d > 23.6 || (d > 20.4 && d < 21.4) ? '#8a6646' : '#f6ecd0') : null; }); [0, 1, 2, 3].forEach(i => { const a = i * Math.PI / 2; for (let r = 0; r < 29; r += 0.5) { const w2 = (1 - r / 29) * 5; for (let q = -w2; q <= w2; q += 0.5) b.set(cx + Math.sin(a) * r + Math.cos(a) * q, cy - Math.cos(a) * r + Math.sin(a) * q, i === 0 ? (q < 0 ? '#d9685c' : '#b84e48') : q < 0 ? '#a9835c' : '#6b4a36'); } }); b.disc(cx + 0.5, cy + 0.5, 2.4, '#ffe2a0'); }
    cv.width = W; cv.height = H; cv.style.width = W * S + 'px'; cv.style.height = H * S + 'px'; g.imageSmoothingEnabled = false; paper = img(b);
    box.querySelectorAll('[data-lon]').forEach(n => { const x = X(+n.dataset.lon) * S, y = Y(+n.dataset.lat) * S; n.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)'; n.hidden = x < 60 || y > h - 26 || x > w - col - 60; });
    box.querySelectorAll('[data-city]').forEach(n => { const c = CITY[n.dataset.city]; n.style.transform = 'translate(' + Math.round((X(c[0]) + c[2]) * S) + 'px,' + Math.round((Y(c[1]) + c[3]) * S) + 'px)'; });
    seaX = [X(4.6), Y(38.6), X(-7), Y(46.4)]; work = null; scroll();
  }

  /* ---------- the trip ---------- */
  const at = stops.map(n => (CITY[n.dataset.at] ? n.dataset.at : 'ankara')), away = stops.map(n => n.dataset.at === 'boston');
  stops.forEach((n, i) => n.classList.toggle('far', i < stops.length - 1 && at[i] !== at[i + 1]));
  let goal = 0, s = 0, left = true;
  function scroll() {
    const h = box.offsetHeight, top = bar.offsetHeight, f = small ? top + h + (innerHeight - top - h) * 0.42 : top + h * 0.5, c = stops.map(n => { const r = n.getBoundingClientRect(); return r.top + r.height / 2; });
    goal = f <= c[0] ? 0 : c.length - 1; for (let i = 0; i < c.length - 1; i++) if (f > c[i] && f <= c[i + 1]) goal = i + (f - c[i]) / (c[i + 1] - c[i]);
  }
  const spot = n => { const c = CITY[n]; return [X(c[0]), Y(c[1])]; };
  const arc = (a, c, u) => { const dx = c[0] - a[0], dy = c[1] - a[1], q = 0.24, mx = (a[0] + c[0]) / 2 + dy * q, my = (a[1] + c[1]) / 2 - dx * q, v = 1 - u; return [v * v * a[0] + 2 * v * u * mx + u * u * c[0], v * v * a[1] + 2 * v * u * my + u * u * c[1]]; };
  const dash = (a, c, to, col) => { const n = Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) * 1.25); g.fillStyle = col; for (let i = 0; i < n * to; i++) if (i % 8 < 5) { const p = arc(a, c, i / n); g.fillRect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2); } };
  let on = -1;
  function frame(t) {
    if (!paper) return; g.drawImage(paper, 0, 0);
    const i = Math.min(stops.length - 1, Math.floor(s)), u = s - i, go = i < stops.length - 1 && at[i] !== at[i + 1], f = go ? ss(0.16, 0.84, u) : 0, now = Math.round(s);
    g.drawImage(boat, Math.round(seaX[0] - 11 + Math.sin(t * 0.12) * 14), Math.round(seaX[1] - 14 + Math.sin(t * 1.6) * 1.2)); if (!small) g.drawImage(whale, Math.round(seaX[2] - 17), Math.round(seaX[3] - 12 + Math.sin(t * 0.9) * 1.6));
    for (let j = 0; j <= i; j++) { if (j < stops.length - 1 && at[j] !== at[j + 1]) dash(spot(at[j]), spot(at[j + 1]), j < i ? 1 : f, j < i ? '#d59a86' : '#c4473c'); }
    /* working for Boston from Ankara: the line leaves the map, small lights go back and forth */
    const far1 = stops.findIndex((n, j) => away[j]), b = far1 < 0 ? 0 : ss(far1 - 0.7, far1 - 0.1, s) * (1 - ss(far1 + 0.3, far1 + 0.9, s)); box.classList.toggle('boston', b > 0.6);
    if (b > 0) { const a = spot('ankara'), c = [-6, H * (small ? 0.62 : 0.6)]; const n = 260, q = u2 => { const v = 1 - u2; return [v * v * a[0] + 2 * v * u2 * (a[0] + c[0]) / 2 + u2 * u2 * c[0], v * v * a[1] + 2 * v * u2 * (H * 0.86) + u2 * u2 * c[1]]; }; g.fillStyle = '#8a6fa8'; for (let j = 0; j < n * b; j++) if (j % 6 < 3) { const p = q(j / n); g.fillRect(Math.round(p[0]) - 1, Math.round(p[1]) - 1, 2, 2); } if (b > 0.95) for (let j = 0; j < 4; j++) { const w = (t * 0.16 + j / 4) % 1, p = q(j % 2 ? w : 1 - w); g.fillStyle = '#fffaee'; g.fillRect(Math.round(p[0]) - 3, Math.round(p[1]) - 3, 6, 6); g.fillStyle = '#8a6fa8'; g.fillRect(Math.round(p[0]) - 2, Math.round(p[1]) - 2, 4, 4); } }
    Object.keys(CITY).forEach(n => { const c = CITY[n], p = spot(n); g.fillStyle = '#fffaee'; g.fillRect(Math.round(p[0]) - 3, Math.round(p[1]) - 3, 6, 6); g.fillStyle = '#c4473c'; g.fillRect(Math.round(p[0]) - 2, Math.round(p[1]) - 2, 4, 4); if (!tight || at[now] === n) g.drawImage(mark[n], Math.round(p[0] + c[2] - 24), Math.round(p[1] + c[3] - 47)); });
    /* the dragon: waits beside a city, lifts off, follows the line */
    const A = spot(at[i]), C = spot(at[Math.min(at.length - 1, i + 1)]), p = go ? arc(A, C, f) : A, wa = go ? 1 - ss(0, 0.18, f) : 1, wc = go ? ss(0.82, 1, f) : 0, oa = CITY[at[i]], oc = CITY[at[Math.min(at.length - 1, i + 1)]], dir = go && f > 0.02 && f < 0.98 ? C[0] < A[0] : at[now] === 'ankara'; left = dir;
    const px = p[0] + oa[4] * wa + oc[4] * wc, py = p[1] + (oa[5] - 14) * wa + (oc[5] - 14) * wc - 10 - (go ? Math.sin(f * Math.PI) * 10 : 0) + Math.sin(t * 2) * 1.6, d = pose(left ? 1 : 0, Math.floor(t * 11) % 12);
    g.fillStyle = 'rgba(75,56,43,.2)'; g.beginPath(); g.ellipse(Math.round(px), Math.round(py + 30 + (go ? Math.sin(f * Math.PI) * 10 : 0)), 22, 4, 0, 0, 7); g.fill();
    g.drawImage(d, Math.round(clamp(px, 34, W - 34) - 42), Math.round(py - 34));
    if (now !== on) { on = now; stops.forEach((n, j) => n.classList.toggle('on', j === now)); box.querySelectorAll('[data-city]').forEach(n => n.classList.toggle('on', n.dataset.city === at[now])); }
  }

  addEventListener('scroll', () => { if (box.isConnected) scroll(); }, { passive: true });
  PX.fit(box, fresh => { draw(); if (fresh) s = goal; });
  PX.loop(cv, 30, t => { s += (goal - s) * 0.14; if (Math.abs(goal - s) < 0.0005) s = goal; frame(t); });
})();
