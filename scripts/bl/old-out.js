/* BiggerLife: old out, new in. The game's old Actor, Movie Director, Musician, Indie Artist, Model, Fighter, Combat Sports, Pro Athlete and Celebrity World are replaced by the star careers, and a life that's in the middle of one moves over
   with its fame, awards and money. The old luxury menus live inside The Good Life. The old files stay as they are: their rows are only hidden (style/bl.css) and nobody needs them any more. */
(() => {
  "use strict";
  const BL = window.BL, S = BL && BL.star, T = BL && BL.story; if (!S || !T) return;
  const O = (BL.oldOut = {}), tx = BL.text, el = BL.el, cl = T.cl;
  const has = () => typeof state !== "undefined" && !!state.lifeId && !state.dead;
  /* which old career is this life in the middle of? */
  O.find = () => {
    if (!has()) return null; const j = state.job || {}, A = state.acting || {}, M = state.music || {}, F = state.fighter || {}, D = state.dir || {}, C = state.creative || {}, K = state.combat || {}, y = Number(j.yrs) || 0;
    const L = (l) => (Array.isArray(l) ? l : []), n = (x) => String((x && (x.t || x.title || x.name || x.film || x.n)) || "").slice(0, 60);
    if (j.acting) return { id: "actor", y, works: L(A.credits || A.films || A.roles).map(n), awards: L(A.awards).map(n), job: 1 };
    if (D.active) return { id: "director", y: Number(D.yrs) || 0, works: L(D.films || D.made).map(n), awards: L(D.awards).map(n), end: () => { D.active = false; } };
    if (j.music) return { id: "singer", y, works: L(M.releases).map(n), awards: L(M.awards).map(n), job: 1 };
    if (j.fighter) return { id: "fighter", y, works: [], awards: L(F.belts || F.titles).map(n), job: 1, w: Number(F.w || F.wins) || 0, l: Number(F.l || F.losses) || 0 };
    if (K.active) return { id: "fighter", y: 0, works: [], awards: L(K.titles).map(n), end: () => { K.active = false; } };
    if (j.athlete) { const t = JSON.stringify(j).toLowerCase(), id = /basket|nba/.test(t) ? "basketball" : /tennis/.test(t) ? "tennis" : "soccer"; return { id, y, works: [], awards: [], job: 1, club: j.emp }; }
    for (const [k, id] of [["model", "model"], ["indie", "singer"]]) { const c = C[k] || (C.careers && C.careers[k]); if (c && c.active) return { id, y: Number(c.yrs) || 0, works: L(c.works || c.releases || c.songs).map(n), awards: L(c.awards).map(n), end: () => { c.active = false; } }; }
    return null;
  };
  O.move = () => {
    if (!has() || BL.confined()) return false; const f = O.find(); if (!f) return false; const k = S.K[f.id], y = BL.era && BL.era.year ? BL.era.year() : state.birthYear + state.age; if (!k || !S.live() || state.age < (k.min || 0) || y < (k.from || 0)) return false;
    const fame = T.famous(), base = Math.min(82, 20 + f.y * 2.4 + fame * 0.42), old = state.blStar && state.blStar.c && state.blStar.c[f.id]; if (f.job) state.job = null; f.end && f.end(); const c = old || S.start(f.id, base, f.club && S.team ? {} : {}); if (old && state.blStar) state.blStar.kind = f.id;
    if (fame && state.art) state.art.fame = Math.max(state.art.fame || 0, fame); c.since = Math.min(c.since ?? state.age, state.age - f.y); const yr = state.birthYear + state.age; f.works.filter(Boolean).slice(-12).forEach((t) => (c.works ||= []).push({ t, i: k.icon, y: yr, a: state.age, q: 60 })); f.awards.filter(Boolean).slice(-12).forEach((t) => (c.wins ||= []).push({ n: t, y: yr, a: state.age, big: 1 })); if (f.w) c.tot = { ...(c.tot || {}), w: f.w, l: f.l }; if (k.moved) { try { k.moved(c, fame); } catch (e) { console.warn("[bl] move", e); } } try { S.plan(); } catch {}
    T.log(`${tx("My career goes on, bigger than before")}: ${tx(k.n)}.`); if (typeof renderStats === "function") renderStats(); return f.id;
  };
  let busy = false; const quiet = () => { if (busy) return; busy = true; try { O.move(); } catch (e) { console.warn("[bl] old career", e); } busy = false; };
  if (BL.work && BL.work.enter) { const e0 = BL.work.enter; BL.work.enter = () => { quiet(); return e0(); }; } BL.yearly(quiet);

  /* ---- "Become a Star", with pictures, at the top of the job list ---- */
  const FACES = ["soccer", "actor", "singer", "fighter", "model", "streamer"];
  O.tile = () => { if (typeof sList === "undefined" || !has() || !S.live() || state.age < 5 || sList.querySelector("#blStarTile")) return; const on = S.on(), k = on ? S.K[S.db().kind] : null, b = el("button", "bl-startile"); b.id = "blStarTile"; b.type = "button"; const strip = el("div"); (on ? [S.db().kind] : FACES.filter((id) => S.K[id])).forEach((id) => { const e = el("i"); e.style.backgroundImage = `url(bl/scene-${S.K[id].bg}.webp)`; e.append(el("span", "", S.K[id].icon)); strip.append(e); }); b.append(strip, el("b", "", tx(on ? k.n : "Become a Star")), el("small", "", on ? k.title(S.c()) : tx("Soccer, film, music, fights, fashion, food... Fourteen careers, from the very bottom"))); b.onclick = () => { screen.classList.remove("open"); BL.closeup && BL.closeup.close(); on ? S.open() : S.choose(); }; const kid = [...sList.children].find((e) => e.id !== "pjobRow"); sList.insertBefore(b, kid || null); setTimeout(() => { if (b.isConnected && sList.firstElementChild !== b) sList.prepend(b); }, 60); };
  const wrap = (name) => { const f0 = window[name]; if (typeof f0 !== "function") return; const f = function (...a) { const r = f0.apply(this, a); try { O.tile(); } catch (e) { console.warn("[bl] tile", e); } return r; }; window[name] = f; try { (0, eval)(`${name} = window.${name}`); } catch {} }; wrap("openOccupation");
  /* anything that still leads to an old door opens the new one */
  document.addEventListener("click", (e) => { const r = e.target.closest && e.target.closest('[data-pack="actor"],[data-pack="director"],[data-pack="musician"],[data-pack="fighter"],[data-pack="athlete"],#spCr_indie,#spCr_model,#spCombat,#spCeleb,[data-act="fame_acts"]'); if (!r || !has() || !S.live()) return; e.stopImmediatePropagation(); e.preventDefault(); screen.classList.remove("open"); quiet(); if (r.id === "spCeleb" || r.dataset.act === "fame_acts") return S.on() || T.famous() > 0 ? O.famous() : S.choose(); S.on() ? S.open() : S.choose(); }, true);
  O.famous = () => { if (S.on()) return S.famous(); if (BL.fame && BL.fame.page) { S.choose(); } };

  /* ---- on the map: the old rows step aside for the new ones ---- */
  Object.assign((BL.townSwap ||= {}), { fame_acts: ["fame"], actLuxury: ["goodlife"], actLuxLiving: ["goodlife"], actLuxProps: ["goodlife"], actLuxSocial: ["social", "fame"] });
  BL.townRows.push(["befamous", "fun", "emoji/1f31f.png", "Being Famous", "Red carpet, fan mail, photographers, followers", () => has() && S.live() && S.on() && T.famous() >= 5 && !BL.confined(), () => { screen.classList.remove("open"); S.famous(); }]);
  /* the followers from the old luxury account come along to the new fame */
  BL.yearly(() => { if (!has() || !state.blStar || state.blStar.oldFol) return; const l = state.luxSocial || state.luxurySocial, n = l && (Number(l.followers) || (Array.isArray(l.accounts) ? l.accounts.reduce((s, a) => s + (a.followers || 0), 0) : 0)); if (n > 500) { state.blStar.oldFol = 1; const c = S.c(); if (c && c.subs != null) c.subs += Math.round(n); S.addFame(Math.min(9, Math.log10(n))); T.log(tx("My old followers have found me again.")); } });
})();
