/* One Sunday at The Egg Club, in four panels. Somebody has an idea in the morning, chicks ride home in the evening. */
(function () {
  const { Buf, hash, loop } = PX, { stick, egg, chick, shell, laptop } = KIT;
  const L = '#7d5638', H = 84, WALL = '#fff4d0', FLOOR = '#f6dca6', SKIRT = '#e8c582';
  const room = (b, w = WALL) => b.rect(0, 0, b.w, H, w).rect(0, 62, b.w, H - 62, FLOOR).rect(0, 62, b.w, 1, SKIRT);
  const bulb = (p, x, y) => p.disc(x, y, 4.6, '#ffe27a').disc(x - 1.4, y - 1.4, 1.6, '#fff8d8').rect(x - 2, y + 4, 4, 3, '#c9cfe4');
  const window_ = (b, x, y, w, h, c) => stick(b, L, p => p.rect(x, y, w, h, '#ffffff').rect(x + 2, y + 2, w - 4, h - 4, c).rect(x + w / 2 - 1, y, 2, h, '#ffffff').rect(x, y + h / 2 - 1, w, 2, '#ffffff'));

  const PANEL = {
    /* 11:00 */
    pitch(b, t) {
      room(b, '#fdeedd');
      stick(b, L, p => p.fill((x, y) => (Math.hypot((x - 68) / 25, (y - 20) / 15) < 1 || (x > 48 && x < 58 && y > 28 && y - 28 < (58 - x) * 1.1) ? '#ffffff' : null)));
      stick(b, '#c99a43', p => bulb(p, 68, 18 + Math.sin(t * 2)));
      for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28 + 0.5; if (Math.floor(t * 3 + i) % 3) b.line(68 + Math.cos(a) * 9, 19 + Math.sin(a) * 8, 68 + Math.cos(a) * 11.5, 19 + Math.sin(a) * 10, '#f2c04c'); }
      stick(b, L, p => p.rect(24, 62, 26, 12, '#f4c79e').rect(24, 66, 26, 1, '#dba878'));
      stick(b, L, p => { chick(p, 37, 62, 'yellow', { wave: 1, look: 1 }); shell(p, 37, 45, 6); });
      [[62, 78, 'mint'], [78, 80, 'lilac'], [94, 78, 'white'], [12, 80, 'peach']].forEach(([x, y, c]) => stick(b, L, p => egg(p, x, y, 6.5, c)));
    },
    /* 12:00, wide */
    build(b, t) {
      room(b, '#e9f3e2'); window_(b, 12, 8, 34, 24, '#cfe7fb'); window_(b, 166, 8, 34, 24, '#cfe7fb');
      stick(b, L, p => p.disc(106, 18, 10, '#ffffff')); b.line(106, 18, 106 + Math.sin(t) * 7, 18 - Math.cos(t) * 7, L).line(106, 18, 106 + Math.sin(t / 6) * 4, 18 - Math.cos(t / 6) * 4, '#ee7f6d');
      const who = [[26, 'yellow'], [62, 'lilac'], [106, 'white'], [142, 'mint']], y = 62;
      who.forEach(([x, c], i) => stick(b, L, p => chick(p, x, y + 4 + (Math.floor(t * 4 + i) % 2), c, { sit: 1, look: i % 2 ? 1 : -1 })));
      stick(b, L, p => p.rect(6, 62, 200, 6, '#f4c79e').rect(6, 66, 200, 2, '#dba878').rect(14, 68, 5, 16, '#dba878').rect(104, 68, 5, 16, '#dba878').rect(192, 68, 5, 16, '#dba878'));
      ['#8fb4ee', '#f7a79a', '#c4aef0', '#8fd0b0'].forEach((c, i) => stick(b, L, p => laptop(p, who[i][0] + 9, 61, c)));
      who.forEach(([x], i) => { for (let j = 0; j < 3; j++) b.rect(x + 11, 53 + j * 2, 3 + Math.floor(hash(i, j, Math.floor(t * 2)) * 8), 1, ['#8fb4ee', '#f0826f', '#7cc48a'][j]); });
      const a = Math.sin(t * 1.6) * 0.5, e = [178 + Math.sin(a) * 14, 46 - Math.cos(a) * 12], g = [e[0] + Math.cos(a) * 13, e[1] + 8 + Math.sin(a) * 5];
      stick(b, L, p => p.rect(171, 56, 14, 6, '#c9cfe4').line(178, 56, ...e, '#f7a79a', 4).line(...e, ...g, '#f7a79a', 3).disc(...e, 2.6, '#ffffff').rect(g[0] - 3, g[1], 2, 4, '#c9cfe4').rect(g[0] + 2, g[1], 2, 4, '#c9cfe4'));
      stick(b, L, p => { p.rect(194, 57, 5, 5, '#ffe27a').rect(196, 52, 5, 5, '#a9c6f2'); });
      [[84, 40], [124, 38]].forEach(([x, y2], i) => { const o = Math.round((t * 6 + i * 9) % 18); b.rect(x, y2 - o / 2, 1, 1, '#7cc48a').rect(x - 1, y2 + 1 - o / 2, 3, 1, '#7cc48a').rect(x, y2 + 2 - o / 2, 1, 1, '#7cc48a'); });
    },
    /* 17:30, wide */
    show(b, t) {
      room(b, '#efe6fb'); b.rect(0, 58, b.w, 26, '#dccdf3').rect(0, 58, b.w, 1, '#c4aee8');
      stick(b, '#7a66ad', p => p.rect(74, 5, 94, 46, '#ffffff').rect(74, 5, 94, 2, '#c4aee8'));
      const grow = Math.min(1, 0.3 + (t * 0.3) % 1.9);
      [9, 13, 11, 20, 26, 33].forEach((h, i) => b.rect(84 + i * 12, 46 - Math.round(h * Math.min(1, grow * 1.6)), 8, Math.round(h * Math.min(1, grow * 1.6)), ['#f7a79a', '#ffd98a', '#8fd0b0', '#8fb4ee', '#c4aef0', '#f28b98'][i])); b.rect(80, 46, 82, 1, '#7a66ad');
      stick(b, L, p => p.rect(28, 54, 36, 8, '#f4c79e').rect(28, 57, 36, 1, '#dba878'));
      stick(b, L, p => chick(p, 46, 54, 'yellow', { wave: 1, look: 2 })); b.line(55, 42, 78, 32, L);
      const row = (y, x0, n, set) => { for (let i = 0; i < n; i++) stick(b, L, p => chick(p, x0 + i * 25, y - (Math.floor(t * 3 + i * 1.7) % 4 === 0 ? 2 : 0), set[i % set.length], { back: 1, sit: 1 })); };
      row(76, 24, 8, ['mint', 'peach', 'white', 'blue', 'lilac']); row(92, 12, 9, ['white', 'lilac', 'yellow', 'mint', 'peach', 'blue']);
      if (grow > 0.7) for (let i = 0; i < 26; i++) b.rect(hash(i, 1) * b.w, (hash(i, 2) * 40 + t * 14 * (0.5 + hash(i, 3))) % 56, 2, 1, ['#f28b98', '#ffd36b', '#7cc48a', '#8fb4ee'][i % 4]);
    },
    /* 18:30 */
    bye(b, t) {
      b.fill((x, y) => ['#cfc6f3', '#ddcdf2', '#ecd3ea', '#f9d9d9', '#fde3c8'][Math.min(4, Math.floor((y + PX.bayer(x, y) * 10) / 13))]);
      b.disc(80, 18, 8, '#fff7dc').disc(76, 16, 7, '#cfc6f3');
      [[16, 10], [38, 18], [56, 7], [97, 34]].forEach(([x, y], i) => { if (Math.floor(t * 2 + i) % 4) b.rect(x, y, 1, 1, '#ffffff').rect(x - 1, y, 3, 1, '#ffffff').rect(x, y - 1, 1, 3, '#ffffff'); });
      b.fill((x, y) => (y > 66 - Math.sin((x + 10) / 38) * 5 ? '#b9ddb0' : null));
      stick(b, L, p => { p.rect(8, 36, 34, 30, '#fbe0c8').rect(8, 36, 4, 30, '#fff0e0'); for (let i = 0; i < 9; i++) p.rect(4 + i * 2, 35 - i, 42 - i * 4, 1, '#ee9a86'); p.rect(21, 50, 9, 16, '#c98f73'); });
      b.rect(14, 42, 6, 6, '#d9b9a6').rect(31, 42, 6, 6, '#d9b9a6');
      const x = Math.round(46 + (t * 5 + 56) % 76);
      stick(b, L, p => chick(p, x - 6, 77 + (Math.floor(t * 4) % 2), 'blue', { look: 2, wave: 2 }));
      /* two of them get a ride home */
      const step = Math.round(Math.abs(Math.sin(t * 5)) * 0.8); b.blit(KIT.capy({ mode: 'walk', ph: t * 5, fruit: 0 }), x + 2, 47); stick(b, L, p => { chick(p, x + 11, 62 - step, 'yellow', { sit: 1, look: 1 }); }); stick(b, L, p => { chick(p, x + 24, 61 - step, 'peach', { sit: 1, look: 1, wave: 1 }); });
    }
  };
  document.querySelectorAll('canvas[data-panel]').forEach(c => { const b = new Buf(c.width, H); loop(c, 15, t => { PANEL[c.dataset.panel](b.clear(), t); b.to(c); }); });
})();
