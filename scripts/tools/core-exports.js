/* Bridge core lexical globals for existing packs. */
(() => {
  'use strict';
  const get = {
    state: () => state, say: () => say, play: () => play, eraFx: () => eraFx, evWrap: () => evWrap, nextRank: () => nextRank,
    evSeen: () => evSeen, dangerEvent: () => dangerEvent, inflFx: () => inflFx, usd: () => usd, eraCash: () => eraCash,
    clamp: () => clamp, rint: () => rint, chance: () => chance, notice: () => notice, renderStats: () => renderStats, log: () => log,
  };
  const done = [];
  for (const k of Object.keys(get)) {
    if (window[k] !== undefined) continue;
    try { const v = get[k](); if (v !== undefined) { window[k] = v; done.push(k); } } catch {}
  }
  window.FL_CORE_EXPORTS = done;
})();

/* Liquid Glass; paths are relative to the game's base URL. */
(() => {
  try {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = '../style/liquid-glass.css?v=2';
    document.head.appendChild(l);
    const s = document.createElement('script');
    s.src = '../scripts/tools/liquid-glass.js?v=2';
    document.body.appendChild(s);
  } catch {}
})();

/* School features live in school-life.js and school-leagues.js. They are loaded with a fresh timestamp every time,
   so changes to them never need a version bump in game.html. */
(() => {
  try {
    ['school-life', 'school-leagues'].forEach(n => {
      const s = document.createElement('script');
      s.src = '../scripts/tools/' + n + '.js?t=' + Date.now();
      document.body.appendChild(s);
    });
  } catch {}
})();
