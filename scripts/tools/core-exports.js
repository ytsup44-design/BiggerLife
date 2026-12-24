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
   on the next page load (within about 2 minutes) with nothing to bump or clear. A small note at the bottom
   shows for a few seconds after load: how many add-ons loaded, and any error. */
(() => {
  const v = Math.floor(Date.now() / 120000);
  const files = ['school-life', 'school-leagues', 'scene-stage', 'relations-hall', 'ui-skin', 'school-menu'];
  const ok = [], bad = [], errs = [];
  let box = null, timer = null, last = 0;
  const show = (text, good) => {
    try {
      if (!box) { box = document.createElement('div'); box.style.cssText = 'position:fixed;left:8px;right:8px;bottom:8px;z-index:2147483000;padding:8px 12px;border-radius:10px;font:12px/1.35 system-ui,sans-serif;color:#fff;pointer-events:auto;text-align:center'; box.onclick = () => { box.style.display = 'none'; }; document.body.appendChild(box); }
      box.style.background = good ? 'rgba(30,120,60,.92)' : 'rgba(160,40,40,.94)'; box.style.display = 'block'; box.textContent = text;
      clearTimeout(timer); timer = setTimeout(() => { box.style.display = 'none'; }, good ? 5000 : 15000);
    } catch {}
  };
  window.addEventListener('error', e => {
    try {
      if (!e.filename || !/\/tools\//.test(e.filename)) return;
      const n = e.filename.split('/').pop().split('?')[0]; errs.push(`${n}: ${e.message}`);
      if (Date.now() - last > 3000) { last = Date.now(); show(`Add-on error — ${errs.slice(-2).join(' | ')}`, false); }
    } catch {}
  });
  const next = i => {
    if (i >= files.length) { show(bad.length ? `Add-ons failed to load: ${bad.join(', ')}` : `Add-ons loaded ${ok.length}/${files.length}`, !bad.length && !errs.length); return; }
    const s = document.createElement('script');
    s.src = '../scripts/tools/' + files[i] + '.js?t=' + v;
    s.onload = () => { ok.push(files[i]); next(i + 1); };
    s.onerror = () => { bad.push(files[i]); next(i + 1); };
    document.body.appendChild(s);
  };
  try { next(0); } catch (e) { show('Add-on loader error: ' + e.message, false); }
})();
