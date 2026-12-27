/* BiggerLife school: a place with rooms, about five free moments a year, lessons and exams you play, teachers with a character,
   and trouble that sticks. Every moment is a choice or a small game; what it changed is shown right away.
   Kept on the school itself: state.school.blDays { v, age, left, later:[{id,name,age}], rec, secret, exam }. Seen moments: state.blSchoolSeen.
   The game's own school data (grades, popularity, trouble, faculty, classmates) stays the truth. */
(() => {
  "use strict";
  const BL = window.BL, DATA = window.BL_SCHOOL, GAMES = BL && BL.schoolGames;
  if (!BL || !DATA || !GAMES || typeof openSchool !== "function") return;
  const C = (BL.school = {});
  const phone = document.querySelector(".phone");
  const old = () => typeof isOldEra === "function" && isOldEra();
  const cl = (v) => Math.max(0, Math.min(100, v)), roll = (a) => a[Math.floor(Math.random() * a.length)], esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const hash = (s) => [...String(s)].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 5);
  C.on = () => !!(state.school && !state.school.college && !state.dead && !BL.confined());
  C.level = () => ({ "Elementary School": "E", "Middle School": "M", "High School": "H" }[state.school.level] || "H");
  const FREE = 5;
  const days = (C.days = () => {
    const s = state.school, d = (s.blDays ||= { v: 1, age: null, left: 0, later: [], rec: 0 });
    if (d.age !== state.age) {
      d.age = state.age;
      d.left = state.age <= 7 ? 3 : FREE;
      d.played = 0;
      newYear(d);
    }
    return d;
  });

  /* ---- teachers have one character each ---- */
  const CHARS = (C.CHARS = { strict: ["Strict", -12], funny: ["Funny", 10], tired: ["Tired", 4], inspiring: ["Inspiring", 6], unfair: ["Unfair", -15] });
  C.char = (t) => (t.blChar ||= Object.keys(CHARS)[hash(t.first + t.last) % 5]);
  const ageOf = (o) => (kin(o) ? (person(o) || {}).age || state.age + 28 : personAge(o));
  const kin = (o) => /^(Step)?(mother|father)$/i.test(o.role || "");
  const name = (o) => o.title || (kin(o) ? `${BL.text("Your")} ${BL.text(o.role).toLowerCase()}` : o.first), full = (o) => o.title || `${o.first} ${o.last}`;
  const person = (o) => BL.people.find(o);
  /* other school files plug in here: tops (page top), acts (buttons in a room), years, offices, fx (new effects), extra events */
  Object.assign(C, { tops: [], acts: [], years: [], offices: [], fx: {}, extra: [] });
  const newYear = (d) => {
    const s = state.school, f = s.faculty || [];
    const queue = (id, o) => { if (!d.later.some((x) => x.id === id)) d.later.push({ id, name: full(o), age: state.age }); };
    const bad = f.find((t) => C.char(t) === "unfair" && !t.blFair);
    if (bad && state.age >= 9 && Math.random() < 0.35) queue("unfair", bad);
    const best = [...f].filter((t) => t.role !== "Principal" && C.char(t) !== "unfair").sort((a, b) => b.rel - a.rel)[0];
    if (best && !state.blMentor && state.age >= 11 && (best.rel >= 78 || s.grades >= 70) && Math.random() < 0.4) queue("mentor", best);
    if (state.blMentor) bump(state.blMentor.subject, 3);
    if (d.rec > 0) d.rec = Math.max(0, d.rec - 1);
    C.years.forEach((f) => f(d, queue));
  };

  /* ---- marks: one subject moves, the overall grade follows ---- */
  const A = () => BL.academics;
  const bump = (subject, n) => { const b = A().sync(state.school); if (!(subject in b.marks)) return; b.marks[subject] = Math.round(cl(b.marks[subject] + n)); state.school.grades = Math.round(A().SUBJECTS.reduce((t, k) => t + b.marks[k], 0) / A().SUBJECTS.length); };
  C.bump = bump;

  /* ---- what a choice does, and the little signs that show it ---- */
  const LABEL = { pop: "Popularity", hap: "Happiness", hea: "Health", sma: "Smarts", tru: "Trust", rec: "School record" };
  C.apply = (fx0, who) => {
    const s = state.school, d = days(), chips = [], staff = who && who.role && !kin(who) ? who : (s.faculty || [])[0];
    String(fx0 || "").split(" ").filter(Boolean).forEach((part) => {
      if (part[0] === ">") { const id = part.slice(1); d.later.push({ id, name: who ? full(who) : "", age: state.age, wait: d.played, you: true }); return void chips.push(["Not over yet", 0]); }
      const m = part.match(/^([A-Za-z:]+)([+-]\d+)$/);
      if (!m) return;
      const k = m[1], n = +m[2];
      if (C.fx[k]) { const c = C.fx[k](n, who); return void (c && chips.push(c)); }
      if (k === "pop") s.popularity = cl((s.popularity || 0) + n);
      else if (k === "hap") state.stats.Happiness = clamp(state.stats.Happiness + n);
      else if (k === "hea") state.stats.Health = clamp(state.stats.Health + n);
      else if (k === "sma") state.stats.Smarts = clamp(state.stats.Smarts + n);
      else if (k === "mon") { state.money = Math.max(0, state.money + Math.round(localPrice(Math.abs(n)) * Math.sign(n))); return void chips.push([n > 0 ? "Money +" : "Money −", n]); }
      else if (k === "rel" && who) { who.rel = cl((who.rel || 0) + n); return void chips.push([name(who), n]); }
      else if (k === "staff" && staff) { staff.rel = cl((staff.rel || 0) + n); if (n >= 15) staff.blFair = true; return void chips.push([name(staff), n]); }
      else if (k === "tru") { const p = who && person(who); if (p && BL.social) BL.social.mind(p).trust = cl(BL.social.mind(p).trust + n); if (!who) state.stats.Happiness = clamp(state.stats.Happiness + 1); }
      else if (k === "best" && who) { if (!state.friends.includes(who)) { who.rel = Math.max(65, who.rel); state.friends.push(who); say(`${esc(full(who))} became my friend at school.`); } return void chips.push(["New friend", 1]); }
      else if (k === "secret") { d.secret = true; return void chips.push(["Secret spot found", 1]); }
      else if (k === "mentor" && who) { const b = A().sync(s), best = A().SUBJECTS.reduce((x, y) => (b.marks[y] > b.marks[x] ? y : x)); state.blMentor = { name: full(who), subject: best }; say(`${esc(full(who))} became my mentor.`); return void chips.push(["Mentor", 1]); }
      else if (k === "rep:athl") state.athl = cl((state.athl || 40) + n);
      else if (k === "rec") return void trouble(n, chips);
      else if (A().SUBJECTS.includes(k)) bump(k, n);
      else return;
      chips.push([LABEL[k] || (k === "rep:athl" ? "Athletic" : k), n]);
    });
    renderStats();
    return chips;
  };
  /* small things add up: detention, then suspension, then a new school. The game's own rules decide the last two. */
  const trouble = (n, chips) => {
    const s = state.school, d = days();
    d.rec = Math.max(0, (d.rec || 0) + n);
    s.trouble = Math.max(0, (s.trouble || 0) + n * 0.5);
    chips.push([LABEL.rec, -n]);
    if (n > 0 && d.rec >= 2 && !d.later.some((x) => x.id === "detention")) { d.later.unshift({ id: "detention", name: "", age: state.age, now: true }); d.rec--; chips.push(["Detention!", -1]); C.caught && C.caught(chips); }
    if (s.trouble >= 6 || (s.trouble >= 3 && !s.suspended)) { chips.push([s.trouble >= 6 ? "Expelled" : "Suspended", -9]); if (s.trouble < 6) d.left = 0; C.sentence = () => punish(0); }
  };
  C.odds = (check, who) => {
    const m = String(check).match(/^([A-Za-z]+?)(\.\d+)$/);
    if (!m) return 1;
    const s = state.school, st = state.stats, k = m[1], base = +m[2], staff = who && who.role && !kin(who) ? who : (s.faculty || [])[0];
    const v = k === "S" ? st.Smarts : k === "L" ? st.Looks : k === "H" ? st.Health : k === "P" ? s.popularity + 12 : k === "F" ? (who ? who.rel : 50) : k === "T" ? (staff ? staff.rel - 10 + CHARS[C.char(staff)][1] : 50) : k === "C" ? 50 : A().sync(s).marks[k];
    return Math.max(0.08, Math.min(0.95, base + ((Number(v) || 0) - 50) / 140));
  };
  const chanceWord = (p) => (p >= 0.62 ? "Good chance" : p >= 0.4 ? "Risky" : "Long shot");

  /* ---- rooms ---- */
  const ROOMS = (C.ROOMS = {
    class: { n: "Classroom", bg: "classroom" }, cafeteria: { n: "Cafeteria", bg: "cafeteria", modern: 1 }, hall: { n: "Hallway", bg: "lockers" }, yard: { n: "Playground", bg: "playground", only: "E" },
    out: { n: "After School", bg: "street" },
    gym: { n: "Gym and Field", bg: "gym" }, library: { n: "Library", bg: "library" }, arts: { n: "Art and Science", bg: "artroom" }, office: { n: "Principal and Nurse", bg: "principal" }, secret: { n: "Secret Spot", bg: "roof" },
  });
  C.rooms = () => Object.keys(ROOMS).filter((k) => (!ROOMS[k].only || ROOMS[k].only === C.level()) && !(old() && ["cafeteria", "gym", "arts"].includes(k)));
  C.here = (room) => {
    const s = state.school, d = days(), list = s.classmates || [], h = hash(`${room}|${state.age}|${d.played}|${s.name}`);
    if (room === "out") return list.filter((o) => (o.rel || 0) >= 45).sort((a, b) => b.rel - a.rel).slice(0, 2);
    if (room === "office") return (s.faculty || []).filter((t) => t.role === "Principal").slice(0, 1);
    const out = [];
    for (let i = 0; i < 2 + (h % 2) && list.length; i++) { const o = list[(h >>> (i * 4)) % list.length]; if (!out.includes(o)) out.push(o); }
    if (room === "class" && s.faculty && s.faculty[0]) out.unshift(s.faculty[0]);
    if (room === "gym") { const c = (s.faculty || []).find((t) => /PE/.test(t.role)); c && out.unshift(c); }
    return out.slice(0, 3);
  };
  /* the next thing that happens in a room */
  C.next = (room) => {
    const s = state.school, d = days(), lv = C.level(), find = (n) => [...(s.classmates || []), ...(s.faculty || [])].find((o) => full(o) === n);
    d.later = d.later.filter((x) => DATA.later[x.id] && (!x.name || find(x.name)));
    d.later.sort((a, b) => !!(b.now || b.you) - !!(a.now || a.you)); /* what you caused comes first */
    const i = d.later.findIndex((x) => x.now || x.age < state.age || (d.played > (x.wait || 0) && Math.random() < 0.45));
    if (i >= 0) { const x = d.later.splice(i, 1)[0], [kind, text, choices] = DATA.later[x.id]; const who = x.name ? find(x.name) : kind === "mate" ? roll(s.classmates) : kind === "staff" ? s.faculty[0] : null; return { id: x.id, who, text, choices, later: true, bg: x.id === "detention" ? "detention" : "" }; }
    const seen = (state.blSchoolSeen ||= []);
    const pool = DATA.moments.filter((m) => m[0] === room && m[1].includes(lv) && (!old() || m[1].includes("o")) && (!m[6] || m[6](s)));
    let free = pool.filter((m) => !seen.includes(m[2]));
    if (!free.length) { pool.forEach((m) => seen.splice(seen.indexOf(m[2]), 1)); free = pool; }
    if (!free.length) return null;
    const m = roll(free);
    seen.push(m[2]);
    const mates = C.here(room).filter((o) => !o.role), who = m[3] === "mate" ? roll(mates.length ? mates : s.classmates) : m[3] === "staff" ? (room === "gym" ? s.faculty.find((t) => /PE/.test(t.role)) : room === "office" ? s.faculty.find((t) => t.role === "Principal") : null) || s.faculty[0] : null;
    return { id: m[2], who, text: m[4], choices: m[5], chat: /^chat/.test(m[2]) };
  };
  C.choose = (event, i) => {
    const [, check, good, goodFx, bad, badFx] = event.choices[i], ok = !check || Math.random() < C.odds(check, event.who);
    return { ok, text: ok ? good : bad, chips: C.apply(ok ? goodFx : badFx, event.who) };
  };
  const spend = () => { const d = days(); d.left = Math.max(0, d.left - 1); d.played = (d.played || 0) + 1; };

  /* ---- the page ---- */
  let root = null, room = "";
  const btn = (label, cls, fn, id) => { const b = BL.el("button", cls, BL.text(label)); b.type = "button"; if (id) b.dataset.school = id; b.onclick = fn; return b; };
  const fill = (t, who) => String(t).split("{n}").join(who ? name(who) : BL.text("Somebody"));
  const tabs = (on) => document.querySelectorAll("#blTabs button").forEach((b) => b.classList.toggle("on", on ? b.dataset.bl === "work" : b.dataset.bl === BL.current()));
  C.close = () => { C.stop && C.stop(); C.stop = null; if (!root) return; root.remove(); root = null; room = ""; tabs(false); };
  const page = (title, back) => {
    if (!root) { root = BL.el("section"); root.id = "blSchool"; phone.append(root); tabs(true); }
    const head = BL.el("header"), b = BL.el("button", "bl-pback", back ? "‹" : "✕"), body = BL.el("div", "bl-schoolbody");
    b.type = "button"; b.setAttribute("aria-label", BL.text(back ? "Back" : "Close")); b.dataset.school = "back";
    b.onclick = back || (() => { C.close(); BL.tab("home"); });
    head.append(b, BL.el("h2", "", title));
    if (C.on()) { const d = days(), dots = BL.el("span", "bl-dots"); dots.setAttribute("aria-label", `${d.left} ${BL.text("free moments left")}`); for (let i = 0; i < (state.age <= 7 ? 3 : FREE); i++) dots.append(BL.el("i", i < d.left ? "on" : "")); head.append(dots); }
    root.replaceChildren(head, body);
    return body;
  };
  const bar = (label, v) => { const e = BL.el("div", "bl-mini"), i = BL.el("i"), u = BL.el("u"); u.style.width = `${Math.max(2, v)}%`; u.style.background = v >= 60 ? "#2f9e4a" : v >= 30 ? "#e39a22" : "#d2453c"; i.append(u); e.append(BL.el("b", "", BL.text(label)), BL.el("span", "", `${Math.round(v)}%`), i); return e; };

  C.open = () => {
    if (!C.on()) return;
    screen.classList.remove("open");
    room = "";
    const s = state.school, d = days(), body = page(s.name);
    const top = BL.el("div", "bl-schooltop");
    top.style.backgroundImage = "linear-gradient(#0000 30%, #0a1730cc), url(bl/scene-school.svg)";
    const bars = BL.el("div", "bl-minis"); bars.append(bar("Grades", s.grades), bar("Popularity", s.popularity));
    top.append(BL.el("small", "", `${BL.text(s.level)}, ${state.birthYear + state.age}`), bars);
    body.append(top);
    C.tops.forEach((f) => f(body, d));
    if (C.examDue()) body.append(btn("Exam week! Get ready", "bl-go", C.exam, "exam"));
    body.append(BL.el("p", "bl-hint", d.left ? BL.text("Where do you want to spend your time?") : BL.text("No free moments left this year. You can still look around.")));
    const grid = BL.el("div", "bl-rooms");
    C.rooms().forEach((k) => {
      const r = ROOMS[k], locked = k === "secret" && !d.secret, b = btn(locked ? "???" : r.n, locked ? "locked" : "", () => (locked ? explore() : C.room(k)), `room-${k}`);
      b.style.backgroundImage = `linear-gradient(#0000 35%, #000c), url(bl/scene-${locked ? "door" : r.bg}.svg)`;
      if (!locked) { const who = BL.el("span", "bl-whos"); C.here(k).forEach((o) => who.append(npcFace(o.look, o.g, personAge(o), moodOf(o.rel), "bl-mface"))); b.append(who); }
      if (d.later.some((x) => x.now || x.age < state.age)) k === "hall" && b.append(BL.el("i", "bl-badge", "!"));
      grid.append(b);
    });
    body.append(grid, btn("School Office: marks, jobs, clubs and more", "bl-officebtn", C.office, "office"));
  };
  const explore = () => {
    const d = days(), body = page(BL.text("Exploring"), C.open);
    if (!d.left) { body.append(BL.el("p", "bl-hint big", BL.text("There's a door nobody talks about. No time for it this year."))); return; }
    body.append(BL.el("p", "bl-hint big", BL.text("There's a door nobody talks about. It could be nothing.")), btn("Look for a way in", "bl-go", () => {
      spend();
      if (Math.random() < 0.55) { d.secret = true; BL.sound("door-open.mp3"); say("I found a secret spot at school."); C.room("secret"); }
      else { body.replaceChildren(BL.el("p", "bl-hint big", BL.text("Locked. And now you're late for class.")), btn("Back", "bl-go", C.open)); }
    }, "explore"), btn("Not today", "bl-plain", C.open));
  };

  /* a picture of the room with the people in it */
  const stage = (body, bg, who, mood) => {
    const st = BL.el("div", `bl-roomview${who.length > 2 ? " many" : ""}`);
    st.style.backgroundImage = `url(bl/scene-${bg}.svg)`;
    const me = BL.figure({ look: state.look, g: PG(), age: state.age, seed: state.lifeId, setting: "school" });
    st.append(me);
    who.forEach((o) => { const f = BL.figure({ look: o.look, g: o.g, age: ageOf(o), seed: full(o), setting: kin(o) ? "street" : o.role ? "work" : "school", mood: mood || moodOf(o.rel) }), b = BL.el("button", "bl-pupil"); b.type = "button"; b.setAttribute("aria-label", full(o)); b.append(f, BL.el("b", "", name(o))); b.onclick = () => { const p = person(o); p && BL.closeup.open(p, f); }; b.fig = f; st.append(b); });
    body.append(st);
    return { me, people: [...st.querySelectorAll(".bl-pupil")].map((b) => b.fig) };
  };
  C.room = (k) => {
    room = k;
    const r = ROOMS[k], d = days(), s = state.school, body = page(BL.text(r.n), C.open), here = C.here(k);
    stage(body, k === "gym" && d.played % 2 ? "field" : k === "arts" && d.played % 2 ? "lab" : r.bg, here);
    const teacher = here.find((o) => o.role);
    body.append(BL.el("p", "bl-hint", teacher ? `${full(teacher)}: ${BL.text(CHARS[C.char(teacher)][0].toLowerCase())}. ${BL.text("Tap people to talk to them.")}` : BL.text("Tap people to talk to them.")));
    const box = BL.el("div", "bl-schoolacts"), add = (label, id, fn, free) => { const b = btn(label, free ? "free" : "", fn, id); if (!free) { b.append(BL.el("i", "", "●")); b.disabled = d.left <= 0; } box.append(b); };
    add({ class: "Sit in class", cafeteria: "Get in line for lunch", hall: "Hang around", out: "See what happens", yard: "Go and play", gym: "Join in", library: "Look around", arts: "See what's going on", office: "Go in", secret: "Stay a while" }[k], "moment", () => C.moment(k));
    const lesson = (sub) => add(`${{ Math: "Math Race", Science: "Mix It", English: "Word Builder", History: "Put It in Order", Arts: "Copy the Tune", PE: "Perfect Timing" }[sub]}: ${sub}`, `lesson-${sub}`, () => C.lesson(sub));
    if (k === "class") ["Math", "English", "History"].forEach(lesson);
    if (k === "gym") { lesson("PE"); if (window.SCHOOL_LEAGUES) add("Your sports team", "team", () => { openList(SCHOOL_LEAGUES.sports); }, true); }
    if (k === "arts") { lesson("Science"); lesson("Arts"); if (C.level() !== "E") { add("Clubs", "clubs", () => openList(() => (s.club ? schoolAction("myclub") : openClubs())), true); if (window.SCHOOL_LEAGUES) add("Lead a club", "leaders", () => openList(SCHOOL_LEAGUES.clubs), true); } }
    if (k === "library") { add("Study hard for one subject", "study", () => { if (s.studied) return notice(BL.text("Enough books"), BL.text("You already studied extra hard this year."), null, true); spend(); openList(() => A().open(true)); }); }
    if (k === "office") { add("See the nurse", "nurse", () => { spend(); schoolAction("nurse"); C.room(k); }); add("Skip school today", "skip", () => { spend(); schoolAction("skip"); C.on() ? C.open() : C.close(); }); }
    C.acts.forEach((f) => f(k, add, d));
    body.append(box);
  };
  /* the game's own lists open on top; closing them comes back here */
  const openList = (fn) => { fn(); if (!screen.classList.contains("open") && !BL.popup()) screen.classList.add("open"); };

  const chipsRow = (chips) => { const c = BL.el("div", "bl-chiprow"); chips.forEach(([t, n], i) => { const e = BL.el("span", n > 0 ? "up" : n < 0 ? "down" : "later", `${BL.text(t)}${n && Math.abs(n) > 1 && !/Expelled|Suspended|Money/.test(t) ? ` ${n > 0 ? "+" : "−"}${Math.abs(n)}` : ""}`); e.style.animationDelay = `${i * 0.12}s`; c.append(e); }); return c; };
  const after = () => { const f = C.sentence; C.sentence = null; if (f) f(); if (!C.on()) return C.close(); days().left > 0 && room ? C.room(room) : C.open(); };
  C.moment = (k) => {
    const d = days();
    if (d.left <= 0) return C.open();
    const e = C.next(k);
    if (!e) return C.open();
    spend();
    C.play({ ...e, title: e.bg ? "Detention" : ROOMS[k].n, bg: e.bg || (k === "arts" && /volcano|frog/.test(e.id) ? "lab" : k === "gym" && e.id === "lockerroom" ? "lockers" : ROOMS[k].bg), note: e.later ? (e.id === "detention" ? "Your record caught up with you" : "Because of something you did before") : "" });
  };
  /* one event on the page: { title, bg, who, others, text, choices, note, chat, pick(i, result) }.
     pick may change the result, and may return the next event of a longer scene. */
  C.play = (e, done = after) => {
    const body = page(BL.text(e.title), null), folk = [...(e.who ? [e.who] : []), ...(e.others || [])];
    root.querySelector("[data-school=back]").hidden = true;
    const art = e.chat ? { me: null, people: [] } : stage(body, e.bg, folk);
    if (e.chat) { const c = BL.el("div", "bl-gchat"), who = e.who; c.append(BL.el("b", "", BL.text("Class group chat")), BL.el("p", "", fill(BL.text(e.text), who))); who && c.prepend(npcFace(who.look, who.g, personAge(who), moodOf(who.rel), "bl-mface")); body.append(c); }
    if (e.note) body.append(BL.el("p", "bl-again", BL.text(e.note)));
    const card = BL.el("div", "bl-schoolcard"), list = BL.el("div", "bl-schoolacts");
    if (!e.chat) card.append(BL.el("p", "", fill(BL.text(e.text), e.who)));
    card.append(list);
    e.choices.forEach((c, i) => {
      const b = btn(fill(BL.text(c[0]), e.who), "", () => {
        const r = C.choose(e, i), f = art.people[0], then = e.pick && e.pick(i, r);
        if (art.me) art.me.act(r.ok ? "cheer" : "no", 1600);
        if (f) { f.act(r.ok ? "nod" : "no", 1600); f.setFace(r.ok ? "laugh" : ""); }
        BL.sound(r.ok ? "a16_sndSimonCorrect.wav" : "a16_sndSimonIncorrect.wav");
        card.replaceChildren(BL.el("p", "", fill(BL.text(r.text), e.who)), chipsRow(r.chips), btn("Go on", "bl-go", () => (then ? C.play({ title: e.title, bg: e.bg, who: e.who, others: e.others, ...then }, done) : done()), "next"));
      }, `choice-${i}`);
      if (c[1]) b.append(BL.el("small", "", BL.text(chanceWord(C.odds(c[1], e.who)))));
      list.append(b);
    });
    body.append(card);
  };

  /* ---- lessons you play ---- */
  const run = (body, subject, done) => { let skip = null; const host = BL.el("div"); const s = btn("Skip (average result)", "bl-plain", () => skip && skip(), "skipgame"); body.append(host, s); GAMES[subject](host, C.level(), (f) => (skip = f)).then((x) => host.isConnected && done(x)); };
  C.lesson = (subject) => {
    if (days().left <= 0) return;
    spend();
    const body = page(BL.text(subject), null), was = A().sync(state.school).marks[subject];
    root.querySelector("[data-school=back]").hidden = true;
    run(body, subject, (x) => {
      const gain = x >= 0.95 ? 7 : x >= 0.7 ? 5 : x >= 0.45 ? 3 : x >= 0.2 ? 1 : 0, t = state.school.faculty[subject === "PE" ? 1 : 0];
      bump(subject, gain);
      if (t) t.rel = cl(t.rel + (x >= 0.7 ? 3 : 0));
      if (x >= 0.7) state.stats.Smarts = clamp(state.stats.Smarts + 1);
      renderStats();
      const now = A().sync(state.school).marks[subject];
      body.replaceChildren(BL.el("div", "bl-stars", "★★★".slice(0, x >= 0.9 ? 3 : x >= 0.6 ? 2 : x >= 0.3 ? 1 : 0).padEnd(3, "☆")), BL.el("p", "bl-hint big", BL.text(x >= 0.9 ? "Perfect! Even the teacher looks surprised." : x >= 0.6 ? "Good work." : x >= 0.3 ? "Not bad. Not great." : "Let's never talk about this lesson.")), chipsRow([[subject, now - was], ...(x >= 0.7 ? [["Smarts", 1]] : [])]), btn("Go on", "bl-go", after, "next"));
    });
  };

  /* ---- exam week: prepare in two ways, answer five questions, then the report card ---- */
  C.examDue = () => state.age >= 8 && days().exam !== state.age;
  const PREP = { study: ["Study every evening", "Removes one wrong answer each time"], tutor: ["Pay for a tutor", "Only two answers left on three questions"], group: ["Study with a friend", "Ask them once during the exam"], sleep: ["Sleep and eat well", "Much more time, and a clear head"], cheat: ["Hide a cheat sheet", "Shows every answer. If you're caught, it's bad"] };
  const tutorCost = () => localPrice(60);
  C.questions = () => {
    const lv = C.level(), subs = ["Math", ...["Science", "English", "History", Math.random() < 0.5 ? "Arts" : "PE"]];
    const maths = () => { const a = lv === "E" ? 6 + Math.floor(Math.random() * 14) : 12 + Math.floor(Math.random() * 14), b = 3 + Math.floor(Math.random() * 9), r = lv === "E" ? a + b : a * b, w = new Set([r]); for (let k = 0; w.size < 4; k++) w.add(k < 20 ? r + roll([-12, -10, -2, -1, 1, 2, 10, 11]) : r + k); return ["", "Math", `${a} ${lv === "E" ? "+" : "×"} ${b} = ?`, ...[r, ...[...w].filter((x) => x !== r)].map(String)]; };
    return (old() ? [0, 0, 0, 0, 0] : subs).map((k) => { if (!k || k === "Math") return maths(); const pool = DATA.quiz.filter((q) => q[0] === lv && q[1] === k), used = (state.blQuiz ||= []); let free = pool.filter((q) => !used.includes(q[2])); if (!free.length) { state.blQuiz = used.filter((x) => !pool.some((q) => q[2] === x)); free = pool; } const q = roll(free); state.blQuiz.push(q[2]); return q; });
  };
  C.exam = () => {
    const body = page(BL.text("Exam Week"), C.open), picked = [], friend = [...(state.school.classmates || [])].sort((a, b) => b.rel - a.rel)[0];
    const box = BL.el("div", "bl-schoolacts"), go = btn("Start the exam", "bl-go", () => { if (picked.includes("tutor")) state.money -= tutorCost(); if (picked.includes("sleep")) state.stats.Happiness = clamp(state.stats.Happiness + 2); renderStats(); quiz(picked, friend); }, "startexam");
    go.disabled = true;
    Object.entries(PREP).forEach(([k, [label, sub]]) => { const b = btn(k === "group" && friend ? `${BL.text("Study with")} ${friend.first}` : k === "tutor" ? `${BL.text(label)} (${usd(tutorCost())})` : label, "prep", () => { const i = picked.indexOf(k); i >= 0 ? picked.splice(i, 1) : picked.push(k); if (picked.length > 2) picked.shift(); box.querySelectorAll("button").forEach((x) => x.classList.toggle("on", picked.includes(x.dataset.prep))); go.disabled = picked.length !== 2; }, ""); b.dataset.prep = k; b.append(BL.el("small", "", BL.text(sub))); if (k === "tutor") b.disabled = state.money < tutorCost(); box.append(b); });
    body.append(BL.el("p", "bl-hint big", BL.text("Five questions. Choose two ways to prepare.")), box, go);
  };
  const quiz = (prep, friend) => {
    const qs = C.questions(), d = days(), t = state.school.faculty[0], body = page(BL.text("Exam"), null), right = [];
    root.querySelector("[data-school=back]").hidden = true;
    d.exam = state.age;
    let i = 0, asked = !prep.includes("group"), timer = 0, caught = prep.includes("cheat") && Math.random() < 0.28 + { strict: 0.2, unfair: 0.15, tired: -0.14, funny: 0, inspiring: 0.04 }[C.char(t)] ? 1 + Math.floor(Math.random() * 3) : -1;
    const next = () => {
      clearInterval(timer);
      if (!root || !body.isConnected) return;
      if (i === caught) return busted();
      if (i >= qs.length) return C.report(right.filter(Boolean).length, false);
      const [, sub, q, good, ...bad] = qs[i], keep = prep.includes("tutor") && i % 2 === 0 ? 1 : prep.includes("study") ? 2 : 3, opts = [good, ...bad.sort(() => Math.random() - 0.5).slice(0, keep)].sort(() => Math.random() - 0.5);
      const time = BL.el("div", "bl-gtime"), fillbar = BL.el("i"), list = BL.el("div", "bl-gopts one"), limit = prep.includes("sleep") ? 24000 : 14000, t0 = performance.now();
      time.append(fillbar);
      const answer = (b, a) => { clearInterval(timer); const ok = a === good; right.push(ok); list.querySelectorAll("button").forEach((x) => { x.disabled = true; x.dataset.a === good && x.classList.add("ok"); }); if (!ok && b) b.classList.add("no"); BL.sound(ok ? "a16_sndSimonCorrect.wav" : "a16_sndSimonIncorrect.wav"); i++; setTimeout(next, 900); };
      opts.forEach((a) => { const b = btn(a, prep.includes("cheat") && a === good ? "peek" : "", () => answer(b, a)); b.dataset.a = a; list.append(b); });
      body.replaceChildren(BL.el("p", "bl-hint", `${BL.text(sub)} · ${i + 1}/${qs.length}`), time, BL.el("h3", "bl-question", BL.text(q)), list);
      body.dataset.answer = good;
      if (!asked && friend) { const a = btn(`${BL.text("Ask")} ${friend.first}`, "bl-plain", () => { asked = true; a.remove(); const said = Math.random() < 0.82 ? good : roll(bad); body.append(BL.el("p", "bl-again", `${friend.first}: "${BL.text(said)}. I think."`)); }, "askfriend"); body.append(a); }
      timer = setInterval(() => { if (!body.isConnected) return clearInterval(timer); const left = 1 - (performance.now() - t0) / limit; fillbar.style.width = `${Math.max(0, left * 100)}%`; if (left <= 0) answer(null, ""); }, 120);
    };
    const busted = () => {
      const chips = [];
      body.replaceChildren(BL.el("p", "bl-hint big", `${esc(full(t))} ${BL.text("is standing right behind you. The cheat sheet is in your hand.")}`));
      const box = BL.el("div", "bl-schoolacts"), finish = (score, fx2) => { chips.push(...C.apply(fx2, t)); C.report(score, true, chips); };
      box.append(btn("Give it up and apologize", "", () => finish(0, "rec+2 staff-6"), "own"), btn("Swallow it", "", () => (Math.random() < 0.4 ? finish(right.filter(Boolean).length, "pop+7 hea-2") : finish(0, "rec+3 staff-14 pop+4")), "swallow"), btn("\"It's not mine\"", "", () => (Math.random() < C.odds("T.3", t) ? finish(right.filter(Boolean).length, "staff-4") : finish(0, "rec+4 staff-16")), "deny"));
      body.append(box);
    };
    next();
  };
  C.report = (score, cheated, chips = []) => {
    const s = state.school, was = Math.round(s.grades), b = A().sync(s), step = Math.round((score - 2.5) * 3);
    A().SUBJECTS.forEach((k) => (b.marks[k] = Math.round(cl(b.marks[k] + step))));
    s.grades = Math.round(A().SUBJECTS.reduce((t, k) => t + b.marks[k], 0) / A().SUBJECTS.length);
    if (state.age === 17 && state.blMentor && s.grades >= 65 && !state.scholarship && !old()) { state.scholarship = true; say(`${esc(state.blMentor.name)} helped me win a university scholarship.`); chips.push(["Scholarship", 1]); }
    say(`I got ${score} out of 5 in my exams. My overall mark is ${s.grades}%.`);
    renderStats();
    const body = page(BL.text("Report Card"), null), list = BL.el("div", "bl-minis two");
    root.querySelector("[data-school=back]").hidden = true;
    A().SUBJECTS.forEach((k) => list.append(bar(k, b.marks[k])));
    body.append(BL.el("div", "bl-stars", "★".repeat(score).padEnd(5, "☆")), BL.el("p", "bl-hint big", `${BL.text("Overall")}: ${was}% → ${s.grades}%`), list, ...(chips.length ? [chipsRow(chips)] : []));
    const home = aliveParents()[0];
    if (!home || (s.grades >= 45 && s.grades <= 84 && !cheated)) return void body.append(btn("Go on", "bl-go", after, "next"));
    const p = person(home), strict = p ? BL.bonds.model(p).seed % 2 === 0 : false, card = BL.el("div", "bl-schoolcard"), box = BL.el("div", "bl-schoolacts");
    const end = (text, fx2) => { const rel = +(fx2.match(/home([+-]\d+)/) || [])[1] || 0; home.rel = cl(home.rel + rel); const c = C.apply(fx2.replace(/home[+-]\d+/, ""), null); if (rel) c.unshift([home.role, rel]); card.replaceChildren(BL.el("p", "", BL.text(text)), chipsRow(c), btn("Go on", "bl-go", after, "next")); };
    if (s.grades > 84 && !cheated) {
      card.append(BL.el("p", "", `${home.role} ${BL.text("reads it twice, then sticks it on the kitchen wall. \"What would you like? Anything. Within reason.\"")}`));
      box.append(btn("Money for my savings", "", () => end("An envelope, and a wink.", "mon+30 hap+3 home+2")), btn("A day together, just us", "", () => end("You go to the sea. Nobody checks the time.", "hap+7 home+10")), btn("A break. I'm tired", "", () => end("\"You're allowed to be tired.\" You sleep until noon.", "hea+4 hap+5 home+5")));
    } else {
      card.append(BL.el("p", "", `${home.role} ${BL.text(strict ? "puts the report card on the table and says nothing. That's worse than shouting." : "looks at the report card, then at you. \"What happened, love?\"")}`));
      box.append(btn("Explain honestly", "", () => (strict && Math.random() < 0.4 ? end("\"I hear excuses.\" But the lamp in your room stays on later now.", "home-3 Math+2") : end("You talk until late. It helps more than you thought.", "home+7 hap+2"))), btn("Promise to do better", "", () => end("You shake on it. The calendar on the wall now has red circles.", "home+3 hap-2 Math+2 English+2")), btn("Say the marks haven't come yet", "", () => (Math.random() < 0.4 ? end("They believe you. You carry the paper around for a week.", "hap-3") : end("The school already called.", "home-13 hap-4"))), btn("Turn the 3 into an 8", "", () => (Math.random() < C.odds("Arts.25") ? end("It's your best artwork. Nobody will ever know.", "Arts+2 hap+1 rec+1") : end("\"Since when is there an 8 in 'thirty'?\"", "home-15 hap-5 rec+1"))));
    }
    card.append(box);
    body.append(card);
  };

  /* ---- the office: everything the old menu could do ---- */
  C.office = () => {
    const s = state.school, body = page(BL.text("School Office"), C.open), box = BL.el("div", "bl-officegrid");
    const add = (label, sub, id, fn) => { const b = btn(label, "", fn, `o-${id}`); b.append(BL.el("small", "", BL.text(sub))); box.append(b); }, act = (k) => () => openList(() => schoolAction(k));
    add("My marks", `${Math.round(s.grades)}%`, "marks", () => openList(() => A().open(false)));
    add("School info", schoolTitle(s), "info", act("info"));
    add("My class", `${(s.classmates || []).length} classmates`, "class", act("class"));
    add("Teachers", "Talk to your teachers", "faculty", act("faculty"));
    if (C.level() !== "E") add(s.club ? "My activity" : "Join an activity", s.club ? clubBy(s.club.id)[1] : "Clubs and teams", "clubs", act(s.club ? "myclub" : "clubs"));
    if (state.job) add("My job", state.job.t, "myjob", act("myjob"));
    else if (state.age >= (old() ? 7 : 14)) add("Part-time job", "Earn some money", "parttime", act("parttime"));
    if (state.age >= 12) add("Small gigs", "Quick money", "gigs", act("gigs"));
    if (mods.painting) add("Painting", "Paint and sell your art", "paint", act("paint"));
    C.offices.forEach((f) => f(add, openList));
    add("Change schools", s.type === "Public" ? "Ask for a private school" : "Ask for a public school", "change", act("change"));
    if (state.age >= 16) add("Drop out", "Leave school for good", "drop", () => BL.closeup && iosConfirm("Drop out?", "You can't come back to this school.", () => { C.close(); schoolAction("drop"); }));
    body.append(box);
  };

  C.ui = { page, btn, bar, stage, chipsRow, spend, after, openList, run, person, name, full, fill, cl, roll, hash, esc, old, trouble, hideBack: () => (root.querySelector("[data-school=back]").hidden = true), inRoom: (k) => (room = k) };

  /* ---- the game opens this instead of its list ---- */
  const gameSchool = openSchool;
  C.classic = gameSchool;
  openSchool = function () { return C.on() ? C.open() : gameSchool.apply(this, arguments); };
  if (typeof school2018Card === "function") { const card = school2018Card; school2018Card = function () { return C.on() ? C.open() : card.apply(this, arguments); }; }
  BL.onChange(C.close);
  document.getElementById("ageBtn").addEventListener("click", C.close, true);
  BL.yearly(() => { if (root) C.close(); });
})();
