/* Small icons for the bar at the top, and for the profile links on the home page. */
(function () {
  const { Buf } = PX, L = '#4f382d', N = 24;
  const ICON = {
    /* the capybara's face with its orange */
    home: b => { const c = KIT.capy({ fruit: 1 }); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) b.d[y * N + x] = c.get(x + 20, y); },
    /* a microscope */
    research: b => {
      b.rect(4, 20, 16, 2, '#5f7fa0').rect(4, 20, 16, 1, '#8fb0cc').rect(6, 18, 9, 2, '#7396b6').rect(6, 18, 9, 1, '#a9c6dc');
      for (let k = 0; k < 60; k++) { const a = -1.15 + k / 59 * 2.35; b.rect(9.6 + Math.cos(a) * 7.6, 11.4 + Math.sin(a) * 7.4, 2, 2, k < 22 ? '#a9c6dc' : k < 42 ? '#7396b6' : '#5f7fa0'); }
      b.rect(4, 15, 9, 2, '#5f7fa0').rect(4, 15, 9, 1, '#8fb0cc').rect(6, 14, 4, 1, '#e58a78');
      [[11, 1, 4], [11, 2, 4], [10, 3, 5], [10, 4, 5], [9, 5, 5], [9, 6, 5], [8, 7, 5], [8, 8, 5], [7, 9, 5], [7, 10, 5], [7, 11, 3], [7, 12, 3]].forEach(([x, y, w], k) => { const c = k < 2 || k > 9 ? ['#8fb0cc', '#5f7fa0', '#46617f'] : k === 7 ? ['#ffdc78', '#eeb342', '#c98f30'] : ['#ffffff', '#fff3dc', '#d9c6a8']; b.rect(x, y, w, 1, c[1]).set(x, y, c[0]).set(x + w - 1, y, c[2]); });
      b.disc(17.4, 12.4, 1.7, '#e58a78').set(17, 11, '#f7b9ac'); b.outline(L);
    },
    /* a small computer that is happy with what was made */
    projects: b => {
      b.rect(3, 2, 18, 15, '#cdb2d6').rect(3, 2, 18, 1, '#ecdcf0').rect(3, 2, 1, 15, '#e0cbe6').rect(20, 3, 1, 14, '#a585b3').rect(3, 16, 18, 1, '#a585b3');
      b.rect(5, 4, 14, 9, '#4f4468').rect(6, 5, 12, 7, '#fff3d2').rect(6, 5, 12, 1, '#fffaee');
      b.rect(9, 7, 1, 2, '#4f4468').rect(14, 7, 1, 2, '#4f4468').set(9, 10, '#4f4468').rect(10, 11, 4, 1, '#4f4468').set(14, 10, '#4f4468').set(7, 9, '#f2a493').set(16, 9, '#f2a493');
      b.rect(5, 14, 3, 1, '#8fc09a').rect(15, 14, 4, 1, '#a585b3');
      b.rect(9, 17, 6, 2, '#a585b3').rect(4, 19, 16, 3, '#dcc6e2').rect(4, 19, 16, 1, '#f0e4f3').rect(4, 21, 16, 1, '#a585b3'); for (let x = 6; x < 18; x += 2) b.set(x, 20, '#a585b3'); b.outline(L);
    },
    /* a chick on its way out of the egg */
    egg: b => {
      b.ell(12, 11.4, 6.8, 6.6, '#f6cf5f').ell(9.6, 9.4, 3, 2.8, '#fce391').ell(16.4, 13, 2, 4, '#e3ad3d');
      b.rect(9, 10, 1, 2, L).rect(14, 10, 1, 2, L).rect(11, 12, 2, 1, '#ee9550').rect(11, 13, 2, 1, '#cf7437').set(8, 13, '#f2a184').set(15, 13, '#f2a184');
      b.fill((x, y) => { const z = 15 - [0, 1, 2, 1][x % 4], e = Math.hypot((x + 0.5 - 12) / 8.6, (y + 0.5 - 14.5) / 8); return y >= z && e < 1 ? (x < 8 && y < 19 ? '#ffffff' : x > 15 || y > 20 ? '#dfcdb2' : '#fff6e6') : null; });
      b.fill((x, y) => { const e = Math.hypot((x + 0.5 - 12) / 5.4, (y + 0.5 - 6.6) / 5.4); return e < 1 && y < 5 + [1, 0, -1, 0][x % 4] ? (x < 11 ? '#ffffff' : x > 14 ? '#dfcdb2' : '#fff6e6') : null; });
      b.outline(L);
    },
    /* a summit with a gold flag */
    hackathons: b => {
      b.fill((x, y) => (y < 21 && y > 11 + Math.abs(x - 18.5) * 1.05 ? (x < 18 ? '#a5c3b4' : '#86a99b') : null));
      b.fill((x, y) => { const d = Math.abs(x - 10.5); if (y > 20 || y < 7 + d * 1.36) return null; const right = x > 10 + Math.round(Math.sin(y * 0.9) * 1.2); return y < 12 + [0, 2, 1, 3][x % 4] ? (right ? '#d9dfe2' : '#ffffff') : right ? '#6f9a68' : '#9cc084'; });
      b.rect(1, 20, 22, 2, '#84ac74').rect(1, 20, 22, 1, '#b3d19a').rect(10, 1, 1, 7, '#7a5a45').rect(11, 1, 7, 2, '#ffdc78').rect(11, 3, 7, 2, '#eeb342').rect(17, 2, 2, 2, '#eeb342').set(17, 1, '#ffdc78'); b.outline(L);
    },
    /* a folded map with a pin */
    experience: b => {
      const top = x => (x < 8 ? 9 - Math.floor((x - 1) / 3.6) : x < 16 ? 7 + Math.floor((x - 8) / 3.6) : 9 - Math.floor((x - 16) / 3.6));
      b.fill((x, y) => { if (x < 1 || x > 22) return null; const t = top(x), mid = x > 7 && x < 16; if (y < t || y > t + 12) return null; const v = y - t, sea = (x < 7 && v > 7 + (x % 3)) || (x > 17 && v < 4 - (x % 2)); return y === t ? '#fff3d2' : sea ? (mid ? '#7fb0ae' : '#9cc7c2') : mid ? '#e3c88f' : '#f5e0ae'; });
      [[4, 16], [6, 14], [9, 15], [12, 16]].forEach(([x, y]) => b.rect(x, y, 1 + (x > 5), 1, '#b0564a'));
      b.disc(15, 6, 4.6, '#d9604f').disc(13.8, 4.8, 2.4, '#f08f7b').rect(13, 10, 4, 2, '#d9604f').rect(14, 12, 2, 2, '#b9483c').rect(14, 14, 1, 2, '#b9483c').disc(15, 6, 1.7, '#fff6e2'); b.outline(L);
    }
  };
  /* the profile links: known logos in the colours of this site, on a 14 pixel grid */
  const PAL = { X: '#4b382b', D: '#4b382b', o: '#fffaee', e: '#ead9b8', r: '#c4574a', R: '#e07f6d', B: '#4f7fa8', b: '#7ba6c8', n: '#3b6288', g: '#e0a63c' };
  const LOGO = {
    mail: ['..............', '.XXXXXXXXXXXX.', 'XXooooooooooXX', 'XoXooooooooXoX', 'XooXooooooXooX', 'XoooXooooXoooX', 'XooooXrrXooooX', 'XoooorRRroooeX', 'XoooorRRroooeX', 'XoooooRRooooeX', 'XooooooooooeeX', 'XeeeeeeeeeeeeX', '.XXXXXXXXXXXX.', '..............'],
    github: ['....DDDDDD....', '..DDDDDDDDDD..', '.DDoDDDDDDoDD.', '.DDooooooooDD.', 'DDDooooooooDDD', 'DDooooooooooDD', 'DDooooooooooDD', 'DDooooooooooDD', 'DDDooooooooDDD', 'DDDDDooooDDDDD', '.DoDDooooDDDD.', '.DDooooooDDDD.', '..DDDooooDDD..', '....DooooD....'],
    linkedin: ['.bBBBBBBBBBBB.', 'bBBBBBBBBBBBBB', 'BBBooBBBBBBBBB', 'BBBooBBBBBBBBB', 'BBBBBBBBBBBBBB', 'BBBooBooBooBBB', 'BBBooBooooooBB', 'BBBooBooBBooBB', 'BBBooBooBBooBB', 'BBBooBooBBooBB', 'BBBooBooBBooBB', 'BBBBBBBBBBBBBB', 'BBBBBBBBBBBBBn', '.BBBBBBBBBBnn.'],
    scholar: ['..............', '......bb......', '....bbBBBB....', '..bbBBBBBBBB..', 'bbBBBBBBBBBBBB', '..BBBBBBBBBB.g', '...nBBBBBBn..g', '...nnBBBBnn..g', '...BnnBBnnn..g', '...BBnnnnnn.gg', '...BBBnnnnn.gg', '....BBnnnn....', '..............', '..............']
  };
  document.querySelectorAll('canvas[data-icon]').forEach(c => { const k = c.dataset.icon, b = new Buf(LOGO[k] ? 14 : N, LOGO[k] ? 14 : N); if (LOGO[k]) b.sprite(LOGO[k], PAL); else ICON[k](b); b.to(c, true); });

  /* browsers that can do it get the next page ready while the pointer is on its tab */
  if (/^http/.test(location.protocol) && HTMLScriptElement.supports && HTMLScriptElement.supports('speculationrules')) {
    const r = document.createElement('script'); r.type = 'speculationrules';
    r.textContent = JSON.stringify({ prerender: [{ where: { selector_matches: '.tabs a:not([aria-current])' }, eagerness: 'moderate' }] }); document.head.append(r);
  }

  const p = document.createElement('button'), say = () => { p.textContent = PX.playing ? 'Pause animations' : 'Play animations'; };
  p.type = 'button'; p.className = 'pause'; say(); p.addEventListener('click', () => { PX.play(!PX.playing); say(); });
  (document.querySelector('.foot') || document.querySelector('main')).append(p);
})();
