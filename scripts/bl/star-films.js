/* BiggerLife acting: you pick a script, you audition, and then you're IN the film: what your character does, and how you play it. Your choices make the ending, the reviews,
   what the director thinks of you, and what you're known for. Directors, rivals and co-stars stay. TV seasons go on from what you did. No small games, except in acting class.
   Words in star-films-data.js. Plugs into star-arts.js (A.act, A.end). Grown-ups only for love; the door shuts. Test link only (?newlook=1).
   On the career: made films played, tags what you're known for, co your favourite co-star, promise a part somebody's promised you. On an event: e.film { id, two, p: picks, h: ways }. */
(() => {
  "use strict";
  const BL = window.BL, S = BL && BL.star, A = S && S.art, X = A && A.act, D = window.BL_FILMS, V = BL && BL.love;
  let on = false; try { on = sessionStorage.getItem("blNewLook") === "1"; } catch {}
  if (!on || !X || !D || !V) return;
  const T = BL.story, K = S.K.actor, W = (S.films = {}), { roll, mix, cl, btn } = T, el = BL.el, tx = BL.text, P = Math.random, nm = S.nm, acts = (...a) => BL.estate.acts(...a), c1 = (x) => Math.max(0, Math.min(1, x));
  const ALL = [...D.films, ...D.kids], F = (id) => ALL.find((f) => f.id === id), grown = () => state.age >= 18, kid = () => state.age < 16;
  const deal = (c, k, l) => S.deal(c, k, l), gig = X.gig, ev0 = K.ev, year0 = K.year;

  /* ---- who's in it ---- */
  const per = (o) => T.find(o) || T.person(o), dir = () => S.who("coach");
  W.cast = (c, f) => {
    const love = f.kind === "love", g = love ? S.G2() : "", fits = (o) => o && !o.dead && (!love || (o.g || per(o).g) === g) && (!love || o.blCo !== "legend"), old = (c.co || []).filter((o) => fits(o) && (!grown() ? per(o).age < 18 : per(o).age >= 18));
    if (old.length && P() < 0.5) return old.sort((a, b) => (b.rel || 0) - (a.rel || 0))[0];
    const k = !grown() ? roll(["diva", "newcomer"]) : roll(love ? ["diva", "newcomer", "method"] : ["diva", "legend", "newcomer", "method"]), a = state.age;
    const o = !grown() ? S.kid("", Math.max(5, a)) : T.make({ ...(g ? { g } : {}), ages: k === "legend" ? [60, 74] : k === "newcomer" ? [Math.max(18, Math.min(a, 30) - 6), Math.max(20, Math.min(a, 32))] : [Math.max(18, a - 6), Math.max(21, a + 6)] }).obj;
    o.blCo = k; o.job = "Actor"; o.rel = 42 + Math.floor(P() * 14); (c.co ||= []).push(o); if (c.co.length > 8) c.co.splice(c.co.reduce((m, x, i, l) => ((x.rel || 0) < (l[m].rel || 0) ? i : m), 0), 1); return o;
  };
  const coOf = (e) => { const c = S.c(); return (e.film.co && (c.co || []).find((o) => `${o.first} ${o.last}` === e.film.co)) || null; };
  const TYPE = { diva: "Only blue sweets. Only from the left", legend: "Ninety films. Knows everything. Says nothing", newcomer: "First film. Still says thank you to the lamps", method: "Nobody's ever heard the real voice" };

  /* ---- what you're known for ---- */
  const KNOWN = { h: "The heartthrob", v: "The villain", c: "The clown", b: "The hero" };
  W.known = (c = S.c()) => { const l = Object.entries((c && c.tags) || {}).sort((a, b) => b[1] - a[1]); return l.length && l[0][1] >= 5 && l[0][1] >= 1.35 * ((l[1] || [0, 0])[1]) ? l[0][0] : ""; };
  const bent = (f) => { const n = {}; f.s.forEach((s) => s[2].forEach((x) => (n[x[2]] = (n[x[2]] || 0) + 1))); return n; };
  const suits = (c, f) => { const k = W.known(c); return !k || !f ? 0 : (bent(f)[k] || 0) >= 4 ? 1 : (bent(f)[k] || 0) <= 2 ? -1 : 0; };

  /* ---- a picture with black bars ---- */
  const frame = (o) => {
    T.skin = "star"; const b = T.page(tx(o.title), null), st = T.stage(b, o.bg, o.who || [], o.ck, o.mood, o.cl), r = document.getElementById("blStory"); r.classList.toggle("film", !!o.film);
    if (o.film) st.el.append(el("span", "fm-bar"), el("span", "fm-bar fm-slate", tx(o.slate || "")));
    const card = el("div", "bl-schoolcard"); if (o.small) card.append(el("small", "fm-note", o.small)); card.append(el("p", "", o.text)); const l = el("div", "bl-schoolacts"); card.append(l);
    o.choices.forEach(([t, fn, sub], i) => { const x = btn(t, "", () => fn(st), `choice-${i}`); if (sub) x.append(el("small", "", tx(sub))); l.append(x); }); b.append(card); return st;
  };
  const off = (fn) => (...a) => { const r = document.getElementById("blStory"); r && r.classList.remove("film"); fn(...a); };
  /* how you play it: what the director wants is safe, anything else is brave. done(way, worked) */
  const STY = ["q", "b", "f", "c"];
  W.ways = (c, want) => (kid() ? ["q", "f", "k"] : [want, ...mix(STY.filter((x) => x !== want)).slice(0, 2)].sort()).map((w) => [deal(c, `h${w}`, D.how[w][0]), w]);
  W.odds = (c, way, want) => c1((way === want ? 0.74 : 0.34) + ((c.sk.feeling || 20) - 35) / 260 + ((c.en ?? 60) < 25 ? -0.1 : 0));
  W.cut = (c, way, want, done) => {
    const ok = P() < W.odds(c, way, want), p = dir(), brave = way !== want, d = ok ? (brave ? 8 : 4) : brave ? -7 : -3; c.boss = cl((c.boss ?? 50) + d); BL.sound(ok ? "a16_sndSimonCorrect.wav" : "a16_sndSimonIncorrect.wav");
    const b = T.page(tx(ok ? "\"CUT! Print it!\"" : "\"CUT!\""), null), st = T.stage(b, "studio", p ? [p] : [], "casual", ok ? "happy" : "angry", K.wear); document.getElementById("blStory").classList.remove("film"); st.me.act(ok ? "cheer" : "no", 1500);
    b.append(el("p", "bl-hint big", tx(deal(c, `${way}${ok ? "y" : "n"}`, D.how[way][ok ? 1 : 2]))), T.chips([[p ? nm(p) : tx("The director"), d], ...(brave && ok ? [[tx("Brave"), 0]] : [])]), btn("Go on", "bl-go", () => done(ok, brave), "next"));
  };
  const fillF = (t, f) => S.fill(t).replace(/\{k\}/g, f.k);

  /* ---- between two scenes: one thing, never the same one until you've seen them all ---- */
  W.between = (e, c, f, done) => {
    const o = coOf(e), co = o && per(o), d = dir(), put = (t) => S.fill(t).replace(/\{n\}/g, co ? nm(co) : tx("somebody")).replace(/\{d\}/g, d ? nm(d) : tx("the director")), pool = [];
    if (kid()) pool.push(["ks", X.KSET.map((x) => ["On the Set", x[3] || "tvstudio", x[0], x[1], x[2]])]);
    else {
      if (co && f && f.kind === "love" && grown() && co.age >= 18) pool.push(["lv", D.love, 4]);
      if (co && grown() && o.blCo && D.co[o.blCo]) pool.push([`co${o.blCo}`, D.co[o.blCo], 2]);
      if (co && f && f.away && grown()) pool.push(["aw", D.away, 3]); pool.push(["wr", D.wrong, 1]);
    }
    const bag = pool.flatMap((x) => Array(x[2] || 1).fill(x)), [key, l] = roll(bag), x = deal(c, `b${key}`, l), who = key === "ks" ? (x[4] ? S.who(x[4]) : null) : key === "wr" ? (/\{d\}/.test(x[2]) ? d : null) : co; S.took(); T.skin = "star";
    T.play({ title: x[0], bg: x[1], ...(who ? { who } : {}), wear: key === "aw" ? "casual" : K.wear, myWear: key === "aw" ? "casual" : K.wear, text: put(x[2]), choices: x[3].map((q) => q.map((s, i) => (i === 0 || i === 2 || i === 4 ? put(s) : s))) }, () => { if (key === "lv" && o) e.film.hot = 1; done(S.took()); });
  };

  /* ---- your own life, when the film's too close to it ---- */
  const LIFE = {
    split: () => (state.exes || []).some((o) => o.wasMarried || o.divorced || o.married) || (T.partner() && T.partner().rel < 35), love: () => false, alone: () => !T.partner() && BL.people.list().filter((p) => p.kind === "friend" && !p.obj.dead).length < 2,
    loss: () => (state.parents || []).some((o) => o && o.dead) || (state.family || []).some((o) => o && o.dead),
  };
  const LT = { split: "It says \"Sasha\" in the script. You read another name. Every time.", alone: "You don't have to look for this feeling. You only have to go home and turn on the light.", loss: "There's somebody you'd like to call after this scene. You can't call them any more." };
  const life = (e, c, f, done) => { if (!f.life || !LT[f.life] || !LIFE[f.life]()) return done(0); frame({ title: "Too Close", bg: "backstage", cl: K.wear, text: tx(LT[f.life]), choices: [["Use it", () => { state.stats.Happiness = clamp(state.stats.Happiness - 6); e.film.real = 1; done(13); }, "It'll be better. It'll hurt"], ["Keep it out of this", () => done(0), "It's only a film"]] }); };

  /* ---- the shoot ---- */
  W.scene = (e, c, f, s, slate, pre, done) => {
    const o = coOf(e), co = o && per(o), d = dir(), want = f.want, note = tx(deal(c, `nt${kid() ? "k" : want}`, D.note[kid() ? "k" : want])), w = kid() ? "k" : want, who = co ? [co] : [];
    const look = { film: 1, slate, bg: s[0], who, cl: f.cl, ck: f.ck };
    frame({ ...look, title: `"${e.film.n}"`, text: fillF(`${pre ? `${tx(pre)} ` : ""}${tx(s[1])}`, f), choices: s[2].map((x, i) => [fillF(x[0], f), () => {
      if (x[2]) { c.tags ||= {}; c.tags[x[2]] = (c.tags[x[2]] || 0) + 1; } (e.film.p ||= []).push(i);
      const t = frame({ ...look, title: tx("And how do you play it?"), small: `${d ? nm(d) : tx("The director")}: ${note}`, text: fillF(x[1], f), choices: W.ways(c, w).map(([l, way]) => [l, () => W.cut(c, way, w, (ok, brave) => { (e.film.h ||= []).push(ok ? (brave ? 2 : 1) : 0); done(ok ? (brave ? 0.97 : 0.76) : brave ? 0.2 : 0.38); }), way === w ? "" : "Risky"]) }); t.me.act("nod", 1200);
    }]) });
  };
  /* a film that isn't one of the twelve: a small part, a real title, two takes */
  const FW = { scared: "q", love: "q", sad: "q", angry: "c", proud: "b", funny: "f" };
  W.take = (e, c, text, want, bg, done) => { const d = dir(), w = kid() ? "k" : want; frame({ film: 1, slate: "TAKE 1", title: e.film ? `"${e.film.n}"` : tx(e.n), bg, cl: K.wear, small: `${d ? nm(d) : tx("The director")}: ${tx(deal(c, `nt${w}`, D.note[w]))}`, text: tx(text), choices: W.ways(c, w).map(([l, way]) => [l, () => W.cut(c, way, w, (ok, brave) => done(ok ? (brave ? 0.95 : 0.74) : brave ? 0.22 : 0.38)), way === w ? "" : "Risky"]) }); };
  W.feel = (e, c, done) => { const x = deal(c, "fl", X.FEELS); W.take(e, c, `${tx(x[0])} ${tx("Your line:")} "${tx(x[1])}"`, FW[x[2]] || "q", "studio", done); };
  W.shoot = (e, c, fin) => {
    const f = F(e.film.id), qs = []; let ex = 0; e.film.p = []; e.film.h = []; const avg = () => c1(qs.reduce((a, b) => a + b, 0) / Math.max(1, qs.length) + ex / 75);
    const wrap = () => { const r = A.end(e, c, avg(), true), pr = S.next && (c.ev || []).find((x) => x.k === "prem" && x.film === e.film); if (pr && e.film.h.filter((h) => h === 2).length >= 2) e.film.brave = 1; if (e.film.lie) { r.chips = [...(r.chips || []), [tx("The agent \"forgot\" something"), -1]]; if (r.chips && r.pay) S.money(-Math.round(r.pay * 0.3)); } fin(r); };
    if (!f) return W.feel(e, c, (q) => { qs.push(q); W.between(e, c, null, (x) => { ex += x; W.feel(e, c, (q2) => { qs.push(q2); wrap(); }); }); });
    if (e.film.two) return W.scene(e, c, f, [f.s[2][0], f.two[0], f.two[1]], "PART 2", "", (q) => { qs.push(q, q); W.between(e, c, f, (x) => { ex += x; wrap(); }); });
    life(e, c, f, (l) => { ex += l; W.scene(e, c, f, f.s[0], "SCENE 1", "", (q) => { qs.push(q); W.scene(e, c, f, f.s[1], "SCENE 2", "", (q2) => { qs.push(q2); W.between(e, c, f, (x) => { ex += x; W.scene(e, c, f, f.s[2], "LAST SCENE", f.s[2][3][e.film.p[0]], (q3) => { qs.push(q3, q3); wrap(); }); }); }); }); });
  };
  const fake = (e) => { const f = F(e.film.id), n = () => Math.floor(P() * 3); if (f) { e.film.p = e.film.two ? [n()] : [n(), n(), n()]; e.film.h = []; } };

  /* ---- the premiere: your version, from beginning to end ---- */
  W.ending = (e) => { const f = F(e.film.id), p = e.film.p || []; return !f || !p.length ? "" : e.film.two ? f.two[1][p[0]][1] : f.end[p[2] ?? 0]; };
  W.prem = (e, c, fin) => {
    const f = F(e.film.id), p = e.film.p || [], o = coOf(e), co = o && per(o), done = () => { e.fq = c1(e.fq + (e.film.brave ? 0.08 : 0)); const r = A.end(e, c, e.fq, true); fin(f && p.length ? { ...r, text: `${e.film.two ? "" : `${tx("Your ending")}: "${tx(W.ending(e))}". `}${r.text || ""}` } : r); };
    if (!f || !p.length) return S.film([{ bg: "cinema", cls: "wide", who: "me", wear: "formal", big: `"${e.film.n}"`, crowd: 1 }], done);
    const who = ["me", ...(co ? [co] : [])], sh = (bg, t, cls) => ({ bg, cls, who, wear: f.cl, text: fillF(t, f), ms: 2200 + t.length * 32 });
    S.film([{ bg: "cinema", cls: "wide", text: tx("It goes dark. There you are. You're enormous."), crowd: 1 }, { bg: (e.film.two ? f.s[2] : f.s[0])[0], cls: "push", big: `"${e.film.n}"` }, ...(e.film.two ? [sh(f.s[2][0], f.two[1][p[0]][1], "hold")] : [sh(f.s[0][0], f.s[0][2][p[0]][1], "wide"), sh(f.s[1][0], f.s[1][2][p[1]][1], "push"), sh(f.s[2][0], f.s[2][2][p[2]][1], "hold"), { bg: f.s[2][0], cls: "push", big: tx(f.end[p[2]]) }])], done);
  };

  /* ---- scripts on the table ---- */
  const TAG = { money: "For the money", prize: "For the prize", heart: "For your heart" }, KT = { love: "Romance", action: "Action", hero: "Superheroes", scary: "Horror", drama: "Drama", funny: "Comedy", space: "Space", family: "For children" }, TK = { money: ["action", "hero", "space", "family"], prize: ["drama", "scary"], heart: ["love", "funny"] };
  W.pile = (c) => {
    const made = c.made ||= [], two = (c.two ||= []), L = A.lvl(c), ok = (f) => !made.includes(f.id) && (grown() || f.kind !== "love") && !(f.id === "half" && !grown()), known = W.known(c);
    return ["money", "prize", "heart"].map((t) => {
      const sq = (c.works || []).find((w) => w.fid && !two.includes(w.fid) && w.q >= 0.62 && state.age - w.a >= 2 && F(w.fid) && F(w.fid).tag === t && F(w.fid).two), left = D.films.filter((f) => f.tag === t && ok(f)).sort((a, b) => (known ? (bent(b)[known] || 0) - (bent(a)[known] || 0) : 0) || P() - 0.5), sz = Math.max(2, Math.min(5, L + (t === "money" ? 1 : 0) + (c.promise === t ? 1 : 0))), lie = S.db().agent && P() < 0.2 ? 1 : 0;
      let x; if (sq && (!left.length || P() < 0.6)) { const f = F(sq.fid); x = { id: f.id, two: 1, n: `${f.t} 2`, k: f.kind, co: sq.co, log: "Your hit's coming back. So's everybody who was in it. They've built all of it up again, down to the last cup." }; }
      else if (left.length) { const f = left[0]; x = { id: f.id, n: f.t, k: f.kind, log: f.log }; }
      else { let f = null, g = 0; do f = X.film(c, sz); while (g++ < 12 && !TK[t].includes(f.k)); x = { ...f, log: `${tx("You'd be")} ${tx(f.r)}.` }; }
      const call = c.promise === t || !!x.two || (c.boss ?? 50) >= 78 || L >= 4; return { ...x, tag: t, size: sz, lie, call, riv: !call && P() < 0.4 };
    });
  };
  const AG = (x) => S.fill(roll((x.lie ? D.lie : D.say)[x.tag]));
  W.sign = (c, e, x) => { const f = F(x.id), film = { id: x.id, n: x.n, k: x.k, r: f ? "the lead" : x.r, two: x.two || 0, lie: x.lie, tag: x.tag }; const o = x.co ? (c.co || []).find((q) => `${q.first} ${q.last}` === x.co) || W.cast(c, f) : W.cast(c, f || { kind: x.k === "love" && grown() ? "love" : "drama" }); film.co = `${o.first} ${o.last}`; if (f) (x.two ? (c.two ||= []) : (c.made ||= [])).push(f.id); if (c.promise === x.tag) c.promise = ""; c.pile = null; S.add(gig("shoot", e.m + 1.4, `"${x.n}"`, `${o.first}. ${tx(TYPE[o.blCo] || "")}.`, { film, size: x.size, i: "🎬", big: x.size >= 4, short: x.n, go: "ACTION!" })); return o; };
  W.pick = (e, c, fin) => {
    c.pile ||= W.pile(c); T.skin = "star"; const b = T.page(tx("Three Scripts"), null), a = S.who("agent"); T.stage(b, a ? "bossoffice" : "kitchen", a ? [a] : [], "smart"); document.getElementById("blStory").classList.remove("film");
    b.append(el("p", "bl-hint big", a ? `${nm(a)} ${tx("lays three scripts on the table.")}` : tx("Three scripts on the kitchen table. One's got a coffee stain on it.")));
    const go = (x) => { c.pile = c.pile.filter((y) => y !== x); const f = F(x.id), yes = () => W.prep(c, f, x, () => { const o = W.sign(c, e, x); fin({ q: 0.72, short: "📜", good: true, title: `"${x.n}"`, big: tx("You've got it!"), text: `${tx("You'll be filming with")} ${o.first} ${o.last}. ${tx(TYPE[o.blCo] || "")}.`, tire: 4, rest: 12 }); }); if (x.call) return yes(); W.audition(c, f, x, (ok) => { c.aud = (c.aud || 0) + 1; if (ok) return yes(); if (c.pile.length) return W.pick(e, c, fin); c.pile = null; fin({ q: 0.3, short: "–", good: false, title: "Three Scripts", big: tx("\"We'll call you.\""), text: tx("The table's empty. There's only the coffee stain."), tire: 6, rest: 14 }); }); };
    c.pile.forEach((x) => { const f = F(x.id), q = el("button", "fm-script"); q.type = "button"; q.dataset.story = `fm-${x.tag}`; q.append(el("small", "", `${tx(TAG[x.tag])} · ${tx(KT[x.k] || "Drama")}`), el("b", "", x.n), el("span", "", tx(x.log))); if (a) q.append(el("i", "", `${nm(a)}: ${AG(x)}`)); const s = suits(c, f), n = [x.call ? (c.promise === x.tag ? "They've promised you this one" : "They want you. No audition") : x.riv ? `${nm(S.who("rival"))} ${tx("wants it, too")}` : "", s > 0 ? "Made for you" : s < 0 ? "Nobody expects you in this" : ""].filter(Boolean).map((t) => tx(t)).join(" · "); if (n) q.append(el("em", "", n)); q.onclick = () => go(x); b.append(q); });
  };
  W.prep = (c, f, x, done) => { if (!f || !f.prep || x.two || (c.prep || []).includes(f.id)) return done(); frame({ title: "Before It Starts", bg: f.s[0][0], cl: K.wear, text: `"${f.t}". ${tx("How far do you go for this part?")}`, choices: [[f.prep[0], () => { (c.prep ||= []).push(f.id); c.en = cl(c.en - 18); const up = S.up(f.prep[2], 7); S.result({ title: f.prep[0], text: tx(f.prep[1]), good: true, chips: [[tx(K.sk[f.prep[2]]), Math.max(1, Math.round(up || 7))], [tx("Energy"), -18]] }, done); }, "It's hard. You'll be better"], ["Learn the lines. That'll do", () => done(), ""]] }); };

  /* ---- the audition ---- */
  const AY = ["The soup looks up. The soup puts down the spoon. \"What did you say your name was?\"", "Nobody says anything. Then all three of them start writing at the same time.", "\"Thank you,\" says the one in the middle. And then, to the other two: \"Send the rest home.\"", "\"Again,\" they say. \"Not because we have to. Because we want to.\""], AN = ["\"You're wonderful,\" they say. \"You're too tall.\" You're not even tall.", "\"Thank you. NEXT!\" You were in the middle of a word.", "You were second. Nobody ever tells you how close second is.", "They smile. They all smile. That's always the worst sign."], AB = [["stage", "A room, a table, three people. One of them's eating soup. \"Whenever you're ready,\" says the soup."], ["hallway", "There are forty of you in the hallway. You've all got the same shirt on. Then they call your name, wrong."], ["rs-office", "They're sitting with their backs to the window. You can only see three outlines, and a biscuit."], ["stage", "\"Just pretend that we aren't here,\" says a woman. She's sitting nine centimeters away from you."]];
  W.audition = (c, f, x, done) => {
    const [bg, t] = deal(c, "ab", AB), want = f ? f.want : roll(STY), r = x.riv ? S.who("rival") : null, s = suits(c, f);
    frame({ title: "The Audition", bg, who: r ? [r] : [], ck: "smart", cl: "smart", small: `"${x.n}". ${tx(f ? f.log : x.log)}`, text: `${tx(t)}${r ? ` ${nm(r)} ${tx("is just coming out, and winks at you.")}` : ""}`, choices: W.ways(c, want).map(([l, way]) => [l, () => {
      const ok = P() < c1((way === want ? 0.66 : 0.4) + (S.rate(c) - 25) / 190 + s * 0.12 - (r ? 0.06 : 0) - (c.en < 30 ? 0.08 : 0)); if (r) { const v = (c.rv ||= { s: 40, w: 0, l: 0 }); ok ? v.w++ : v.l++; }
      S.result({ title: "The Audition", good: ok, big: tx(ok ? "You've got it!" : "\"We'll call you.\""), text: `${tx(deal(c, ok ? "ay" : "an", ok ? AY : AN))}${r ? ` ${ok ? `${nm(r)} ${tx("shakes your hand. A little too hard.")}` : `${nm(r)} ${tx("has got it. Of course.")}`}` : ""}` }, () => (ok && !c.first ? ((c.first = 1), S.cut("firstrole", () => done(true), { cup: x.n })) : done(ok)));
    }]) });
  };

  /* ---- TV: what you did last time isn't forgotten ---- */
  W.ep = (e, c, fin) => {
    const s = c.show; if (!s) return fin({ q: 0.5, title: e.n, text: "" }); const end = (q) => fin(A.end(e, c, q, true));
    if (s.voice) return W.take(e, c, deal(c, "vo", D.voice), "f", "tvstudio", end);
    if (s.kids) { const x = deal(c, "dkset", X.KSET), who = x[2] ? S.who(x[2]) : null; S.took(); return T.play({ title: e.n, bg: x[3] || "tvstudio", ...(who ? { who } : {}), wear: K.wear, myWear: K.wear, text: S.fill(x[0]), choices: x[1] }, () => { const k = S.took(); W.take(e, c, "The last scene. Everything depends on the last thirty seconds.", "q", "tvstudio", (q) => end(c1(q + k / 75))); }); }
    const last = e.short === "Finale", mate = S.who("mate"), st = s.st;
    if (last && st && st.s === s.s) { const x = D.tv[st.i][2][st.p]; return W.take(e, c, `${tx("Last time:")} ${tx(x[1])} ${tx(x[3])}`, roll(STY), "tvstudio", (q) => { s.last = x[1]; end(q); }); }
    if (last) return W.feel({ ...e, film: null }, c, end);
    const i = D.tv.indexOf(deal(c, "tvs", D.tv)), x = D.tv[i];
    frame({ film: 1, slate: `SEASON ${s.s}`, title: tx(x[0]), bg: "tvstudio", who: mate ? [mate] : [], cl: "smart", ck: "smart", small: s.last ? `${tx("Last season:")} ${tx(s.last)}` : `"${s.n}"`, text: tx(x[1]), choices: x[2].map((o, p) => [o[0], () => { s.st = { s: s.s, i, p }; (c.tags ||= {})[o[2]] = ((c.tags || {})[o[2]] || 0) + 1; W.take(e, c, o[1], roll(STY), "tvstudio", end); }]) });
  };

  /* ---- small things ---- */
  const one = (l, key) => (e, c, fin) => { const x = deal(c, key, l); S.took(); T.skin = "star"; T.play({ title: x[0], bg: x[1], wear: K.wear, myWear: K.wear, text: S.fill(x[2]), choices: x[3] }, () => fin(A.end(e, c, c1(0.42 + S.took() / 32), true))); };
  A.D.actor.small = { bg: "studio", steps: () => [], end: (e, c, q) => { c.small = (c.small || 0) + 1; return { fame: 1.6 + q * 2.2, pay: 160 + q * 300, text: tx(q > 0.7 ? "Somebody writes down your name. With a pen. Not in pencil." : q > 0.45 ? "You tell everybody about it. You're in it for four seconds." : "They've cut you out. Your elbow's still in it.") }; } };
  A.D.actor.pick = { steps: () => [], end: () => ({}) };
  const PLAY = {
    pick: W.pick, shoot: W.shoot, prem: W.prem, ep: W.ep, small: one(D.small, "sm"), ad: one(D.ads, "ads"),
    school: (e, c, fin) => W.take(e, c, e.lead ? "You're the prince. There's a sword. It's made of cereal boxes. The dragon's a boy from 4B." : "You're a tree. Third tree from the left. A storm's coming.", "q", "stage", (q) => fin(A.end(e, c, q, true))),
    aud: (e, c, fin) => { const x = e.show || e.film; W.take(e, c, `${tx("A room, a table, three people. One of them's eating soup. \"Whenever you're ready,\" says the soup.")} "${x.n}".`, kid() ? "q" : roll(STY), "stage", (q) => fin(A.end(e, c, q, true))); },
  };
  const play = (e, c, fin) => (PLAY[e.k] ? PLAY[e.k](e, c, off(fin)) : A.play(e, c, fin));
  const sim = (e, c) => {
    if (e.k === "pick") { const l = c.pile || W.pile(c), x = l.find((y) => y.call) || roll(l), ok = x.call || P() < 0.6; if (ok) W.sign(c, e, x); c.pile = null; return { q: ok ? 0.7 : 0.35, short: ok ? "📜" : "–", good: ok, title: "Three Scripts", big: tx(ok ? "You've got it!" : "\"We'll call you.\""), text: ok ? `"${x.n}"` : "", tire: 6, rest: 14 }; }
    if (e.k === "shoot") fake(e); const r = A.sim(e, c); return e.k === "prem" && W.ending(e) && !e.film.two ? { ...r, text: `${tx("Your ending")}: "${tx(W.ending(e))}". ${r.text || ""}` } : r;
  };
  /* the film remembers who was in it, for part two */
  const prem0 = A.D.actor.prem.end; A.D.actor.prem.end = (e, c, q, p) => { const r = prem0(e, c, q, p), w = (c.works || [])[c.works.length - 1]; if (w && e.film.id) { w.fid = e.film.two ? "" : e.film.id; w.co = e.film.co; w.end = W.ending(e); } return r; };

  /* ---- afterwards: what you take home ---- */
  const KISS = { hot: ["{n} sits next to you in the dark, and watches you kiss {a}. Very large. For a very long time. In the car nobody says anything until the third traffic light. \"Was that acting?\"", [["\"Yes. All of it\"", "~honest.6", "{n} looks at you. Then {n} takes your hand, and doesn't let go of it until you're home.", "rel+5 tru+6", "\"You close your eyes like that with ME,\" says {n}.", "rel-9 tru-8"], ["\"I thought of you\"", "~sweet.6", "\"...The WHOLE time?\" says {n}. \"All nineteen takes?\" The car's parked very badly that evening.", "rel+8 spk+10", "\"Don't,\" says {n}. \"You're a better actor than that.\"", "rel-8 tru-6"], ["\"I don't know\"", "", "It's the truth. {n} looks out of the window. \"Thank you for not lying,\" says {n}. Nobody sleeps much.", "rel-10 tru+9"]]], cool: ["{n} has brought popcorn and a little notepad. After the kiss {n} writes something down, and holds it up in the dark: \"THREE STARS.\"", [["\"THREE?\"", "", "\"Good start. Weak ending. The left hand didn't know what it wanted.\" {n} shows you, at home, what it should have wanted.", "rel+9 spk+10 hap+6"], ["Ask for a demonstration. Here", "~bold.7", "You miss the last twenty minutes of your own film.", "rel+8 spk+14 hap+7", "A woman behind you hits {n} with a handbag.", "rel+6 hap+6"], ["\"{a} had eaten garlic\"", "", "{n} laughs so loudly that the critic in row nine writes: \"a surprisingly funny romance\".", "rel+8 hap+6 starpress+2"]]] };
  W.home = (e, done) => { const p = T.partner(), o = coOf(e), f = F(e.film.id); if (!p || !grown() || !f || f.kind !== "love" || !o || p.obj === o) return done(); const m = BL.social.mind(p), hot = m.trust < 48 || T.hash(p.name) % 3 === 0, x = KISS[hot ? "hot" : "cool"]; T.skin = "star"; T.play({ title: hot ? "Was That Acting?" : "A Review", bg: "cinema", who: p, other: per(o), alone: 0, wear: "formal", myWear: "formal", mood: hot ? "sad" : "happy", text: tx(x[0]), choices: x[1] }, done); };
  W.follow = (e, done) => {
    const o = coOf(e), c = S.c(); if (!o || !grown() || per(o).age < 18 || !e.film.hot || o.dead || BL.romance.model(per(o)).spark < 25) return done(); const p = per(o); T.skin = "star";
    T.play({ title: "The Last Day", bg: "trailer", who: p, wear: "casual", myWear: "casual", text: tx("\"That's a wrap!\" Everybody's hugging. {n} doesn't hug you. {n} is standing in the door of your trailer. \"So. That was the script,\" says {n}. \"Now I haven't got any more lines. I've just got what I damn well want.\""), choices: [["Pull {n} in. Shut the door", "", "The sign on the door says DO NOT DISTURB. Somebody has written under it: \"FINALLY.\"", "spk+12 rel+6"], ["\"Dinner. Without eighty people\"", "", "You eat chips on the trailer steps, and nobody says \"cut\".", "spk+9 rel+9 hap+5"], ["\"It was a beautiful film\"", "", "{n} nods for a while. \"It was,\" says {n}. You can still hear the steps on the gravel.", "rel+2 spk-10"]],
      pick: (i) => { W.door = i; if (i < 2) T.keepFriend(p); } }, () => { if (W.door !== 0) return done(); T.close(); const now = BL.people.find(p.obj); if (!now) return done(); V.pin = { place: "trailer", free: 1 }; BL.closeup.open(now); V.open(now, true, true); });
  };
  W.never = (c, done) => { const d = dir(); if ((c.boss ?? 50) > 16 || !d) return done(); T.skin = "star"; T.play({ title: "Never Again", bg: "studio", who: d, wear: "casual", myWear: K.wear, text: tx("\"I've worked with goats,\" says {n}. \"I've worked with a real CROCODILE. Never, never, NEVER again with you.\""), choices: [["Hold out your hand", "", "{n} looks at it. {n} puts the megaphone in it, and goes. There's already somebody new on the phone.", "starpress+4"], ["\"The crocodile told me about you\"", "~tease.6", "The whole crew's biting its sleeves. Even {n}'s mouth twitches. Gone is gone, though.", "starteam+10 hap+6", "Nobody laughs. The crocodile was very popular.", "starpress-3"]] }, () => { c.coach = null; c.boss = 50; done(); }); };
  const then0 = K.then; K.then = (e, r, c) => (e.k === "shoot" ? (done) => W.follow(e, () => W.never(c, done)) : e.k === "prem" ? (done) => W.home(e, done) : then0 ? then0(e, r, c) : null);

  /* ---- award night: who you bring, who you thank, and where the next film's decided ---- */
  W.night = (e, c, fin) => {
    const w = e.w, love = T.partner(), par = S.who("mom"), co = (c.co || []).find((o) => `${o.first} ${o.last}` === w.co && !o.dead) || null, cop = co && per(co), d = dir(); let who = null;
    const won = P() < c1((w.q - 0.42) * 1.15 + S.fame() / 420 + ((c.press ?? 50) - 50) / 300), bump = (p, n) => { if (p) p.obj.rel = cl((p.obj.rel || 0) + n); };
    const ppl = [love && [`${tx("Your partner,")} ${nm(love)}`, love], par && [`${nm(par)}, ${tx("in the good shoes")}`, par], cop && (!love || love.obj !== co) && [`${nm(cop)}, ${tx("from the film")}`, cop]].filter(Boolean);
    const party = (base) => frame({ title: "The After-Party", bg: "rooftop", who: who ? [who] : [], ck: "formal", cl: "formal", text: tx(won ? "The prize is standing between the olives. Everybody wants to talk to you. You've got time for one." : "You haven't got a prize. You've got a glass, and free hands. That's often better. You've got time for one."), choices: [
      [tx("The producer with the cigar"), () => { c.promise = "money"; fin({ ...base, text: tx("\"How many explosions do you want?\" he asks. You say a number. He writes it on a napkin, and signs the napkin.") }); }, "A big film, and no audition"],
      [tx("The quiet director by the window"), () => { c.promise = "prize"; fin({ ...base, text: tx("You talk for two hours, about one single door. \"I'm writing something,\" says the director, at the end. \"Now I know for whom.\"") }); }, "The kind of film that wins prizes"],
      [tx("The writer under the piano"), () => { c.promise = "heart"; fin({ ...base, text: tx("\"I only came for the cheese,\" says the writer. You both stay under the piano. You read page one on a serviette, and you have to swallow.") }); }, "A small one. A good one"],
      [who ? `${tx("Go home with")} ${nm(who)}` : tx("Go home"), () => { bump(who, 7); state.stats.Happiness = clamp(state.stats.Happiness + 6); fin({ ...base, rest: 26, text: tx(who ? "You eat noodles in evening dress, on the stairs. It's the best part of the evening." : "You eat noodles in evening dress, on the stairs. You're asleep before midnight.") }); }, ""]] });
    const speech = () => { const said = [], L = () => [d && [nm(d), () => { c.boss = cl((c.boss ?? 50) + 18); }, "Your director"], cop && [nm(cop), () => bump(cop, 14), "From the film"], love && [nm(love), () => bump(love, 12), "Your partner", love], par && [nm(par), () => bump(par, 14), "At home, in front of the television"], [nm(S.who("rival")), () => { c.press = cl((c.press ?? 50) + 9); bump(S.who("rival"), 16); }, "Your rival. Out loud"], ["Yourself", () => { S.addFame(4); c.press = cl((c.press ?? 50) - 7); }, "Well, somebody's got to"]].filter(Boolean).filter((x) => !said.includes(x[0]));
      const go = () => { if (said.length >= 2) { const miss = love && !said.includes(nm(love)); if (miss) bump(love, -7); return S.result({ title: "Your Speech", good: !miss, text: miss ? `${tx("The music gets louder. You hold it up. Then you see")} ${nm(love)} ${tx("clapping, very evenly. You've forgotten somebody.")}` : tx("The music gets louder. You hold it up. Somewhere a kid in front of a television stands up on the sofa."), chips: [[tx("Fame"), 8]] }, () => party({ q: 0.95, short: "🏆", good: true, title: e.prize, big: tx("And it's YOU!"), sub: `"${w.t}"`, chips: [[tx("Fame"), 8]], rest: 14, tire: 6 })); } frame({ title: "Your Speech", bg: "gala", cl: "formal", text: tx(said.length ? "The music's starting. There's time for one more." : "It's heavier than you thought. Forty-five seconds. Who do you thank?"), choices: L().map((x) => [x[0], () => { x[1](); said.push(x[0]); go(); }, x[2]]) }); }; go(); };
    const show = () => { if (love && who && who === cop) bump(love, -4); S.film([{ bg: "redcarpet", cls: "wide", who: who ? ["me", who] : "me", wear: "formal", big: e.prize.toUpperCase(), crowd: 1 }, { bg: "gala", cls: "push", text: "\"And the winner is...\"" }], () => { if (!won) return S.result({ title: e.prize, good: false, big: tx("It isn't you."), text: `${tx("The camera's on your face. You clap. You're clapping so well that you should've won for the clapping.")}${who ? ` ${nm(who)} ${tx("squeezes your hand under the table.")}` : ""}` }, () => party({ q: 0.42, short: "–", good: false, title: e.prize, rest: 14, tire: 6 })); S.win(e.prize, true); S.addFame(8); S.cut("award", speech, { cup: e.prize }); }); };
    frame({ title: e.prize, bg: "redcarpet", cl: "formal", text: `"${w.t}". ${tx("You've been nominated. There's a plus one on the invitation.")}`, choices: [...ppl.map(([t, p]) => [t, () => { who = p; bump(p, 8); show(); }, love && p === cop ? `${nm(love)} ${tx("won't love that")}` : ""]), [tx("Go alone"), show, ""]] });
  };

  /* ---- the year: no two alike ---- */
  K.ev = { ...ev0, gig: { play, sim }, night: { play: (e, c, fin) => W.night(e, c, off(fin)), sim: ev0.night.sim } };
  K.year = (c) => {
    const L = A.lvl(c), out = year0(c), keep = out.filter((e) => !["shoot"].includes(e.k) && !(e.k === "aud" && e.film)), pk = (m, more = {}) => gig("pick", m, "Three Scripts", "Money, a prize, or your heart. You can only make one.", { i: "📜", go: "Read them", short: "Scripts", ...more });
    if (kid()) { const f = D.kids.find((x) => !(c.made ||= []).includes(x.id)); if (f) { const k = { id: f.id, n: f.t, k: "family", r: "the lead" }, o = W.cast(c, f); k.co = `${o.first} ${o.last}`; c.made.push(f.id); keep.push(gig("shoot", 8, `"${f.t}"`, tx(f.log), { film: k, size: 2, i: "🎬", go: "ACTION!", short: f.t })); } return keep; }
    if (L < 1 && (c.small || 0) < 2) keep.push(gig("small", 2, "A Very Small Part", "Four seconds. You've told everybody.", { i: "⚰️", short: "Small part" }), gig("small", 4, "Another Very Small Part", "Five seconds, this time.", { i: "🍲", short: "Small part" }), pk(6));
    else { keep.push(pk(2)); const r = P(); if (!X.show(c)) keep.push(r < 0.5 ? pk(7.5) : gig("ad", 8, "A Commercial", "It pays the rent. Nobody will tell you what it's for.", { i: "🥣" })); }
    return keep;
  };
  const title0 = K.title; K.title = (c) => { const k = W.known(c); return !X.show(c) && k && A.lvl(c) >= 2 ? `${title0(c)} · ${tx(KNOWN[k])}` : title0(c); };
  const menu0 = K.menu; K.menu = (c) => [...menu0(c), ["Your films", () => W.films(c), "st-films", "What you've made, and how it ended"]];
  W.films = (c) => { const b = T.page(tx("Your Films"), S.open), k = W.known(c), l = (c.works || []).filter((w) => w.i === "🎬").slice().reverse(); T.stage(b, "cinema", [], "smart"); b.append(el("p", "bl-hint big", k ? `${tx("You're known as")}: ${tx(KNOWN[k])}. ${tx("They send you more of those. Anything else is harder to get.")}` : tx("You could still become anybody."))); if (!l.length) b.append(el("p", "bl-again", tx("Nothing yet. There's a lot of room on this wall."))); l.slice(0, 40).forEach((w) => { const q = el("div", "fm-script flat"); q.append(el("small", "", `${w.y} · ${S.stars(w.q)}`), el("b", "", w.t)); if (w.end) q.append(el("span", "", w.end)); if (w.co) q.append(el("i", "", `${tx("With")} ${w.co}`)); b.append(q); }); };
})();
