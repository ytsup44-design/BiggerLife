/* BiggerLife: everybody you've ever slept with. Friends, neighbors and colleagues stay where they are; strangers used to vanish the next morning. Now they're kept in state.blBeds, on the side, next to the exes.
   Whoever the game makes up passes through makeLover, so those are watched for a while: once a night with one of them has happened, they're written down. Grown-ups only. */
(() => {
  "use strict";
  const BL = window.BL, P = BL && BL.people; if (!P || typeof makeLover !== "function") return;
  const B = (BL.beds = {}), seen = [], MAX = 60, has = () => typeof state !== "undefined" && !!state && !!state.lifeId && Array.isArray(state.lovers), nm = (o) => `${o.first || ""} ${o.last || ""}`.trim();
  B.db = () => (has() ? (state.blBeds ||= []) : []);
  const slept = (B.slept = (o) => !!(o.intimate || o.lovedAt != null || o.blNights || o.blOneNight));
  /* somebody you slept with who isn't written down anywhere else */
  B.add = (o, n = 1) => { if (!has() || state.age < 18 || !o || !o.first || !o.look) return null; const l = B.db(), name = nm(o); if (state.lovers.some((x) => nm(x) === name)) return null; let e = l.find((x) => nm(x) === name); if (e) { if (e.at !== state.age || n > 1) e.n = (e.n || 1) + 1; e.at = state.age; e.lovedAt = state.age; return e; } const off = Number(o.ageOffset); e = { ...JSON.parse(JSON.stringify({ first: o.first, last: o.last, g: o.g, look: o.look, job: o.job, prof: o.prof, outfit: o.outfit, sexuality: o.sexuality, looks: o.looks, celeb: o.celeb, livesIn: o.livesIn })), ageOffset: Number.isFinite(off) ? off : 0, rel: Math.max(30, Math.min(100, Number(o.rel) || 45)), intimate: true, blOneNight: 1, at: state.age, lovedAt: state.age, n: 1 }; if (state.age + e.ageOffset < 18) return null; l.push(e); if (l.length > MAX) l.splice(0, l.length - MAX); return e; };
  const make0 = makeLover; makeLover = window.makeLover = function (...a) { const o = make0.apply(this, a); if (o) { seen.push(o); if (seen.length > 90) seen.shift(); } return o; };
  const known = (o) => { const n = nm(o); return [state.lovers, state.exes, state.friends, state.family, state.parents].some((l) => (l || []).some((x) => x === o || nm(x) === n)) || (P.work() || []).some((p) => p.obj === o) || !!(P.kin && P.kin("all", true).some((p) => p.obj === o)); };
  B.scan = () => { if (!has() || state.dead || state.age < 18) return; for (let i = seen.length - 1; i >= 0; i--) { const o = seen[i]; if (!slept(o)) continue; seen.splice(i, 1); if (!known(o)) B.add(o); } };
  setInterval(B.scan, 2600);
  if (typeof hookupResult === "function") { const h0 = hookupResult; hookupResult = window.hookupResult = function (e, t, a) { const r = h0.call(this, e, t, a); try { const f = [state.friends, state.exes].flat().find((x) => nm(x) === nm(e)); if (f) { f.intimate = true; f.lovedAt = state.age; } else if (!state.lovers.some((x) => nm(x) === nm(e))) B.add(e); } catch (x) { console.warn("[bl] beds", x); } return r; }; }
  /* the list for the page: [person, what it is] */
  const inBeds = (o, i) => ({ key: `bed:${i}`, kind: "new", nb: 1, bed: 1, obj: o, i, age: state.age + (o.ageOffset || 0), g: o.g || "f", name: nm(o), rel: Math.max(0, Math.min(100, Number(o.rel) || 0)), tag: "" });
  P.beds = () => { if (!has() || state.age < 18) return []; const own = new Set(P.list().map((p) => p.name)); return B.db().map((o, i) => !o.dead && !own.has(nm(o)) && inBeds(o, i)).filter((p) => p && p.age <= 90); };
  P.slept = () => { if (!has() || state.age < 18) return []; const s = new Set(), l = [...P.list().filter((p) => p.kind === "friend"), ...P.work(), ...(P.kin ? P.kin() : []), ...(state.blStreet && BL.street && BL.street.data ? BL.street.data().list.filter((h) => h.o && !h.o.dead).map((h) => ({ ...BL.story.person(h.o), key: `street:${nm(h.o)}`, nb: 1, street: 1 })) : [])].filter((p) => p.age >= 18 && slept(p.obj) && !p.obj.blCousin); return [...l, ...P.beds()].filter((p) => !s.has(p.name) && s.add(p.name)); };
  const find0 = P.find; P.find = (obj) => find0(obj) || (has() ? P.beds().find((p) => p.obj === obj) : undefined);
})();
