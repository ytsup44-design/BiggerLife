/* BiggerLife: a life that starts without reloading the page got parents and nobody else. This gives every life its relatives: grandparents, aunts and uncles, cousins, and for a newborn older brothers and sisters.
   Lives that are already going get theirs, too, once. Only what's missing is added. state.blFolks = 1 when done */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story; if (!T || typeof famMember !== "function") return;
  const G = (BL.folks = {}), tx = BL.text, r = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), coin = () => (Math.random() < 0.5 ? "m" : "f"), names = new Set();
  const add = (kind, g, off, last) => { const o = famMember(kind, g, off, last); for (let i = 0; i < 12 && names.has(o.first); i++) o.first = uname(g); names.add(o.first); state.family.push(o); return o; };
  G.fill = () => {
    if (state.blFolks) return false; state.blFolks = 1; const f = (state.family ||= []), n = (k) => f.filter((o) => o.kind === k).length, a = state.age, mine = () => (Math.random() < 0.5 ? SURNAME : any(LAST)), older = []; names.clear(); [state.first, ...state.parents.map((o) => o.first), ...f.map((o) => o.first)].forEach((x) => names.add(x));
    if (a === 0 && !state.royal && !n("sibling") && Math.random() < 0.6) { for (let i = r(1, 2), y = r(2, 4); i--; y += r(2, 4)) older.push(add("sibling", coin(), y, SURNAME)); }
    /* a grandparent has to be old enough for the parents, and young enough to still be here */
    if (!n("grandparent")) { const dad = state.parents.find((o) => o.gender === "m"), mum = state.parents.find((o) => o.gender === "f"), other = any(LAST); [[dad, SURNAME], [mum, other]].forEach(([p, last]) => ["m", "f"].forEach((g) => { const y = ((p && p.ageAtBirth) || 30) + r(20, 30); if (a + y <= 84) add("grandparent", g, y, last); })); }
    if (!n("auntuncle")) { const g = mix2(["m", "f", coin(), coin()]).slice(0, r(2, 4)); g.forEach((x) => { const y = r(20, 42); if (a + y <= 84) add("auntuncle", x, y, mine()); }); }
    /* always a few your own age, of both sorts, and nobody who isn't born yet */
    const c = f.filter((o) => o.kind === "cousin" && !o.dead).length; if (c < 3) { const l = [["m", r(0, 3)], ["f", r(0, 3)]]; for (let i = r(1, 3); i--; ) l.push([coin(), r(-Math.min(a, 5), 7)]); l.slice(0, Math.max(2, l.length - c)).forEach(([g, y]) => add("cousin", g, y, mine())); }
    if (a === 0) { if (older.length) T.log(older.map((o) => `${tx(`I have an older ${o.g === "m" ? "brother" : "sister"} named`)} ${o.first} (${o.ageOffset}).`).join(" ")); }
    else if (!c) { const l = f.filter((o) => o.kind === "cousin").map((o) => o.first); T.log(`${tx("There was a big family party. My cousins were all there:")} ${l.join(", ")}.`); }
    try { saveLife(); } catch {} return true;
  };
  const mix2 = (l) => T.mix(l);
  const go = () => { if (typeof state === "undefined" || !state.lifeId || state.blFolks || state.dead || !state.parents || !state.parents.length || document.getElementById("picker") || document.querySelector(".phone.picking")) return; try { G.fill(); } catch (e) { state.blFolks = 1; console.warn("[bl] folks", e); } };
  setInterval(go, 700);
})();
