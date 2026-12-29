/* BiggerLife: Make Love is different with everybody, part 2 (rules; the words are in who-data.js). Decides which kind somebody is, and gives them their own scene before, their own words and moves,
   their own morning and messages. Also: how much time you've got (quick, normal, all night), the mood you're in, how old you are, and three in the morning.
   And your partner's friends: a button on your partner's card. Grown-ups only. On a person: blWk kind (when it has to stay the same), blWf {k, of} a friend of your partner's. */
(() => {
  "use strict";
  const BL = window.BL, D = BL && BL.WHO, T = BL && BL.story, R = BL && BL.romance, S = BL && BL.social, V = BL && BL.love, Y = BL && BL.ties; if (!D || !T || !R || !S || !V || !Y || !BL.closeup) return;
  const X = (BL.who = {}), K = D.K, { roll, cl, hash } = T, el = BL.el, tx = BL.text, P = Math.random, MV = BL.moves, acts = (...a) => BL.estate.acts(...a);
  const grown = () => typeof state !== "undefined" && !!state.lifeId && !state.dead && state.age >= 18 && !R.old(), db = () => (state.blWho2 ||= { len: "", n: {} });
  const wife = () => T.partner(), back = (o) => { T.close(); const p = BL.people.find(o); p ? BL.closeup.open(p) : BL.closeup.close(); };
  const jobText = (o) => `${(o.job && (o.job.title || o.job.t)) || (typeof o.job === "string" ? o.job : "")} ${(o.prof && o.prof.job) || ""}`;
  const pickK = (p, l) => l[hash(`${p.name}|who`) % l.length], STAR = { actor: "st-actor", director: "st-actor", singer: "st-singer", soccer: "st-athlete", fighter: "st-athlete", tennis: "st-athlete", basketball: "st-athlete", model: "st-model", adult: "st-adult" };
  const GD = { sweet: "gd-sweet", honest: "gd-honest", pro: "gd-pro", influ: "gd-influ", ex: "gd-ex", old: "gd-honest", duo: "gd-sweet" }, KIN = { sister: "if-sis", brother: "if-sis", cousin: "if-cous", cousin2: "if-cous", cousin3: "if-cous", aunt: "if-aunt", aunt2: "if-aunt", uncle: "if-aunt", uncle2: "if-aunt", exwife: "if-ex", exhusband: "if-ex" };
  const NB = { couple: "nb-lonely", mate: "nb-lonely", party: "nb-loud", widow: "nb-garden", single: "nb-new" };

  X.of = (p) => {
    if (!p || !p.obj || p.age < 18 || !grown() || p.kind === "parent" || p.kind === "fam" || p.obj.blCousin) return ""; const o = p.obj;
    if (o.blGd && !o.blGd.true) return GD[o.blGd.k] || "";
    if (o.blSugar && o.blSugar.side === "me") return (o.blSgK ||= /model|dancer|actress|actor/i.test(jobText(o)) ? "sg-model" : /student/i.test(jobText(o)) ? "sg-student" : /founder|manager|owner|engineer|design/i.test(jobText(o)) ? "sg-founder" : pickK(p, ["sg-student", "sg-model", "sg-founder", "sg-shy"]));
    if (o.blWf) return `wf-${o.blWf.k}`; const st = BL.star && BL.star.jobOf ? STAR[BL.star.jobOf(p)] : ""; if (st) return st;
    if (p.kind === "lover") return ""; if (/^kin:/.test(p.key || "") || p.kind === "inlaw") return KIN[o.role] || "";
    const r = p.role || o.blRole || o.blStaff; if (r === "maid") return "maid"; if (r === "cook" || r === "chef") return "cook"; if (r === "mate") return "room";
    if (/professor|lecturer/i.test(jobText(o)) && !state.school) return "prof";
    if (o.blNb) return NB[o.blNb] || pickK(p, ["nb-new", "nb-garden", "nb-loud"]); if (p.kind === "work" && p.post !== "boss") return pickK(p, ["wk-rival", "wk-sweet", "wk-new", "wk-trip"]); return "";
  };
  const wn = (p) => { const w = wife(); return w && w.obj !== (p && p.obj) ? w.obj.first : p && p.obj.blWf ? p.obj.blWf.of.split(" ")[0] : tx("your ex"); };
  const f0 = R.fill; R.fill = (t, p) => (/\{w\}/.test(String(t)) ? f0(t, p).split("{w}").join(wn(p)) : f0(t, p));
  X.fill = (t, p) => R.fill(tx(String(t)), p).split("{w}").join(wn(p)); const deep = (l, p) => l.map((c) => (typeof c === "string" ? tx(c).split("{w}").join(wn(p)) : Array.isArray(c) ? deep(c, p) : c));
  const nights = (p) => (p.obj.blBed && p.obj.blBed.n) || 0, slept = (o) => /bedroom|love-(small|dorm|nice|theirs)/.test(o) ? "sleep" : "";
  let go = 0; T.fx.whgo = (n) => { go = n; return null; };
  const play = (p, s, more, done) => T.play({ title: X.fill(s[0], p), bg: s[1], who: p, text: tx(s[2]).split("{w}").join(wn(p)), choices: deep(s[3], p), ...more }, done);

  X.play = play;

  /* ================= before ================= */
  X.len = "";
  const o0 = V.open; V.open = (p, idea = false, quick = false) => {
    const k = X.of(p), o = p.obj; if (idea || quick || !V.can(p) || !grown() || p.age < 18 || !BL.closeup.current()) { X.len = ""; return o0(p, idea, quick); }
    const time = () => BL.closeup.ask(tx("How much time have you got?"), [["quick", "Quick. Very quick"], ["", "The whole evening"], ["night", "All night. Phones off"]].map(([id, l]) => ({ id: `len-${id || "normal"}`, label: l, cls: "pink", fn: () => { X.len = id; Y.skip = !!k && nights(p) > 0; try { o0(p, idea, quick); } finally { Y.skip = false; } } })).concat([BL.baby2 && BL.baby2.can(p) && { id: "len-baby", label: p.obj.blTry ? "Keep trying for a baby" : "Let's try for a baby", cls: "pink", fn: () => { BL.closeup.close(); BL.hlife.ask(BL.people.find(o) || p); } }, { id: "back", label: "Back", cls: "", fn: () => BL.closeup.redraw() }].filter(Boolean)));
    if (!k || o.blNo === state.age || o.blWhO === state.age) return time();
    o.blWhO = state.age; go = 0; BL.closeup.close();
    play(p, K[k].open, { wear: k === "nb-new" ? "sleep" : /gala/.test(K[k].open[1]) ? "formal" : "", myWear: /gala/.test(K[k].open[1]) ? "formal" : "" }, () => { const g = go; go = 0; T.close(); const now = BL.people.find(o) || (p.kind === "inlaw" ? p : T.person(o)); BL.closeup.open(now); if (g && V.can(now)) { o.blTyO = state.age; p = now; time(); } });
  };

  /* ================= in the dark ================= */
  const AGE = (n) => (n < 29 ? 20 : n < 50 ? 30 : n < 68 ? 50 : 70);
  if (BL.voices && BL.voices.bed) { const b0 = BL.voices.bed; BL.voices.bed = (p, key) => {
    const k = X.of(p), c = key.split(".")[0], w = { arrive: "a", during: "d", cuddle: "z" }[c], x = P();
    if (grown() && p.age >= 18 && !(BL.jealous && BL.jealous.mode)) { if (k && w && x < 0.86) { BL.voices.sure = true; return X.fill(R.pick(`wh.${k}.${w}`, K[k][w]), p); } if (c === "during" && x > (k ? 0.95 : 0.83)) { BL.voices.sure = true; return R.fill(tx(R.pick(`wh.age.${AGE(p.age)}`, D.AGE[AGE(p.age)])), p); } }
    return b0(p, key); }; }
  if (MV && MV.pick) {
    Object.entries(K).forEach(([k, x]) => x.m.forEach((m, i) => { m.id = `wh.${k}.${i}`; MV.all[m.id] = m; }));
    const pk = MV.pick; MV.pick = (p, plan, used = []) => { const k = X.of(p), l = pk(p, plan, used); if (!k) return l; const mine = K[k].m.filter((m) => !used.includes(m.id)).slice(0, used.length ? 1 : 2); return [...mine, ...l.filter((m) => !mine.includes(m))].slice(0, 4).sort(() => P() - 0.5); };
  }
  /* the mood you came home in */
  X.mood = () => { const m = state.blMood && BL.moods && BL.moods.get ? BL.moods.get() : state.blMood, k = String((m && m.k) || ""), st = state.stats || {}; if (/sad|heart|lonely|grie|down|guilt/i.test(k) || st.Happiness < 25) return "sad"; if (/angr|furi|jealous/i.test(k)) return "angry"; if (/tired|stress|sick/i.test(k) || st.Health < 30) return "tired"; if (/top|happy|proud|silly|lucky/i.test(k) || st.Happiness > 92) return "happy"; return ""; };
  const LONG = ["It's midnight. Nobody's thinking about sleeping. You...", "Two in the morning. The bed's moved a whole meter. You...", "It's getting light outside. {n} is still not finished with you. You..."];
  const s0 = V.scene; V.scene = (p, plan) => {
    const sc = s0(p, plan), b = sc.beats; if (!b || plan.interrupted || !grown() || p.age < 18) return sc; const len = X.len, md = X.mood();
    if (md && P() < 0.75 && !(BL.jealous && BL.jealous.mode)) { const i = Math.max(1, b.findIndex((q) => q.duo === "kiss")); b.splice(i, 0, { who: 1, say: R.fill(tx(R.pick(`wh.mood.${md}`, D.MOOD[md])), p), act: "nod", face: md === "happy" ? "laugh" : "blush", hearts: 2 }); }
    if (len === "quick") { plan.quick = 1; const cut = [/^Where\?$/, /mouth to their ear/, /^How loud/, /asks\. You say/, /ceiling for a bit/, /don't let go of/]; for (let i = b.length - 1; i > 2; i--) { const q = b[i]; if ((q.ask && cut.some((r) => r.test(q.ask))) || (q.who === 0 && !q.ask && !q.duo && q.say)) b.splice(i, 1); } b.splice(1, 0, { who: null, say: tx(R.pick("wh.quick", ["Eleven minutes. One shoe's still on. It'll have to stay on.", "There's no time for the bed. There's hardly any time for the DOOR.", "The taxi's downstairs. It's got its meter running. So have you."])), cam: "wide", hearts: 3 }); }
    if (len === "night" && MV && MV.choice) { const at = b.findIndex((q) => /fall back onto|fix your clothes/.test(q.say || "")); if (at > 0) { const used = [], put = []; LONG.forEach((t) => { put.push(MV.choice(p, plan, used, R.fill(tx(t), p))); const w = BL.voices.bed(p, "during.tease"); if (w) put.push({ who: 1, say: R.fill(w, p), act: "nod", face: "blush", hearts: 8 }); }); b.splice(at, 0, ...put); } }
    return sc;
  };

  /* ================= after ================= */
  X.after = (p, k, plan, done) => {
    const o = p.obj, steps = [], now = () => BL.people.find(o) || p, first = k && !o.blWhD;
    if (first) { o.blWhD = 1; o.blTyD = 1; const s = K[k].dawn; if (!(/\{w\}/.test(s[2]) && !wife())) steps.push((nx) => play(now(), s, { wear: slept(s[1]), myWear: slept(s[1]) }, nx)); }
    else if (plan.quick !== 1 && P() < 0.4) { const n = (db().n.night = ((db().n.night ?? hash(p.name)) + 1) % D.NIGHT.length); steps.push((nx) => play(now(), D.NIGHT[n], { wear: "sleep", myWear: "sleep" }, nx)); }
    const M = BL.messages; if (k && M && M.put && M.can(now())) { const i = (o.blWhT = ((o.blWhT ?? -1) + 1)); if (i < 2 || P() < 0.3) M.put(now(), false, X.fill(K[k].t[i % K[k].t.length], p)); }
    const run = () => { const s = steps.shift(); if (!s || state.dead) return done(); s(run); }; run(); };
  const a0 = V.after; V.after = (p, plan) => { const r = a0(p, plan); X.len = ""; if (plan.interrupted || !grown() || p.age < 18) return r; const k = X.of(p), o = p.obj, nx = BL.love.then; if (!k && nx) return r; BL.love.then = { obj: o, fn: () => X.after(BL.people.find(o) || p, k, plan, () => (nx && nx.obj === o ? nx.fn() : back(o))) }; return r; };

  /* ================= your partner's friends ================= */
  const WF = { best: ["Best friend since school", 0, 2], wild: ["Wild friend, still single", -3, 2], wed: ["Friend, married. Not happily", 1, 6], hater: ["Friend who's never liked you", -1, 3] };
  const HI = { best: "\"So,\" says {n}, and hugs you a second too long. \"I know EVERYTHING about you. And I mean the shower thing, too.\"", wild: "{n} is sitting ON the table. \"Finally somebody who looks awake!\" says {n}, and pours half a bottle into a flowerpot. \"That was empty. Come out with us.\"", wed: "{n} has been smiling the same smile all evening. When nobody's looking it goes off, like a lamp. You were looking.", hater: "\"Oh,\" says {n}. \"You're here.\" It's your own living room." };
  X.friends = (w) => { const o = w.obj; if (!o.blFr) { const g = w.g; o.blFr = Object.keys(WF).map((k) => { const p = T.make({ g, real: 1, ages: [Math.max(20, w.age + WF[k][1] - 2), Math.max(22, w.age + WF[k][2])] }), q = p.obj; q.blWf = { k, of: w.name }; q.rel = k === "hater" ? 26 : 42; if (k === "wed") { const s = makeLover({ g: g === "f" ? "m" : "f", ages: [w.age + 2, w.age + 9] }); q.blSp = { first: s.first, last: q.last, g: s.g, look: s.look, ageOffset: s.ageOffset, rel: 40 }; } return q; }); } return o.blFr; };
  X.meet = (w) => { const b = T.page(`${w.obj.first}${tx("'s Friends")}`, () => back(w.obj)), l = X.friends(w); T.stage(b, "livingroom", l.slice(0, 3).map((o) => T.person(o)), "party"); b.append(el("p", "bl-hint big", T.fill(tx("They come every second Friday. They've all got an opinion about you, and they've all told {n}."), w)));
    acts(b, l.map((o) => { const q = T.person(o), k = o.blWf.k, met = state.friends.includes(o) || BL.people.find(o); return [`${o.first}, ${q.age}`, () => { if (met) return back(o); T.keepFriend(q); const now = BL.people.find(o) || q; T.play({ title: o.first, bg: "livingroom", wear: "party", who: now, other: w, text: HI[k], choices: [["Be charming", "~sweet.75", "It works. {n} looks at {a}. {n} looks at you. \"Hm,\" says {n}. It's written down somewhere, that \"hm\".", "rel+9 spk+8", "You spill wine on {n}'s shoe. \"Classic,\" says {n}. It isn't unfriendly.", "hap+9 rel+4"], ["\"And what does {a} say about me?\"", "~tease.7", "{n} looks at the ceiling, and goes pink. \"Nothing,\" says {n}. \"NOTHING. Is it hot in here?\"", "spk+14 hap+9", "\"That you snore,\" says {n}.", "hap+11 rel+3"], ["Be polite. Get more ice", "", "In the kitchen you can hear them laughing. One of them's laughing about you. You think that it's a nice laugh.", "rel+5"]] }, () => back(o)); }, `wf-${k}`, tx(WF[k][0])]; })); };
  BL.closeup.extend((p, tab) => (tab === "hang" && grown() && p.kind === "lover" && p.age >= 20 && T.near(p) ? [{ id: "whfriends", label: "Meet Their Friends", sub: "Go Somewhere", fn: () => { BL.closeup.close(); X.meet(p); } }] : []));
  if (BL.ties) { const r0 = Y.role; Y.role = (p) => { const f = p.obj && p.obj.blWf; if (f) return `${f.of.split(" ")[0]}${tx("'s")} ${tx({ best: "best friend", wild: "wild friend", wed: "married friend", hater: "friend. Can't stand you" }[f.k])}`; return r0(p); }; const s1 = Y.secret; Y.secret = (p) => (p.obj.blWf && wife() ? true : s1(p)); const v0 = Y.via; Y.via = (p) => { if (p.obj.blWf) { const w = wife(); if (w && w.name === p.obj.blWf.of) return w; } return v0(p); }; }
})();
