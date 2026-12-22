/* My room. Every object is a project. Pointing at an object or at its text fades the rest. */
(function () {
  const { Buf, loop } = PX, { sheet, stick, paste } = KIT;
  const W = 216, H = 148, F = 134, WALL = [247, 242, 254], cv = document.getElementById('room');
  const S = (line, fn) => sheet(W, H, line, fn);

  const back = new Buf(W, H);
  back.rect(0, F - 8, W, H - F + 8, '#e0d0f6').rect(0, F - 8, W, 2, '#ffffff').rect(0, F - 6, W, 1, '#c9b4ec');
  back.ell(104, 139, 74, 7, '#f9d9d4').ell(104, 138.4, 68, 5.4, '#fdebe6');
  stick(back, '#8d6a5c', p => p.rect(48, 88, 112, 5, '#f1cfae').rect(48, 91, 112, 2, '#ddb48f').rect(54, 93, 5, 43, '#e4be99').rect(149, 93, 5, 43, '#e4be99').rect(118, 93, 28, 14, '#e9c5a1').rect(130, 99, 5, 2, '#8d6a5c'));
  stick(back, '#7a66ad', p => p.rect(90, 104, 22, 4, '#c9b4ec').rect(99, 108, 4, 20, '#a98fdb').rect(92, 128, 18, 3, '#a98fdb').rect(88, 82, 26, 22, '#d9c8f5').rect(88, 82, 26, 3, '#ece2fc'));

  stick(back, '#5f8a5a', p => p.ell(62, 76, 5, 6, '#a9c795').ell(57, 80, 4, 4, '#8bb07c').ell(67, 80, 4, 4, '#8bb07c').ell(60, 74, 2.4, 3, '#c9deb0')); stick(back, '#8d6a5c', p => p.rect(57, 82, 11, 6, '#e2937f').rect(56, 81, 13, 2, '#eaa58f').rect(144, 81, 7, 7, '#fffaee').rect(151, 83, 2, 3, '#fffaee'));

  const NAMES = ['#f7a79a', '#ffd98a', '#8fd0b0', '#8fb4ee'];
  const OBJ = [
    { id: 'neatly', crop: [4, 60], hit: [[8, 58, 36, 76], [92, 54, 42, 34]], a: S('#6f59a8', p => {
      p.rect(11, 82, 30, 52, '#c4aef0').rect(37, 82, 4, 52, '#a98fdb').rect(11, 82, 30, 2, '#dccdf8');
      ['#f7a79a', '#ffd98a', '#8fd0b0', '#8fb4ee'].forEach((c, i) => p.rect(12 + i * 6, 70 + (i % 2) * 2, 9, 14, c).rect(12 + i * 6, 68 + (i % 2) * 2, 5, 2, c));
      p.rect(8, 82, 32, 15, '#dccdf8').rect(8, 95, 32, 2, '#b49be4').rect(19, 86, 10, 5, '#ffffff').rect(20, 92, 8, 2, '#6f59a8');
      [101, 118].forEach(y => p.rect(13, y, 23, 14, '#d3c1f6').rect(19, y + 3, 10, 4, '#ffffff').rect(20, y + 9, 8, 2, '#6f59a8'));
      p.rect(94, 57, 38, 25, '#cdd4ec').rect(96, 59, 34, 19, '#f6f8ff').rect(110, 82, 6, 4, '#b4bddd').rect(105, 86, 16, 2, '#cdd4ec').rect(96, 76, 34, 2, '#d3d7ec');
    }) },
    { id: 'ecg', crop: [142, 6], hit: [[128, 10, 78, 36]], a: S('#c77f86', p => {
      p.rect(130, 14, 74, 30, '#fffdfd'); for (let x = 134; x < 204; x += 5) p.rect(x, 14, 1, 30, '#fde2e2'); for (let y = 18; y < 44; y += 5) p.rect(130, y, 74, 1, '#fde2e2'); p.rect(158, 11, 18, 5, '#c4cbe4').rect(164, 9, 6, 3, '#c4cbe4');
    }) },
    { id: 'drone', crop: [52, 6], hit: [[44, 10, 62, 34]], fly: t => [Math.round(Math.sin(t * 0.6) * 9), Math.round(Math.sin(t * 1.7) * 3)], a: S('#5b6aa8', p => p.rect(56, 24, 37, 2, '#c9cfe4').rect(56, 21, 2, 4, '#c9cfe4').rect(91, 21, 2, 4, '#c9cfe4').rect(66, 21, 17, 9, '#8fb4ee').rect(66, 21, 17, 3, '#d5e5fb').rect(72, 30, 5, 4, '#cdd4ec').rect(73, 31, 3, 2, '#5b6aa8').rect(64, 30, 2, 6, '#c9cfe4').rect(83, 30, 2, 6, '#c9cfe4').rect(61, 35, 6, 1, '#c9cfe4').rect(82, 35, 6, 1, '#c9cfe4')) },
    { id: 'stereo', crop: [166, 68], hit: [[164, 72, 44, 62]], a: S('#4f7f68', p => {
      p.line(186, 92, 173, 133, '#a9dcc0', 2.4).line(186, 92, 199, 133, '#a9dcc0', 2.4).line(186, 92, 186, 133, '#8bcba8', 2.4).rect(182, 88, 8, 5, '#8bcba8');
      p.rect(168, 76, 36, 12, '#c9ecd8').rect(168, 85, 36, 3, '#a9dcc0').disc(176, 82, 5, '#ffffff').disc(176, 82, 3, '#6f8fd6').disc(196, 82, 5, '#ffffff').disc(196, 82, 3, '#6f8fd6').set(175, 80, '#ffffff').set(195, 80, '#ffffff').rect(184, 78, 4, 2, '#f0826f');
    }) },
  ];

  const items = OBJ.map(o => document.getElementById('p-' + o.id)), k = OBJ.map(() => 1);
  let spot = -1;
  const world = new Buf(W, H);
  const TRACE = [0, 0, 0, -1, -2, -1, 0, 0, 1, -10, 6, 1, 0, 0, -1, -3, -3, -1, 0, 0, 0, 0];
  const rotor = (b, x, y, t) => [57, 91].forEach((r, i) => { const w = [6, 3, 5, 2][(Math.floor(t * 14) + i) % 4]; b.rect(x + r - w, y + 20, w * 2 + 1, 1, '#8f9acb'); });
  loop(cv, 20, t => {
    world.copy(back);
    OBJ.forEach((o, i) => { const g = spot < 0 || spot === i ? 1 : 0.25; k[i] += (g - k[i]) * 0.23; const [x, y] = o.fly ? o.fly(t) : [0, 0]; paste(world, o.a, x, y, k[i], WALL); if (o.fly && k[i] > 0.6) { rotor(world, x, y, t); if (Math.floor(t * 2) % 2) world.rect(x + 83, y + 27, 2, 1, '#e2596a'); } });
    const on = i => k[i] > 0.6;
    /* the computer lists new names, and a file goes into the cabinet */
    if (on(0)) { const n = Math.floor(t * 0.35); NAMES.forEach((c, i) => { const j = n + i, w = 10 + (j * 7) % 12, u = i === 3 ? Math.min(1, (t * 0.35 % 1) * 2.4) : 1; world.rect(99, 61 + i * 4, 3, 3, NAMES[j % 4]).rect(104, 62 + i * 4, Math.round(w * u), 1, '#8a94b8'); });
      const u = (t * 0.35) % 1; if (u < 0.8) { const v = u / 0.8, x = 90 - v * 68, y = 60 - Math.sin(v * Math.PI) * 10 + v * 8; stick(world, '#6f59a8', p => p.rect(x, y, 8, 10, '#ffffff').rect(x + 2, y + 3, 4, 1, '#c4aef0').rect(x + 2, y + 5, 3, 1, '#c4aef0')); } }
    if (on(1)) { const head = Math.floor(t * 26) % 84; let y0 = 30; for (let x = 0; x < 70; x++) { const y = 31 + TRACE[x % TRACE.length]; if (Math.abs(x - head) > 5) world.line(131 + x, y0, 132 + x, y, '#e2596a'); y0 = y; } }
    if (on(3) && Math.floor(t) % 3 === 0) world.rect(184, 78, 4, 2, '#ffffff');
    KIT.stroll(world, t, 62, 146, 141, { fruit: 1 });
    world.to(cv);
  });

  const set = i => { spot = i; items.forEach((n, j) => n.classList.toggle('on', j === i)); };
  const at = e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; return OBJ.findIndex(o => o.hit.some(h => x >= h[0] && y >= h[1] && x < h[0] + h[2] && y < h[1] + h[3])); };
  cv.addEventListener('pointermove', e => { const i = at(e); cv.style.cursor = i < 0 ? '' : 'pointer'; if (i !== spot) set(i); });
  cv.addEventListener('pointerleave', () => set(-1));
  cv.addEventListener('click', e => { const i = at(e); if (i >= 0) { items[i].scrollIntoView({ block: 'center' }); set(i); } });
  items.forEach((n, i) => {
    n.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') set(i); }); n.addEventListener('pointerleave', () => set(-1));
    n.addEventListener('focusin', () => set(i)); n.addEventListener('focusout', () => set(-1));
    const c = document.createElement('canvas'), b = new Buf(44, 44), o = OBJ[i]; c.setAttribute('aria-hidden', 'true');
    b.blit(o.a, -o.crop[0], -o.crop[1]);
    if (o.id === 'ecg') { let y0 = 25; for (let x = 0; x < 44; x++) { const y = 25 + TRACE[x % TRACE.length]; b.line(x, y0, x + 1, y, '#e2596a'); y0 = y; } }
    if (o.fly) rotor(b, -o.crop[0], -o.crop[1], 0);
    b.to(c); n.prepend(c);
  });
})();
