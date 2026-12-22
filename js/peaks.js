/* One mountain per hackathon. A gold flag means first place. Cells meet edge to edge, so the meadow runs on. */
(function () {
  const { Buf, noise, hash, loop } = PX, { stick, sheet } = KIT;
  const H = 128, G = 110;
  const flag = (p, x, y, t) => { p.rect(x, y - 19, 1, 20, '#8b6b52'); for (let i = 0; i < 15; i++) p.rect(x + 1 + i, y - 19 + Math.round(Math.sin(t * 4 - i * 0.6) * 0.8), 1, 10, '#ffd257'); p.rect(x + 7, y - 17, 2, 6, '#ffffff').rect(x + 6, y - 16, 1, 1, '#ffffff').rect(x + 6, y - 11, 4, 1, '#ffffff'); };

  const HILL = {
    teknofest: { h: 84, wide: 62, seed: 3, a: '#fbc3bd', b: '#ee9f9c', snow: '#fff4f1', line: '#b4656a', win: 1,
      /* a quantum computer hanging in its golden frame */
      prop: (b, cx) => stick(b, '#a27733', p => { const x = cx + 46; p.rect(x - 11, G - 31, 2, 33, '#c9cfe4').rect(x + 10, G - 31, 2, 33, '#c9cfe4').rect(x - 11, G - 33, 23, 3, '#dfe3f2'); [[8, 0], [6, 7], [5, 14], [3, 21]].forEach(([w, y]) => p.rect(x - w, G - 28 + y, w * 2 + 1, 2, '#ffd98a').rect(x - w + 1, G - 26 + y, 1, 5, '#e2b45a').rect(x + w - 1, G - 26 + y, 1, 5, '#e2b45a').rect(x, G - 26 + y, 1, 5, '#f7a79a')); }) },
    epfl: { h: 88, wide: 54, seed: 9, a: '#bcd2fa', b: '#95b3ee', snow: '#ffffff', line: '#5f7dbf', win: 1,
      /* light through a crystal, and the lake */
      prop: (b, cx, t) => { b.fill((x, y) => (y > G + 5 && y < G + 13 && Math.abs(x - cx - 34) < 34 ? ((x + y * 5 + Math.floor(t * 2)) % 13 < 3 ? '#e6f5ff' : '#b3daf5') : null));
        const x = cx + 42, y = G - 12; b.line(cx + 20, y, x, y, '#f0826f', 2); ['#f28b98', '#ffb77a', '#ffe07a', '#8fd6a4', '#8fb4ee', '#c4aef0'].forEach((c, i) => b.line(x + 3, y - 2 + i * 0.8, x + 21, y - 12 + i * 4.4, c, 2)); stick(b, '#5f7dbf', p => { for (let i = 0; i < 16; i++) p.rect(x - i * 0.55, y - 9 + i, 1 + i * 1.1, 1, i > 11 ? '#c8e6f6' : '#ecfaff'); p.rect(cx + 12, y - 3, 10, 7, '#dfe3f2'); }); } },
    datadays: { h: 80, wide: 66, seed: 14, a: '#fbe0a2', b: '#efc678', snow: '#fffaea', line: '#ae8140', win: 1,
      prop: (b, cx) => stick(b, '#b0624a', p => { const x = cx + 38; p.rect(x, G - 21, 17, 23, '#f9b48f').rect(x, G - 21, 4, 23, '#fdd2b8').rect(x - 1, G - 27, 19, 6, '#ffffff').rect(x + 3, G - 15, 14, 11, '#ffffff').rect(x + 6, G - 12, 8, 1, '#b0624a').rect(x + 6, G - 9, 6, 1, '#b0624a').rect(x + 21, G - 1, 4, 3, '#f28b98').rect(x + 25, G - 1, 4, 3, '#ffffff'); }) },
    flower: { h: 58, wide: 70, seed: 21, a: '#f6c4de', b: '#e6a2c6', snow: '#ffffff', line: '#ad6390', ribbon: 1,
      prop: (b, cx, t) => [[36, 24, '#ffd257', '#f7a79a'], [50, 17, '#ffffff', '#ffe27a'], [63, 21, '#ffd257', '#c4aef0']].forEach(([d, h, c, q]) => { const w = Math.round(Math.sin(t * 1.8 + d) * 1.4); stick(b, '#5f9a6b', p => p.rect(cx + d, G - h + 4, 2, h - 2, '#8fcb93').ell(cx + d + 4, G - 5, 3.5, 1.8, '#8fcb93')); stick(b, '#a8607a', p => { for (let i = 0; i < 6; i++) p.disc(cx + d + 1 + w + Math.cos(i * 1.047 + w * 0.2) * 4.6, G - h + Math.sin(i * 1.047 + w * 0.2) * 4.6, 3, q); p.disc(cx + d + 1 + w, G - h, 2.8, c); }); }) },
  };
  const tree = (b, x, y, s) => stick(b, '#5f9a78', p => { p.rect(x, y, 2, 3, '#b08a78'); for (let i = 0; i < s; i++) { const w = Math.round(i % 4 + 1 + i * 0.3); p.rect(x + 1 - w, y - s + i, w * 2, 1, '#86c49c').rect(x + 1 - w, y - s + i, w, 1, '#a8dab4'); } });

  function base(W, d) {
    const b = new Buf(W, H), cx = Math.round(W / 2), top = G - d.h, wide = Math.min(d.wide, W / 2 - 3);
    /* the far range has the same height at both edges of every cell */
    b.fill((x, y) => { const u = x / W * Math.PI * 2; return y > 84 - Math.sin(u * 2) * 5 - Math.cos(u * 3) * 6 ? '#bfe6d2' : null; });
    stick(b, d.line, p => p.fill((x, y) => {
      if (y > G) return null;
      const u = (x - cx) / wide, edge = top + d.h * Math.pow(Math.abs(u), 0.82) + (Math.abs(u) > 0.04 ? (noise(x * 0.16, d.seed) - 0.5) * 9 : 0);
      if (Math.abs(u) > 1 || y < edge) return null;
      const ridge = cx + (noise(y * 0.13, d.seed + 5) - 0.42) * 22 * Math.min(1, (y - top) / 26), dark = x > ridge;
      if (d.snow && y < top + 15 + (noise(x * 0.33, d.seed + 9) - 0.5) * 16 + Math.abs(u) * 26) return dark ? '#e1e6f6' : d.snow;
      return dark ? d.b : d.a;
    }));
    /* the path up */
    if (d.h > 50) for (let i = 0; i < 26; i++) { const y = G - 3 - i * (d.h - 22) / 26, s = 1 - i / 30; if (i % 3 < 2) b.rect(cx - 6 + Math.sin(i * 0.55) * 15 * s, y, 3, 2, '#fffdf4'); }
    b.fill((x, y) => (y >= G ? (hash(x, y, d.seed) > 0.92 ? '#8fcfa4' : y === G ? '#c6ead0' : '#a8ddb9') : null));
    [[-64, 14], [-54, 19], [-43, 13], [-73, 20]].forEach(([dx, s], i) => tree(b, cx + dx, G + 2 + i % 2 * 3, s));
    return b;
  }
  const CELL = [];
  function live(b, W, d, t, i) {
    const cx = Math.round(W / 2), top = G - d.h;
    d.prop(b, cx, t);
    if (d.win) stick(b, '#a27733', p => flag(p, cx, top + 1, t));
    if (d.ribbon) stick(b, '#8f6fb0', p => p.rect(cx, top - 13, 1, 14, '#8b6b52').line(cx - 2, top - 15, cx - 7, top - 4, '#b99ae8', 4).line(cx + 3, top - 15, cx + 8, top - 4, '#b99ae8', 4).disc(cx + 0.5, top - 20, 7, '#d9c3f5').disc(cx + 0.5, top - 20, 4.4, '#ffffff').rect(cx, top - 22, 1, 5, '#b99ae8').rect(cx - 2, top - 20, 5, 1, '#b99ae8'));
    /* the capybara walks through all the meadows, one after the other */
    const all = CELL.reduce((s, c) => s + c.w, 0), before = CELL.slice(0, i).reduce((s, c) => s + c.w, 0), x = Math.round((t * 17) % (all + 60) - 50) - before;
    if (x > -46 && x < W + 2) b.blit(KIT.capy({ mode: 'walk', ph: t * 8.5, fruit: 1 }), x, 91);
  }
  document.querySelectorAll('canvas[data-peak]').forEach((c, i) => {
    const d = HILL[c.dataset.peak], cell = CELL[i] = { w: 0 }; let W = 0, still0, b;
    const size = () => { const px = c.parentElement.clientWidth, s = px < 380 ? 2 : 3, w = Math.ceil(px / s); if (w === W) return; W = cell.w = w; still0 = base(W, d); b = new Buf(W, H); c.style.width = W * s + 'px'; c.style.height = H * s + 'px'; draw(4); };
    const draw = t => { b.copy(still0); live(b, W, d, t, i); b.to(c); };
    size(); addEventListener('resize', size);
    loop(c, 20, draw);
  });
})();
