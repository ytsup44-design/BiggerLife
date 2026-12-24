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

/* Add-on files load in order, each with a version that changes every 2 minutes. A pushed update is picked up
   on the next page load (within about 2 minutes) with nothing to bump or clear. */
(() => {
  const v = Math.floor(Date.now() / 120000);
  const files = ['school-life', 'school-leagues', 'scene-stage', 'relations-hall', 'school-menu'];
  const next = i => {
    if (i >= files.length) return;
    const s = document.createElement('script');
    s.src = '../scripts/tools/' + files[i] + '.js?t=' + v;
    s.onload = s.onerror = () => next(i + 1);
    document.body.appendChild(s);
  };
  try { next(0); } catch {}
})();
