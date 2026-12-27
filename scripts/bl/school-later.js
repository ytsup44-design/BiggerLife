/* BiggerLife school, part 5: what school leaves behind. Classmates are remembered when you leave, and come back: reunions at 28, 38 and 58,
   old friends with offers, people you hurt, skills that help you get and keep a job, and a professional club that kept its word.
   Kept on the life: state.blAlumni [{ first, last, g, look, ageOffset, rel, group, tag }], state.blReunions [ages], state.blOldFriend (age of the last visit). tag: friend, crush, bully, peace, hurt or "". */
(() => {
  "use strict";
  const BL = window.BL, C = BL && BL.school;
  if (!C || !C.ui || !C.clubs || !C.sports) return;
  const U = C.ui, L = (C.later = {}), { cl, roll, hash, full, chipsRow, page, btn } = U;
  const log = (t) => say(U.esc(t)), alumni = (L.alumni = () => state.blAlumni || []);

  /* the people worth remembering, updated every year you're at school */
  L.remember = () => {
    const s = state.school; if (!s || s.college) return;
    const b = state.blBully, c = state.blCrush, tag = (o) => (b && full(o) === b.name ? (b.done ? "peace" : "bully") : o.blHurt ? "hurt" : c && full(o) === c.name ? "crush" : state.friends.includes(o) || (o.rel || 0) >= 72 ? "friend" : "");
    const now = (s.classmates || []).map((o) => ({ first: o.first, last: o.last, g: o.g, look: o.look, ageOffset: o.ageOffset, rel: Math.round(o.rel || 0), group: C.people.groupOf(o), tag: tag(o) }));
    const keep = alumni().filter((o) => o.tag && !now.some((x) => full(x) === full(o)));
    state.blAlumni = [...now.filter((o) => o.tag), ...keep, ...now.filter((o) => !o.tag).sort((x, y) => y.rel - x.rel)].slice(0, 14);
  };
  const close0 = C.close; C.close = () => { if (C.on()) L.remember(); close0(); };

  /* ---- grown-up versions of the same choices ---- */
  const LABEL = { hap: "Happiness", hea: "Health", sma: "Smarts" }, STAT = { hap: "Happiness", hea: "Health", sma: "Smarts" };
  L.apply = (fx, who) => { const chips = []; String(fx || "").split(" ").filter(Boolean).forEach((p) => { const m = p.match(/^([a-z]+)([+-]\d+)$/); if (!m) return; const k = m[1], n = +m[2];
    if (STAT[k]) { state.stats[STAT[k]] = clamp(state.stats[STAT[k]] + n); chips.push([LABEL[k], n]); }
    else if (k === "rel" && who) { who.rel = cl((who.rel || 0) + n); const f = state.friends.find((x) => full(x) === full(who)); if (f) f.rel = who.rel; chips.push([who.first, n]); }
    else if (k === "mon") { state.money = Math.max(0, state.money + Math.round(localPrice(Math.abs(n)) * Math.sign(n))); chips.push([n > 0 ? "Money +" : "Money −", n]); }
    else if (k === "perf" && state.job) { state.job.perf = cl((state.job.perf || 50) + n); chips.push(["Work", n]); }
    else if (k === "pal" && who && !state.friends.some((x) => full(x) === full(who))) { who.rel = Math.max(60, who.rel); state.friends.push({ first: who.first, last: who.last, g: who.g, look: who.look, ageOffset: who.ageOffset, rel: who.rel, blSchool: true }); log(`${full(who)} and I are friends again.`); chips.push(["Back in your life", 1]); }
    else if (C.SKILL[k]) { C.skill(k, n); chips.push([C.SKILL[k], n]); } }); renderStats(); return chips; };
  L.odds = (check, who) => { const m = String(check).match(/^([A-Z])(\.\d+)$/); if (!m) return 1; const st = state.stats, v = { S: st.Smarts, L: st.Looks, H: st.Health, F: who ? who.rel : 50, P: 30 + C.skill("speaking"), C: 50 }[m[1]]; return Math.max(0.08, Math.min(0.95, +m[2] + ((v || 0) - 50) / 140)); };
  L.choose = (e, i) => { const [, check, good, fx, bad, badFx] = e.choices[i], ok = !check || Math.random() < L.odds(check, e.who); return { ok, text: ok ? good : bad, chips: L.apply(ok ? fx : badFx, e.who) }; };
  const scene = (L.scene = (e, done) => C.play({ wear: "smart", ...e, choose: L.choose, odds: L.odds }, done));
  const leave = () => { close0(); BL.tab("home"); };

  /* ---- reunions ---- */
  const JOBS = { pop: ["sells very expensive houses", "runs a gym with their name on the wall", "is a TV weather person", "coaches a junior team"], smart: ["builds bridges", "is a heart surgeon", "sold a company and bought a goat", "teaches physics at your old school"], art: ["paints for a living, more or less", "plays the cello on film music", "designs chairs nobody can sit on", "has a small theater with nine seats"], rebel: ["repairs motorcycles", "is a lawyer, always for the other side", "runs a shelter for old dogs", "is a judge, and nobody can believe it"], "": ["drives the night train", "has a bakery", "is a nurse", "moved home to look after their mother"] };
  L.fate = (o) => { const a = JOBS[o.group] || JOBS[""]; return a[hash(full(o)) % a.length]; };
  const MEET = (L.MEET = {
    friend: [
      ["{n} sees you from across the hall and drops a full plate. \"YOU.\" {n} {job} now.", [["Run at each other", "", "You knock over a chair. And an uncle.", "hap+12 rel+16 pal+1"], ["\"You owe me a sandwich\"", "", "{n} takes one out of a bag. Wrapped. \"I came prepared.\"", "hap+10 rel+18 pal+1"], ["Shake hands, politely", "", "Something small closes. You both hear it.", "hap-3 rel-6"]]],
      ["{n} {job} now. \"Do you ever think about it? Who we said we'd be?\"", [["\"I got close\"", "", "{n} looks at you for a while. \"Yeah. You did.\"", "hap+8 rel+9 pal+1"], ["\"Not even a little\"", "", "You both laugh until it hurts. Then you talk until they turn off the lights.", "hap+10 rel+13 pal+1"], ["\"It isn't over yet\"", "", "{n} writes it on a napkin and keeps it.", "hap+9 sma+1 rel+8 pal+1"]]],
      ["{n} is thinner. And slower. \"The doctors say this one's my last reunion.\" The same grin.", [["\"Then we leave now. The two of us\"", "", "The roof. The same town. {n} says all the names of the streets.", "hap+7 rel+20 pal+1"], ["Hold their hand and say nothing", "", "\"You were always good at that,\" says {n}.", "hap+4 rel+20 pal+1"], ["Tell {n} what they changed", "", "It takes twenty minutes. {n} didn't know any of it.", "hap+9 rel+22 speaking+3 pal+1"]]],
    ],
    crush: [
      ["{n} is by the window. {n} {job} now. Your ears are red. You're a grown adult and your ears are RED.", [["\"I had your name on a piece of paper eleven times\"", "", "\"I know,\" says {n}. \"I found it. I've still got it.\"", "hap+11 rel+16 pal+1"], ["Ask for a dance", "L.6", "One song. Then four. You swap numbers on somebody's arm.", "hap+12 rel+18 pal+1", "\"My knee,\" says {n}. You sit it out together.", "hap+7 rel+12 pal+1"], ["Smile, and leave it where it was", "", "Some things are perfect because they're finished.", "hap+6"]]],
      ["\"I waited for you to say something,\" says {n}. \"All of tenth grade.\"", [["\"I was waiting for YOU\"", "", "You stare at each other. \"We were idiots.\" \"We were fifteen.\"", "hap+9 rel+13 pal+1"], ["\"What would you have said?\"", "", "{n} thinks about it. \"Yes. Then I'd have thrown up.\"", "hap+10 rel+12 pal+1"], ["\"I didn't know. I'm sorry\"", "", "\"Don't be. It was a nice thing to carry.\"", "hap+6 rel+8"]]],
      ["{n} walks slower now. The laugh is exactly the same. \"One slow song,\" says {n}. \"For the ones we were.\"", [["Dance", "", "You count the steps out loud. Like then.", "hap+14 rel+16 pal+1"], ["\"I'll step on your feet\"", "", "\"I wore the good shoes,\" says {n}.", "hap+12 rel+15 pal+1"], ["Sit and listen to it together", "", "Your hands are four centimeters apart. Some habits stay.", "hap+10 rel+12 pal+1"]]],
    ],
    bully: [
      ["{n} stands in front of you, holding two drinks. {n} {job} now. \"I practiced this in the car,\" says {n}.", [["Let them say it", "", "It's a real one. No \"but\" in it. You drink the drink.", "hap+9 rel+22"], ["\"You broke something, you know\"", "", "\"I know.\" {n} doesn't look away. That's new.", "hap+7 rel+12"], ["Walk past", "", "You don't owe anybody a scene.", "hap+5 rel-4"]]],
      ["\"My daughter's being bullied,\" says {n}. \"I sat in the principal's office. On the other side of it.\"", [["Tell them what would have helped you", "", "{n} writes down every word.", "hap+8 rel+18 speaking+3"], ["\"Now you know\"", "", "\"Now I know,\" says {n}.", "hap+3 rel+4"], ["Offer to talk to her", "", "You do. She calls you, some evenings. For years.", "hap+12 rel+24 pal+1"]]],
      ["Two old people and one bench. {n} moves over. \"I'd take it all back,\" says {n}.", [["\"You did. A long time ago\"", "", "You feed the ducks.", "hap+10 rel+20 pal+1"], ["\"Not all of it. The pig's nose was funny\"", "", "{n} laughs, then cries, then laughs.", "hap+11 rel+20 pal+1"], ["Sit. Say nothing", "", "It's enough.", "hap+7 rel+10"]]],
    ],
    hurt: [
      ["Someone says your old nickname for {n}. {n} flinches. {n} {job} now, and still flinches.", [["\"I gave you that name. I'm sorry\"", "", "It gets quiet. \"I've waited years for that,\" says {n}, and sits down.", "hap+5 rel+30"], ["Tell them to stop using it", "P.5", "They stop. All of them. For good.", "hap+5 rel+22", "\"But YOU made it up!\" {n} leaves early.", "hap-9 rel-8"], ["Look at the floor", "", "{n} saw you look at the floor.", "hap-8 rel-10"]]],
      ["{n} {job} now. {n} reads out a short speech. There's a part about you. No name. Everyone knows.", [["Stand up. \"That was me\"", "", "You could hear a pin. Then {n} nods. Once.", "hap+4 rel+26 speaking+3"], ["Find {n} afterwards", "", "\"I wanted you to hear it. That's all.\" You heard it.", "hap+2 rel+18"], ["Leave quietly", "", "The car park is very cold.", "hap-10"]]],
      ["{n} is old now. So are you. \"I forgave you in 'ninety-something,\" says {n}. \"I forgot to tell you.\"", [["\"Thank you\"", "", "It turns out you'd been carrying it too.", "hap+14 rel+28 pal+1"], ["\"I didn't forgive me\"", "", "\"Well,\" says {n}, \"start.\"", "hap+12 rel+26 pal+1"]]],
    ],
    "": [
      ["{n}? From the back row? {n} {job} now. \"You don't remember me,\" says {n}.", [["\"You had the green bag\"", "S.45", "\"...Nobody remembers the green bag.\" {n} buys you a drink.", "hap+7 rel+22 pal+1", "\"It was red. But thank you for trying.\"", "hap+3 rel+8"], ["\"Not really. Tell me\"", "", "It's the best story of the night.", "hap+6 rel+15"], ["\"Of COURSE I do!\"", "C.35", "You say a name. It's the right one!", "hap+5 rel+12", "You say a name. It's the principal's.", "hap-2 rel-5"]]],
      ["{n} {job} now, and is looking for one good person. \"What are you doing these days?\"", [["Tell the truth, all of it", "", "\"Finally, somebody honest.\" You get a card and a dinner.", "hap+6 rel+14 perf+6 pal+1"], ["Make it sound bigger", "P.45", "{n} is impressed. You're a bit impressed too.", "rel+9 perf+9", "\"Didn't you say something else ten minutes ago?\"", "rel-8 hap-3"], ["Ask about {n} instead", "", "Nobody had asked all night.", "rel+19 hap+5 pal+1"]]],
      ["{n} counts the empty chairs. \"Eleven,\" says {n}. \"We should say their names.\"", [["Say them", "", "Everybody joins in. The janitor's is one of them.", "hap+6 rel+15 speaking+3"], ["Raise a glass to the green soup", "", "It's the right kind of laugh.", "hap+10 rel+12"], ["Hold {n}'s arm", "", "You're both very glad to be here.", "hap+8 rel+14 pal+1"]]],
    ],
  });
  const REUNION = (L.REUNION = [28, 38, 58]);
  L.reunion = () => {
    const a = state.age, n = REUNION.indexOf(REUNION.filter((x) => x <= a).at(-1)), list = [], left = alumni().slice(), title = `${BL.text("Class Reunion")}`;
    const take = (tag) => { const o = left.filter((x) => (tag === "bully" ? /bully|peace/.test(x.tag) : x.tag === tag)).sort((x, y) => y.rel - x.rel)[0]; if (o) { left.splice(left.indexOf(o), 1); list.push([tag, o]); } };
    ["friend", "crush", "bully", "hurt"].forEach(take); while (list.length < 3 && left.some((x) => !x.tag)) take("");
    log(`I went to my class reunion.`); let i = 0;
    const next = () => { if (i >= Math.min(4, list.length)) return end(); const [tag, o] = list[i++], e = MEET[tag][n], job = BL.text(L.fate(o)); scene({ title, bg: i % 2 ? "hall" : "gym", who: o, text: e[0].split("{job}").join(job), choices: e[1] }, next); };
    const end = () => { const y = state.blYearbook || [], body = page(title, null); U.hideBack(); U.stage(body, "school", list.slice(0, 3).map(([, o]) => o), 0, "smart"); body.append(BL.el("p", "bl-hint big", BL.text(["Somebody has the old yearbook. There's a page about you.", "The hall's smaller than it was. Or you're bigger. You check with the others.", "They turn off the lights one by one. Nobody wants to be the first to go."][n]))); if (y.length) { const m = roll(y), b = BL.el("div", "bl-book"), p = BL.el("p"); p.append(BL.el("b", "", `${BL.text("Age")} ${m.age}`), BL.el("span", "", m.text)); b.append(p); body.append(b); } body.append(chipsRow(L.apply("hap+5", null)), btn("Go home", "bl-go", leave, "next")); };
    next();
  };

  /* ---- an invitation card, then the scene ---- */
  const invite = (L.invite = (o) => queuePopup(() => jCard({ tag: BL.text("Old School"), iconSrc: "school/grad-cap.png", title: BL.text(o.title), lead: BL.text(o.lead), choices: [[BL.text(o.yes), () => { setTimeout(o.go, 350); }], [BL.text(o.no), () => { o.skip && o.skip(); }]] }), 1));

  /* ---- old friends ---- */
  const FIELD = { pop: /Sales|Real Estate|Agent|Trainer|Corporate/, smart: /Tech|Software|Lab|Engineer|Hospital|Corporate/, art: /Studio|Design|Theat|Film|Television|Museum/, rebel: /Garage|Mechanic|Car|Construction|Music|Transport/ };
  L.offerJob = (o) => { const uni = !!state.degree || (state.degrees || []).length > 0, all = JOB_DATA.fulltime.filter((j) => (/None|High School/.test(j.edu) || (uni && j.edu === "University")) && !/Pro Sports|Gang|President|Space/.test(j.c) && !/Chief|President|Director|Surgeon/.test(j.t) && j.pay < Math.max(62000, ((state.job && state.job.pay) || 0) * 1.5) && (!state.job || j.pay > (state.job.pay || 0) * 1.05)), f = all.filter((j) => (FIELD[o.group] || /./).test(`${j.c} ${j.t}`)); return roll(f.length ? f : all); };
  L.visit = (o, kind) => {
    const w = { title: "An Old Friend", who: o };
    if (kind === "job") { const j = L.offerJob(o); if (!j) return leave(); return scene({ ...w, bg: "cafe", text: `"${BL.text("We need somebody")}: ${BL.text(j.t)}. ${BL.text("I thought of you before I finished the sentence.")}"`, choices: [["Take the job", "", "\"First day: bring your own cup.\"", "rel+9 hap+6"], ["\"Can I think about it?\"", "F.5", "\"Until Friday. For you, until Monday.\" On Monday you say yes.", "rel+4", "Friday's too late. It's gone.", "hap-3"], ["\"Give it to someone who needs it more\"", "", "{n} looks at you the way they did in the cafeteria.", "rel+12 hap+4"]], pick: (i, r) => { if (r.ok && i < 2) L.after = () => hireJob(j, "fulltime"); } }, () => { const f = L.after; L.after = null; leave(); f && f(); }); }
    if (kind === "money") return scene({ ...w, bg: "street", text: "{n} hasn't slept. \"I'd never ask. You know I'd never ask.\" It's three months of rent.", choices: [["Give it. Don't call it a loan", "", "{n} can't speak. In five years there's an envelope under your door.", "mon-900 rel+24 hap+6"], ["Half, and help with the rest", "", "You make calls all evening. By midnight there's a plan.", "mon-450 rel+17 hap+4 leading+2"], ["\"I can't\"", "F.5", "\"Okay. Thanks for not lying.\"", "rel-2 hap-3", "It's a short walk to the door. It feels long.", "rel-16 hap-5"]] }, leave);
    if (kind === "wedding") return scene({ ...w, wear: "formal", bg: "church", text: "It's {n}'s wedding. {n} hands you the microphone. You didn't know about the microphone.", choices: [["Tell the dinosaur story", "P.5", "The grandmother has to be helped back onto her chair.", "rel+15 hap+12 speaking+4", "It needed more context. A lot more.", "rel+7 hap+2"], ["Say one true sentence and sit down", "", "They have it printed, later. It hangs in the kitchen.", "rel+19 hap+9 speaking+2"], ["Start singing", "L.4", "Everyone joins in at the second line. EVERYONE.", "rel+16 hap+13 performing+4", "Everyone joins in to make it stop.", "rel+10 hap+6"]] }, leave);
    return scene({ ...w, bg: "cafe", wear: "work", text: "Your new boss turns around. It's {n}. You made {n}'s school years very long.", choices: [["Knock on the door. Say it", "", "\"I wondered if you would,\" says {n}. \"Sit down. Let's start at the beginning.\"", "rel+24 perf+10 hap+5"], ["Work twice as hard and hope", "H.45", "It's never mentioned. By spring the coffee is offered.", "rel+9 perf+7", "It IS mentioned. At the big meeting.", "rel-5 perf-14 hap-6"], ["Act like nothing happened", "", "{n} doesn't. Your holidays are always in November.", "perf-9 hap-4"]] }, leave);
  };
  L.year = () => {
    const a = state.age;
    if (C.on()) return L.remember();
    if (a < 18 || BL.confined()) return;
    if (state.blPro && a >= 18) { const sport = state.blPro; state.blPro = null; const pros = Object.values(JOB_DATA).flat().filter((x) => /^Professional /.test(x.t)), j = pros.find((x) => x.t.includes(C.sports.SPORTS[sport].n.replace("American ", ""))) || pros.find((x) => x.t === "Professional Athlete") || pros[0]; if (j) invite({ title: "They kept your number", lead: "The woman with the notebook calls. \"You're eighteen. We've still got that shirt.\"", yes: "Sign the contract", no: "Say no", go: () => hireJob(j, "fulltime"), skip: () => log("I turned down a professional contract. I still think about it.") }); }
    if (!alumni().length) return;
    if (REUNION.includes(a) && !(state.blReunions ||= []).includes(a)) { state.blReunions.push(a); return invite({ title: "Class Reunion", lead: ["\"Ten years! Wear something you can move in.\"", "\"Twenty years. Bring photos. Not of your car.\"", "\"Forty years. Whoever can still walk, walks in.\""][REUNION.indexOf(a)], yes: "Go", no: "Stay home", go: L.reunion, skip: () => { state.stats.Happiness = clamp(state.stats.Happiness - 2); log("I skipped my class reunion."); } }); }
    const hurt = alumni().find((o) => o.tag === "hurt" && !o.boss);
    if (hurt && state.job && state.job.kind !== "parttime" && (state.job.yrs || 0) <= 1 && a >= 22 && Math.random() < 0.3) { hurt.boss = true; return invite({ title: "New Boss", lead: "There's a new name on the door. You know that name.", yes: "Go in", no: "Hide in the kitchen", go: () => L.visit(hurt, "boss"), skip: () => { state.job.perf = cl((state.job.perf || 50) - 6); } }); }
    if (a >= 20 && a <= 62 && a - (state.blOldFriend || 0) >= 4 && Math.random() < 0.25) { const o = alumni().filter((x) => x.rel >= 60 || x.tag === "friend").sort(() => Math.random() - 0.5)[0]; if (!o) return; state.blOldFriend = a; const kinds = ["job", "money", ...(o.wed || a > 45 ? [] : ["wedding"])], k = roll(kinds); if (k === "wedding") o.wed = true; invite({ title: full(o), lead: k === "wedding" ? "An envelope with gold edges. \"You're not a guest. You're family.\"" : "A message from someone you went to school with. \"Can we meet? It's important.\"", yes: "Go", no: "Not now", go: () => L.visit(o, k), skip: () => { o.rel = cl(o.rel - 5); } }); }
  };
  BL.yearly(L.year);

  /* ---- skills at work ---- */
  const USE = (L.USE = { speaking: /Lawyer|Teacher|Journal|Sales|Agent|Politic|Host|Anchor|Reporter|Translator|Recept|Counsel/i, team: /Nurse|Waiter|Server|Fire|Social|Care|Flight|Coach|Paramedic|Host/i, craft: /Chef|Cook|Baker|Carpent|Design|Tailor|Mechanic|Construct|Builder|Paint|Florist|Plumb|Electric/i, computers: /Program|Software|Develop|Engineer|Tech|IT |Data|Web|Game|Analyst|Scient/i, performing: /Actor|Sing|Music|Danc|Model|Comed|Band|Perform|Film|DJ/i, leading: /Manager|Director|Chief|Head|Captain|Supervisor|Officer|Executive|Principal/i });
  L.skillFor = (job) => { const t = `${job.t} ${job.c}`, k = Object.keys(USE).filter((x) => USE[x].test(t)).sort((a, b) => C.skill(b) - C.skill(a))[0]; return k && C.skill(k) >= 20 ? k : ""; };
  window.blSkillHelp = (job) => { try { const k = L.skillFor(job); return k ? C.skill(k) / 400 : 0; } catch { return 0; } };
  const hire0 = hireJob;
  hireJob = function (e, t) { const was = state.job, r = hire0.apply(this, arguments); if (state.job && state.job !== was && t !== "parttime") { const k = L.skillFor(e); if (k) { state.job.perf = cl((state.job.perf || 50) + Math.round(C.skill(k) / 4)); log(`${C.SKILL[k]} is something I learned at school. It helped on the first day.`); } } return r; };

  /* the yearbook stays with you */
  L.skillsPage = (body) => { const w = BL.el("div", "bl-minis two"), have = Object.keys(C.SKILL).filter((k) => C.skill(k)); if (!have.length) return; have.forEach((k) => w.append(U.bar(C.SKILL[k], C.skill(k)))); body.prepend(w); };
  const book0 = C.clubs.yearbook; C.clubs.yearbook = (back) => { book0(back); const b = document.querySelector("#blSchool .bl-schoolbody"); b && L.skillsPage(b); };
})();
