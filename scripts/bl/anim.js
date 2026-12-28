/* BiggerLife: everything that moves softly. Blinking, faces that melt into the next feeling, wind, clouds and lamps, pages that arrive instead of jumping.
   The movement itself is in style/anim.css and runs on the graphics chip; here are only the parts that need to know something. */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story; if (!BL || !BL.figure) return;
  const el = BL.el, phone = document.querySelector(".phone"), calm = matchMedia("(prefers-reduced-motion: reduce)"), hash = (s) => [...String(s)].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 7);
  const dim = (c, k) => (/^#[0-9a-f]{6}$/i.test(c || "") ? `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k)).join(",")})` : "#a9785a");

  /* ---- eyelids: two little lids over the drawn eyes, each face with its own rhythm ---- */
  const lids = (skin) => { const w = el("div", "bl-lids"), a = dim(skin, 0.93), b = dim(skin, 0.42); w.innerHTML = `<svg viewBox="0 0 250 250" aria-hidden="true">${[83, 167].map((x) => `<g><path d="M${x - 26} 137q3-22 26-22t26 22q-3 18-26 18t-26-18z" fill="${a}"/><path d="M${x - 24} 144q24 14 48 0" fill="none" stroke="${b}" stroke-width="3.500" stroke-linecap="round"/></g>`).join("")}</svg>`; return w; };
  const f0 = BL.figure;
  BL.figure = (p) => {
    const r = f0(p); if (p.body || !p.look || p.look.fur) return r; const body = r.firstChild, face = body && body.querySelector(".bl-face"); if (!face) return r;
    const h = hash(p.seed != null ? p.seed : JSON.stringify(p.look)), eyes = p.look.npcAcc && p.look.npcAcc.eyewear, mine = typeof state !== "undefined" && state && p.look.seed === (state.look || {}).seed && typeof wornAcc === "function" && (wornAcc() || {}).eyewear;
    r.style.setProperty("--blink", `${(3.6 + (h % 34) / 10).toFixed(1)}s`); r.style.setProperty("--sway", `${(7 + (h % 50) / 10).toFixed(1)}s`);
    if ((Number(p.age) || 0) >= 1 && !eyes && !mine && !p.look.twin) face.after(lids(p.look.skin));
    /* one feeling melts into the next: the old face stays on top for a moment and fades */
    const m0 = r.setMood; let first = true, was = "";
    r.setMood = (m) => { const old = body.querySelector(".bl-face:not(.bl-was)"); m0(m); const now = body.querySelector(".bl-face:not(.bl-was)"); if (!first && m !== was && old && now && old !== now && !calm.matches && r.isConnected) { body.querySelectorAll(".bl-was").forEach((x) => x.remove()); old.classList.add("bl-was"); now.after(old); setTimeout(() => old.remove(), 380); } first = false; was = m; };
    first = false; return r;
  };

  /* ---- the air in a place: leaves, cloud shadows, dust in the light, lamps, water, snow, stars ---- */
  const AIR = { leaves: /^(park|garden|campus|playground|field|site|villa|zoogate|cemetery|morning|street|fair|festival|church|rome|london|paris)$/, snow: /^(ski|snowvillage)$/, water: /^(beach|harbor|surf|bali|love-island|love-beachhouse|poolparty|rio|h-boat)/, glow: /^(club|karaoke|arcade|stage|casino|vip|underground|studentbar|frat|uw-|era-.*-club|gala)/, stars: /^(sky|stars|rooftop|roof|vm-night|vm-castle|evening|era-y1980-street|era-y1920-street|tokyo|newyork)/, dust: /^(library|livingroom|attic|as-attic|theatre|opera|museum|vm-|bank|classroom|lecture|artroom|h-.*-living-day|bedroom|garage)/ }, N = { leaves: 5, snow: 14, water: 7, glow: 3, stars: 9, dust: 7 };
  BL.air = (box, bg) => {
    if (!box || !box.querySelector || calm.matches) return; const kind = Object.keys(AIR).find((k) => AIR[k].test(String(bg || "").replace(/^era-\w+-street$/, (x) => (AIR.stars.test(x) ? x : "street")))), old = box.querySelector(":scope > .bl-air"); if (old && old.dataset.kind === kind) return; if (old) old.remove(); if (!kind) return;
    const a = el("div", `bl-air ${kind}`); a.dataset.kind = kind; a.setAttribute("aria-hidden", "true"); if (kind === "leaves") a.append(el("b"));
    for (let i = 0; i < N[kind]; i++) { const d = el("i"), z = (n) => (hash(`${bg}${i}${n}`) % 1000) / 1000; d.style.cssText = `--x:${(z("x") * 96).toFixed(1)}%;--y:${(z("y") * 100).toFixed(1)}%;--t:${(6 + z("t") * 8).toFixed(1)}s;--w:-${(z("w") * 14).toFixed(1)}s;--k:${(0.6 + z("k") * 0.7).toFixed(2)}`; a.append(d); }
    const far = box.querySelector(":scope > .bl-far"); far ? far.after(a) : box.prepend(a);
  };
  if (BL.light) { const l0 = BL.light; BL.light = (box, bg) => { l0(box, bg); try { BL.air(box, BL.era && BL.era.bg ? BL.era.bg(bg) : bg); } catch (e) { console.warn("[bl] air", e); } }; }

  /* ---- pages: a new one rises softly, the same one redrawn stays still, and the last one lets go ---- */
  if (T) {
    let last = ""; const p0 = T.page, c0 = T.close;
    T.page = (title, back) => { const open = !!document.getElementById("blStory"), b = p0(title, back); if (!open || title !== last) b.classList.add("an-in"); if (!open) document.getElementById("blStory").classList.add("an-open"); last = title; return b; };
    T.close = () => { const on = !!document.getElementById("blStory"); c0(); last = ""; if (on && phone && !calm.matches) { const v = el("div", "an-veil"); phone.append(v); setTimeout(() => v.remove(), 320); } };
  }

  /* ---- numbers: the bars slide to where they're going ---- */
  if (typeof renderStats === "function" && typeof stats !== "undefined") {
    const r0 = renderStats, bars = () => [...stats.querySelectorAll("[style*=width]")];
    renderStats = window.renderStats = function () { const a = bars().map((b) => b.style.width), r = r0.apply(this, arguments); if (!calm.matches) bars().forEach((b, i) => { if (a[i] && a[i] !== b.style.width) b.animate([{ width: a[i] }, { width: b.style.width }], { duration: 650, easing: "cubic-bezier(.3,.8,.3,1)" }); }); return r; };
  }
})();
