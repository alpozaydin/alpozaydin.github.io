/* Four small scenes: a talk, a rover, a marble school and a chapel by the river. */
(function () {
  const { Buf, noise, hash, loop } = PX, { stick, sheet, capy, cloud } = KIT, H = 58;
  const tree = (b, x, y, r, t) => stick(b, '#4c6340', p => { p.rect(x - 1, y - r, 3, r + 1, '#8f6650').disc(x, y - r * 1.7, r, t[1]).disc(x - r * 0.7, y - r * 1.2, r * 0.7, t[1]).disc(x + r * 0.7, y - r * 1.2, r * 0.7, t[1]); p.disc(x - r * 0.3, y - r * 2, r * 0.45, t[0]).disc(x + r * 0.6, y - r, r * 0.4, t[2]); });

  /* every scene has a still part, drawn once per width, and a moving part */
  const SCENE = {
    talk: {
      still(b, W, cx) {
        b.rect(0, 0, W, H, '#cfdbe3').rect(0, 48, W, 10, '#b98f6d').rect(0, 48, W, 1, '#dcb794');
        for (let x = cx % 16; x < W; x += 16) b.rect(x, 0, 1, 48, '#c3d1da');
        stick(b, '#4d5f78', p => p.rect(cx - 54, 4, 62, 38, '#8fa5bb').rect(cx - 52, 6, 58, 34, '#fffdf6'));
      },
      live(b, W, cx, t) {
        /* the slide: a pair of lungs, one part lit at a time */
        const on = Math.floor(t / 1.6) % 4, x0 = cx - 38, C = ['#e58a78', '#eeb342', '#7fb58f', '#7a9fd0'], part = (i, c) => (i === on ? C[i] : c);
        stick(b, '#6b7c98', p => {
          p.rect(x0 - 1, 9, 2, 9, '#b9c8da');
          [[-1, 0], [1, 1]].forEach(([d, s]) => p.fill((x, y) => { const u = (x + 0.5 - x0 - d * 7.5) / 6, v = (y + 0.5 - 24) / 11; return u * u + v * v < 1 && (x + 0.5 - x0) * d > 1.6 + Math.max(0, v) * 1.5 ? (y < 24 ? part(s * 2, '#c9d7e6') : part(s * 2 + 1, '#b3c5da')) : null; }));
        });
        for (let i = 0; i < 4; i++) b.rect(cx - 18, 12 + i * 6, 3, 3, C[i]).rect(cx - 13, 13 + i * 6, i === on ? 14 : 9, 1, i === on ? '#4d5f78' : '#b9c8da');
        b.blit(capy({ mode: 'stand', left: true, fruit: 1, blink: t % 3 < 0.2 }), cx + 13, 16 - (Math.floor(t * 2.2) % 4 === 0 ? 1 : 0));
        stick(b, '#5a3b2c', p => p.rect(cx + 12, 38, 18, 3, '#d9a777').rect(cx + 14, 41, 14, 9, '#b97f56').rect(cx + 14, 41, 3, 9, '#cd9468')); b.line(cx + 16, 37, cx + 14, 31, '#4d5f78').rect(cx + 13, 30, 2, 2, '#4d5f78');
        const HAIR = ['#5a4334', '#c98d58', '#3f3340', '#d9b36a', '#8a5a44', '#b9b3b5'];
        for (let i = 0, x = cx % 13 - 6; x < W + 8; x += 13, i++) { const y = 58 - (Math.floor(t * 1.5 + i * 2.7) % 5 === 0 ? 1 : 0); stick(b, '#43332d', p => p.ell(x, y, 5, 5.4, HAIR[i % 6])); }
      }
    },
    moon: {
      still(b, W, cx) {
        b.rect(0, 0, W, H, '#5d6890'); for (let i = 0; i < W * 0.3; i++) b.set(hash(i, 3) * W, hash(i, 5) * 32, i % 3 ? '#a9b2d2' : '#fff6e2');
        const ex = W - 26; b.disc(ex, 14, 9, '#8fb8d6').disc(ex - 2.5, 11, 3, '#b9d6a8').disc(ex + 3, 17, 2.6, '#b9d6a8').fill((x, y) => (Math.hypot(x - ex, y - 14) < 9.2 && Math.hypot(x - ex + 4, y - 11) > 9.5 ? '#6b8db3' : null));
        b.fill((x, y) => { const g = 35 + noise(x * 0.05, 2) * 5; return y > g ? (y < g + 1.2 ? '#fffaf0' : noise(x * 0.12, y * 0.3, 4) > 0.62 ? '#cdcad6' : '#dedbe2') : null; });
        [[0.12, 53, 7], [0.55, 55, 9], [0.86, 51, 6]].forEach(([u, y, r]) => b.ell(u * W, y, r, 2, '#b3b0c4').ell(u * W, y + 0.8, r - 1, 1.4, '#f3f0f2'));
        [[0.3, 46, 4], [0.5, 44, 3], [0.62, 50, 6], [0.76, 45, 4], [0.92, 48, 5]].forEach(([u, y, r]) => { b.ell(u * W + r * 0.7, y + r * 0.7, r * 1.2, r * 0.3, '#a9a6bd'); stick(b, '#6d6a86', p => p.ell(u * W, y, r, r * 0.8, '#b9b6c9').ell(u * W - r * 0.3, y - r * 0.25, r * 0.55, r * 0.4, '#f0eef2')); });
      },
      live(b, W, cx, t) {
        /* what the camera sees gets a colour for its distance */
        const x = Math.round(W * 0.1 + (Math.sin(t * 0.22 - 1.2) * 0.5 + 0.5) * W * 0.34), px = x + 27, py = 25, far = Math.min(70, W * 0.5), D = ['#ffe49a', '#ffc98c', '#f7a592', '#dd8fb0', '#b487c6', '#8c86cf', '#6f86cc'].map(c => PX.pack(c));
        for (let Y = 30; Y < H; Y++) for (let X = px; X < Math.min(W, px + far); X++) { const d = X - px, m = py + 4 + d * 0.3; if (Math.abs(Y - m) > d * 0.34 || Y < 36 + noise(X * 0.05, 2) * 5 || Math.hypot(d, Y - 40) > far) continue; const v = b.get(X, Y), l = ((v & 255) + ((v >> 8) & 255)) / 440, c = D[Math.min(6, Math.floor(Math.hypot(d, Y - 40) / far * 7))], f = s => Math.min(255, Math.round(((c >> s) & 255) * (0.35 + l * 0.65))); b.d[Y * W + X] = ((255 << 24) | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0; }
        const j = Math.floor(t * 5) % 2; b.ell(x + 13, 51, 16, 1.6, '#a9a6bd');
        stick(b, '#3f4668', p => { [5, 13, 21].forEach((q, i) => p.disc(x + q, 47.5, 3.6, '#7f8ab4').disc(x + q, 47.5, 1.4, '#e9ecf6').set(x + q + (j ? 2 : -3), 47, '#5a6590')); p.rect(x + 2, 38, 23, 6, '#fffaf0').rect(x + 2, 42, 23, 2, '#d6d8e6').rect(x, 35, 27, 3, '#6f94c4').rect(x, 35, 27, 1, '#a3bfe0').rect(x + 20, 26, 2, 9, '#c3c8da').rect(x + 17, 21, 9, 6, '#e58a78').rect(x + 24, 23, 3, 3, '#3f4668').rect(x + 5, 27, 1, 8, '#c3c8da').rect(x + 4, 26, 3, 2, '#eeb342'); });
      }
    },
    harvard: {
      still(b, W, cx) {
        b.rect(0, 0, W, H, '#f0d3c2'); cloud(b, cx - 56, 9, 26); cloud(b, cx + 34, 6, 22);
        b.fill((x, y) => (y > 38 - noise(x * 0.07, 6) * 12 && y < 46 ? '#b9b483' : null));
        const w = ['#ffffff', '#f6efe2', '#cfc5bb'];
        stick(b, '#6d5a55', p => {
          p.rect(cx - 50, 21, 100, 24, w[1]).rect(cx - 50, 19, 100, 2, w[0]).rect(cx - 50, 23, 100, 1, w[2]).rect(cx - 50, 43, 100, 2, w[2]);
          [-46, -39, -32, 30, 37, 44].forEach(d => p.rect(cx + d, 26, 3, 6, '#7f93a8').rect(cx + d, 26, 1, 6, '#adbecb').rect(cx + d, 35, 3, 6, '#7f93a8').rect(cx + d, 35, 1, 6, '#adbecb'));
          p.rect(cx - 25, 11, 50, 34, w[1]).rect(cx - 25, 10, 50, 2, w[0]).rect(cx - 27, 14, 54, 4, w[0]).rect(cx - 27, 17, 54, 1, w[2]);
          p.rect(cx - 24, 18, 48, 25, '#a98f86').rect(cx - 24, 18, 48, 3, '#8d746d').rect(cx - 4, 27, 8, 16, '#8c3b3b').rect(cx - 1, 27, 1, 16, '#6d2c2e').rect(cx - 5, 25, 10, 2, w[0]);
          [-10, 8].forEach(d => p.rect(cx + d, 21, 3, 15, '#a83f3f').rect(cx + d, 21, 1, 15, '#c25b54'));
          for (let i = 0; i < 6; i++) { const x = cx - 24 + i * 9; p.rect(x, 18, 4, 26, w[1]).rect(x, 18, 1, 26, w[0]).rect(x + 3, 18, 1, 26, w[2]).rect(x - 1, 18, 6, 1, w[0]).rect(x - 1, 43, 6, 1, w[0]); }
          for (let i = 0; i < 3; i++) p.rect(cx - 28 - i * 2, 44 + i * 2, 56 + i * 4, 2, i % 2 ? w[2] : w[0]);
        });
        b.fill((x, y) => (y < 48 || (Math.abs(x - cx) < 7 + (y - 48) * 1.6) ? (y > 49 && y >= 48 ? '#ecdcc0' : null) : hash(x, y, 2) > 0.93 ? '#8fae69' : y === 48 ? '#c6d69a' : '#aec583'));
        tree(b, cx - 56, 51, 8, ['#efb77c', '#d98f5c', '#b56d47']); tree(b, cx + 57, 51, 8, ['#c9d68e', '#9db56d', '#6f9058']);
      },
      live(b, W, cx, t) {
        b.rect(cx, 1, 1, 8, '#7a5a45'); for (let i = 0; i < 9; i++) b.rect(cx + 1 + i, 2 + Math.round(Math.sin(t * 4 - i * 0.7) * 0.6), 1, 4, i < 7 ? '#a83f3f' : '#8c3434');
        for (let i = 0; i < 9; i++) { const u = (t * 0.13 + hash(i, 1)) % 1; b.rect(Math.round(cx - 64 + hash(i, 2) * 26 + u * 16 + Math.sin(t * 2 + i) * 2), Math.round(28 + u * 28), 2, 1, i % 2 ? '#d98f5c' : '#efb77c'); }
      }
    },
    cambridge: {
      still(b, W, cx) {
        b.rect(0, 0, W, H, '#d3dfc0'); cloud(b, cx - 60, 10, 24); cloud(b, cx + 42, 6, 26);
        b.fill((x, y) => (y > 36 - noise(x * 0.09, 3) * 10 && y < 46 ? '#a9bd86' : null));
        const s = ['#fdf0cc', '#ecd19a', '#bf9762'], g = '#5c7f96';
        tree(b, cx - 50, 45, 8, ['#c9d68e', '#9db56d', '#6f9058']); tree(b, cx + 58, 45, 8, ['#d9cf7e', '#b5b060', '#879050']);
        stick(b, '#6d5034', p => {
          p.rect(cx - 8, 19, 56, 25, s[1]).rect(cx - 8, 18, 56, 1, s[0]).rect(cx - 8, 21, 56, 1, s[2]); for (let x = cx - 7; x < cx + 48; x += 3) p.rect(x, 16, 1, 2, s[1]);
          for (let i = 0; i < 6; i++) { const x = cx - 3 + i * 9; p.rect(x, 25, 5, 15, g).rect(x + 1, 24, 3, 1, g).rect(x + 2, 25, 1, 15, s[0]).rect(x, 32, 5, 1, s[0]).rect(x + 6, 15, 2, 29, s[1]).rect(x + 6, 15, 1, 29, s[0]).rect(x + 6, 12, 1, 3, s[2]); }
          p.rect(cx - 32, 17, 24, 27, s[1]); for (let i = 0; i < 6; i++) p.rect(cx - 31 + i * 2, 16 - i, 22 - i * 4, 1, i % 2 ? s[1] : s[0]);
          p.fill((x, y) => { const e = y > 25 ? Math.abs(x + 0.5 - cx + 20) / 7.5 : Math.hypot((x + 0.5 - cx + 20) / 7.5, (y - 25) / 7); return y > 17 && y < 37 && e < 1 ? ((x + y) % 7 === 0 ? '#c9836f' : (x * 2 + y) % 9 === 0 ? '#e0bd6a' : g) : null; });
          [-24, -20, -16].forEach(d => p.rect(cx + d, 19, 1, 18, s[0])); p.rect(cx - 27, 29, 14, 1, s[0]).rect(cx - 22, 39, 4, 5, '#6d4a38');
          [-36, -10].forEach(d => { p.rect(cx + d, 9, 6, 35, s[1]).rect(cx + d, 9, 2, 35, s[0]).rect(cx + d + 5, 9, 1, 35, s[2]).ell(cx + d + 3, 9, 3, 3.6, s[0]).rect(cx + d + 2, 3, 1, 3, s[2]); [13, 22, 32].forEach(y => p.rect(cx + d - 1, y, 8, 1, s[0])); });
        });
        b.fill((x, y) => { const e = 46 + noise(x * 0.1, 3) * 2; return y < 44 ? null : y < e ? (hash(x, y) > 0.93 ? '#8fae69' : '#b7cd8a') : y < e + 1 ? '#7d8f62' : '#86b6b4'; });
      },
      live(b, W, cx, t) {
        for (let y = 49; y < H; y += 2) for (let i = 0; i < W / 16; i++) { const x = (hash(i, y) * W + t * (1.5 + hash(y, i))) % W; b.rect(x, y, 3, 1, i % 3 ? '#9ecac2' : '#cfe4d8'); }
        const x = Math.round((t * 6 + W * 0.2) % (W + 60) - 45), y = 52 + Math.round(Math.sin(t * 1.4) * 0.6), a = Math.sin(t * 1.1) * 3;
        b.line(x + 6 + a, y - 17, x + 2 - a, y + 3, '#7a5a45'); stick(b, '#4f3226', p => p.rect(x + 5, y - 6, 4, 6, '#4f6d8f').rect(x + 5, y - 11, 4, 5, '#fffaee').rect(x + 5, y - 15, 4, 4, '#eab78f').rect(x + 4, y - 16, 6, 1, '#d9b36a').rect(x + 5, y - 17, 4, 1, '#d9b36a').rect(x + 3 + a * 0.3, y - 10, 2, 1, '#eab78f').fill((X, Y) => (Y >= y - 1 && Y < y + 4 && X > x + (Y - y) * 1.3 && X < x + 38 - (Y - y) * 1.3 ? (Y < y ? '#d9a77a' : '#a86f4b') : null)));
        b.rect(x + 1, y + 4, 36, 1, '#cfe4d8');
      }
    }
  };

  document.querySelectorAll('canvas[data-scene]').forEach(c => {
    const s = SCENE[c.dataset.scene]; let W = 0, ground, b;
    const draw = t => { b.copy(ground); s.live(b, W, Math.round(W / 2), t); b.to(c); };
    const size = () => { const px = c.parentElement.clientWidth, k = px > 500 ? 4 : 3, w = Math.ceil(px / k); if (w === W) return; W = w; ground = new Buf(W, H); b = new Buf(W, H); s.still(ground, W, Math.round(W / 2)); c.style.width = W * k + 'px'; c.style.height = H * k + 'px'; draw(4); };
    size(); addEventListener('resize', size);
    loop(c, 20, draw);
  });
})();
