/* BiggerLife: real thoughts, your friend's husband or wife, and flirting in somebody else's skin. Words in shifter-flirt-data.js. Test link only (?newlook=1).
   Kept: on a face { lover, th, wire }, on a person blFace (how often a face of yours has flirted with them), on a friend's partner blSp (your friend) and blWed (ok | bad). */
(() => {
  "use strict";
  const BL = window.BL, S = BL && BL.shift, T = BL && BL.story, D = BL && BL.SHIFT && BL.SHIFT.F, Y = BL && BL.ties; if (!T || !D || !S || !S.page || !Y) return;
  const R = BL.romance, S0 = BL.social, { roll, cl, hash } = T, el = BL.el, tx = BL.text, P = Math.random, acts = (...a) => BL.estate.acts(...a), nm = (o) => `${o.first} ${o.last || ""}`.trim(), old = () => R.old();
  const find = (o) => BL.people.find(o) || T.person(o), grown = () => !!state.lifeId && !state.dead && state.age >= 18 && !old() && !(BL.confined && BL.confined());
  const fx = T.fx; fx.twoface = () => null; let wire = 0; fx.wire = () => { wire = 1; return [tx("Every Thursday, for good"), 1]; };

  /* ================= what they really think ================= */
  const turn = (k, l) => { const o = (S.seenT ||= {}); const left = l.filter((t) => !(o[k] || []).includes(t)), t = roll(left.length ? left : l); o[k] = [...(left.length ? o[k] || [] : []), t]; return t; };
  /* who they are to you, what they're like, and what's happened. A thought about love only where there's been a real spark. Returns { t, you } */
  S.thought = (p) => {
    const o = p.obj, k = S.kind(p), rel = Number(o.rel) || 50, lv = rel >= 65 ? 0 : rel >= 35 ? 1 : 2, r = P(), single = !["partner", "parent"].includes(k) && !S.spouseOf(p), past = [], W = BL.shift.visit() ? 0 : 1;
    if (r < 0.2) return { t: turn("away", D.AWAY) }; if (r < 0.32) return { t: turn("worry", D.WORRY) }; if (r < 0.44 && single && k !== "sibling") return { t: turn("want", D.WANT) };
    if (o.discoveredCheating) past.push("cheat"); if (o.unresolvedArgument) past.push("fight"); if (o.blDk && o.blDk.got) past.push("robbed"); const mem = (o.blMem || []).map((m) => m.t).join(" "); if (/forgot.*birthday|missed.*birthday/i.test(mem)) past.push("birthday"); if (/laugh/i.test(mem) && lv < 2) past.push("laugh");
    if (past.length && P() < 0.6) { const q = roll(past); return { t: turn(q, D.PAST[q]), you: 1 }; }
    if (W && k !== "partner" && S.sparks(p) && P() < 0.55) return { t: turn("spark", D.SPARK), you: 1 };
    const tr = BL.bonds.model(p).traits; if (lv < 2 && P() < 0.35) { const q = roll(tr); if (D.TRAIT[q]) return { t: turn(q, D.TRAIT[q]), you: 1 }; }
    const set = D.ABOUT[k === "partner" || k === "ex" || k === "parent" || k === "sibling" || k === "boss" || k === "star" ? k : p.kind === "work" ? "work" : o.blNb ? "nb" : p.kind === "fam" ? "fam" : p.g === PG() ? "same" : "other"]; return { t: turn(k + p.kind + p.g + lv, set[lv]), you: 1 };
  };

  /* ================= married to your friend ================= */
  const lite = (p) => ({ first: p.obj.first, last: p.obj.last, g: p.g, look: p.obj.look, ageOffset: p.age - state.age, rel: p.obj.rel || 50 }), mood = (f) => (f.blWed ||= hash(`${nm(f)}wed`) % 5 < 2 ? "bad" : "ok");
  /* the real person, if you've met them already */
  Y.partnerOf = (f) => { const s = f && f.kind === "friend" && (f.obj.blSp || Y.spouse(f)); return s ? T.person(s) : null; };
  const tie = (f, q) => { const o = q.obj; if (o.blSp === undefined || !o.blSp) o.blSp = lite(f); o.blWed = mood(f.obj); return q; };
  const vfill = (t, v) => (typeof t === "string" ? t.split("{v}").join(v).split("{me}").join(state.first) : Array.isArray(t) ? t.map((x) => vfill(x, v)) : t);
  const back = (o) => { T.close(); const p = T.find(o); p ? BL.closeup.open(p) : BL.closeup.close(); };
  const scene = (c, p, done, more = {}) => T.play({ title: c[0], bg: c[1], who: p, text: c[2], choices: c[3], ...more }, done);
  Y.meetSpouse = (f) => { const q = Y.partnerOf(f); if (!q) return; if (q.kind !== "new") return back(q.obj); tie(f, q); const c = vfill(roll(D.MEET[mood(f.obj)]), f.obj.first); q.obj.rel = Math.max(40, q.obj.rel || 0); T.keepFriend(q); const now = find(q.obj); T.log(`${tx("I met")} ${now.name}. ${tx("Married to")} ${f.obj.first}.`); scene(c, now, () => back(q.obj)); };
  const visitors = () => BL.people.list().filter((p) => p.kind === "friend" && p.age >= 18 && !p.obj.blVia && T.near(p) && Y.partnerOf(p) && !p.obj.blMe);
  /* one of the two is the friend you had first */
  const dinner = (f, done) => { const q = tie(f, Y.partnerOf(f)), first = q.kind === "new"; if (first) { q.obj.rel = 45; T.keepFriend(q); } const now = find(q.obj), l = D.VISIT.filter((x) => x[0] === mood(f.obj)).map((x) => x[1]), i = (f.obj.blDin = (f.obj.blDin ?? hash(f.name) % 2) + 1), c = vfill(l[i % l.length], f.obj.first); scene(c, now, done, c[1] === "restaurant" ? { other: f } : {}); };
  /* somebody who's happy at home isn't easily led astray */
  const add0 = R.add; R.add = (p, n) => add0(p, n > 0 && p && p.obj && p.obj.blWed === "ok" && p.obj.blSp && !p.obj.intimate ? Math.ceil(n * 0.45) : n);
  /* they left: nobody's married to two people */
  const tog0 = T.together; T.together = (p) => { const r = tog0(p); (state.friends || []).forEach((f) => { if (f.blSp && nm(f.blSp) === p.name) { f.blSp = 0; f.blShSp = 0; f.rel = cl((Number(f.rel) || 50) - 45); } }); if (p.obj.blSp) { p.obj.blSp = 0; p.obj.blShSp = 0; } return r; };
  /* your friend knows. It costs you the friend, and sometimes a box on the step */
  const out0 = Y.out; Y.out = (p, done) => { const v = Y.via(p), f = v && v.kind === "friend" && Y.of(p) === "mfriend" ? v.obj : null; out0(p, () => { if (!f || f.dead || !state.friends.includes(f)) return done(); f.rel = cl((Number(f.rel) || 50) - 42); if (P() < 0.55) { const q = find(f); return scene(D.OVER[0], q, () => { const i = state.friends.indexOf(f); if (i >= 0) state.friends.splice(i, 1); T.log(`${nm(f)} ${tx("doesn't want to see me any more.")}`); done(); }, { alone: true }); } done(); }); };
  const pic = (q) => npcFace(q.obj.look, q.g, q.age, "happy", "face");
  BL.closeup.decorate((p) => { if (!grown() || p.age < 18 || S.visit()) return null; const q = Y.partnerOf(p); if (!q || q.obj.dead || q.obj.blMe) return null; tie(p, q); const b = el("button", "sh-pair wide"), d = el("span"); b.type = "button"; b.dataset.story = "pair"; d.append(el("b", "", `${tx("Married to")} ${q.obj.first}`), el("small", "", tx(D.MOOD[mood(p.obj)]))); b.append(pic(q), d); b.onclick = () => { BL.closeup.close(); Y.meetSpouse(p); }; return b; });
  BL.closeup.extend((p, tab) => (tab === "hang" && grown() && !S.visit() && p.kind === "friend" && Y.partnerOf(p) ? [{ id: "sh-din", label: "Dinner at Theirs", sub: "Go Somewhere", fn: () => { const o = p.obj; BL.closeup.close(); dinner(p, () => back(o)); } }] : []));
  T.event({ id: "sh-dinner", w: 7, gap: 3, modern: 1, when: () => { if (!grown() || S.visit()) return null; const l = visitors(); return l.length ? roll(l) : null; }, run: (f) => dinner(f, T.close) });

  /* ================= in there, with the one they're married to ================= */
  const CH = BL.SHIFT.CH.married; BL.SHIFT.DEED.hot ||= ["They closed the laptop, and remembered", "rel+6 hap+8"];
  const use = (c, need) => { const deed = c[6] || ""; CH.push([...c.slice(0, 4), c[4].map((x) => [x[0], x[1], x[2], x[3], x[4] || "", x[5] || "", deed]), { ...c[5], need }]); };
  D.MARRIED.forEach((c) => use(c, (v, p) => !v.dad && !!p && (p.obj.rel || 0) >= ((c[5] || {}).rel || 0)));
  D.BOTH.forEach((c) => use(c, (v, p) => !v.dad && !!p && !!(v.seen && v.seen[p.name])));
  const style = () => { const t = BL.bonds.model({ obj: {}, name: S.visit().name }).traits; return t.some((x) => x === "outgoing" || x === "playful") ? "charm" : t.some((x) => x === "private" || x === "guarded") ? "shy" : "steady"; };
  const withSp = () => { const v = S.visit(), p = v && S.mate(); return p && !v.dad && !p.obj.blMe && !old() ? p : null; };
  S.asThem = () => { const v = S.visit(), p = withSp(); if (!p) return S.hub(); const l = D.AS[style()], i = (v.as = (v.as ?? -1) + 1); S.play([...l[i % l.length], {}], p, () => { saveLife(); S.hub(); }); };
  const hub0 = S.hub; S.hub = () => { const r = hub0(), p = withSp(), box = document.querySelector("#blStory .bl-schoolacts"); if (p && box) { const b = T.btn(`${tx("Flirt with")} ${p.obj.first}`, "", S.asThem, "sh-as"); b.append(el("small", "", S.sub(tx("In {x}'s own way. {x}'s knees do as they like")))); box.insertBefore(b, box.children[1] || null); } return r; };

  /* ================= somebody you know, and a face they don't ================= */
  const aged = (f) => ({ ...f, age: f.still ? f.age : Math.min(80, f.age + state.age - f.a) }), masked = (f, c, p, done, more) => { S.mask = aged(f); scene(c, p, done, more); S.mask = null; };
  const F = (t, f) => (typeof t === "string" ? t.split("{f}").join(f.first).split("{me}").join(state.first) : Array.isArray(t) ? t.map((x) => F(x, f)) : t);
  const why = (p) => (p.kind === "lover" ? "partner" : p.kind === "ex" ? "ex" : p.obj.blNo || p.obj.blCold || p.obj.blShNo ? "no" : S.half(p.obj) || p.obj.blSp || p.obj.married ? "wed" : "any"), LABEL = { partner: "Do they stay faithful?", ex: "Hear what they say about you", no: "Said no to you", wed: "Married. You only want to see", any: "Somebody you know" };
  S.crowd = (f) => { const seen = new Set(), a = aged(f).age; return [...BL.people.list(), ...BL.people.work(), ...S.around()].filter((p) => S.can(p) && p.g !== f.g && !["parent", "fam"].includes(p.kind) && !p.obj.blCousin && (p.kind === "lover" || p.kind === "ex" || p.kind === "new" || S0.romantic(p)) && Math.abs(p.age - a) <= 25 && !seen.has(p.name) && seen.add(p.name)).sort((x, y) => ["partner", "ex", "no", "wed", "any"].indexOf(why(x)) - ["partner", "ex", "no", "wed", "any"].indexOf(why(y))).slice(0, 24); };
  S.flirtWho = (f) => { const b = T.page(tx("Who Won't Recognize You?"), () => S.face1(f)), g = el("div", "sh-grid"), l = S.crowd(f); T.stage(b, "sh-faces", []); if (!l.length) b.append(el("p", "bl-hint big", tx("There's nobody that this face could turn the head of. Try another one."))); l.forEach((p) => { const c = el("button"); c.type = "button"; c.dataset.flirt = p.name; c.append(pic(p), el("b", "", p.obj.first), el("small", "", tx(LABEL[why(p)]))); c.onclick = () => S.disguise(f, p); g.append(c); }); b.append(g); };
  /* who they are decides how it begins, your trick decides how it goes, and it never goes further than the street lamp */
  S.disguise = (f, p) => {
    const k = why(p), o = p.obj, n = (o.blFace = (o.blFace || 0) + 1), been = !!S.db().been[p.name], keys = ["type", "mind", ...(been ? ["secret"] : []), ...(P() < 0.5 ? ["bold", "nerves"] : ["nerves", "bold"])].slice(0, 4), base = { ex: 0.6, no: 0.75, any: 0.65, wed: 0.55, partner: 0.6 }[k], s = D.NEW[k][0]; let ok = false;
    const ch = keys.map((q) => { const d = D.TRICK[q]; return [d[0], "", d[1], "hap+5", "", ""]; }), home = () => after(f, p, k);
    masked(f, F([tx(s[0]), s[1], tx(s[2]), ch], f), p, () => finish(), { pick: (i, r) => { ok = P() < base + (keys[i] === "secret" ? 0.3 : keys[i] === "type" ? 0.1 : 0) + Math.min(0.15, n * 0.03); const d = D.TRICK[keys[i]]; if (!ok) r.text = F(tx(d[2]), f); if (k === "ex" && ok) r.text += ` ${F(tx(s[3]), f)}`; return null; } });
    const finish = () => {
      if (k === "partner") { const rel = Number(o.rel) || 50, falls = P() < (ok ? 0.28 : 0.1) + Math.max(0, 62 - rel) / 90; masked(f, F(falls ? D.PYES : D.PNO, f), p, () => { if (!falls) return back(o); o.blLied = state.age; scene(D.LIE, find(o), () => back(o), { wear: "casual" }); }); return; }
      const c = ok ? (k === "wed" ? D.END.wed : D.END.yes) : D.END.no; masked(f, F(roll(c), f), p, home);
    };
  };
  /* what's waiting at home */
  const after = (f) => { const w = T.partner(), r = P(); if (r < 0.45 && w && !w.obj.blShifter) return scene(F(D.HOME[0], f), w, () => S.face1(f)); if (r > 0.78) return scene(F(D.HOME[2], f), null, () => S.face1(f)); S.face1(f); };

  /* ---- every Thursday: a whole second love, and it never finds out ---- */
  S.thursday = (f) => {
    const o = f.lover, p = T.find(o) || T.person(o), n = (f.th = (f.th || 0) + 1), years = state.age - f.a, last = years >= 25 && f.wire && !f.end, c = last ? D.YEARS : D.THURS[(n - 1) % D.THURS.length], c2 = f.wire && c === D.THURS[4] ? D.THURS[3] : c; wire = 0; if (last) f.end = 1;
    masked(f, F(c2, f), p, () => { if (wire) { f.wire = state.age; T.log(`${tx("On Thursdays I'm")} ${f.first}, ${tx("and somebody loves")} ${f.first} ${tx("very much. Nobody will ever know.")}`); } wire = 0; saveLife(); const w = T.partner(); if (w && !w.obj.blShifter && w.obj !== o && P() < 0.22) return scene(F(D.HOME[0], f), w, () => S.face1(f)); if (P() < 0.1) { return masked(f, F(D.HOME[1], f), null, () => S.face1(f)); } S.face1(f); }, { wear: c2[1] === "love-nice" ? "sleep" : "" });
  };
  const face0 = S.face1; S.face1 = (f) => { const r = face0(f), box = document.querySelector("#blStory .bl-schoolacts"), put = (label, sub, id, fn) => { const b = T.btn(label, "", fn, id); b.append(el("small", "", sub)); box.insertBefore(b, box.children[1] || null); }; if (!box || old()) return r; put(tx("Flirt with somebody you know"), tx("Your ex, your married friends, the one who said no"), "s1-flirt", () => S.flirtWho(f)); if (f.lover && !f.lover.dead) put(`${tx("Thursday, with")} ${f.lover.first}`, tx(f.wire ? "There's a ring made of wire in the matchbox" : "They only know this face"), "s1-thu", () => S.thursday(f)); return r; };
  T.event({ id: "sh-thu", w: 8, gap: 2, modern: 1, when: () => { if (!S.on() || old()) return null; return S.db().faces.find((f) => f.lover && !f.lover.dead) || null; }, run: (f) => S.thursday(f) });

  /* ================= two blue people ================= */
  const cyc = (k, l) => { const d = S.db(), i = (d[k] = (d[k] ?? -1) + 1); return l[i % l.length]; };
  S.quiet = (done) => { const p = S.love(); if (!p) return done(); S.blueNow = true; scene(cyc("qu", D.QUIET), p, () => { S.blueNow = false; done(); }, { wear: "sleep", myWear: "sleep" }); S.blueNow = false; };
  S.dentist = (done) => { const p = S.love(); if (!p) return done(); scene(cyc("de", D.DENTIST), p, done, { alone: true }); };
  const two0 = S.two; S.two = (p) => { const r = two0(p), box = document.querySelector("#blStory .bl-schoolacts"), again = () => { const q = S.love(); q ? S.two(q) : T.close(); }; if (!box) return r; [["A quiet evening", "Two blue people, one blanket", "sl-quiet", () => S.quiet(again)], ["You've got a message from \"Dentist\"", "Not for the office", "sl-dent", () => S.dentist(again)]].forEach(([l, s, id, fn]) => { const b = T.btn(l, "", fn, id); b.append(el("small", "", tx(s))); box.insertBefore(b, box.querySelector("[data-story=sl-job]")); }); return r; };
  T.event({ id: "sh-dent", w: 6, gap: 3, modern: 1, when: () => (S.on() && !old() && state.job && S.love() && {}) || null, run: () => S.dentist(T.close) });
  T.event({ id: "sh-quiet", w: 5, gap: 4, when: () => (S.on() && !old() && S.love() && {}) || null, run: () => S.quiet(T.close) });
})();
