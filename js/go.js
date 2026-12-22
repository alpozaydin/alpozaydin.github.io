/* Quick tabs. The bar stays and only the page below it changes. Once the first page is open, the other
   pages are fetched and drawn out of sight, so a click only has to put them in place.
   Opened as a file, or when something fails, the links work like normal links. */
(function () {
  const bar = document.querySelector('.tabs'), tabs = [...bar.querySelectorAll('a')], body = document.body, root = document.documentElement;
  const NAMES = tabs.map(a => a.getAttribute('href')), here = new URL('.', location.href).href, pages = {}, loaded = new Set();
  if (!/^http/.test(location.protocol) || !window.fetch) return;

  /* the page behind an address, or nothing when it is not one of the tabs */
  const nameOf = url => {
    const u = new URL(url, location.href), a = u.origin + u.pathname; if (!a.startsWith(here)) return null;
    const n = a.slice(here.length) || 'index.html'; return [n, n + '.html'].find(x => NAMES.includes(x)) || null;
  };
  let now = nameOf(location.href), want = now;
  if (!now) return;
  document.querySelectorAll('body > script[src]').forEach(s => loaded.add(s.getAttribute('src')));

  /* a page that is not open lives in its own box, with the class that <body> has while it is open */
  const box = p => { const b = document.createElement('div'); b.className = 'ahead ' + p.look; b.append(...p.parts); return b; };
  const start = pages[now] = { name: now, title: document.title, look: body.className, parts: [...body.children].filter(n => n.matches('main,footer')), here: true, done: true, scripts: [] };
  start.read = start.run = Promise.resolve();

  /* fetch a page and its scripts */
  function get(name) {
    if (pages[name]) return pages[name];
    const p = pages[name] = { name, here: false, done: false, run: null };
    p.read = fetch(here + name).then(r => (r.ok ? r.text() : Promise.reject(new Error(name + ' ' + r.status)))).then(text => {
      const d = new DOMParser().parseFromString(text, 'text/html');
      p.title = d.title; p.look = d.body.className; p.parts = [...d.querySelectorAll('body > main, body > footer')].map(n => document.adoptNode(n));
      p.scripts = [...d.querySelectorAll('body > script[src]')].map(s => s.getAttribute('src')).filter(s => !loaded.has(s));
      p.scripts.forEach(s => fetch(here + s).catch(() => {}));
      p.box = box(p); TABS.dress(p.box); p.here = true;
    });
    p.read.catch(() => { delete pages[name]; });
    return p;
  }
  /* run the scripts of a page. Its parts must be in the document, open or in the box out of sight */
  function run(p) {
    if (p.run) return p.run;
    return (p.run = Promise.all(p.scripts.filter(s => !loaded.has(s)).map(src => new Promise((ok, no) => {
      const s = document.createElement('script'); s.src = here + src; s.async = false; s.onload = () => { loaded.add(src); ok(); }; s.onerror = no; document.head.append(s);
    }))).then(() => PX.rest).then(() => { p.done = true; if (p.box && p.box.isConnected) { PX.show(p.box, true); p.box.remove(); } }, () => { p.run = null; }));
  }
  const ahead = p => { if (p.name === now || p.run) return p.run; root.append(p.box); return run(p); };
  const near = name => { const p = get(name); p.read.then(() => ahead(p), () => {}); };

  const mark = name => tabs.forEach((a, i) => (NAMES[i] === name ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  const say = document.createElement('p'); say.className = 'sr'; say.style.top = 0; say.setAttribute('role', 'status'); body.append(say);

  function swap(p, hash, y) {
    const old = pages[now], aim = () => {
      const goal = y === undefined && hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
      if (goal) goal.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: y || 0, behavior: 'instant' });
    };
    if (p !== old) {
      if (old.box) old.box.append(...old.parts); else old.box = box(old);
      if (!old.done) root.append(old.box);
      now = p.name; body.className = p.look; bar.after(...p.parts); p.box.remove(); document.title = say.textContent = p.title;
      TABS.say(); run(p); aim(); PX.show(body);
      if (!document.activeElement || document.activeElement === body) { const m = p.parts[0]; m.tabIndex = -1; m.focus({ preventScroll: true }); }
    }
    aim();
  }
  function go(name, hash, y) {
    want = name; mark(name); const p = get(name);
    if (p.here) return swap(p, hash, y);
    p.read.then(() => { if (want === name) swap(p, hash, y); }, () => { if (want === name) location.href = here + name + hash; });
  }

  /* back and forward: every step in the history has a number, and its scroll position is kept */
  const at = {}; let id = (history.state && history.state.id) || Math.random();
  history.replaceState({ id }, '');
  addEventListener('popstate', e => {
    const name = nameOf(location.href); if (!name) return;
    at[id] = scrollY; id = e.state && e.state.id;
    if (!id) { id = Math.random(); history.replaceState({ id }, ''); if (name === want) return; }
    if (name !== want || history.scrollRestoration === 'manual') go(name, location.hash, at[id]);
  });
  addEventListener('pagehide', () => { history.scrollRestoration = 'auto'; });

  addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute('download')) return;
    const name = nameOf(a.href), { hash } = new URL(a.href);
    if (!name || (name === want && hash)) return;
    e.preventDefault();
    if (name !== want) { history.scrollRestoration = 'manual'; at[id] = scrollY; id = Math.random(); history.pushState({ id }, '', here + (name === 'index.html' ? '' : name) + hash); }
    go(name, hash);
  });

  /* a pointer or the keyboard on a link: get that page ready first */
  ['pointerover', 'pointerdown', 'focusin'].forEach(k => addEventListener(k, e => {
    const a = e.target.closest && e.target.closest('a[href]'), name = a && nameOf(a.href); if (name && name !== now) near(name);
  }, { passive: true }));

  /* then all the others, one at a time while the browser has nothing else to do */
  const calm = () => new Promise(ok => setTimeout(() => (window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 1200 }) : ok()), 60));
  async function all() {
    const rest = NAMES.filter(n => n !== now);
    rest.forEach(n => get(n).read.catch(() => {}));
    for (const n of rest) { try { const p = get(n); await p.read; await calm(); await ahead(p); } catch (e) { /* its link still works as a normal link */ } }
  }
  if (!(navigator.connection && navigator.connection.saveData)) { if (document.readyState === 'complete') setTimeout(all, 50); else addEventListener('load', () => setTimeout(all, 50)); }
})();
