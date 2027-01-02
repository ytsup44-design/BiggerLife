/* BiggerLife stories: one engine for everything that happens between adults over the years.
   A scene is at most two lines, then a choice. A choice: [label, check, good text, good effects, bad text, bad effects].
     check: "" always works. "L.5" uses a stat: L Looks, S Smarts, H Health, F how close you are, K spark, T trust, P speaking, C luck. "~sweet.4" depends on whether that tone suits them.
     effects: hap hea sma loo, rel tru res spk (the person), mon, perf, fame, arc (the running story), school skills, >id (comes back in later years).
   An arc is a story over several years: T.arc(id, { start, steps, end }). An event is something that can happen in a year: T.event({ id, w, gap, when, run }).
   A birthday brings at most one of them. Everyone is 18 or older. Kept in state.blStory { v, last, arcs, later, dark }. */
(() => {
  "use strict";
  const BL = window.BL, S = BL && BL.social, R = BL && BL.romance, M = BL && BL.meet;
  if (!S || !R || !M || !BL.school) return;
  const T = (BL.story = {});
  const phone = document.querySelector(".phone");
  const cl = (T.cl = (v) => Math.max(0, Math.min(100, v))), roll = (T.roll = (a) => a[Math.floor(Math.random() * a.length)]), esc = (T.esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`));
  const hash = (T.hash = (s) => [...String(s)].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 11));
  T.mix = (a) => [...a].sort(() => Math.random() - 0.5);
  T.log = (t) => say(esc(t));
  const db = (T.db = () => { const d = (state.blStory ||= { v: 1, last: {}, arcs: [], later: [] }); d.last ||= {}; d.arcs ||= []; d.later ||= []; return d; });
  T.free = () => state.age >= 18 && !state.dead && !BL.confined();
  T.famous = () => (state.art && state.art.fameOn ? state.art.fame || 0 : 0);
  T.dark = () => db().dark !== false;

  /* ---- people. A saved life comes back as copies, so everybody is found again by name. ---- */
  const nameOf = (o) => `${o.first} ${o.last}`;
  T.find = (o) => (o ? BL.people.find(o) || [...BL.people.list(), ...BL.people.work()].find((p) => p.name === nameOf(o)) || null : null);
  T.person = (o) => T.find(o) || M.entry(o);
  T.partner = () => (T.free() ? BL.people.list().filter((p) => p.kind === "lover" && p.age >= 18 && S.romantic(p) && !(p.obj.jail && p.obj.jail.until > state.age)).sort((a, b) => (b.obj.married ? 2 : 0) + (b.obj.main ? 1 : 0) - (a.obj.married ? 2 : 0) - (a.obj.main ? 1 : 0))[0] || null : null);
  T.near = (p) => !!p && !(p.obj.livesIn && p.obj.livesIn !== state.country);
  T.make = (e = {}) => { let p = M.make(e); for (let i = 0; i < 8 && BL.people.list().some((x) => x.name === p.name); i++) p = M.make(e); return p; };
  /* classmates and faculty are only listed while you study, so keeping one means really adding them */
  T.keepFriend = (p) => { const k = T.find(p.obj); if (!state.friends.includes(p.obj) && !state.lovers.includes(p.obj) && (!k || k.kind === "mate" || k.kind === "staff")) { p.obj.rel = Math.max(45, p.obj.rel || 0); state.friends.push(p.obj); } };
  T.together = (p) => { if (state.lovers.includes(p.obj)) return; const i = state.exes.findIndex((x) => nameOf(x) === p.name); if (i >= 0) { const o = state.exes.splice(i, 1)[0]; delete o.exAt; delete o.blWarm; } if (p.obj.married) { p.obj.married = false; p.obj.blTaken = true; } p.obj.rel = Math.max(65, p.obj.rel || 0); p.obj.since = state.age; addLover(p.obj); T.log(`${p.name} and I are together now.`); };
  T.breakUp = (p, line) => { const o = p.obj; if (o.married && window.MARRIAGE && MARRIAGE.settle) { const r = MARRIAGE.settle(o); T.log(line || `${p.name} and I got divorced.`); return r; } if (state.lovers.includes(o)) toEx(o); T.log(line || `${p.name} and I broke up.`); return null; };

  /* ---- effects and odds ---- */
  const LABEL = { hap: "Happiness", hea: "Health", sma: "Smarts", loo: "Looks", spk: "Spark", tru: "Trust", res: "Hurt", perf: "Work", fame: "Fame" }, STAT = { hap: "Happiness", hea: "Health", sma: "Smarts", loo: "Looks" };
  T.fx = {};
  T.apply = (fx0, p) => {
    const chips = [];
    String(fx0 || "").split(" ").filter(Boolean).forEach((part) => {
      if (part[0] === ">") { db().later.push({ id: part.slice(1), n: p ? p.name : "", age: state.age + 1 + Math.floor(Math.random() * 3) }); return void chips.push(["Not over yet", 0]); }
      const m = part.match(/^([A-Za-z]+)([+-]\d+)$/); if (!m) return;
      const k = m[1], n = +m[2];
      if (T.fx[k]) { const c = T.fx[k](n, p); return void (c && chips.push(c)); }
      if (STAT[k]) state.stats[STAT[k]] = clamp(state.stats[STAT[k]] + n);
      else if (k === "rel" && p) { p.obj.rel = cl((Number(p.obj.rel) || 0) + n); return void chips.push([p.obj.first, n]); }
      else if (k === "tru" && p) S.mind(p).trust = cl(S.mind(p).trust + n);
      else if (k === "res" && p) { S.mind(p).resentment = cl(S.mind(p).resentment + n); return void chips.push([LABEL.res, -n]); }
      else if (k === "spk" && p) R.add(p, n);
      else if (k === "mon") { state.money = Math.max(Math.min(0, state.money), state.money + Math.round(localPrice(Math.abs(n)) * Math.sign(n))); return void chips.push([n > 0 ? "Money +" : "Money −", n]); }
      else if (k === "perf") { if (!state.job) return; state.job.perf = cl((state.job.perf || 50) + n); }
      else if (k === "fame") { if (!T.famous()) return; state.art.fame = cl(state.art.fame + n); }
      else if (BL.school.SKILL && BL.school.SKILL[k]) { BL.school.skill(k, n); return void chips.push([BL.school.SKILL[k], n]); }
      else return;
      chips.push([LABEL[k], n]);
    });
    renderStats();
    return chips;
  };
  T.odds = (check, p) => {
    let m = String(check).match(/^~(sweet|tease|honest|bold)(\.\d+)$/);
    if (m) return Math.max(0.08, Math.min(0.95, +m[2] + (p ? (R.fits(p, m[1]) - 1) * 0.25 + (S.mind(p).trust - 50) / 300 : 0)));
    m = String(check).match(/^([A-Z])(\.\d+)$/); if (!m) return 1;
    const st = state.stats, v = { L: st.Looks, S: st.Smarts, H: st.Health, F: p ? p.obj.rel : 50, K: p ? R.model(p).spark + 10 : 50, T: p ? S.mind(p).trust : 50, P: 40 + BL.school.skill("speaking") / 2, C: 50 }[m[1]];
    return Math.max(0.06, Math.min(0.95, +m[2] + ((Number(v) || 0) - 50) / 130));
  };
  const WORD = (x) => (x >= 0.62 ? "Good chance" : x >= 0.4 ? "Risky" : "Long shot");

  /* ---- the page ---- */
  let root = null;
  T.open = () => !!root;
  T.close = () => { T.skin = ""; if (!root) return; root.remove(); root = null; phone.classList.remove("bl-storyon"); BL.markTab?.(); };
  T.page = (title, back) => {
    BL.markTab?.(T.skin === "work" ? "work" : undefined);
    if (!root) { root = BL.el("section", "bl-storypage"); root.id = "blStory"; phone.append(root); phone.classList.add("bl-storyon"); }
    root.classList.remove("bl-phone", "lock", "bl-god", "bl-late"); root.classList.toggle("work", T.skin === "work"); root.classList.toggle("town", T.skin === "town"); root.classList.toggle("uni", T.skin === "uni"); root.classList.toggle("hub", back === undefined);
    const head = BL.el("header"), body = BL.el("div", "bl-schoolbody");
    if (back !== null) { const b = BL.el("button", "bl-pback", back ? "‹" : "✕"); b.type = "button"; b.setAttribute("aria-label", BL.text(back ? "Back" : "Close")); b.dataset.story = "back"; b.onclick = back || T.close; head.append(b); }
    head.append(BL.el("h2", "", title)); root.replaceChildren(head, body);
    return body;
  };
  T.btn = (label, cls, fn, id) => { const b = BL.el("button", cls, BL.text(label)); b.type = "button"; if (id) b.dataset.story = id; b.onclick = fn; return b; };
  T.fill = (t, p, q) => BL.text(String(t)).split("{n}").join(p ? p.obj.first : BL.text("They")).split("{a}").join(q ? q.obj.first : BL.text("Somebody"));
  /* wedding clothes: whoever wears a dress wears it in white */
  const wed = (g, seed, age) => { const w = { ...BL.clothes.pick("formal", g, seed, age) }; if (w.dress) w.dress = { ...w.dress, color: "#fdfcf7" }; return w; };
  T.actor = (p, wear, mood) => BL.figure({ look: p.obj.look, g: p.g, age: p.age, seed: p.name, setting: wear || "street", mood: mood || "happy", ...(wear === "wedding" ? { outfit: wed(p.g, p.name, p.age) } : {}) });
  T.me = (wear, age = state.age) => BL.figure({ look: state.look, g: PG(), age, seed: state.lifeId, setting: wear || "street", ...(wear && wear !== "street" ? { outfit: wear === "wedding" ? wed(PG(), state.lifeId, state.age) : { look: wear } } : {}) });
  T.stage = (body, bg, people = [], wear, mood, mine) => {
    if (BL.landBg) bg = BL.landBg(bg);
    const st = BL.el("div", `bl-roomview${people.length > 2 ? " many" : people.length === 2 ? " three" : ""}`), me = T.me(mine || wear);
    st.style.backgroundImage = `url(bl/scene-${bg}.webp)`; BL.light(st, bg); st.append(me);
    const figs = people.map((p) => { const w = BL.el("div", "bl-pupil"), f = T.actor(p, wear, mood); w.append(f, BL.el("b", "", p.obj.first)); st.append(w); return f; });
    body.append(st); return { el: st, me, people: figs };
  };
  T.chips = (list) => { const c = BL.el("div", "bl-chiprow"); list.forEach(([t, n], i) => { const e = BL.el("span", n > 0 ? "up" : n < 0 ? "down" : "later", `${BL.text(t)}${n && Math.abs(n) > 1 && !/Money/.test(t) ? ` ${n > 0 ? "+" : "−"}${Math.abs(n)}` : ""}`); e.style.animationDelay = `${i * 0.12}s`; c.append(e); }); return c; };
  /* album: a picture of a moment that mattered */
  T.photo = (p, text, bg, wear) => { const a = (p.obj.blAlbum ||= []); if (a.some((x) => x.t === text)) return; a.push({ a: state.age, t: text, bg, ...(wear ? { w: wear } : {}) }); if (a.length > 30) a.splice(1, 1); };

  T.hearts = (st, n = 6) => { for (let i = 0; i < n; i++) { const h = BL.el("i", "bl-sheart", "♥"); h.style.left = `${32 + Math.random() * 40}%`; h.style.animationDelay = `${i * 0.13}s`; st.append(h); setTimeout(() => h.remove(), 2600); } };
  /* e: { title, bg, wear, who, other, others, text, choices, note, photo, mood, pick(i, result) }. pick may return the next scene. */
  T.play = (e, done = T.close) => {
    const p = e.who || null, q = e.other || null, folk = [...(p && !e.alone ? [p] : []), ...(q ? [q] : []), ...(e.others || [])].slice(0, 3);
    const body = T.page(BL.text(e.title), null), art = T.stage(body, e.bg || "livingroom", folk, e.wear, e.mood, e.myWear);
    if (e.sound) BL.sound(e.sound);
    if (e.note) body.append(BL.el("p", "bl-again", BL.text(e.note)));
    const card = BL.el("div", "bl-schoolcard"), list = BL.el("div", "bl-schoolacts"); card.append(BL.el("p", "", T.fill(e.text, p, q)), ...(e.think ? [BL.el("p", "sh-think", T.fill(e.think, p, q))] : []), list);
    e.choices.filter((c) => c && (!c.when || c.when())).forEach((c, i) => {
      const [label, check, good, goodFx, bad, badFx] = c, odds = check ? T.odds(check, p) : 1;
      const b = T.btn(T.fill(label, p, q), "", () => {
        const ok = Math.random() < odds, r = { ok, i, text: ok ? good : bad, chips: T.apply(ok ? goodFx : badFx, p) }, then = e.pick && e.pick(e.choices.indexOf(c), r), f = art.people[0];
        art.me.act(ok ? "cheer" : "no", 1600);
        if (f) { f.act(ok ? "nod" : "no", 1600); f.setFace(ok ? "laugh" : ""); }
        if (ok && p && /spk\+/.test(goodFx || "")) T.hearts(art.el);
        BL.sound(ok ? "a16_sndSimonCorrect.wav" : "a16_sndSimonIncorrect.wav");
        const big = r.chips.some(([t, n]) => t === LABEL.spk && n >= 8);
        if (p && ok && (e.photo || big) && p.kind !== "new") T.photo(p, T.fill(r.text, p, q), e.bg || "livingroom", e.wear);
        card.replaceChildren(BL.el("p", "", T.fill(r.text, p, q)), T.chips(r.chips), T.btn("Go on", "bl-go", () => (then ? T.play({ title: e.title, bg: e.bg, wear: e.wear, who: e.who, other: e.other, ...then }, done) : done(r)), "next"));
      }, `choice-${i}`);
      if (check) b.append(BL.el("small", "", BL.text(WORD(odds))));
      list.append(b);
    });
    body.append(card);
    return art;
  };
  /* several scenes in a row */
  T.chain = (list, done = T.close) => { let i = 0; const next = (r) => (i < list.length ? T.play(typeof list[i] === "function" ? list[i++](r) : list[i++], next) : done(r)); next(); };
  T.finish = (title, text, chips, done = T.close, stage) => { const body = T.page(BL.text(title), null); if (stage) stage(body); body.append(BL.el("p", "bl-hint big", text), T.chips(chips || []), T.btn("Go on", "bl-go", done, "next")); return body; };
  /* small games, all giving 0..1 */
  const play1 = (kind, ball, n) => (host, done, skip) => { let i = 0, hits = 0, over = false; const next = () => { if (over) return; if (i >= n) { over = true; return done(hits / n); } const box = BL.el("div", "bl-play"); box.ball = ball; box.dataset.kind = kind; const pitch = BL.el("div", "bl-pitch wood"); pitch.append(BL.el("b", "bl-gsay", `${i + 1}/${n}`), box); host.replaceChildren(pitch); BL.school.sports.PLAY[kind](box, 24 - i * 2, (ok) => { if (over) return; i++; if (ok) hits++; BL.sound(ok ? "a16_sndSimonCorrect.wav" : "a16_sndSimonIncorrect.wav"); const r = BL.el("div", `bl-call ${ok ? "ok" : "no"}`, BL.text(ok ? "Yes!" : "Missed!")); pitch.append(r); setTimeout(next, 650); }); }; skip(() => { if (!over) { over = true; done(0.5); } }); next(); };
  const FOOD = ["🍅", "🧀", "🌿", "🍄", "🥚", "🍋"];
  const cook = (host, done, skip) => { let i = 0, good = 0, over = false; const next = () => { if (over) return; if (i >= 3) { over = true; return done(good / 3); } const seq = Array.from({ length: 3 + i }, () => roll(FOOD)), box = BL.el("div", "bl-game"), show = BL.el("b", "bl-gbig", seq.join(" ")), row = BL.el("div", "bl-gopts three"); let k = 0, open = false; box.dataset.answer = seq.join(""); box.append(BL.el("h3", "", BL.text("Cook Together")), BL.el("p", "", BL.text("Remember the order. Then throw it in.")), show, row); FOOD.forEach((f, x) => { const b = T.btn(f, "", () => { if (!open || over) return; if (f === seq[k]) { k++; show.textContent = seq.slice(0, k).join(" "); if (k === seq.length) { open = false; good++; i++; BL.sound("a16_sndSimonCorrect.wav"); setTimeout(next, 500); } } else { open = false; i++; BL.sound("a16_sndSimonIncorrect.wav"); show.textContent = "🔥"; setTimeout(next, 700); } }, `food-${x}`); b.dataset.food = f; row.append(b); }); host.replaceChildren(box); setTimeout(() => { show.textContent = "?"; open = true; box.dataset.open = i; }, 900 + seq.length * 350); }; skip(() => { if (!over) { over = true; done(0.5); } }); next(); };
  const GAMES = (T.GAMES = { bowling: ["Bowling", play1("time", "🎳", 3)], arcade: ["The Claw Machine", play1("time", "🧸", 3)], cooking: ["Cook Together", cook], darts: ["Darts", play1("aim", "🎯", 3)], dancing: ["Dance", (host, done, skip) => BL.schoolGames.Rhythm(host, "M", skip).then(done)] });
  T.game = (kind, title, done) => { const body = T.page(BL.text(title || GAMES[kind][0]), null), host = BL.el("div"); let skip = null, over = false; const end = (x) => { if (!over) { over = true; done(x); } }; body.append(host, T.btn("Skip (average result)", "bl-plain", () => skip && skip(), "skipgame")); GAMES[kind][1](host, end, (f) => (skip = f)); };

  /* ---- an invitation you may turn down ---- */
  T.invite = (o) => queuePopup(() => { if (!T.free() || (o.ok && !o.ok())) return; jCard({ tag: BL.text(o.tag || "Love"), iconSrc: o.icon || "act/love.png", title: BL.text(o.title), ...(o.who ? { person: { name: esc(o.who.name), look: o.who.obj.look, g: o.who.g, age: o.who.age, mood: o.mood || "happy" } } : {}), lead: esc(T.fill(o.lead, o.who, o.other)), choices: [[BL.text(o.yes || "Go"), () => { setTimeout(() => T.free() && o.go(), 350); }], [BL.text(o.no || "Not now"), () => { o.skip && o.skip(); }]] }); });

  /* ---- arcs and events ---- */
  const ARCS = (T.ARCS = {}), EVENTS = (T.EVENTS = []), LATER = (T.LATER = {});
  T.arc = (id, a) => (ARCS[id] = a);
  T.EVENTS = EVENTS; T.event = (e) => EVENTS.push(e);
  T.running = (id) => db().arcs.find((a) => a.id === id);
  T.fx.arc = (n) => { if (T.cur) T.cur.score = (T.cur.score || 0) + n; return n > 0 ? ["♥", n] : ["♡", n]; };
  T.begin = (id, o, more = {}) => { const a = { id, o, n: nameOf(o), step: 0, score: 0, next: state.age, ...more }; db().arcs.push(a); return a; };
  T.end = (a) => { const l = db().arcs, i = l.indexOf(a); if (i >= 0) l.splice(i, 1); };
  T.step = (a) => {
    const arc = ARCS[a.id], p = T.person(a.o), q = a.o2 ? T.person(a.o2) : null; a.o = p.obj;
    if (!arc || (arc.valid && !arc.valid(a, p))) return T.end(a);
    const steps = typeof arc.steps === "function" ? arc.steps(a, p) : arc.steps, s = steps[a.step]; if (!s) { T.end(a); return arc.end && arc.end(a, p, q); }
    T.cur = a; const at = a.step; a.step++; a.next = state.age + (arc.gap || 1) + (Math.random() < 0.4 ? 1 : 0);
    const base = typeof s === "function" ? s(a, p, q) : s, [text, choices, more = {}] = base;
    T.play({ title: arc.title, who: p, other: q && more.both ? q : null, bg: arc.bg, wear: arc.wear, text, choices, note: at ? "The story goes on" : "", ...more, pick: (i, r) => { if (more.jump) { const to = more.jump(i, r, a); if (to === "end") a.step = steps.length; } return more.pick && more.pick(i, r, a, p); } }, () => { T.cur = null; if (a.step >= steps.length && db().arcs.includes(a)) { T.end(a); if (arc.end) return arc.end(a, p, q); } T.close(); });
  };
  const usable = (e) => !(e.modern && R.old()) && !(e.dark && !T.dark()) && state.age - (db().last[e.id] ?? -99) >= (e.once ? 200 : e.gap || 4);
  T.available = () => !T.free() ? [] : EVENTS.filter(usable).map((e) => { let c = null; try { c = e.when(); } catch (x) { console.warn("[bl] story", e.id, x); } return c ? [e, c] : null; }).filter(Boolean);
  T.run = (e, c) => { db().last[e.id] = state.age; e.run(c === true ? null : c); };
  T.year = () => {
    if (!T.free()) return; const d = db();
    d.arcs = d.arcs.filter((a) => ARCS[a.id]);
    const arc = d.arcs.find((a) => a.next <= state.age);
    if (arc) return void M.calm(() => db().arcs.includes(arc) && T.step(arc));
    const i = d.later.findIndex((x) => x.age <= state.age && LATER[x.id]);
    if (i >= 0) { const x = d.later.splice(i, 1)[0], p = x.n ? [...BL.people.list(), ...BL.people.work()].find((y) => y.name === x.n) : null; if (!x.n || p) return void M.calm(() => LATER[x.id](p)); }
    if (Math.random() > (T.partner() ? 0.62 : 0.45)) return;
    const pool = T.available(), sum = pool.reduce((n, [e]) => n + (e.w || 1), 0); if (!sum) return;
    let x = Math.random() * sum; const hit = pool.find(([e]) => (x -= e.w || 1) <= 0) || pool[0];
    M.calm(() => { let c = null; try { c = hit[0].when(); } catch {} if (c) T.run(hit[0], c); });
  };
  BL.yearly(() => T.year());
  BL.onChange(() => T.close());
  document.getElementById("ageBtn").addEventListener("click", () => T.close(), true);
})();
