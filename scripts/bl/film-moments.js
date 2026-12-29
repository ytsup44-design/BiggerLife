/* BiggerLife: the big moments of a story get a short film first. The same black bars and slow camera as the murders and the hacks, with the real people standing in the picture.
   Only the special scenes (the ones that end up as a photo), and one tap always goes on. */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, X = BL && BL.play; if (!T || !X || !X.film || !BL.cinema) return;
  const el = BL.el, M = (BL.moment ||= {}), art = (n) => `bl/scene-${n}.webp`; let last = "";
  const first = (t) => { const m = String(t || "").match(/^.{18,150}?[.!?]["”]?(?=\s|$)/); return m ? m[0] : ""; };
  /* people(pic, folk): they stand in the picture, so the camera moves with them */
  M.people = (pic, folk) => folk.forEach(([f, x]) => { const s = el("div", "fm"); s.style.left = `${x}%`; s.append(f); pic.append(s); });
  M.film = (e, done) => {
    const p = e.who, q = e.other, folk = () => { const l = []; if (p && !e.alone) l.push([T.actor(p, e.wear || "street", e.mood), q ? 27 : 67]); if (q) l.push([T.actor(q, e.wear || "street"), 76]); l.splice(1, 0, [T.me(e.myWear || e.wear || "street"), l.length ? (q ? 51 : 35) : 50]); return l; }, bg = e.bg || "livingroom", line = T.fill(first(BL.text(e.text)), p, q), say = /^["“]/.test(line);
    T.close(); X.scene({ cls: "job", bg, host: document.querySelector(".phone"), title: "", text: "" });
    const shots = [{ bg, cls: "wide", big: BL.text(e.title), ms: 2300 }, { bg, cls: "cast", top: (pic) => M.people(pic, folk()), text: say ? "" : line, ms: 4200 }];
    if (p && !e.alone) shots.push({ bg, cls: "face", top: (pic) => { const l = folk(), him = l.find(([, x]) => x === (q ? 27 : 67)); pic.parentNode && pic.parentNode.style.setProperty("--ox", `${him[1]}%`); setTimeout(() => pic.closest(".shot") && pic.closest(".shot").style.setProperty("--ox", `${him[1]}%`)); M.people(pic, l); }, ...(say ? { text: line } : {}), ms: 2600 });
    X.film(shots, () => { X.close(); done(); });
  };
  const p0 = T.play;
  T.play = (e, done = T.close) => {
    const key = `${e && e.title}${String((e && e.text) || "").slice(0, 30)}`, old = BL.era && BL.era.trip && BL.era.trip();
    if (!e || !e.photo || e.nofilm || old || key === last || !BL.cinema.enabled() || document.getElementById("cpPage") || document.getElementById("blCinema")) return p0(e, done);
    last = key; try { M.film(e, () => p0(e, done)); } catch (x) { console.warn("[bl] moment film", x); X.close(); return p0(e, done); }
  };
})();
