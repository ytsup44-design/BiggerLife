/* BiggerLife: the places you belong to, one tap from home. A button on the left for your family, your cartel, your gang, the night, or the year you're visiting. On the crime page the same ones are signs at the top. */
(() => {
  "use strict";
  const BL = window.BL, room = document.getElementById("blRoom"); if (!BL || !room) return;
  const el = BL.el, tx = BL.text, Q = (BL.quick = {}), s = () => state, ok = (f) => { try { return f(); } catch { return null; } };
  /* [id, when: gives the name, icon, color, open] */
  Q.ALL = [
    ["trip", () => BL.lift && BL.era && BL.era.trip && BL.era.trip() && "Back to where you are", () => "🛗", () => "#c9963e", () => BL.lift.open()],
    ["family", () => BL.under && BL.under.can() && BL.under.fam() && BL.under.famName(), () => { const f = BL.under.fam(); return (BL.UNDER.FAM[f] || {}).ic || "★"; }, () => BL.under.color(BL.under.fam()), () => BL.under.open()],
    ["mafia", () => s().mafia && s().mafia.active && window.MAFIA && (s().mafia.fam || "Mafia"), () => "🎩", () => "#8f2430", () => window.MAFIA.openMafia()],
    ["cartel", () => s().cartel && s().cartel.active && s().job && s().job.cartel && window.CARTEL && (s().cartel.name || "Cartel"), () => "🐍", () => "#3d8b3f", () => window.CARTEL.openCartel()],
    ["mycartel", () => s().myCartel && (s().myCartel.founded || s().myCartel.name) && window.FL_MYCARTEL && (s().myCartel.name || "My Cartel"), () => "🐍", () => "#2f7d52", () => window.FL_MYCARTEL.open()],
    ["gang", () => s().gangLife && s().gangLife.member && window.FL_GANG && "Your gang", () => "👊", () => "#7a4bd0", () => window.FL_GANG.open()],
    ["night", () => BL.fang && BL.fang.on() && "The Night", () => "🦇", () => "#5b2a86", () => BL.fang.open()],
  ];
  Q.list = () => (typeof state === "undefined" || !state.lifeId || state.dead || BL.confined() ? [] : Q.ALL.map(([id, when, ic, c, go]) => { const n = ok(when); return n ? { id, n: String(n), ic: ok(ic) || "★", c: ok(c) || "#8a5414", go } : null; }).filter(Boolean));
  const make = (q, cls) => { const b = el("button", cls); b.type = "button"; b.dataset.quick = q.id; b.style.setProperty("--qc", q.c); b.setAttribute("aria-label", tx(q.n)); b.append(el("i", "", q.ic), el("span", "", tx(q.n))); b.onclick = (e) => { e.stopPropagation(); typeof play === "function" && play("choice"); if (typeof screen !== "undefined" && screen.classList && screen.classList.contains("open")) screen.classList.remove("open"); q.go(); }; return b; };
  const box = el("div", "bl-quick"); box.id = "blQuick"; room.append(box); let was = "";
  Q.draw = () => {
    const l = Q.list(), k = l.map((q) => q.id + q.n + q.c).join("|"); if (k !== was || !box.isConnected) { was = k; if (!box.isConnected) room.append(box); box.replaceChildren(...l.map((q) => make(q, "bl-q"))); }
    /* the crime page: signs right above the first shelf */
    const page = document.getElementById("bdPage"), shelf = page && page.querySelector(".bd-floor"), old = page && page.querySelector(".bl-quickrow"), mob = l.filter((q) => q.id !== "night" && q.id !== "trip"); if (!shelf || (old && old.dataset.k === k)) return; old && old.remove(); if (!mob.length) return; const r = el("div", "bl-quickrow"); r.dataset.k = k; mob.forEach((q) => r.append(make(q, "bl-qsign"))); const beam = shelf.previousElementSibling; (beam || shelf).before(r);
  };
  const soon = BL.later(Q.draw); BL.onChange(soon); if (typeof sList !== "undefined") new MutationObserver(soon).observe(sList, { childList: true }); setInterval(soon, 900); soon();
})();
