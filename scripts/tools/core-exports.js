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

/* School, scene and relationship features are loaded with a fresh timestamp every time, so changes to them
   never need a version bump in game.html. (Liquid Glass is no longer loaded.) */
(() => {
  try {
    ['school-life', 'school-leagues', 'scene-stage', 'relations-hall'].forEach(n => {
      const s = document.createElement('script');
      s.src = '../scripts/tools/' + n + '.js?t=' + Date.now();
      document.body.appendChild(s);
    });
  } catch {}
})();
