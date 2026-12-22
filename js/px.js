/* Tiny pixel engine. No dependencies. Colours are '#rrggbb' strings, packed once and cached.
   Every buffer remembers the box that was drawn in, so small shapes stay cheap on big sheets. */
(function () {
  const cache = new Map();
  function pack(c, a = 255) {
    if (typeof c === 'number') return c;
    let v = a === 255 ? cache.get(c) : undefined;
    if (v === undefined) {
      const n = parseInt(c.slice(1), 16);
      v = ((a << 24) | ((n & 255) << 16) | (((n >> 8) & 255) << 8) | (n >> 16)) >>> 0;
      if (a === 255) cache.set(c, v);
    }
    return v;
  }
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bayer = (x, y) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;

  const rgb = (r, g, b) => ((255 << 24) | (Math.max(0, Math.min(255, Math.round(b))) << 16) | (Math.max(0, Math.min(255, Math.round(g))) << 8) | Math.max(0, Math.min(255, Math.round(r)))) >>> 0;
  const inks = new Map();
  const ink = (n, p) => {
    let m = inks.get(p); if (!m) inks.set(p, m = new Map());
    let o = m.get(n);
    if (o === undefined) { const f = s => ((n >>> s) & 255) * 0.3 + ((p >>> s) & 255) * 0.52; o = rgb(f(0), f(8), f(16)); if (m.size > 4000) m.clear(); m.set(n, o); }
    return o;
  };
  const shift = (v, k) => rgb((v & 255) * k, ((v >>> 8) & 255) * k, ((v >>> 16) & 255) * k);
  /* the paper: whites turn cream, blues turn dusty, reds turn terracotta */
  const prints = new Map();
  const print = v => {
    if (!(v >>> 24)) return 0;
    let o = prints.get(v);
    if (o === undefined) {
      const r = v & 255, g = (v >>> 8) & 255, b = (v >>> 16) & 255, l = r * 0.3 + g * 0.59 + b * 0.11, s = 1.1;
      o = ((rgb(l + (r - l) * s, (l + (g - l) * s) * 0.972, (l + (b - l) * s) * 0.885) & 0xffffff) | (v & 0xff000000)) >>> 0;
      if (prints.size > 9000) prints.clear();
      prints.set(v, o);
    }
    return o;
  };
  /* a copy of the pixels around the drawn box, for the filters that read their neighbours */
  let temp = new Uint32Array(0);
  function around(b) {
    if (temp.length < b.d.length) temp = new Uint32Array(b.d.length);
    const x0 = Math.max(0, b.x0 - 4), x1 = Math.min(b.w, b.x1 + 5), y1 = Math.min(b.h, b.y1 + 5);
    for (let y = Math.max(0, b.y0 - 4); y < y1; y++) temp.set(b.d.subarray(y * b.w + x0, y * b.w + x1), y * b.w + x0);
    return temp;
  }

  class Buf {
    constructor(w, h) { this.w = w | 0; this.h = h | 0; this.d = new Uint32Array(this.w * this.h); this.none(); }
    /* the drawn box: nothing, everything, or grown to include an area */
    none() { this.x0 = this.w; this.y0 = this.h; this.x1 = this.y1 = -1; return this; }
    full() { this.x0 = this.y0 = 0; this.x1 = this.w - 1; this.y1 = this.h - 1; return this; }
    grow(x0, y0, x1, y1) { if (x0 < this.x0) this.x0 = x0; if (y0 < this.y0) this.y0 = y0; if (x1 > this.x1) this.x1 = x1; if (y1 > this.y1) this.y1 = y1; }
    clear() { this.d.fill(0); return this.none(); }
    wipe() { for (let y = this.y0; y <= this.y1; y++) this.d.fill(0, y * this.w + this.x0, y * this.w + this.x1 + 1); return this.none(); }
    copy(b) { this.d.set(b.d); this.x0 = b.x0; this.y0 = b.y0; this.x1 = b.x1; this.y1 = b.y1; return this; }
    set(x, y, c, a) {
      x = Math.floor(x); y = Math.floor(y);
      if (x >= 0 && y >= 0 && x < this.w && y < this.h) { this.d[y * this.w + x] = pack(c, a); this.grow(x, y, x, y); }
      return this;
    }
    get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
    rect(x, y, w, h, c, a) {
      const X = Math.floor(x), Y = Math.floor(y), l = Math.max(0, X), t = Math.max(0, Y), r = Math.min(this.w, X + Math.ceil(w)), e = Math.min(this.h, Y + Math.ceil(h));
      if (!(r > l && e > t)) return this;
      const v = pack(c, a), d = this.d;
      for (let j = t; j < e; j++) { const o = j * this.w; if (r - l > 24) d.fill(v, o + l, o + r); else for (let i = l; i < r; i++) d[o + i] = v; }
      this.grow(l, t, r - 1, e - 1);
      return this;
    }
    frame(x, y, w, h, c) { this.rect(x, y, w, 1, c).rect(x, y + h - 1, w, 1, c).rect(x, y, 1, h, c).rect(x + w - 1, y, 1, h, c); return this; }
    ell(cx, cy, rx, ry, c, a) {
      const v = pack(c, a), d = this.d, l = Math.max(0, Math.floor(cx - rx)), r = Math.min(this.w - 1, cx + rx), e = Math.min(this.h - 1, cy + ry);
      let x0 = this.w, x1 = -1, y0 = this.h, y1 = -1;
      for (let y = Math.max(0, Math.floor(cy - ry)); y <= e; y++) {
        const dy = (y + 0.5 - cy) / ry, q = dy * dy, o = y * this.w; if (q > 1) continue;
        for (let x = l; x <= r; x++) {
          const dx = (x + 0.5 - cx) / rx;
          if (dx * dx + q <= 1) { d[o + x] = v; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
        }
      }
      if (x1 >= 0) this.grow(x0, y0, x1, y1);
      return this;
    }
    disc(cx, cy, r, c, a) { return this.ell(cx, cy, r, r, c, a); }
    line(x0, y0, x1, y1, c, t = 1) {
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) * 2)), v = pack(c);
      for (let i = 0; i <= n; i++) {
        const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
        if (t <= 1) this.set(x, y, v); else this.disc(x, y, t / 2, v);
      }
      return this;
    }
    sprite(rows, pal, ox = 0, oy = 0) {
      rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (pal[r[x]]) this.set(ox + x, oy + y, pal[r[x]]); });
      return this;
    }
    /* fn(x, y) -> colour or null */
    fill(fn) {
      let x0 = this.w, x1 = -1, y0 = this.h, y1 = -1;
      for (let y = 0, i = 0; y < this.h; y++) for (let x = 0; x < this.w; x++, i++) { const c = fn(x, y); if (c) { this.d[i] = pack(c); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } }
      if (x1 >= 0) this.grow(x0, y0, x1, y1);
      return this;
    }
    blit(b, ox, oy) {
      ox = Math.round(ox); oy = Math.round(oy);
      const l = Math.max(b.x0, -ox), r = Math.min(b.x1, this.w - 1 - ox), t = Math.max(b.y0, -oy), e = Math.min(b.y1, this.h - 1 - oy), s = b.d, d = this.d;
      if (r < l || e < t) return this;
      for (let y = t; y <= e; y++) { let i = y * b.w + l, o = (oy + y) * this.w + ox + l; for (let x = l; x <= r; x++, i++, o++) { const v = s[i]; if (v >>> 24) d[o] = v; } }
      this.grow(ox + l, oy + t, ox + r, oy + e);
      return this;
    }
    /* a soft outline: each pixel is a dark version of the colour it touches, leaning towards c */
    outline(c) {
      if (this.x1 < 0) return this;
      const s = around(this), w = this.w, h = this.h, p = pack(c), l = Math.max(0, this.x0 - 1), r = Math.min(w - 1, this.x1 + 1), t = Math.max(0, this.y0 - 1), e = Math.min(h - 1, this.y1 + 1);
      for (let y = t; y <= e; y++) for (let x = l, i = y * w + l; x <= r; x++, i++) {
        if (s[i] >>> 24) continue;
        const n = (x + 1 < w && s[i + 1] >>> 24 && s[i + 1]) || (y + 1 < h && s[i + w] >>> 24 && s[i + w]) || (x && s[i - 1] >>> 24 && s[i - 1]) || (y && s[i - w] >>> 24 && s[i - w]);
        if (n) this.d[i] = ink(n, p);
      }
      this.grow(l, t, r, e);
      return this;
    }
    /* light from the top left: thin bright and dark edges on every flat area */
    volume() {
      if (this.x1 < 0) return this;
      const s = around(this), w = this.w, l = Math.max(4, this.x0), r = Math.min(w - 5, this.x1), e = Math.min(this.h - 2, this.y1);
      for (let y = Math.max(1, this.y0); y <= e; y++) for (let x = l, i = y * w + l; x <= r; x++, i++) {
        const v = s[i]; if (!(v >>> 24)) continue;
        if (!(s[i + 1] >>> 24) && s[i - 1] === v && s[i - 2] === v && s[i - 3] === v) this.d[i] = shift(v, 0.88);
        else if (!(s[i + w] >>> 24) && s[i - w] === v && y > 3 && s[i - w * 3] === v) this.d[i] = shift(v, 0.9);
        else if (!(s[i - 1] >>> 24) && s[i + 1] === v && s[i + 2] === v && s[i + 3] === v) this.d[i] = shift(v, 1.08);
      }
      return this;
    }
    flip() {
      for (let y = 0; y < this.h; y++) this.d.subarray(y * this.w, (y + 1) * this.w).reverse();
      if (this.x1 >= 0) { const l = this.x0; this.x0 = this.w - 1 - this.x1; this.x1 = this.w - 1 - l; }
      return this;
    }
    /* raw = true keeps the colours as drawn, otherwise they are printed on paper.
       The canvas remembers its picture: only the rows that changed are sent to the screen. */
    to(canvas, raw) {
      const w = this.w, h = this.h, d = this.d; let k = canvas.px;
      if (!k || k.w !== w || k.h !== h || canvas.width !== w || canvas.height !== h) {
        if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
        const img = new ImageData(w, h); k = canvas.px = { w, h, img, o: new Uint32Array(img.data.buffer), g: canvas.getContext('2d') };
      }
      const o = k.o; let a = 0, z = 0, top = -1, low = -1;
      for (let y = 0, i = 0; y < h; y++) {
        let hit = false;
        for (let x = 0; x < w; x++, i++) { const v = d[i]; if (v !== a) { a = v; z = raw ? v : print(v); } if (o[i] !== z) { o[i] = z; hit = true; } }
        if (hit) { if (top < 0) top = y; low = y; }
      }
      if (top >= 0) k.g.putImageData(k.img, 0, 0, 0, top, w, low - top + 1);
      return this;
    }
  }

  function rng(seed) {
    let s = seed >>> 0;
    return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const hash = (x, y, z = 0) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647 - 1013); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
  const mix = (a, b, t) => a + (b - a) * t, soft = t => t * t * (3 - 2 * t);
  const plane = (X, Y, k, u, v) => mix(mix(hash(X, Y, k), hash(X + 1, Y, k), u), mix(hash(X, Y + 1, k), hash(X + 1, Y + 1, k), u), v);
  function noise(x, y, z = 0) {
    const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = soft(x - X), v = soft(y - Y), a = plane(X, Y, Z, u, v);
    return z === Z ? a : mix(a, plane(X, Y, Z + 1, u, v), soft(z - Z));
  }

  /* One clock for all drawings. The scenes are small and stay in place, so they also move when the
     system asks for less motion. The pause button stops the clock, and the choice is remembered. */
  const START = 4000, state = { on: true, t: START, last: 0 };
  try { state.on = localStorage.getItem('paused') !== '1'; } catch (e) { /* storage is blocked */ }
  const clock = ms => { if (state.on) state.t += Math.min(100, Math.max(0, ms - state.last)); state.last = ms; return state.t; };

  /* One timer for all drawings. Each one runs at its own frame rate and only while it is on screen.
     Between two frames the page sleeps. While paused it only wakes up for the visitor. */
  const jobs = []; let timer = 0, asked = 0, until = 0;
  const ask = () => { timer = 0; if (!asked) asked = requestAnimationFrame(run); };
  function run(ms) {
    asked = 0; const t = clock(ms) / 1000; let next = Infinity;
    for (const j of jobs) { if (!j.seen) continue; if (ms - j.last >= j.gap - 4) { j.last = ms; j.fn(t); } next = Math.min(next, j.last + j.gap); }
    if (next === Infinity || (!state.on && ms > until)) return;
    const wait = next - performance.now() - 12;
    if (wait > 4) timer = setTimeout(ask, wait); else ask();
  }
  const wake = () => { until = performance.now() + 1600; if (!timer) ask(); };
  const play = on => { state.on = on; try { localStorage.setItem('paused', on ? '0' : '1'); } catch (e) { /* storage is blocked */ } wake(); };
  ['pointermove', 'pointerdown', 'focusin', 'focusout', 'keydown', 'scroll', 'resize'].forEach(e => addEventListener(e, () => { if (!state.on) wake(); }, { passive: true, capture: true }));

  const close = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight + 160 && r.bottom > -160; };

  /* run fn(seconds) fps times a second. Returns the job, so a scene can change its own gap for a while.
     30, 20 and 15 fit a 60 Hz screen, so the steps stay even */
  function loop(el, fps, fn) {
    const j = { el, fn, gap: 1000 / fps, last: -1e9, seen: close(el) };
    jobs.push(j);
    new IntersectionObserver(e => { j.seen = e[e.length - 1].isIntersecting; if (j.seen) wake(); }, { rootMargin: '160px' }).observe(el);
    wake(); return j;
  }

  /* fn fits a drawing to the window: now, after every change of the window, and when its page comes back.
     It should do nothing when the size is still the same, because phones report a change while scrolling.
     fn(true) means that the page was just put in place. */
  const fits = [];
  function fit(el, fn) { fits.push({ el, fn }); fn(true); }
  let late = 0;
  addEventListener('resize', () => { clearTimeout(late); late = setTimeout(() => fits.forEach(f => { if (f.el.isConnected) f.fn(false); }), 80); });

  /* long work in steps (a generator). At once when its page is open. Out of sight it takes a short break
     after every step, so the open page keeps moving. */
  let rest = Promise.resolve();
  function steps(el, work) {
    el.work = work; const more = () => el.work === work && !work.next().done;
    if (!el.closest('.ahead')) { while (more()); return; }
    rest = (async () => { while (el.closest('.ahead') && more()) await new Promise(ok => setTimeout(ok, 24)); })();
  }

  /* a page was put in place: fit and draw its scenes before the visitor sees it.
     With ahead it is still out of sight, so it gets one picture and does not start to move. */
  function show(root, ahead) {
    fits.forEach(f => { if (root.contains(f.el)) f.fn(true); });
    for (const j of jobs) {
      const mine = root.contains(j.el), on = mine && close(j.el);
      if (!ahead) j.seen = on;
      if (mine && (ahead || on)) { j.fn(state.t / 1000); j.last = performance.now(); }
    }
    if (!ahead) wake();
  }

  window.PX = { Buf, pack, bayer, rng, hash, noise, mix, loop, fit, steps, show, clock, play, get rest() { return rest; }, get playing() { return state.on; } };
})();
