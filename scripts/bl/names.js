/* BiggerLife names: people are called what people are called where they come from.
   Your own family has the names of your country. Strangers (lovers, classmates, coworkers, bosses) are as mixed as the
   country really is: name, last name and face always belong together. Nobody in one life shares a first name while there are others left. */
(() => {
  "use strict";
  const BL = window.BL, RAW = window.BL_NAMES;
  if (!BL || !RAW) return;
  const N = (BL.names = {}), CULT = {}, roll = (l) => l[Math.floor(Math.random() * l.length)];
  const pool = (k) => (CULT[k] ||= (([m, f, l]) => ({ m: m.split("|"), f: f.split("|"), l: l.split("|") }))(RAW[k] || RAW.us));
  /* country -> whose names people born there have */
  const NAT = {}, put = (k, l) => l.split(" ").forEach((c) => (NAT[c] = k));
  Object.keys(RAW).forEach((k) => k !== "arab" && (NAT[k] = k));
  put("arab", "ae sa qa kw bh om ye iq"); put("lb", "lb sy jo ps"); put("eg", "eg sd"); put("ma", "ma dz tn ly mr"); put("us", "us gu"); put("gb", "gb au nz ca mt gi im je gg"); put("jm", "jm bb bs tt ag dm gd kn lc vc gy bz sr"); put("ie", "ie"); put("fr", "fr mc sc"); put("de", "li"); put("at", "at"); put("it", "it sm va"); put("es", "es ad gq"); put("mx", "mx pr gt hn sv ni cr pa cu do"); put("ar", "ar uy py"); put("cl", "cl bo"); put("co", "co ve ec pe"); put("nl", "nl aw"); put("ro", "ro md"); put("al", "al xk"); put("gr", "gr cy"); put("ru", "ru"); put("tj", "tj"); put("ir", "ir"); put("tj", "af tm"); put("cn", "cn tw hk mo sg"); put("kr", "kr kp"); put("th", "th la"); put("my", "my bn"); put("id", "id tl"); put("bd", "bd"); put("np", "np bt"); put("in", "in mu mv"); put("ng", "ng"); put("gh", "gh lr sl gm"); put("sn", "sn ml gn ci bf ne tg bj gw td cf"); put("cd", "cd cg cm ga bi rw mg"); put("ke", "ke tz ug ss"); put("et", "et er"); put("so", "so dj km"); put("za", "za sz ls na"); put("zw", "zw zm mw bw"); put("cv", "cv st ao mz"); put("pw", "ws to fj vu sb pg ki tv nr mh fm pw");
  const REG = window.BL_REGIONS || { city: {}, of: {}, group: {}, whole: {} };
  N.culture = (c) => { c = String(c || "").toLowerCase(); return REG.whole[c] || NAT[c] || "us"; };
  /* the names of the place you're in: the city's own, if it has its own */
  N.local = (c = here(), city = typeof state !== "undefined" && state && c === here() ? state.city : "") => REG.city[`${c}/${city}`] || N.culture(c);
  const OWN = (c) => [N.culture(c), NAT[c], ...Object.entries(REG.city).filter(([k]) => k.startsWith(`${c}/`)).map(([, v]) => v), ...Object.keys(REG.of).filter((k) => REG.of[k] === c)].filter(Boolean);
  /* everybody who came from somewhere else, by the kind of face they have */
  const FROM = { w: "gb gb gb us us fr fr de de ru ru it pl ua", sw: "it it es gr pt", b: "ng ng gh ke et so sn cd", m: "mx mx co br ph", i: "mx co", ea: "cn cn cn kr kr jp", sea: "ph ph ph id id vn th my", sa: "in in in in pk pk bd np lk", me: "eg eg lb lb ma ir", ca: "tr tr ir ge am kz", p: "pw" };
  const GULF = "ae qa kw bh om sa", isGulf = (c) => GULF.split(" ").includes(c), here = () => String((typeof state !== "undefined" && state && state.country) || "us").toLowerCase();
  const share = (c) => { try { return FL_DEMO.mix(c); } catch { return []; } };
  /* is this group at home here? Then it has the names of the country */
  N.home = (c, g) => { if (isGulf(c)) return g === "me"; if ((c === "us" || c === "ca") && g === "m") return false; const l = share(c), top = Math.max(0, ...l.map((x) => x.pct)), mine = (l.find((x) => x.g === g) || {}).pct || 0; return !l.length || mine === top || mine >= 12; };
/* the rule of the lux mod: whoever you meet in a country has a first and a last name of that country, always as a pair.
     Only now and then somebody really comes from abroad, and then the game says from where */
  const FAR = { ae: 0.14, qa: 0.14, kw: 0.1, bh: 0.1, us: 0.16, ca: 0.16, au: 0.14, gb: 0.12, sg: 0.12 };
  N.pick = (c = here()) => {
    const l = share(c), any = (x) => { const sum = x.reduce((a, y) => a + y.pct, 0); let r = Math.random() * sum; for (const y of x) if ((r -= y.pct) <= 0) return y.g; return x.length ? x[x.length - 1].g : null; };
    const homes = l.filter((x) => N.home(c, x.g)), others = l.filter((x) => !N.home(c, x.g) && FROM[x.g]);
    if (others.length && Math.random() < (FAR[c] ?? 0.05)) { const g = any(others), k = REG.group[`${c}/${g}`]; return { g, k: k || roll(FROM[g].split(" ")), away: !k }; }
    const g = any(homes), special = REG.group[`${c}/${g}`]; return { g, k: special || (Math.random() < 0.85 ? N.local(c) : N.culture(c)), away: false };
  };

  /* ---- one person at a time: name, last name and look come from the same place ---- */
  let mixing = 0, cur = null, used = { n: 0, l: 0 };
  const load = (k) => { const l = pool(k).l; LAST.length = 0; LAST.push(...l); };
  const next = () => { cur = N.pick(); used = { n: 0, l: 0 }; load(cur.k); };
  const seen = () => { if (!state || !state.lifeId) return new Set(); const m = (state.blNames ||= []); if (m.length > 700) m.splice(0, 300); return new Set([...m, state.first, ...["family", "friends", "lovers", "exes", "parents"].flatMap((k) => (state[k] || []).map((o) => o && o.first))]); };
  const first = (k, g) => { const all = pool(k)[g === "f" ? "f" : "m"], s = seen(), free = all.filter((n) => !s.has(n)), n = roll(free.length ? free : all); if (state && state.lifeId) state.blNames.push(n); return n; };
  uname = function (g, country) { if (country) return first(N.local(country), g); if (!mixing) { load(N.local()); return first(N.local(), g); } if (used.n) next(); used.n = 1; return first(cur.k, g); };
  window.blLast = (country) => roll(pool(country ? N.local(country) : mixing && cur ? cur.k : N.local()).l);
  try { NAMES_FOR("us"); } catch {} /* the game keeps its own copy of this list before it changes */
  window.NAMES_FOR = (c) => { const p = pool(mixing && cur && (!c || c === here()) ? cur.k : N.local(String(c || here()).toLowerCase())); return { m: p.m, f: p.f, last: p.l }; };
  const wrap = (f, name) => function () { mixing++; next(); const out = []; try { const r = f.apply(this, arguments); (Array.isArray(r) ? r : [r]).forEach((o) => out.push(o)); return r; } finally { mixing--; if (!mixing) { out.forEach((o) => N.tag(o)); cur = null; load(N.local()); } void name; } };
  /* the face follows the name. A family in the Gulf looks like a family from the Gulf */
  window.blGroup = (country, group) => { if (group) return group; if (mixing && !country && cur) { if (used.l) next(); used.l = 1; return cur.g; } return isGulf(String(country || here()).toLowerCase()) ? "me" : group; };
  /* where somebody is from, if it isn't here: found again by the name itself */
  const WHERE = { gb: "the United Kingdom", us: "the United States", arab: "the Gulf", ph: "the Philippines", cd: "Congo", cz: "the Czech Republic", nl: "the Netherlands" };
  N.where = (k) => WHERE[k] || (window.COUNTRIES && COUNTRIES[k] ? COUNTRIES[k][0] : "");
  N.tag = (o) => { if (!o || !o.first || !o.last || !o.look) return; if (OWN(here()).some((k) => pool(k).l.includes(o.last) && pool(k)[o.g === "f" ? "f" : "m"].includes(o.first))) return; const k = Object.keys(RAW).find((c) => pool(c).l.includes(o.last) && pool(c)[o.g === "f" ? "f" : "m"].includes(o.first)); if (k) o.blFrom = REG.of[k] || k; };
  makeLover = wrap(makeLover, "lover"); schoolPerson = wrap(schoolPerson, "school"); makeCoworkers = wrap(makeCoworkers, "coworkers"); person = wrap(person, "person"); openCoworkers = wrap(openCoworkers, "boss");
  N.mixed = (f) => wrap(f, "mixed");
  if (BL.work) ["interview", "hire"].forEach((k) => BL.work[k] && (BL.work[k] = wrap(BL.work[k], k)));

  /* ---- a word from home ---- */
  const HI = { il: "Shalom", arab: "Marhaba", eg: "Ahlan", lb: "Marhaba", ma: "Salam", ir: "Salam", tr: "Merhaba", in: "Namaste", np: "Namaste", pk: "Salaam", bd: "Salaam", lk: "Ayubowan", cn: "Ni hao", jp: "Konnichiwa", kr: "Annyeong", vn: "Xin chào", th: "Sawasdee", ph: "Kumusta", id: "Halo", my: "Hai", fr: "Salut", be: "Salut", sn: "Salut", cd: "Salut", ht: "Bonjou", de: "Hallo", at: "Servus", ch: "Grüezi", lu: "Moien", nl: "Hoi", it: "Ciao", es: "Hola", mx: "Hola", ar: "Hola", cl: "Hola", co: "Hola", pt: "Olá", br: "Oi", cv: "Olá", se: "Hej", dk: "Hej", no: "Hei", fi: "Moi", is: "Hæ", pl: "Cześć", cz: "Ahoj", sk: "Ahoj", hu: "Szia", ro: "Bună", bg: "Zdravey", gr: "Yia sou", al: "Përshëndetje", rs: "Zdravo", hr: "Bok", ba: "Zdravo", me: "Zdravo", mk: "Zdravo", si: "Živjo", ee: "Tere", lv: "Sveiki", lt: "Labas", ru: "Privet", by: "Pryvitanne", ua: "Pryvit", ge: "Gamarjoba", am: "Barev", az: "Salam", kz: "Salem", uz: "Salom", kg: "Salam", ke: "Habari", et: "Selam", so: "Salaam", za: "Sawubona", zw: "Mhoro", gh: "Akwaaba", ng: "How far", pw: "Talofa", mn: "Sain uu", kh: "Suosdey", mm: "Mingalaba" };
  N.hello = (o) => HI[(o && o.blFrom) || N.culture(here())] || "";
  addEventListener("bl-life-ready", () => { try { load(N.local()); } catch {} });

  /* somebody new, from a place: used by the first screen of the game */
  N.born = (g, c, city) => { const l = share(c), top = l.length ? l.reduce((a, x) => (x.pct > a.pct ? x : a)).g : null, k = N.local(c, city); return { first: roll(pool(k)[g === "f" ? "f" : "m"]), last: roll(pool(k).l), face: isGulf(c) ? "me" : top }; };
  /* a life begins before this file is read, so the first names in it are nobody's. Put that right, once, on the day you're born */
  N.birth = () => {
    if (typeof state === "undefined" || !state || state.age > 0 || state.blNamed || !state.parents || !state.country || state.species && state.species !== "human") return; state.blNamed = 1;
    const old = [], k = N.local(), P = typeof PICK !== "undefined" ? PICK : null, change = (a, b) => { if (a && b && a !== b) old.push([a, b]); return b; };
    if (!(P && P.last)) SURNAME = change(SURNAME, roll(pool(k).l)); if (!(P && P.first)) state.first = change(state.first, first(k, /^f/i.test(state.gender || "") ? "f" : "m"));
    if (P && P.last) { const c = Object.keys(REG.of).concat(k).find((x) => pool(x).l.includes(SURNAME)); if (c && REG.of[c] === here()) state.blCult = c; }
    state.parents.forEach((p) => { if (!p.typed && !(P && P.royal)) p.first = change(p.first, first(state.blCult || k, p.gender === "f" ? "f" : "m")); });
    const pn = document.getElementById("pname"); if (pn) pn.textContent = `${state.first} ${SURNAME}`;
    document.querySelectorAll("#log p").forEach((e) => { let t = e.innerHTML; old.forEach(([a, b]) => (t = t.split(a).join(b))); if (t !== e.innerHTML) e.innerHTML = t; });
  };
  try { N.birth(); } catch {}
})();
