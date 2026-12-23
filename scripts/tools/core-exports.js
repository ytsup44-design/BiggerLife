/* core-exports.js: the core (scripts/core/*.js) declares many globals with const/let. Those live in the global
 * lexical scope, NOT on window, so every pack that checks `typeof window.X === "function"` or calls `window.X()` got
 * nothing: drift/jdmmods/body-genes log lines were never written, mycartel's window.say() threw, golive/shooter/
 * bball-shot had no sound, basketball.js window.state threw, ww-roles/persecution choices never applied eraFx,
 * mod-menu-plus promote/danger/seen tools were dead, and nba/nfl/track/futbol never followed inflation (inflFx).
 * This copies them onto window (only when missing). Loaded right after the last core script. Test: dev/core_exports_test.js */
(() => {
  "use strict";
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

/* [mod] Liquid Glass skin: loads style/liquid-glass.css and scripts/tools/liquid-glass.js (paths are relative to <base href="unsorted/">).
 * Off switch: ?lg=0 in the URL. */
(() => {
  try {
    const l = document.createElement("link");
    l.rel = "stylesheet"; l.href = "../style/liquid-glass.css?v=1";
    document.head.appendChild(l);
    const s = document.createElement("script");
    s.src = "../scripts/tools/liquid-glass.js?v=1";
    document.body.appendChild(s);
  } catch {}
})();
