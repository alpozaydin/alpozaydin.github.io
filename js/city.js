/* Four pixel cities on paper, and one capybara who visits all of them.
   Ankara castle, Helsinki snow, a punt in Cambridge, a swim in the Bosphorus. */
(function () {
  const { Buf, rng, hash, noise, bayer, loop } = PX, { stick, sheet, paste, capy } = KIT;
  const CW = 176, H = 172, G = 140, PAPER = [246, 236, 215];

  /* ---------- materials, always light, middle, dark ---------- */
  const M = {
    lime: ['#fdf0cf', '#efd7a4', '#cda775'], sand: ['#eec293', '#d99c70', '#b27355'], plaster: ['#fff8e8', '#f0e4cf', '#cdbfb4'], snow: ['#ffffff', '#f3efe6', '#c9ccd2'],
    copper: ['#a8d3b8', '#6fae95', '#458274'], tile: ['#e8967a', '#cf6f58', '#a94f45'], slate: ['#8fa8bd', '#66829c', '#48617d'], red: ['#e98472', '#d05a50', '#a13f40'], iron: ['#b5706c', '#94504f', '#733c42']
  };
  const wall = (p, x, y, w, h, t) => p.rect(x, y, w, h, t[1]).rect(x, y, Math.max(1, Math.round(w * 0.16)), h, t[0]).rect(x + w - Math.max(1, Math.round(w * 0.22)), y, Math.max(1, Math.round(w * 0.22)), h, t[2]);
  const round = (p, x, y, w, h, t) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i + 0.5) / w + (bayer(i, j + y) - 0.5) * 0.14; p.set(x + i, y + j, u < 0.12 ? t[1] : u < 0.42 ? t[0] : u < 0.72 ? t[1] : t[2]); } };
  const dome = (p, cx, y, r, hh, t, ribs) => {
    for (let j = 0; j <= hh; j++) { const v = j / hh, w = Math.sqrt(1 - v * v) * r; for (let i = Math.round(-w); i < w; i++) { const s = i / r * 0.75 - v * 0.55 + (bayer(cx + i, j) - 0.5) * 0.3; p.set(cx + i, y - j, s < -0.42 ? t[0] : s < 0.18 ? t[1] : t[2]); } }
    if (ribs) for (let k = -2; k <= 2; k++) for (let j = 0; j < hh; j++) { const w = Math.sqrt(1 - (j / hh) ** 2) * r; p.set(cx + k * w * 0.4, y - j, t[2]); }
  };
  const gable = (p, x, y, w, h, t) => { for (let j = 0; j < h; j++) { const q = Math.round((w / 2) * (j + 1) / h); p.rect(x + w / 2 - q, y - h + j, q * 2, 1, t[1]).rect(x + w / 2 - q, y - h + j, 2, 1, t[0]).rect(x + w / 2 + q - 2, y - h + j, 2, 1, t[2]); } };
  const pane = (p, x, y, w, h, lit) => p.rect(x, y, w, h, lit || '#6f8ea6').rect(x, y, 1, h, lit ? '#fff0b8' : '#9db9c6');
  const speck = (p, x0, y0, x1, y1, from, to, k, seed) => { const a = PX.pack(from); for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (p.get(x, y) === a && hash(x, y, seed) > k) p.set(x, y, to); };
  /* the sky disc behind every city, several tones with a soft dither between them */
  const disc = (b, tones) => b.fill((x, y) => { if (y >= G || Math.hypot(x + 0.5 - 88, y + 0.5 - 84) >= 70) return null; const v = (y - 14) / (G - 14) * (tones.length - 1), k = Math.floor(v); return tones[Math.min(tones.length - 1, k + (v - k > 0.25 + bayer(x, y) * 0.5 ? 1 : 0))]; });
  const inDisc = (x, y) => Math.hypot(x + 0.5 - 88, y + 0.5 - 84) < 70;

  const pine = (b, x, y, s, snow) => stick(b, snow ? '#4d6b74' : '#3f5b46', p => {
    const t = snow ? ['#a9cbc3', '#7fa9a5', '#5c8788'] : ['#9cbd80', '#6f9a68', '#4d7857'];
    p.rect(x - 1, y - 3, 3, 4, '#8f6650');
    for (let i = 0; i < s; i++) { const w = Math.round((i % 6) * 0.75 + 1 + i * 0.26); for (let q = -w; q <= w; q++) p.set(x + q, y - 3 - s + i, q < -w * 0.25 ? t[0] : q < w * 0.45 ? t[1] : t[2]); if (snow && i % 6 < 2) p.rect(x - w, y - 3 - s + i, Math.round(w * 1.4) + 1, 1, '#ffffff'); }
  });
  const tree = (b, x, y, r, t = ['#bfd08a', '#94b46d', '#6b9058']) => stick(b, '#4c6340', p => {
    p.rect(x - 1, y - r * 0.8, 3, r * 0.8 + 1, '#8f6650');
    [[0, -1.7, 1], [-0.7, -1.2, 0.72], [0.7, -1.2, 0.72]].forEach(([dx, dy, k]) => p.disc(x + dx * r, y + dy * r, r * k, t[1]));
    p.fill((X, Y) => { if (!(p.get(X, Y) >>> 24) || Y > y - r * 0.55) return null; const s = (X - x) / r * 0.7 + (Y - y + r * 1.5) / r * 0.8 + (noise(X * 0.45, Y * 0.45, r) - 0.5) * 1.1; return s < -0.45 ? t[0] : s > 0.5 ? t[2] : null; });
  });

  /* ---------- Ankara ---------- */
  function ankara() {
    const b = new Buf(CW, H);
    disc(b, ['#f6c98f', '#f3b985', '#efa67f', '#f3bd94', '#f8d9ad']); b.disc(112, 46, 10, '#fdebc4').disc(112, 46, 8, '#fff6dc');
    b.fill((x, y) => (inDisc(x, y) && y < G && y > 112 - noise(x * 0.035, 4) * 26 ? '#e2a27c' : null));
    /* castle hill, upper castle */
    stick(b, '#7d4d3b', p => p.fill((x, y) => { const h = 104 - 14 * Math.sin(Math.PI * Math.min(1, Math.max(0, (x - 2) / 92))) - noise(x * 0.2, 7) * 3; return x > 3 && x < 94 && y > h && y < G ? (noise(x * 0.16, y * 0.3, 2) > 0.62 ? '#c98f66' : hash(x, y, 1) > 0.95 ? '#b87e58' : '#dba97c') : null; }));
    stick(b, '#6b3d33', p => {
      wall(p, 24, 66, 44, 28, M.sand); for (let x = 24; x < 68; x += 6) p.rect(x, 63, 3, 3, M.sand[1]);
      [[18, 58, 13, 38], [40, 46, 14, 48], [61, 60, 13, 34]].forEach(([x, y, w, h]) => { round(p, x, y, w, h, M.sand); p.rect(x - 1, y, w + 2, 2, M.sand[0]); for (let i = 0; i < w; i += 4) p.rect(x - 1 + i, y - 3, 3, 3, i > w / 2 ? M.sand[2] : M.sand[0]); });
      speck(p, 18, 46, 74, 96, M.sand[1], '#c78a62', 0.9, 3); [[45, 56], [22, 68], [66, 70]].forEach(([x, y]) => p.rect(x, y, 2, 6, '#6b3d33')); p.rect(46, 24, 2, 20, '#7a5545');
    });
    /* old houses on the slope */
    stick(b, '#7a4a3c', p => [[78, 104, 0], [70, 112, 1], [86, 116, 2]].forEach(([x, y, k]) => { wall(p, x, y, 15, 16, [M.plaster, M.lime, M.plaster][k]); gable(p, x - 2, y, 19, 6, M.tile); pane(p, x + 3, y + 4, 3, 4); pane(p, x + 8, y + 4, 3, 4); p.rect(x, y + 10, 15, 1, '#b08a6c'); }));
    /* outer wall with the gate at ground level */
    stick(b, '#6b3d33', p => {
      wall(p, 2, 104, 58, 36, M.sand); for (let x = 2; x < 60; x += 7) p.rect(x, 100, 4, 4, x < 30 ? M.sand[0] : M.sand[1]); p.rect(2, 108, 58, 1, M.sand[2]);
      for (let y = 113; y < 139; y += 5) for (let x = 4 + (y % 2) * 4; x < 56; x += 9) if (hash(x, y, 8) > 0.35) p.rect(x, y, 5, 1, hash(x, y) > 0.5 ? '#c78a62' : '#e6b487');
      p.fill((x, y) => { const e = y > 122 ? Math.abs(x - 26.5) / 16 : Math.hypot((x - 26.5) / 16, (y - 122) / 14); return y < G && y > 106 && e < 1 ? (e > 0.84 ? M.sand[0] : '#5a3530') : null; });
      p.rect(14, 136, 25, 4, '#7a4c40');
    });
    /* Anitkabir */
    stick(b, '#7c5638', p => {
      for (let i = 0; i < 4; i++) p.rect(74 - i * 2, 132 + i * 2, 68 + i * 4, 2, i % 2 ? M.lime[1] : M.lime[0]);
      p.rect(80, 102, 56, 30, '#8a6048').rect(84, 104, 48, 28, '#a3765a').rect(102, 112, 12, 20, '#5d4038');
      wall(p, 78, 94, 60, 8, M.lime); p.rect(78, 94, 60, 1, '#fffaea').rect(78, 101, 60, 1, M.lime[2]); for (let x = 81; x < 136; x += 4) p.rect(x, 97, 2, 2, M.lime[2]);
      wall(p, 86, 86, 44, 8, M.lime); p.rect(86, 86, 44, 1, '#fffaea');
      for (let x = 79; x < 136; x += 9) { p.rect(x, 102, 5, 30, M.lime[1]).rect(x, 102, 2, 30, M.lime[0]).rect(x + 4, 102, 1, 30, M.lime[2]).rect(x - 1, 102, 7, 1, M.lime[0]).rect(x - 1, 131, 7, 1, M.lime[2]); }
    });
    /* Atakule */
    stick(b, '#5d5668', p => {
      for (let y = 60; y < G; y++) { const w = 3 + (y - 60) * 0.022; round(p, Math.round(153 - w), y, Math.round(w * 2) + 1, 1, M.plaster); }
      for (let i = 0; i < 9; i++) p.rect(148 - i, 60 - i, 11 + i * 2, 1, i > 5 ? M.plaster[1] : M.plaster[2]);
      p.rect(138, 47, 31, 5, '#5f8098').rect(138, 47, 12, 5, '#8fb2c0'); for (let x = 141; x < 168; x += 4) p.rect(x, 47, 1, 5, M.plaster[1]);
      p.rect(137, 45, 33, 2, M.plaster[0]).rect(141, 42, 25, 3, M.plaster[1]).rect(158, 42, 8, 3, M.plaster[2]); dome(p, 153, 42, 9, 8, M.slate); p.rect(152, 22, 2, 12, M.plaster[2]).rect(153, 10, 1, 13, '#7d8795').rect(151, 28, 4, 2, '#d05a50');
    });
    [[146, 143, 22], [168, 144, 26], [66, 143, 17]].forEach(q => pine(b, ...q));
    return b;
  }

  /* ---------- Helsinki ---------- */
  function helsinki() {
    const b = new Buf(CW, H), W = M.snow, DARK = '#6d87a8';
    disc(b, ['#8fb0c4', '#a4c1cd', '#bcd1d2', '#d6dfd4', '#eee6d2']);
    b.fill((x, y) => (inDisc(x, y) && y < G && y > 118 - noise(x * 0.06, 9) * 14 ? '#b3c8c4' : null));
    stick(b, '#5a6880', p => {
      for (let i = 0; i < 7; i++) p.rect(30 - i * 2, 126 + i * 2, 116 + i * 4, 2, i % 2 ? '#dcd8d0' : '#fffdf6').rect(140 - i * 0, 126 + i * 2, 6 + i * 2, 2, '#c5c6ca');
      /* wings and corner towers */
      wall(p, 36, 92, 104, 34, W); p.rect(36, 92, 104, 2, '#ffffff').rect(36, 95, 104, 1, W[2]).rect(36, 122, 104, 1, W[2]);
      [[46, 0], [130, 1]].forEach(([x]) => { wall(p, x - 10, 72, 21, 22, W); p.rect(x - 11, 71, 23, 2, '#ffffff').rect(x - 10, 74, 21, 1, W[2]); [x - 6, x + 3].forEach(q => { pane(p, q, 78, 4, 10, DARK); p.rect(q, 77, 4, 1, '#9fb4c8'); }); dome(p, x, 70, 9, 10, M.copper); p.rect(x - 1, 58, 2, 3, W[0]).rect(x, 51, 1, 8, '#d9a445').rect(x - 1, 53, 3, 1, '#d9a445'); });
      /* drum, big dome, lantern */
      wall(p, 68, 76, 41, 16, W); round(p, 71, 52, 35, 26, W); p.rect(69, 50, 39, 3, '#ffffff').rect(70, 53, 37, 1, W[2]).rect(70, 74, 37, 2, '#ffffff');
      for (let x = 74; x < 104; x += 6) { pane(p, x, 58, 3, 13, DARK); p.rect(x, 57, 3, 1, '#9fb4c8'); }
      dome(p, 88, 49, 18, 20, M.copper, 1); [[80, 40], [86, 34], [92, 42], [98, 38], [84, 45]].forEach(([x, y]) => p.set(x, y, '#f0c869'));
      p.rect(85, 24, 7, 7, W[0]).rect(90, 24, 2, 7, W[2]).rect(87, 26, 2, 4, DARK); dome(p, 88, 23, 4, 5, M.copper); p.rect(88, 8, 1, 11, '#d9a445').rect(86, 11, 5, 1, '#d9a445');
      /* portico */
      for (let i = 0; i < 11; i++) p.rect(88 - i * 2.6 - 1, 80 + i, i * 5.2 + 3, 1, i > 8 ? W[2] : i < 2 ? '#ffffff' : W[0]); p.rect(84, 86, 9, 2, W[2]);
      p.rect(59, 91, 59, 4, '#fffdf6').rect(59, 94, 59, 1, W[2]).rect(60, 95, 57, 31, '#7d95b3').rect(60, 95, 57, 4, '#5f7a9c').rect(83, 106, 11, 20, '#8a6350');
      for (let x = 60; x < 117; x += 10.4) { const q = Math.round(x); p.rect(q, 95, 5, 31, W[1]).rect(q, 95, 2, 31, '#ffffff').rect(q + 4, 95, 1, 31, W[2]).rect(q - 1, 95, 7, 2, '#ffffff').rect(q - 1, 124, 7, 2, W[1]); }
      [41, 50, 122, 131].forEach(x => { pane(p, x, 99, 4, 7, DARK); pane(p, x, 111, 4, 8, DARK); });
    });
    [[8, 146, 30], [22, 143, 20], [156, 143, 21], [169, 146, 31]].forEach(([x, y, s]) => pine(b, x, y, s, true));
    return b;
  }

  /* ---------- Cambridge ---------- */
  function cambridge() {
    const b = new Buf(CW, H), S = ['#fcebc2', '#e9cc92', '#bf9762'], GL = '#5c7f96';
    disc(b, ['#a9c8b4', '#bdd2ac', '#d0d9a6', '#e3dfae', '#f3e7c0']);
    b.fill((x, y) => (inDisc(x, y) && y < G && y > 122 - noise(x * 0.12, 3) * 20 ? (noise(x * 0.4, y * 0.4) > 0.55 ? '#a3bd80' : '#93b075') : null));
    tree(b, 12, 140, 13); tree(b, 160, 138, 15, ['#d9cf7e', '#b5b060', '#879050']);
    stick(b, '#705033', p => {
      /* the long nave */
      wall(p, 70, 86, 76, 54, S); p.rect(70, 84, 76, 2, S[0]).rect(70, 90, 76, 1, S[2]); for (let x = 71; x < 146; x += 4) p.rect(x, 81, 2, 3, S[1]);
      for (let x = 75; x < 142; x += 14) { p.fill((X, Y) => { const e = Y > 102 ? Math.abs(X - x - 3.5) / 4.4 : Math.hypot((X - x - 3.5) / 4.4, (Y - 102) / 7); return Y > 94 && Y < 132 && e < 1 ? GL : null; }); p.rect(x + 1, 97, 1, 35, '#a4c0c6').rect(x + 3, 96, 1, 36, S[1]).rect(x + 5, 99, 1, 33, S[1]).rect(x, 114, 8, 1, S[1]); }
      for (let x = 84; x < 148; x += 14) { p.rect(x, 80, 4, 60, S[1]).rect(x, 80, 1, 60, S[0]).rect(x + 3, 80, 1, 60, S[2]).rect(x, 104, 4, 1, S[2]).rect(x, 122, 4, 1, S[2]).rect(x + 1, 74, 2, 6, S[1]).rect(x + 1, 70, 1, 4, S[2]); }
      /* west front */
      wall(p, 30, 80, 38, 60, S); for (let i = 0; i < 9; i++) p.rect(31 + i * 2, 79 - i, Math.max(2, 36 - i * 4), 1, i % 3 ? S[1] : S[0]);
      p.fill((X, Y) => { const e = Y > 94 ? Math.abs(X - 49) / 13 : Math.hypot((X - 49) / 13, (Y - 94) / 13); return Y > 80 && Y < 122 && e < 1 ? (e > 0.88 ? S[0] : (X + Y) % 11 === 0 ? '#c9836f' : (X * 2 + Y) % 13 === 0 ? '#e0bd6a' : GL) : null; });
      [41, 45, 49, 53, 57].forEach(x => p.rect(x, 86, 1, 36, S[0])); p.rect(37, 102, 25, 1, S[0]).rect(37, 112, 25, 1, S[0]);
      p.fill((X, Y) => { const e = Y > 130 ? Math.abs(X - 49) / 6 : Math.hypot((X - 49) / 6, (Y - 130) / 5); return Y < G && Y > 124 && e < 1 ? (e > 0.75 ? S[0] : '#6d4a38') : null; });
      /* four-storey turrets */
      [24, 65].forEach(x => { round(p, x, 50, 10, 90, S); [62, 78, 96, 116].forEach(y => p.rect(x - 1, y, 12, 1, S[0]).rect(x - 1, y + 1, 12, 1, S[2])); [54, 68, 86].forEach(y => p.rect(x + 4, y, 2, 5, '#8a6a4a')); p.rect(x - 1, 48, 12, 2, S[0]); dome(p, x + 5, 48, 5, 9, S); p.rect(x + 4, 32, 2, 8, S[2]).rect(x + 3, 36, 4, 1, S[1]); });
    });
    stick(b, '#7d2f33', p => { wall(p, 150, 113, 14, 28, M.red); p.rect(149, 111, 16, 3, M.red[1]).rect(151, 109, 12, 2, M.red[0]).rect(153, 117, 8, 17, '#cfdcd6').rect(157, 117, 1, 17, M.red[1]); [121, 125, 129].forEach(y => p.rect(153, y, 8, 1, M.red[1])); p.rect(152, 114, 10, 2, '#fff3d8'); });
    return b;
  }

  /* ---------- Istanbul: the Bosphorus, the bridge, Galata Tower, the Maiden's Tower ---------- */
  function istanbul() {
    const b = new Buf(CW, H), SEA = ['#a5cbc4', '#7fb1b0', '#5f959b'];
    disc(b, ['#d98d8c', '#e79a88', '#f1ac86', '#f8c48f', '#fddfa6']);
    b.disc(100, 100, 15, '#fdeab8').disc(100, 100, 12, '#fff7da');
    [[58, 34, 26], [116, 52, 20]].forEach(([x, y, w]) => b.rect(x, y, w, 1, '#f3b79a').rect(x + 5, y + 2, w - 6, 1, '#f7c6a2'));
    /* the Asian shore, with Judas trees in bloom */
    b.fill((x, y) => { if (!inDisc(x, y) || y > 113) return null; const h = 107 - noise(x * 0.05, 2) * 12 - (x > 100 ? (x - 100) * 0.09 : 0); return y > h ? (noise(x * 0.5, y * 0.6, 4) > 0.6 ? '#c97f93' : noise(x * 0.3, y * 0.5, 9) > 0.58 ? '#8f9c78' : '#a9837c') : null; });
    for (let i = 0; i < 26; i++) { const x = 22 + i * 5.1 + hash(i, 4) * 3, y = 110 + hash(i, 5) * 2; if (inDisc(x + 4, y)) b.rect(x, y - 3, 3, 4, hash(i, 6) > 0.5 ? '#fbe8c8' : '#f3cfae').rect(x, y - 4, 3, 1, '#c4614f'); }
    b.fill((x, y) => { if (!inDisc(x, y) || y < 113 || y >= G) return null; const s = Math.abs(x - 100) < 4 + (y - 113) * 0.5 && (y * 7 + Math.floor(hash(x >> 2, y) * 9)) % 5 < 2; return s ? '#fde6b0' : (y * 5 + x + Math.floor(hash(x >> 3, y) * 9)) % 21 < 4 ? SEA[0] : y < 120 ? '#93c0ba' : SEA[1]; });
    /* the bridge */
    stick(b, '#5c3038', p => {
      const deck = x => 93 - Math.sin((x - 4) / 168 * Math.PI) * 4, T = [56, 144];
      for (let x = 4; x < 172; x++) p.rect(x, deck(x), 1, 3, M.iron[1]).set(x, deck(x), M.iron[0]);
      T.forEach(x => { p.rect(x - 3, 48, 2, 66, M.iron[0]).rect(x + 2, 48, 2, 66, M.iron[2]); [50, 62, 76].forEach(y => p.rect(x - 1, y, 3, 2, M.iron[1])); p.rect(x - 4, 46, 9, 2, M.iron[0]).rect(x - 4, 110, 9, 5, '#d8c2a6'); });
    });
    const cable = x => (x < 56 ? 47 + (56 - x) * 0.86 : x > 144 ? 47 + (x - 144) * 1.5 : 47 + 38 * (1 - ((x - 100) / 44) ** 2));
    for (let x = 4; x < 172; x++) { const y = cable(x); if (y < 92) { b.set(x, y, '#7c4249').set(x, y + 1, '#7c4249'); if (x % 5 === 0) for (let k = y + 2; k < 90; k++) b.set(x, k, '#b0746f'); } }
    /* the Maiden's Tower on its rock */
    stick(b, '#6f5348', p => { p.ell(146, 137, 21, 5, '#b99a80').ell(144, 135.4, 17, 3, '#d8bd9d'); wall(p, 134, 122, 25, 13, M.plaster); p.rect(133, 120, 27, 2, M.tile[1]); [138, 143, 151].forEach(x => pane(p, x, 126, 3, 5)); round(p, 143, 104, 9, 17, M.plaster); p.rect(141, 103, 13, 2, M.plaster[0]).rect(144, 97, 7, 6, M.plaster[1]); dome(p, 148, 97, 4, 5, M.slate); p.rect(147, 86, 1, 7, '#7a5545').rect(148, 86, 5, 3, '#d05a50').rect(146, 109, 3, 5, '#6f8ea6'); });
    /* the hill of Galata */
    stick(b, '#73463d', p => p.fill((x, y) => (x > 0 && x < 78 && y < 143 && y > 146 - 40 * Math.sqrt(Math.max(0, 1 - ((x - 34) / 45) ** 2)) ? (noise(x * 0.3, y * 0.3) > 0.55 ? '#a8b07a' : '#bdb583') : null)));
    stick(b, '#7a4a3c', p => [[2, 118, 13, 0], [58, 116, 13, 2], [8, 128, 14, 1], [46, 126, 13, 3], [62, 130, 13, 0]].forEach(([x, y, w, k]) => { const t = [M.plaster, ['#f8d2a8', '#ecb98c', '#c78d68'], ['#f3c4b4', '#e0a090', '#b87a70'], M.lime][k]; wall(p, x, y, w, 143 - y, t); gable(p, x - 1, y, w + 2, 5, M.tile); for (let q = y + 3; q < 138; q += 7) { pane(p, x + 3, q, 2, 4, hash(x, q) > 0.6 ? '#fbd98a' : null); pane(p, x + 8, q, 2, 4); } }));
    stick(b, '#6b4236', p => {
      round(p, 23, 62, 22, 78, ['#fbe3b8', '#e8c08c', '#bd8960']); speck(p, 23, 62, 45, 140, '#e8c08c', '#d9ab78', 0.86, 5);
      [70, 88, 108].forEach(y => p.rect(22, y, 24, 2, '#d3a173').rect(22, y, 10, 1, '#fbe3b8')); p.rect(19, 60, 30, 3, '#f3d3a0').rect(19, 63, 30, 1, '#a97753').rect(20, 56, 28, 1, '#a97753'); for (let x = 20; x < 49; x += 3) p.rect(x, 57, 1, 3, '#a97753');
      round(p, 24, 46, 20, 11, ['#fbe3b8', '#e8c08c', '#bd8960']); [26, 31, 36, 41].forEach(x => p.rect(x, 49, 2, 6, '#6b4236'));
      for (let i = 0; i < 27; i++) { const w = 1 + i * 0.46; for (let q = Math.round(-w); q <= w; q++) p.set(34 + q, 20 + i, q < -w * 0.3 ? M.slate[0] : q < w * 0.4 ? M.slate[1] : M.slate[2]); } p.rect(34, 15, 1, 6, '#d9a445').rect(33, 14, 3, 3, '#d9a445').set(33, 14, '#f7d98c');
      [[28, 76], [38, 80], [30, 95], [38, 114], [28, 122]].forEach(([x, y]) => p.rect(x, y, 3, 6, '#6b4236').rect(x, y, 3, 1, '#d3a173'));
    });
    tree(b, 72, 142, 6, ['#e8a3b0', '#cf7d92', '#a85f78']); tree(b, 5, 143, 5);
    return b;
  }

  const CITY = [ankara(), helsinki(), cambridge(), istanbul()];
  const FERRY = sheet(60, 30, '#4a4a58', p => {
    p.fill((x, y) => (y > 19 && y < 28 && x > 2 + (y - 20) * 0.5 && x < 57 - (y - 20) * 0.7 ? (y < 22 ? '#e8b45c' : y < 25 ? '#5b7f93' : '#456878') : null)); wall(p, 6, 12, 47, 8, M.plaster); wall(p, 12, 6, 32, 6, M.plaster); p.rect(5, 11, 49, 1, '#fffaf0').rect(11, 5, 34, 1, '#fffaf0').rect(12, 2, 7, 3, M.plaster[1]);
    for (let x = 9; x < 51; x += 4) p.rect(x, 14, 2, 3, '#6f8ea6'); for (let x = 14; x < 42; x += 4) p.rect(x, 8, 2, 2, '#6f8ea6'); round(p, 27, 0, 6, 6, M.red); p.rect(27, 1, 6, 2, '#fff3d8');
  });
  const PUNT = sheet(66, 12, '#4f3226', p => p.fill((x, y) => (y > 2 && y < 10 && x > 1 + (y - 3) * 1.6 && x < 64 - (y - 3) * 1.6 ? (y < 5 ? '#d9a77a' : y < 7 ? '#b67c55' : '#8f5c40') : null)));
  const BRIDGE = sheet(74, 34, '#6b4d33', p => p.fill((x, y) => {
    const u = (x - 36.5) / 35, top = 5 + u * u * 9; if (Math.abs(u) > 1 || y < top || y > 32) return null;
    if (Math.hypot((x - 36.5) / 20, (y - 33) / 18) < 1) return null; const ring = Math.hypot((x - 36.5) / 20, (y - 33) / 18) < 1.16;
    return y < top + 3 ? '#fdebc0' : ring ? ((x + y) % 5 ? '#e0c08a' : '#bf9762') : (Math.floor(y) % 5 === 0 || (x + Math.floor(y / 5) * 4) % 9 === 0) ? '#cfa871' : '#ecd09a';
  }));
  const duck = (b, x, y, left, i) => { const c = i ? '#fffaf0' : '#a9794f', h = i ? '#fffaf0' : '#4f8068', d = left ? -1 : 1; b.rect(x - 3, y, 7, 3, c).rect(x - d * 4, y - 1, 1, 2, c).rect(x + d * 2 + (left ? -1 : 0), y - 3, 2, 3, h).set(x + d * 4, y - 2, '#e8973f').rect(x - 4, y + 3, 9, 1, '#d6e8dc'); };
  const gull = (b, x, y, up) => { const c = '#fffaf0', d = '#8d8a92'; b.rect(x - 1, y, 3, 1, c).rect(x - 3, y - (up ? 1 : -1), 2, 1, d).rect(x + 2, y - (up ? 1 : -1), 2, 1, d); if (up) b.rect(x - 4, y - 2, 1, 1, d).rect(x + 4, y - 2, 1, 1, d); };
  const cloud = (b, x, y, w) => { b.ell(x + w * 0.35, y, w * 0.2, 5, '#fffaf0').ell(x + w * 0.6, y + 1, w * 0.24, 4, '#fffaf0').ell(x + w * 0.5, y + 4, w * 0.5, 3, '#fffaf0'); b.rect(x + w * 0.12, y + 6, w * 0.76, 1, '#ecdcbd'); };

  /* ---------- the strip ---------- */
  const pano = document.getElementById('pano');
  if (!pano) return;
  const strip = pano.parentElement, links = [...strip.querySelectorAll('.places button')];
  let W = 720, S = 2, wide = 0, base, world, spot = -1;
  const seen = [1, 1, 1, 1], mid = i => Math.round(W * (i + 0.5) / 4);

  function ground() {
    base = new Buf(W, H); const q = W / 4;
    base.fill((x, y) => {
      if (y < G) return null;
      if (y > H - 3) return '#c9ac7c';
      const z = Math.min(3, Math.max(0, Math.floor((x + Math.round(Math.sin(y * 0.55) * 3 + noise(y * 0.3, 1) * 4)) / q))), n = noise(x * 0.12, y * 0.3, z), r = hash(x, y);
      if (z === 0) return r > 0.95 ? '#b79f5f' : n > 0.62 ? '#d3bd7c' : n < 0.32 ? '#e6d49c' : '#dcc88b';
      if (z === 1) return r > 0.975 ? '#c4d0d0' : n > 0.6 ? '#eef0ea' : '#fffdf6';
      const shore = 148 + Math.round(noise(x * 0.09, 3) * 3);
      if (z === 2 && y < shore) return r > 0.94 ? '#8fae69' : n > 0.55 ? '#a9c47e' : '#bbd18c';
      if (z === 2 && y === shore) return '#7d8f62';
      const wv = (y * 7 + x + Math.floor(hash(x >> 3, y) * 11)) % 27; return wv < 4 ? '#b9d8cd' : wv > 24 ? '#6da3a5' : y < 152 ? '#8cbcb7' : '#7fb1b0';
    });
  }
  function size() {
    const vw = document.documentElement.clientWidth, narrow = vw < 900, s = vw > 2300 ? 3 : 2; if (vw === wide) return; wide = vw;
    S = s; pet.style.width = 44 * s + 'px'; pet.style.height = 36 * s + 'px';
    W = narrow ? 720 : Math.ceil(vw / s);
    pano.style.width = W * s + 'px'; pano.style.height = H * s + 'px'; strip.style.width = (narrow ? W * s : vw) + 'px'; strip.style.setProperty('--h', H * s + 'px');
    world = new Buf(W, H); ground();
  }

  /* one round trip of the capybara, as [seconds, what] steps. x is measured from the middle of a city */
  const SPEED = 22;
  function plan() {
    const g = mid(0) - 62, steps = [], stops = []; let t = 0;
    const add = (d, fn) => { steps.push([t, t + d, fn]); t += d; };
    const walk = (a, z, y, o) => add(Math.abs(z - a) / SPEED, (u, now) => ({ x: a + (z - a) * u, y, mode: 'walk', ph: now * 9, ...o }));
    walk(-14, g, 141, { gate: g + 4 });
    add(1.2, () => null);
    add(3.6, (u, now) => ({ x: mid(0) - 88 + 47, y: 47, peek: Math.min(1, Math.sin(u * Math.PI) * 2.2), mode: 'stand', blink: now % 2.4 < 0.2 }));
    add(0.8, () => null);
    const out = t; stops.push(t + (mid(0) + 2 - g) / SPEED); walk(g, mid(1) + 30, 141, { gateOut: g + 4 }); stops.push(t);
    add(7, (u, now) => ({ x: mid(1) + 30, y: 141, mode: 'loaf', scarf: 1, blink: now % 3 < 0.2, cold: 1 }));
    walk(mid(1) + 30, mid(2) - 30, 141, { scarfTo: W / 2 });
    add(0.7, u => ({ x: mid(2) - 30 + u * 22, y: 141 + u * 9 - Math.sin(u * Math.PI) * 16, mode: 'stand' }));
    const a = mid(2) - 8, z = mid(3) - 92; stops.push(t); add((z - a) / 13, (u, now) => ({ x: a + (z - a) * u, y: 150 + Math.round(Math.sin(now * 1.6) * 0.8), mode: 'loaf', boat: 1, blink: now % 3 < 0.2 }));
    add(0.8, u => ({ x: z + u * 20, y: 150 + u * 14 - Math.sin(u * Math.PI) * 20, mode: 'stand', boatAt: z }));
    const s = z + 20; stops.push(t + (mid(3) - 20 - s) / 12); add((W + 40 - s) / 12, (u, now) => ({ x: s + (W + 40 - s) * u, y: 164 + Math.round(Math.sin(now * 2.2) * 0.8), mode: 'swim', fruit: 1, blink: now % 3 < 0.2, boatAt: z }));
    add(1.5, () => null);
    return { steps, stops, total: t, dock: a, out };
  }
  let trip, tripW = 0, way = 0, petted = -9, landed = -9, hold = -9, dash = null, job;

  /* a click on a city: the capybara runs along the same road, forwards or backwards, and skips the breaks */
  function run(i, t) {
    const to = trip.stops[i], from = way % trip.total, dir = to < from ? -1 : 1, lo = Math.min(from, to), hi = Math.max(from, to);
    if (hi - lo < 0.05 || !PX.playing) { way = to; hold = t + 5; landed = t; dash = null; return; }
    const legs = []; let sum = 0;
    trip.steps.forEach(([a, b, fn]) => { const p = Math.max(a, lo), q = Math.min(b, hi); if (q <= p) return; const m = fn((p - a) / (b - a), t), n = fn((q - a) / (b - a) - 1e-6, t), w = m && n ? Math.abs(n.x - m.x) + 0.01 : 0.01; legs.push([sum, sum + w, p, q]); sum += w; });
    dash = { i, dir, legs, sum, t, d: Math.min(1.7, Math.max(0.6, sum / 260)) }; job.gap = 1000 / 60;
  }
  function move(t, dt) {
    if (!dash) { if (t - petted > 1.5 && t > hold) way += dt; return; }
    const u = Math.min(1, (t - dash.t) / dash.d), e = u * u * (3 - 2 * u), v = (dash.dir > 0 ? e : 1 - e) * dash.sum, l = dash.legs.find(q => v <= q[1]) || dash.legs[dash.legs.length - 1];
    way = l[2] + (l[3] - l[2]) * Math.min(1, (v - l[0]) / (l[1] - l[0]));
    if (u >= 1) { way = trip.stops[dash.i]; hold = t + (dash.i === 1 ? 0 : 5); landed = t; dash = null; job.gap = 1000 / 20; }
  }
  const pet = document.getElementById('pet'), heart = (b, x, y) => b.rect(x, y, 3, 2, '#d9685c').rect(x + 4, y, 3, 2, '#d9685c').rect(x, y + 2, 7, 1, '#d9685c').rect(x + 1, y + 3, 5, 1, '#d9685c').rect(x + 2, y + 4, 3, 1, '#d9685c').set(x + 3, y + 5, '#d9685c').set(x + 1, y, '#f7b9ac');

  function paint(t) {
    if (tripW !== W) { trip = plan(); tripW = W; if (dash) { way = trip.stops[dash.i]; dash = null; job.gap = 1000 / 20; } }
    world.clear();
    [[0.02, 16, 44, 1.4], [0.24, 7, 34, 1], [0.5, 12, 48, 1.2], [0.735, 8, 36, 1.5]].forEach(([x, y, w, v]) => cloud(world, Math.round((x * W + t * v + 60) % (W + 90)) - 60, y, w));
    world.blit(base, 0, 0);
    for (let i = 0; i < 4; i++) { const g = spot < 0 || spot === i ? 1 : 0.3; seen[i] += (g - seen[i]) * 0.2; paste(world, CITY[i], mid(i) - CW / 2, 0, seen[i], PAPER); }
    /* the flag on the castle */
    if (seen[0] > 0.6) { const x0 = mid(0) - 88 + 48; for (let i = 0; i < 16; i++) { const y = 25 + Math.round(Math.sin(t * 4 - i * 0.5) * 0.9 * i / 10); world.rect(x0 + i, y, 1, 10, i < 12 ? '#d64f4c' : '#c24347'); } world.disc(x0 + 6, 30, 3, '#fff6e2').disc(x0 + 7.4, 30, 2.4, '#d64f4c').rect(x0 + 10, 29, 2, 2, '#fff6e2'); }
    const now = way % trip.total, st = trip.steps.find(q => now < q[1]) || trip.steps[0], c = st[2]((now - st[0]) / (st[1] - st[0]), t);
    /* ferry far, then bridge, punt and animal */
    paste(world, FERRY, mid(3) - 28 + Math.sin(t * 0.3 + 0.6) * 9, 126 + Math.round(Math.sin(t * 1.3) * 0.7), seen[3], PAPER);
    paste(world, BRIDGE, mid(2) - 88, 132, seen[2], PAPER);
    if (seen[2] > 0.6) for (let i = 0; i < 3; i++) { const a = t * 0.22 + i * 2.1; duck(world, Math.round(mid(2) + 34 + i * 20 + Math.sin(a) * 8), 157 + i % 2 * 4, Math.cos(a) < 0, i); }
    if (seen[3] > 0.6) for (let i = 0; i < 6; i++) { const u = (t * (7 + i % 3) + i * 23) % 84, x = i % 2 ? 60 + u : 143 - u, y = Math.round(93 - Math.sin((x - 4) / 168 * Math.PI) * 4); if (x > 60 && x < 139) world.rect(mid(3) - 88 + x, y - 2, 4, 2, ['#fff3d8', '#e98472', '#f3c75d', '#8fb0c4'][i % 4]).rect(mid(3) - 88 + x + 1, y - 3, 2, 1, '#6f5348'); }
    if (seen[0] > 0.6) for (let i = 0; i < 4; i++) gull(world, Math.round(mid(0) + 14 + Math.sin(t * 0.35 + i * 1.7) * 26), Math.round(32 + i * 9 + Math.cos(t * 0.5 + i) * 4), Math.floor(t * 4 + i) % 2);
    const px = c && c.boat ? c.x : c && c.boatAt ? c.boatAt : trip.dock; world.blit(PUNT, px - 33, 155);
    if (c) {
      if (dash) { c.left = dash.dir < 0; c.ph = t * 26; } else if (c.mode === 'walk' && (t < hold || t - petted < 1.5)) { c.mode = 'stand'; c.blink = t % 2.4 < 0.2; }
      const scarf = c.scarf || (c.scarfTo && c.x < c.scarfTo + 6), s = capy({ ...c, scarf }), x = Math.round(c.x - 22), up = Math.min(t - petted, t - landed), hop = c.mode !== 'swim' && !c.boat && up < 0.8 ? Math.abs(Math.sin(up * 7.85)) * 5 : 0, y = Math.round(c.y - 14 - (c.mode === 'swim' ? 6 : 0) + (c.boat ? -6 : 0) - hop);
      const top = c.peek ? 43 : 0, dy = c.peek ? Math.round(43 - 20 * c.peek) - 4 : y;
      for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const v = s.d[j * s.w + i]; if (!(v >>> 24)) continue; const X = x + i, Y = dy + j; if (c.gate && X > c.gate && X < c.gate + 60) continue; if (c.gateOut && X < c.gateOut && c.x < c.gateOut + 26) continue; if (c.peek && Y >= top) continue; if (X >= 0 && X < W && Y >= 0 && Y < H) world.d[Y * W + X] = v; }
      if (c.mode === 'swim') { const wy = y + 21; for (let i = 0; i < 3; i++) { const w = 15 + i * 5 + Math.round(Math.sin(t * 3 + i)); world.rect(x + 20 - w, wy + i * 2, w * 2, 1, i ? '#a9d0c8' : '#e6f1e4'); } }
      if (c.boat) { world.blit(PUNT, px - 33, 155); }
      /* dust or spray behind a running capybara */
      if (dash) for (let i = 0; i < 4; i++) { const f = (t * 5 + i / 4) % 1, wet = c.boat || c.mode === 'swim'; world.rect(c.x - dash.dir * (18 + f * 16 + (c.boat ? 16 : 0)), (wet ? 163 : c.y + 16) - f * 7 - i % 2 * 2, f < 0.5 ? 3 : 2, 2, wet ? '#e6f1e4' : '#fffaf0'); }
      if (c.cold && now % 1.6 < 0.8) world.rect(x + 44, y + 15, 2, 1, '#ffffff').rect(x + 46, y + 14, 2, 1, '#ffffff');
    }
    /* the button lies over the animal, so it can be petted */
    if (!c !== pet.hidden) pet.hidden = !c;
    if (c) {
      const x = Math.round(c.x - 22), y = c.peek ? 20 : Math.round(c.y - 14); pet.style.transform = 'translate(' + x * S + 'px,' + y * S + 'px)';
      const u = (t - petted) / 1.6; if (u < 1) [[8, 0], [22, 0.25], [34, 0.1]].forEach(([dx, w]) => { const v = u * 1.3 - w; if (v > 0 && v < 1) stick(world, '#fffaee', p => heart(p, x + dx, Math.round(y - 4 - v * 18))); });
    }
    /* snow, gulls */
    for (let i = 0; i < 60; i++) { const x = mid(1) - 80 + (hash(i, 1) * 160 + Math.sin(t * 0.8 + i) * 3), y = (hash(i, 2) * 166 + t * (6 + hash(i, 3) * 7)) % 166; world.set(x, y, '#ffffff'); if (i % 4 === 0) world.set(x + 1, y, '#ffffff'); }
    for (let i = 0; i < 5; i++) gull(world, Math.round(mid(3) + 10 + Math.sin(t * 0.26 + i * 2) * 40 + i * 7), Math.round(66 + i * 6 + Math.cos(t * 0.4 + i) * 4), Math.floor(t * 3 + i) % 2);
  }

  PX.fit(pano, size);
  links.forEach((a, i) => {
    a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') spot = i; }); a.addEventListener('focus', () => { if (a.matches(':focus-visible')) spot = i; });
    a.addEventListener('pointerleave', () => { spot = -1; }); a.addEventListener('blur', () => { spot = -1; });
  });
  /* ?t=20 starts the trip at second 20, for screenshots */
  const skip = +(new URLSearchParams(location.search).get('t') || 0);
  pet.addEventListener('click', () => { if (PX.playing) petted = last; });
  const shore = strip.parentElement;
  links.forEach((a, i) => a.addEventListener('click', () => { petted = -9; run(i, last); if (shore.scrollWidth > shore.clientWidth) shore.scrollTo({ left: a.offsetLeft + a.offsetWidth / 2 - shore.clientWidth / 2, behavior: 'smooth' }); }));
  /* a visit starts with the capybara stepping out of the castle gate */
  let last = null; trip = plan(); tripW = W; way = skip || trip.out + 2.2;
  job = loop(pano, 20, t => { move(t, last === null ? 0 : t - last); last = t; paint(t); world.to(pano, true); });

  /* a rally next to "I also play tennis": two rackets and a ball that goes back and forth */
  const court = document.getElementById('tennis'), rally = new Buf(62, 21);
  function racket(x, a, c) {
    const sx = Math.sin(a), sy = -Math.cos(a), hx = x + sx * 11.5, hy = 19 + sy * 11.5;
    rally.line(x, 19, x + sx * 6.5, 19 + sy * 6.5, '#8a5a40', 2);
    for (let j = 0; j < 21; j++) for (let i = Math.floor(hx - 7); i < hx + 7; i++) {
      const dx = i + 0.5 - hx, dy = j + 0.5 - hy, u = dx * sx + dy * sy, v = dx * sy - dy * sx, e = Math.hypot(u / 6, v / 4.8);
      if (e < 1) rally.set(i, j, Math.hypot(u / 4.7, v / 3.5) < 1 ? ((i + j) % 2 ? '#fffaee' : '#ecdcb8') : dx + dy < 0 ? c[0] : c[1]);
    }
  }
  loop(court, 20, t => {
    /* the way of the ball: 0 at the left racket, 1 at the right one */
    const r = (t / 0.8) % 2, back = r > 1, u = r % 1, w = back ? 1 - u : u;
    const swing = v => 0.42 + 0.34 * Math.exp(-v * 7) - 0.3 * Math.max(0, v - 1.55) / 0.45;
    rally.wipe(); racket(5, swing(r), ['#ee9583', '#d0604f']); racket(57, -swing((r + 1) % 2), ['#9cc0da', '#5f8fb8']);
    const x = Math.round(19 + w * 24), y = Math.round(9 - 20 * u * (1 - u));
    rally.outline('#4f382d'); rally.disc(x, y, 3, '#7d8436').disc(x, y, 2, '#d6de62').rect(x - 1, y - 2, 1, 1, '#f3f5b4').rect(x - 2, y - 1, 1, 1, '#f3f5b4').set(x, y, '#fffaee').set(x + 1, y - 1, '#fffaee');
    rally.to(court, true);
  });
})();
