/* Drawing kit shared by the pages: outlined shapes, fading, people, chicks and small props. */
(function () {
  const { Buf } = PX;
  const sheet = (w, h, line, fn) => { const s = new Buf(w, h); fn(s); return line ? s.volume().outline(line) : s; };
  /* the same, straight onto b. The sheets are used again and again */
  const pool = new Map();
  const stick = (b, line, fn) => {
    const k = b.w * 65536 + b.h; let free = pool.get(k); if (!free) { if (pool.size > 12) pool.clear(); pool.set(k, free = []); }
    const s = free.pop() || new Buf(b.w, b.h); fn(s); if (line) s.volume().outline(line);
    b.blit(s, 0, 0); s.wipe(); free.push(s); return b;
  };

  /* paste b, mixed towards the colour [r, g, b] in "to". k = 1 is full colour */
  function paste(world, b, ox, oy, k, to) {
    ox = Math.round(ox); oy = Math.round(oy);
    if (k > 0.98) return world.blit(b, ox, oy);
    world.full();
    for (let y = b.y0; y <= b.y1; y++) for (let x = b.x0; x <= b.x1; x++) {
      const v = b.d[y * b.w + x], X = ox + x, Y = oy + y;
      if (!(v >>> 24) || X < 0 || Y < 0 || X >= world.w || Y >= world.h) continue;
      const f = (c, t) => Math.round(c * k + t * (1 - k));
      world.d[Y * world.w + X] = ((255 << 24) | (f((v >> 16) & 255, to[2]) << 16) | (f((v >> 8) & 255, to[1]) << 8) | f(v & 255, to[0])) >>> 0;
    }
    return world;
  }

  const cloud = (b, x, y, w) => b.rect(x + 3, y, w - 8, 2, '#ffffff').rect(x, y + 2, w, 2, '#ffffff').rect(x + 6, y - 2, Math.round(w * 0.35), 2, '#ffffff');

  /* a person in profile, walking right. y is the ground, ph the phase of the step */
  function joints(x, y, ph, s) {
    const hip = [x, y - 17 * s], neck = [x + s, y - 29 * s], leg = p => {
      const a = Math.sin(p) * 0.55, b = a - Math.max(0, Math.cos(p)) * 0.8, k = [hip[0] + Math.sin(a) * 8.5 * s, hip[1] + Math.cos(a) * 8.5 * s];
      return [hip, k, [k[0] + Math.sin(b) * 8 * s, k[1] + Math.cos(b) * 8 * s]];
    }, arm = p => {
      const a = Math.sin(p) * 0.5, b = a + 0.5, k = [neck[0] + Math.sin(a) * 6 * s, neck[1] + 1 + Math.cos(a) * 6 * s];
      return [[neck[0], neck[1] + 1], k, [k[0] + Math.sin(b) * 5.5 * s, k[1] + Math.cos(b) * 5.5 * s]];
    };
    return { hip, neck, head: [x + 1.5 * s, y - 35 * s], far: leg(ph + Math.PI), near: leg(ph), farArm: arm(ph), nearArm: arm(ph + Math.PI) };
  }
  const chain = (p, c, t, pts) => { for (let i = 1; i < pts.length; i++) p.line(...pts[i - 1], ...pts[i], c, t); };
  function person(p, x, y, ph, c) {
    const j = joints(x, y, ph, 1);
    chain(p, c.shirt2, 3, j.farArm.slice(0, 2)); chain(p, c.skin2, 2.4, j.farArm.slice(1));
    chain(p, c.leg2, 4, j.far); p.rect(j.far[2][0] - 2, j.far[2][1], 5, 2, c.shoe);
    chain(p, c.leg, 4, j.near); p.rect(j.near[2][0] - 2, j.near[2][1], 5, 2, c.shoe);
    p.rect(x - 4, y - 30, 9, 14, c.shirt).rect(x - 4, y - 30, 2, 14, c.shirt2);
    if (c.skirt) for (let i = 0; i < 9; i++) p.rect(x - 4 - i / 3, y - 18 + i, 9 + i * 0.7, 1, c.leg);
    chain(p, c.shirt3 || c.shirt2, 3, j.nearArm.slice(0, 2)); chain(p, c.skin, 2.4, j.nearArm.slice(1));
    p.rect(x - 1, y - 32, 4, 3, c.skin2).ell(j.head[0], j.head[1], 4.6, 4.8, c.skin).set(j.head[0] + 2, j.head[1], '#4a3b4d');
    c.hair(p, j.head[0], j.head[1]);
  }
  function bones(p, x, y, ph, s, c, dot) {
    const j = joints(x, y, ph, s);
    [j.far, j.near, j.farArm, j.nearArm, [j.hip, j.neck]].forEach(l => chain(p, c, 1, l));
    p.disc(j.head[0], j.head[1], 2.6 * s + 0.4, c);
    [j.hip, j.neck, j.far[1], j.near[1], j.far[2], j.near[2], j.farArm[2], j.nearArm[2]].forEach(q => p.set(q[0], q[1], dot));
  }

  /* eggs and chicks. y is the ground */
  const TINT = {
    yellow: ['#ffdc73', '#ffefb5', '#f2c04c'], peach: ['#ffc3a6', '#ffdfcf', '#f0a083'], mint: ['#b2e3c0', '#d8f3df', '#8bcba0'],
    blue: ['#b3cff7', '#d9e8fd', '#8db0e8'], lilac: ['#d9c3f5', '#eee2fd', '#bd9fe6'], white: ['#fffaf0', '#ffffff', '#ecdcc4']
  };
  function egg(p, x, y, r, t) {
    const c = TINT[t], h = r * 1.28;
    for (let j = 0; j <= h * 2; j++) { const v = j / h - 1, w = Math.sqrt(Math.max(0, 1 - v * v)) * (1 + v * 0.14) * r; for (let i = Math.round(-w); i < w; i++) p.set(x + i, y - h * 2 + j, Math.hypot(i / r + 0.35, v + 0.45) > 1.15 ? c[2] : c[0]); }
    return p.ell(x - r * 0.35, y - h * 1.45, r * 0.22, r * 0.32, c[1]);
  }
  function chick(p, x, y, t, o = {}) {
    const c = TINT[t], f = o.back ? null : '#5a4334', d = o.look || 0;
    if (!o.sit) p.rect(x - 4, y - 2, 2, 2, '#f09a5b').rect(x + 2, y - 2, 2, 2, '#f09a5b');
    p.ell(x, y - 8, 8, 6.6, c[0]).ell(x, y - 15, 6.4, 6, c[0]).ell(x - 2.4, y - 16.5, 2.6, 2.6, c[1]).ell(x + 4, y - 6.5, 3, 3.6, c[2]).ell(x, y - 7.5, 5, 4.6, c[0]);
    const up = o.wave ? 5 : 0;
    p.ell(x - 7.5, y - 9 - (o.wave === 2 ? 5 : 0), 2, 3.4, c[2]).ell(x + 7.5, y - 9 - up, 2, 3.4, c[2]);
    p.rect(x - 1, y - 23, 1, 2, c[2]).rect(x + 1, y - 22, 1, 1, c[2]);
    if (f) p.rect(x - 3 + d, y - 17, 1, 2, f).rect(x + 2 + d, y - 17, 1, 2, f).rect(x - 1 + d, y - 15, 2, 2, '#f09a5b');
    return p;
  }
  const shell = (p, x, y, r) => { for (let i = -r; i < r; i++) { const h = Math.round(Math.sqrt(r * r - i * i) * 0.8), z = Math.abs(i % 4) < 2 ? 2 : 0; p.rect(x + i, y - r * 0.8 - z, 1, h + z, i < -1 ? '#ffffff' : i > r * 0.4 ? '#ecdcc4' : '#fffaf0'); } return p; };
  /* the capybara. Faces right on a 44 x 34 sheet with the ground at y = 32 */
  const FUR = ['#dcae80', '#c28c5e', '#a06f49', '#7c5039'];
  const SKIN = { F: FUR[1], L: FUR[0], p: '#eab09a', d: '#a9614c' }, EAR = ['.LFF.', 'LFpFF', 'LpddF', 'FpddF', 'FFdFF', 'FFFFF', '.FFFF'];
  const PEEL = { h: '#ffd27a', o: '#fb9a2c', d: '#e87a17', s: '#c95f12', b: '#6b4526', g: '#6fae4e', G: '#4c8a3a' }, ORANGE = ['...bgg.', '...bGGg', '.ooooo.', 'ohhoood', 'ohhoood', 'ooooodd', 'oooodds', '.oddss.'];
  function capy(o = {}) {
    const b = new Buf(44, 34), ph = o.ph || 0, low = o.mode === 'loaf' || o.mode === 'sleep', dy = low ? 5 : o.mode === 'walk' ? Math.round(Math.abs(Math.sin(ph)) * 0.8) * -1 : 0;
    const leg = (x, k, c) => { const s = o.mode === 'walk' ? Math.sin(ph + k) * 2.4 : 0, up = o.mode === 'walk' ? Math.max(0, Math.cos(ph + k)) * 1.8 : 0; b.rect(x + s, 24, 4, 8 - up, c).rect(x + s, 31 - up, 5, 1, FUR[3]); };
    if (!low) { leg(11, 2.2, FUR[2]); leg(25, 5.2, FUR[2]); }
    b.ell(16.5, 20 + dy, 13.5, 8.2, FUR[1]).ell(24, 18 + dy, 8, 7.4, FUR[1]);
    b.ell(15, 16.4 + dy, 10.5, 3.6, FUR[0]);
    b.fill((x, y) => (b.get(x, y) >>> 24 && y > 24 + dy && x < 31 ? FUR[2] : null));
    [[9, 19], [14, 21], [19, 18], [12, 23], [22, 22], [6, 21]].forEach(([x, y]) => b.rect(x, y + dy, 2, 1, FUR[2]));
    if (!low) { leg(8, 0, FUR[1]); leg(21, 3.1, FUR[1]); } else b.rect(24, 30, 8, 2, FUR[2]).rect(8, 30, 6, 2, FUR[2]);
    if (o.scarf) b.rect(22, 18 + dy, 7, 5, '#d9685c').rect(22, 20 + dy, 7, 1, '#f3d9b8').rect(21, 22 + dy, 4, 6, '#d9685c').rect(21, 25 + dy, 4, 1, '#f3d9b8');
    b.sprite(EAR, SKIN, 23, 4 + dy);
    b.ell(31, 13.6 + dy, 7.4, 6.4, FUR[1]).ell(36, 14.6 + dy, 5.6, 5, FUR[1]).ell(31, 10 + dy, 5.5, 2.4, FUR[0]);
    b.fill((x, y) => (b.get(x, y) >>> 24 && x > 38 && y < 17 + dy ? FUR[3] : null)); b.rect(36, 17 + dy, 4, 1, FUR[3]).rect(30, 15 + dy, 2, 1, '#e39a7d');
    if (o.mode === 'sleep' || o.blink) b.rect(31, 12 + dy, 3, 1, '#4a2d24'); else b.rect(32, 10 + dy, 2, 3, '#4a2d24').set(32, 10 + dy, '#fff6e2');
    if (o.fruit) {
      /* an orange with a stem and a leaf. Where it touches the head and the ear it has its own dark edge */
      const y = Math.max(0, dy); [[29, 3, 1, 4], [30, 7, 1, 1], [36, 7, 1, 1], [37, 3, 1, 4], [31, 8, 5, 1]].forEach(([l, t, w, h]) => { for (let j = t; j < t + h; j++) for (let i = l; i < l + w; i++) if (b.get(i, j + y) >>> 24) b.set(i, j + y, '#94592f'); });
      b.sprite(ORANGE, PEEL, 30, y);
    }
    if (o.mode === 'swim') for (let y = 21; y < 34; y++) b.d.fill(0, y * 44, y * 44 + 44);
    b.outline('#5b3a2c');
    return o.left ? b.flip() : b;
  }
  /* the same animal, small enough for a map */
  function mini(o = {}) {
    const b = new Buf(26, 20), s = o.walk ? Math.round(Math.sin(o.ph) * 1.4) : 0;
    b.rect(5 + s, 14, 2, 4, FUR[2]).rect(14 - s, 14, 2, 4, FUR[2]).ell(10, 11.5, 8, 4.8, FUR[1]).ell(9, 9.4, 6, 2, FUR[0]).rect(3 - s, 14, 2, 4, FUR[1]).rect(12 + s, 14, 2, 4, FUR[1]).ell(18, 8, 4.6, 4, FUR[1]).ell(21, 8.6, 3, 3, FUR[1]).rect(23, 7, 1, 3, FUR[3]).rect(15, 3, 2, 2, FUR[2]).rect(18, 6, 1, 2, '#4a2d24');
    b.outline('#5b3a2c');
    return o.left ? b.flip() : b;
  }

  /* walks from a to z and back, and rests at both ends. y is the ground */
  function stroll(b, t, a, z, y, o = {}) {
    const v = o.speed || 14, rest = 4, d = (z - a) / v, u = t % (2 * (d + rest)), back = u >= d + rest, q = back ? u - d - rest : u, go = q < d, x = back ? (go ? z - q * v : a) : go ? a + q * v : z;
    return b.blit(capy({ mode: go ? 'walk' : 'loaf', ph: t * 7.5, left: back, fruit: o.fruit, blink: t % 3 < 0.2 }), Math.round(x) - 22, y - 32);
  }
  const laptop = (p, x, y, c, lit) => p.rect(x, y - 11, 16, 10, c).rect(x + 1, y - 10, 14, 8, lit || '#f4f8ff').rect(x - 1, y - 1, 18, 2, '#cfd4e8');

  window.KIT = { sheet, stick, paste, cloud, person, bones, egg, chick, shell, laptop, capy, stroll, mini, TINT };
})();
