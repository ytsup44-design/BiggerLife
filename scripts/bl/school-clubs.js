/* BiggerLife school, part 3: clubs you play, contests against another school, your own club, the big days, and kinds of schools.
   Kept on the life: state.blClub { id, name, kind, rank, pts, years, played, won, contest, lead }, state.blSkills { speaking, team, craft, computers, performing, leading },
   state.blYearbook [{ age, who, text }], state.blBig [ids of big days already had], state.blSchoolType. */
(() => {
  "use strict";
  const BL = window.BL, C = BL && BL.school;
  if (!C || !C.ui || !C.people) return;
  const U = C.ui, P = C.people, G = BL.schoolGames, { page, btn, bar, spend, name, full, cl, roll, hash, old, chipsRow } = U;
  const K = (C.clubs = {});
  const log = (t) => say(U.esc(t)), mates = () => (state.school && state.school.classmates) || [], byName = (n) => mates().find((o) => full(o) === n);
  const rival = (K.rival = () => (state.school.blRival ||= (() => { for (let i = 0; i < 20; i++) { const n = window.pickSchoolName ? pickSchoolName(state.country, state.school.level) : ""; if (n && n !== state.school.name) return n; } return "Westbrook School"; })()));

  /* ---------------- skills that last ---------------- */
  const SKILL = (C.SKILL = { speaking: "Speaking", team: "Teamwork", craft: "Craft", computers: "Computers", performing: "Performing", leading: "Leading" });
  C.skill = (k, n = 0) => { const s = (state.blSkills ||= {}); if (n) s[k] = Math.round(cl((s[k] || 0) + n)); return s[k] || 0; };
  Object.keys(SKILL).forEach((k) => (C.fx[k] = (n) => { C.skill(k, n); return [SKILL[k], n]; }));

  /* ---------------- clubs: [name, game, skill, room picture]. Ids of the game's own clubs are kept. ---------------- */
  const CLUBS = (K.CLUBS = {
    debate: ["Debate Team", "Debate", "speaking", "classroom"], drama: ["Drama Club", "Lines", "performing", "stage"], band: ["School Band", "Rhythm", "performing", "stage"], dance: ["Dance Club", "Rhythm", "performing", "gym"],
    cs: ["Robotics and Coding", "Robot", "computers", "lab"], news: ["School Newspaper", "story", "speaking", "library"], council: ["Student Council", "story", "leading", "classroom"], chess: ["Chess Club", "Knight", "leading", "library"],
    art: ["Art Club", "Copy", "craft", "artroom"], astronomy: ["Astronomy Club", "Copy", "computers", "roof"], outdoors: ["Outdoors Club", "Pack", "team", "field"], homeec: ["Cooking Club", "Pack", "craft", "cafeteria"],
    habitat: ["Building for Others", "Steps", "craft", "field"], tutoring: ["Tutoring Club", "Steps", "team", "library"], language: ["Language Club", "English", "speaking", "classroom"],
  });
  const GAMECLUBS = ["drama", "dance", "cs", "art", "astronomy", "outdoors", "homeec", "habitat", "tutoring", "language"];
  const RANK = ["Member", "Helper", "Leader"];
  const mine = (K.mine = () => state.blClub || null);
  const STORY = (K.STORY = {
    news: [
      ["You found out why the pool is closed. The money went to the principal's new office.", [["Print it", "", "It's on every table by lunch. The pool opens in May.", "pop+9 staff-8 speaking+7", 1], ["Ask the principal first", "S.45", "\"Print it,\" she says at last. \"And print that I'm sorry.\"", "staff+6 pop+7 speaking+9", 1, "\"You will NOT.\" The page stays white. Everyone asks why.", "pop+4 staff-3 speaking+3"], ["Write about the soup instead", "", "It's good soup.", "speaking+2"]]],
      ["Nobody reads page four. You have to fill page four.", [["Anonymous compliments, one for everybody", "", "People cut theirs out. Some still have it, years later.", "pop+10 hap+5 speaking+5", 1], ["A hidden treasure hunt", "S.45", "Two hundred people are digging in the flower bed.", "pop+12 rec+1 speaking+4", 1, "The first clue is wrong.", "pop-2 speaking+2"], ["Weather", "", "It was sunny. As everyone knew.", "speaking+1"]]],
      ["{n} begs you not to print the story. It's true. It would hurt them.", [["Leave out the name", "", "It's still a good story. {n} can breathe.", "rel+12 tru+8 speaking+5", 1], ["Print it all", "", "It's the best thing you've written. {n} changes schools.", "pop+7 rel-30 hap-6 speaking+6", 1], ["Drop it", "", "Only two people know what you gave up.", "rel+17 tru+10 speaking+2"]]],
      ["The other school's paper stole your story. Word for word.", [["Print a story that isn't true and wait", "S.4", "They print it too. \"LOCAL SCHOOL FOUND ON MOON.\"", "pop+13 hap+7 speaking+5", 1, "They don't fall for it. Your readers do.", "pop-3 speaking+2"], ["Call their editor", "", "You talk for an hour. You swap page fours from now on.", "speaking+8 pop+3", 1], ["Be louder about the next one", "", "The next one's better anyway.", "speaking+5"]]],
    ],
    council: [
      ["Money for one thing: new footballs, or a ramp at the front door. One person in the school needs the ramp.", [["The ramp", "", "He comes in through the front for the first time. So does everyone behind him.", "tru+10 pop+3 leading+8", 1], ["The footballs", "", "Three hundred happy people. One goes round the back.", "pop+8 hap-3 leading+3"], ["Both. Sell cakes until it works", "P.4", "Four hundred cakes. Both.", "pop+10 tru+8 leading+10", 1, "Sixty cakes. A ramp made of good intentions.", "leading+4 tru+3"]]],
      ["Election day. Your opponent {n} promises free pizza. Every day. Forever.", [["\"I did the math. It's four pizzas\"", "S.45", "You win by thirty votes and a calculator.", "pop+7 leading+8", 1, "They vote for the pizza.", "leading+3 hap-3"], ["Promise something small, and true", "", "\"A working clock.\" You win. It's ten past two. Finally, really.", "tru+8 leading+8", 1], ["Join forces with {n}", "F.45", "Pizza on Fridays and a working clock. It's a golden age.", "rel+13 pop+7 leading+7", 1, "\"I don't share pizza.\"", "leading+2"]]],
      ["Two groups want the hall on the same evening. Both are shouting. At you.", [["Flip a coin", "", "Half of them hate a coin now.", "leading+3 pop-1"], ["Get them to do it together", "S.45", "The metal band plays for the ballet. People cry.", "leading+11 pop+9", 1, "The ballet is trampled. Slightly.", "leading+4 pop-3"], ["Let them speak, one minute each", "", "It turns out one of them meant next month.", "leading+8 tru+3", 1]]],
      ["The headteacher wants the council to say the new rule was YOUR idea.", [["Refuse", "", "It gets loud. The students find out. They carry you down the hall.", "staff-8 pop+12 leading+8", 1], ["Agree, for something in return", "S.45", "No homework on Fridays. You never tell anyone the price.", "staff+6 pop+6 leading+6", 1, "You get a pen. With a logo.", "staff+4 pop-6 leading+1"], ["Say you'll ask the students", "", "They change the rule. It's better now.", "leading+10 tru+5", 1]]],
    ],
  });
  /* decisions only a leader gets */
  const LEAD = (K.LEAD = [
    ["{n} hasn't come for six weeks. The others want them out.", [["Go and find them", "", "They've been looking after two little brothers. You move the meetings to their kitchen.", "leading+8 tru+8 rel+14"], ["Send one clear message", "S.45", "\"Friday, or your place goes.\" They come on Friday.", "leading+7 rel+3", "They read it. That's all they do.", "leading+3 rel-8"], ["Let them go", "", "It's the rule. The room's a bit emptier than one person.", "leading+3 rel-10"]]],
    ["The club has money for one thing. {n} wants a trip. The rest want new gear.", [["The trip", "", "Three hours in a bus with no heating. Best day of the year.", "hap+7 team+6 leading+4"], ["The gear", "", "It works! For the first time, it all works.", "craft+4 leading+5"], ["Earn enough for both", "P.4", "You wash ninety cars. Badly, but cheerfully.", "leading+9 pop+6 team+5", "You wash four cars. One of them was clean.", "leading+3 hap-1"]]],
    ["{n} is better than you at this. Everyone can see it. {n} too.", [["Ask them to teach the rest", "", "They glow. The whole club gets better.", "leading+10 rel+12"], ["Work twice as hard", "H.45", "You catch up. It nearly kills your spring.", "leading+4 hea-2 sma+2", "You don't.", "hap-4 leading+2"], ["Give them your place", "", "\"I don't want it,\" they say. \"I want YOU to keep doing it.\"", "leading+8 rel+15 tru+7"]]],
    ["Your rival club put up posters over your posters.", [["Put yours on the ceiling", "", "Everyone looks up. Nobody forgets it.", "pop+8 leading+5"], ["Offer them half the wall", "", "They're so surprised, they say yes.", "leading+8 tru+4"], ["Cover theirs", "C.5", "The poster war lasts until June. Attendance has never been higher.", "pop+7 leading+3", "Caught, with glue on your nose.", "rec+1 pop+2"]]],
  ]);

  K.join = (id) => {
    const s = state.school, was = mine();
    if (was) K.quit(true);
    state.blClub = { id, name: BL.text(CLUBS[id][0]), kind: CLUBS[id][1], skill: CLUBS[id][2], bg: CLUBS[id][3], rank: 0, pts: 0, years: 0, won: 0 };
    if (GAMECLUBS.includes(id) && !s.club) s.club = { id, years: 0, hours: 3 };
    log(`I joined the ${CLUBS[id][0]}.`);
  };
  K.quit = (quiet) => { const c = mine(), s = state.school; if (!c) return; if (s.club && s.club.id === c.id) s.club = null; state.blClub = null; if (!quiet) log(`I left ${/^The /.test(c.name) ? c.name : `the ${c.name}`}.`); };
  /* clubs from the older page, once */
  const bring = () => {
    const o = state.clubsPlus && state.clubsPlus.clubs, s = state.school;
    if (!mine() && s && s.club && CLUBS[s.club.id]) { K.join(s.club.id); state.blClub.pts = Math.min(120, 25 * (s.club.years || 0)); state.blClub.rank = state.blClub.pts >= 55 ? 1 : 0; }
    if (!o) return;
    const MAP = { Robotics: "cs", Debate: "debate", "Student Council": "council", Band: "band", Yearbook: "news", "School Play": "drama", "Science Olympiad": "cs", "Model UN": "debate", "Drama Club": "drama", Newspaper: "news", "Coding Club": "cs", "Volunteer Club": "habitat", "Prom Committee": "council" };
    const [n, c] = Object.entries(o).find(([k, x]) => x.active && MAP[k]) || [];
    if (n && !mine()) { K.join(MAP[n]); state.blClub.rank = { Officer: 1, "Club Leader": 2 }[c.role] || 0; state.blClub.pts = [20, 60, 140][state.blClub.rank]; state.blClub.years = c.years || 0; }
    delete state.clubsPlus;
  };
  K.list = () => {
    const body = page(BL.text("Clubs"), () => C.room("arts")), list = BL.el("div", "bl-clubgrid");
    body.append(BL.el("p", "bl-hint", BL.text("You can be in one club. Each one is a different game.")));
    Object.entries(CLUBS).forEach(([id, c]) => { const b = btn(c[0], "", () => { K.join(id); K.home(); }, `club-${id}`); b.style.backgroundImage = `linear-gradient(#0000 25%, #000c), url(bl/scene-${c[3]}.webp)`; b.append(BL.el("small", "", BL.text(SKILL[c[2]]))); list.append(b); });
    body.append(list);
    const b = btn("Start your own club", "bl-officebtn", K.start, "startclub"); b.disabled = C.days().left <= 0 || mates().length < 3; body.append(b);
  };
  const result = (x, title, chips, next) => { const body = page(BL.text(title), null); U.hideBack(); body.append(BL.el("div", "bl-stars", "★★★".slice(0, x >= 0.9 ? 3 : x >= 0.6 ? 2 : x >= 0.3 ? 1 : 0).padEnd(3, "☆")), chipsRow(chips), btn("Go on", "bl-go", next, "next")); };
  /* plays the club's game, or its story, and gives 0..1 */
  const doGame = (c, title, then) => {
    if (c.kind === "story") { const pool = STORY[c.id === "council" || c.skill === "leading" ? "council" : "news"], k = (c.story = ((c.story ?? -1) + 1) % pool.length), e = pool[k]; let win = false; return C.play({ title, bg: c.bg, who: roll(mates()), text: e[0], choices: e[1].map((x) => (x[4] === 1 ? [x[0], x[1], x[2], x[3], x[5], x[6]] : x)), pick: (i, r) => { win = r.ok && e[1][i][4] === 1; } }, () => then(win ? 0.9 : 0.4)); }
    const body = page(title, null); U.hideBack(); U.run(body, c.kind, then);
  };
  K.play = () => {
    const c = mine(); spend(); c.played = state.age;
    doGame(c, c.name, (x) => {
      const got = Math.round(8 + x * 30), chips = [[SKILL[c.skill], Math.round(2 + x * 6)]]; c.pts += got; C.skill(c.skill, Math.round(2 + x * 6)); C.skill("team", 1);
      if (c.rank === 0 && c.pts >= 55) { c.rank = 1; chips.push(["Helper", 1]); log(`They trust me with more now in the ${c.name}.`); }
      result(x, c.name, chips, () => K.home());
    });
  };
  K.contest = () => {
    const c = mine(), them = 0.42 + Math.random() * 0.4 + (C.level() === "H" ? 0.06 : 0); c.contest = state.age;
    const body = page(BL.text("The Contest"), K.home); U.stage(body, c.bg, mates().slice(0, 2));
    body.append(BL.el("p", "bl-hint big", `${c.name}: ${state.school.name} ${BL.text("against")} ${rival()}`), btn("Start", "bl-go", () => doGame(c, BL.text("The Contest"), (x) => {
      const win = x >= them, p = Math.round(x * 100), q = Math.round(them * 100); if (win) c.won++; C.skill(c.skill, win ? 6 : 3); c.pts += win ? 30 : 12;
      const chips = C.apply(win ? "pop+8 hap+7" : "hap-2 pop+1", null); chips.unshift([win ? "Trophy" : "Second place", win ? 1 : 0]);
      log(win ? `My club won the contest against ${rival()}!` : `My club lost the contest against ${rival()}.`);
      const b = page(BL.text(win ? "You won!" : "So close"), null); U.hideBack();
      const w = BL.el("div", "bl-versus"); w.append(BL.el("b", win ? "win" : "", String(p)), BL.el("i", "", "–"), BL.el("b", win ? "" : "win", String(q)), BL.el("small", "", state.school.name), BL.el("small", ""), BL.el("small", "", rival()));
      b.append(w, chipsRow(chips), btn("Go on", "bl-go", K.home, "next"));
    }), "startcontest"));
  };
  K.vote = () => { const c = mine(); c.vote = state.age; const other = roll(mates()); C.play({ title: c.name, bg: c.bg, who: other, text: "The club needs a leader. It's between you and {n}. \"Say something,\" somebody shouts.", choices: [["Talk about what you'd change", "S.5", "Everybody starts nodding at the second sentence.", "leading+8 pop+4", "You lose them at \"structure\".", "leading+3 hap-3"], ["Talk about them, not you", "", "You say one good thing about each person. {n} votes for you too.", "leading+7 rel+9 tru+5"], ["\"Vote for {n}. And let me help\"", "", "{n} wins. By summer you're both running it.", "rel+16 team+7 tru+6"]], pick: (i, r) => { if (r.ok) { c.rank = 2; r.chips.push(["Leader", 1]); log(`I became the leader of the ${c.name}.`); } } }, K.home); };
  K.home = () => {
    const c = mine();
    if (!C.on()) return C.close();
    if (!c) return K.list();
    const d = C.days(), body = page(c.name, () => C.room("arts")), folk = (c.names ? c.names.map(byName).filter(Boolean) : [...mates()].sort((a, b) => hash(a.first + c.id) - hash(b.first + c.id))).slice(0, 2);
    U.stage(body, c.bg, folk);
    const w = BL.el("div", "bl-minis two"); w.append(bar(RANK[c.rank], Math.min(100, c.rank === 2 ? 100 : c.rank === 1 ? ((c.pts - 55) / 85) * 100 : (c.pts / 55) * 100)), bar(SKILL[c.skill], C.skill(c.skill))); body.append(w);
    if (c.won) body.append(BL.el("p", "bl-hint", `🏆 × ${c.won}`));
    const box = BL.el("div", "bl-schoolacts"), add = (label, id, fn, off, free) => { const b = btn(label, free ? "free" : "", fn, id); if (!free) b.append(BL.el("i", "", "●")); b.disabled = !!off; box.append(b); return b; };
    add("Practice with the club", "practice", K.play, d.left <= 0);
    if (c.contest !== state.age) { const b = add(`The contest against ${rival()}`, "contest", K.contest, c.played !== state.age, true); if (c.played !== state.age) b.append(BL.el("small", "", BL.text("Practice first this year"))); }
    if (c.rank === 1 && c.pts >= 140 && c.vote !== state.age) add("Run for leader", "vote", K.vote, false, true);
    if (c.rank === 2 && c.lead !== state.age) add("The club needs a decision", "lead", () => { c.lead = state.age; const k = (c.at = ((c.at ?? -1) + 1) % LEAD.length); C.play({ title: c.name, bg: c.bg, who: folk[0] || roll(mates()), text: LEAD[k][0], choices: LEAD[k][1] }, K.home); }, false, true);
    add("Leave the club", "leaveclub", () => { K.quit(); K.list(); }, false, true);
    body.append(box);
  };
  const OWN = { "Make things": ["Copy", "craft", "artroom"], "Argue about things": ["Debate", "speaking", "classroom"], "Build robots": ["Robot", "computers", "lab"], "Help people": ["Steps", "team", "field"], "Make noise": ["Rhythm", "performing", "stage"], "Explore": ["Pack", "team", "field"] }, OWNN = ["The Tuesday Club", "Room Zero", "The Paper Planes", "Midnight Soup", "The Useful Few", "Club Without a Name", "The Lamp Society", "Seven Spoons"];
  K.start = () => {
    const body = page(BL.text("Your Own Club"), K.list), got = { name: "", what: "", names: [] }, go = btn("Open the club", "bl-go", () => { spend(); K.quit(true); const [kind, skill, bg] = OWN[got.what]; state.blClub = { id: "own", name: got.name, kind, skill, bg, rank: 2, pts: 140, years: 0, won: 0, names: got.names, mine: true }; C.skill("leading", 8); got.names.forEach((n) => { const o = byName(n); if (o) o.rel = cl(o.rel + 10); }); log(`I started my own club: ${got.name}.`); K.home(); }, "foundclub");
    const check = () => (go.disabled = !(got.name && got.what && got.names.length === 3));
    const row = (title, opts, key) => { const w = BL.el("div", "bl-picks"); opts.forEach((t, i) => { const b = btn(t, "", () => { got[key] = t; w.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); check(); }, `${key}-${i}`); w.append(b); }); body.append(BL.el("h3", "", BL.text(title)), w); };
    row("What's it called?", [...OWNN].sort(() => Math.random() - 0.5).slice(0, 4), "name"); row("What do you do?", Object.keys(OWN), "what");
    const w = BL.el("div", "bl-picks people"); [...mates()].sort((a, b) => b.rel - a.rel).slice(0, 6).forEach((o, i) => { const b = btn("", "", () => { const k = got.names.indexOf(full(o)); k >= 0 ? got.names.splice(k, 1) : got.names.length < 3 && got.names.push(full(o)); b.classList.toggle("on", got.names.includes(full(o))); check(); }, `member-${i}`); b.append(npcFace(o.look, o.g, personAge(o), moodOf(o.rel), "bl-mface"), BL.el("span", "", o.first)); w.append(b); });
    body.append(BL.el("h3", "", BL.text("The first three members")), w, go); check();
  };

  /* ---------------- the yearbook: what you really did ---------------- */
  const play0 = C.play;
  C.play = (e, done) => play0({ ...e, pick: (i, r) => { const big = Math.max(0, ...r.chips.map((c) => Math.abs(c[1] || 0))); if (big >= 9 || r.chips.some((c) => /friend|Mentor|You're in/.test(c[0]))) { const y = (state.blYearbook ||= []); y.push({ age: state.age, who: e.who ? name(e.who) : "", text: U.fill(BL.text(r.text), e.who) }); if (y.length > 40) y.splice(1, 1); } return e.pick && e.pick(i, r); } }, done);
  K.yearbook = (back = C.office) => {
    const y = state.blYearbook || [], body = page(BL.text("Yearbook"), back), list = BL.el("div", "bl-book");
    if (!y.length) list.append(BL.el("p", "bl-hint big", BL.text("Empty pages. For now.")));
    [...y].reverse().forEach((m) => { const p = BL.el("p"); p.append(BL.el("b", "", `${BL.text("Age")} ${m.age}${m.who ? ` · ${m.who}` : ""}`), BL.el("span", "", m.text)); list.append(p); });
    body.append(list);
  };

  /* ---------------- big days ---------------- */
  const had = (id) => (state.blBig || []).includes(id), mark = (id) => (state.blBig ||= []).push(id);
  const figure = (look) => BL.figure({ look: state.look, g: PG(), age: state.age, seed: state.lifeId, outfit: { look } });
  K.dance = (id) => {
    const prom = state.age >= 17, title = BL.text(prom ? "Prom Night" : "School Dance"); let wear = "", date = null, score = 0;
    const step1 = () => { const body = page(title, null); U.hideBack(); body.append(BL.el("p", "bl-hint big", BL.text("What do you wear?"))); const row = BL.el("div", "bl-wear"); [["formal", "Classic"], ["school", "Your best uniform"], ["street", "Just you"]].forEach(([k, t], i) => { const b = btn("", "", () => { wear = k; step2(); }, `wear-${i}`); b.append(figure(k), BL.el("b", "", BL.text(t))); row.append(b); }); body.append(row); };
    const step2 = () => {
      const c = state.blCrush && byName(state.blCrush.name), friends = [...mates()].sort((a, b) => b.rel - a.rel).filter((o) => o !== c).slice(0, 2), body = page(title, null); U.hideBack();
      U.stage(body, "lockers", [...(c ? [c] : []), ...friends].slice(0, 3)); body.append(BL.el("p", "bl-hint big", BL.text("Who do you go with?"))); const box = BL.el("div", "bl-schoolacts");
      if (c) { const p = Math.max(0.1, Math.min(0.95, ((state.blCrush.love || 0) + c.rel) / 130)); const b = btn(`♥ ${BL.text("Ask")} ${c.first}`, "", () => { const yes = Math.random() < p; date = yes ? c : friends[0]; C.fx.crush(yes ? 15 : -10); C.play({ title, bg: "lockers", who: c, text: yes ? "\"I bought the ticket three weeks ago,\" says {n}. \"I was waiting for you to ask.\"" : "\"Oh,\" says {n}. \"I already said yes to somebody. I'm really sorry.\"", choices: yes ? [["Try not to jump", "", "You jump.", "hap+10"], ["Shake hands on it", "", "It's the strangest and nicest handshake of your life.", "hap+8 rel+5"]] : [["\"Save me one song?\"", "", "\"One song,\" says {n}, and smiles.", "hap-2 rel+6 tru+4"], ["\"No problem!\" Walk into a door", "", "Your friends go with you instead. All of them. With a banner.", "hap+2 pop+3"]] }, step3); }, "ask-crush"); b.append(BL.el("small", "", BL.text(p > 0.6 ? "Good chance" : p > 0.35 ? "Risky" : "Long shot"))); box.append(b); }
      if (friends[0]) box.append(btn(`${BL.text("With")} ${friends[0].first}, ${BL.text("as friends")}`, "", () => { date = friends[0]; date.rel = cl(date.rel + 8); step3(); }, "ask-friend"));
      box.append(btn("With nobody. On purpose", "", () => { C.apply("hap+3 tru+3", null); step3(); }, "ask-nobody")); body.append(box);
    };
    const step3 = () => C.play({ title, bg: "hall", who: date || roll(mates()), text: "The floor is empty. Two hundred people stand along the wall. Nobody wants to be first.", choices: [["Walk into the middle", "P.35", "One. Then two. Then two hundred.", "pop+10 hap+5", "One. Just one. For a whole song.", "pop+2 hap-1 tru+4"], ["Pull {n} with you", "", "{n} screams, then laughs, then doesn't stop.", "rel+10 hap+6 pop+3"], ["Change the song", "S.4", "The new one can't be resisted. By anyone. Even the principal.", "pop+8 hap+5", "It's the fire alarm.", "rec+1 pop+6"]] }, step4);
    const step4 = () => { const body = page(title, null); U.hideBack(); U.run(body, "Rhythm", (x) => { score = x; step5(); }); };
    const step5 = () => {
      const s = state.school, crown = prom && score * 60 + s.popularity * 0.6 + (wear === "formal" ? 8 : 0) >= 72, chips = C.apply(`hap+${Math.round(4 + score * 8)} pop+${Math.round(score * 9)}`, null); C.skill("performing", Math.round(score * 6));
      if (crown) { chips.unshift(["Crown", 1]); C.apply("pop+12", null); state.blCrown = true; log("I was crowned at prom."); } else log(prom ? "I went to prom." : "I went to the school dance.");
      const body = page(title, null); U.hideBack(); const v = U.stage(body, "hall", date ? [date] : []); v.me.act("cheer", 2000);
      (state.blYearbook ||= []).push({ age: state.age, who: date ? name(date) : "", text: BL.text(crown ? "They read out two names. One of them was yours." : date ? "The last song was a slow one. Nobody stepped on anybody. Almost." : "You danced alone and didn't care once.") });
      body.append(BL.el("p", "bl-hint big", BL.text(crown ? "They call your name. The crown's made of plastic. It's the best thing you own." : date ? "The last song is a slow one. You hold hands and count the steps out loud." : "You walk home with your shoes in your hand, singing.")), chipsRow(chips), btn("Go home", "bl-go", C.open, "next"));
    };
    mark(id); step1();
  };
  K.talent = (id) => {
    mark(id); const title = BL.text("Talent Show"), body = page(title, null); U.hideBack(); U.stage(body, "stage", []); body.append(BL.el("p", "bl-hint big", BL.text("Your name's on the list. Somebody wrote it there. Maybe you."))); const box = BL.el("div", "bl-schoolacts");
    const act = (label, kind, key, skill) => box.append(btn(label, "", () => { const b = page(title, null); U.hideBack(); U.run(b, kind, (x) => { const place = x >= 0.88 ? 1 : x >= 0.68 ? 2 : x >= 0.45 ? 3 : 0, chips = C.apply(place === 1 ? "pop+14 hap+10" : place ? "pop+7 hap+6" : "pop-2 hap-2 tru+3", null); C.skill(skill, Math.round(3 + x * 8)); chips.push([SKILL[skill], Math.round(3 + x * 8)]); log(place ? `I came ${["", "first", "second", "third"][place]} in the school talent show.` : "I was in the school talent show. It was brave."); result(x, title, chips, C.open); }); }, `act-${key}`));
    act("Play a song", "Rhythm", "song", "performing"); act("Say a speech from a play", "Lines", "play", "performing"); act("Paint a picture in ninety seconds", "Copy", "paint", "craft"); act("Win any argument, live", "Debate", "argue", "speaking");
    box.append(btn("Cross your name out", "free", () => { C.apply("hap+1", null); C.open(); }, "act-none")); body.append(box);
  };
  K.sportsday = (id) => { mark(id); const title = BL.text("Sports Day"), body = page(title, null); U.hideBack(); U.run(body, "PE", (x) => C.play({ title, bg: "field", who: roll(mates()), text: x >= 0.6 ? "You're in front. Behind you, {n} trips and falls. Hard." : "You're near the back. Next to you, {n} is out of breath and crying.", choices: x >= 0.6 ? [["Keep running", "", "Gold. It shines. You look at it a bit less than you thought you would.", "PE+8 pop+7 rep:athl+6"], ["Go back and help", "", "Last and second to last, arm in arm. The loudest cheer of the day.", "rel+18 pop+9 tru+10 team+6"], ["Shout for help and run on", "C.5", "Silver, and {n}'s knee is fine.", "PE+5 pop+3 rel+3", "Nobody heard you. Fourth.", "PE+2 rel-4"]] : [["\"Together?\"", "", "You cross the line on the same step. Nobody remembers who won.", "rel+16 tru+7 team+6"], ["One last sprint", "H.45", "You pass six people! You're sick in a bush! Worth it!", "PE+6 pop+5 rep:athl+4", "Your shoe flies off. It passes six people.", "PE+2 pop+4 hap+2"], ["Make it a dance", "P.4", "The whole crowd does it with you, all the way down the track.", "pop+10 hap+7", "The crowd watches quietly.", "pop-2 hap+1"]] }, C.open)); };
  const SPEECH = [["How do you begin?", ["\"Thank you\"", "warm", "You name the cook, the janitor and the bus driver. They stand up at the back."], ["\"We nearly burned this place down. Twice\"", "funny", "The principal closes her eyes. Everyone else is already laughing."], ["Say nothing for ten seconds", "deep", "It gets so quiet that you can hear the flag."]], ["What was it all about?", ["The people", "warm", "\"I came in alone. Look at this row. LOOK at it.\""], ["The food", "funny", "\"What WAS the green one? I'm asking for the last time.\""], ["Being afraid, and coming anyway", "deep", "Somebody in the third row starts to cry. It's the PE teacher."]], ["The last sentence?", ["\"Don't lose my number\"", "warm", "Four hundred phones light up."], ["\"The rubber dinosaur was me\"", "funny", "A gasp. A chair falls over. Legend."], ["\"Go. We'll be all right\"", "deep", "Nobody moves for a moment. Then everybody does."]]];
  K.graduation = (id) => {
    mark(id); const title = BL.text("Graduation"), tones = []; let i = 0;
    const step = () => { if (i >= SPEECH.length) return hats(); const [q, ...opts] = SPEECH[i], body = page(title, null); U.hideBack(); const v = U.stage(body, "hall", mates().slice(0, 2)); const card = BL.el("div", "bl-schoolcard"), box = BL.el("div", "bl-schoolacts"); card.append(BL.el("p", "", BL.text(i ? q : `${BL.text("You're giving the speech.")} ${BL.text(q)}`)), box); opts.forEach(([t, tone, r], k) => box.append(btn(t, "", () => { tones.push(tone); v.me.act("cheer", 1400); card.replaceChildren(BL.el("p", "", BL.text(r)), btn("Go on", "bl-go", () => { i++; step(); }, "next")); }, `choice-${k}`))); body.append(card); };
    const hats = () => { const same = tones.every((t) => t === tones[0]), mix = new Set(tones).size === 3, body = page(title, null); U.hideBack(); const st = U.stage(body, "field", mates().slice(0, 2)); body.append(BL.el("p", "bl-hint big", BL.text("Three. Two. One...")), btn("Throw your hat!", "bl-go", () => {
      const view = document.querySelector("#blSchool .bl-roomview"); for (let k = 0; k < 14; k++) { const h = BL.el("i", "bl-hat", "🎓"); h.style.left = `${4 + k * 7}%`; h.style.animationDelay = `${(k % 5) * 0.09}s`; view.append(h); } BL.sound("a16_sndRoyalTrumpet.wav"); st.me.act("cheer", 2500);
      const chips = C.apply(same ? "pop+12 hap+12" : mix ? "pop+9 hap+14 tru+6" : "pop+7 hap+10", null); C.skill("speaking", 10); chips.push([SKILL.speaking, 10]); log("I gave the graduation speech."); body.replaceChildren(view, chipsRow(chips), BL.el("p", "bl-hint big", BL.text(same ? "People quote it for years." : mix ? "They laughed, they cried, and they stood up." : "It was short and it was yours.")), btn("Open the yearbook", "bl-go", () => K.yearbook(C.open), "openbook"), btn("Go on", "bl-plain", C.open, "next")); }, "hat")); };
    step();
  };
  /* what's on this year */
  K.big = () => { const a = state.age, y = []; if (old()) return a === 17 && C.days().exam === a && !had("grad") ? [["grad", "Graduation day", K.graduation]] : []; if ([8, 10, 14].includes(a)) y.push([`sport${a}`, "Sports day is today", K.sportsday]); if ([12, 16].includes(a)) y.push([`talent${a}`, "The talent show is tonight", K.talent]); if ([13, 15, 17].includes(a)) y.push([`dance${a}`, a === 17 ? "Prom is tonight" : "The school dance is tonight", K.dance]); if (a === 17 && C.days().exam === a) y.push(["grad", "Graduation day", K.graduation]); return y.filter(([id]) => !had(id)); };
  C.tops.push((body) => K.big().forEach(([id, label, fn]) => body.append(btn(label, "bl-go", () => fn(id), `big-${id.replace(/\d+/, "")}`))));

  /* ---------------- kinds of schools ---------------- */
  const TYPES = (K.TYPES = { public: ["Public School", "Free, loud, a bit of everybody"], private: ["Private School", "Small classes, strict ties"], boarding: ["Boarding School", "You live there. Family visits"], sports: ["Sports School", "Training before breakfast. Tryout needed"], arts: ["Arts School", "Everybody sings in the hallway. Audition needed"] });
  K.type = () => state.school.blType || (state.school.type === "Private" ? "private" : "public");
  K.types = () => {
    const body = page(BL.text("Change Schools"), C.office), d = C.days(), box = BL.el("div", "bl-schoolacts"), asked = state.blAsked === state.age;
    body.append(BL.el("p", "bl-hint", BL.text(asked ? "You already asked this year." : "Where would you like to go? You can ask once a year.")));
    Object.entries(TYPES).filter(([k]) => k !== K.type() && !(old() && ["sports", "arts"].includes(k)) && !(k === "boarding" && state.age < 9)).forEach(([k, t]) => { const b = btn(t[0], "", () => K.ask(k), `type-${k}`); b.append(BL.el("small", "", BL.text(t[1]))); b.disabled = asked; box.append(b); }); body.append(box);
  };
  K.ask = (k) => {
    state.blAsked = state.age; const title = BL.text(TYPES[k][0]), p = aliveParents()[0];
    const move = () => { const s = state.school, n = newSchool(k === "public" ? "Public" : "Private"); n.grades = s.grades; n.blSubjects = s.blSubjects; if (["boarding", "sports", "arts"].includes(k)) n.blType = k; state.blSchoolType = n.blType || ""; if (s.club) n.club = { ...s.club, captain: false }; state.school = n; if (n.blType === "boarding") n.classmates.forEach((o) => (o.rel = cl(o.rel + 12))); log(`I moved to a new school: ${n.name}.`); BL.academics.sync(n); C.open(); };
    const talk = () => C.play({ title, bg: "livingroom", who: p || null, text: p ? "{n} folds the letter from the school. \"So. Tell me why.\"" : "The letter from the school lies on the table. It's up to you.", choices: p ? [["\"It's where I'll be good at something\"", "S.55", "A long look. Then a pen. It's signed.", "home+3 hap+6", "\"You can be good at something here.\"", "hap-4"], ["Show them your marks", `S${state.school.grades >= 65 ? ".8" : ".3"}`, "\"You've earned it.\"", "home+4 hap+6", "They look at the marks. That was a mistake.", "home-3 hap-3"], ["\"Everyone else gets to\"", "C.25", "\"...Fine. FINE.\"", "hap+5 home-2", "\"Everyone else isn't mine.\"", "home-4 hap-3"]] : [["Go", "", "You pack your own bag.", "hap+2 tru+3"], ["Stay", "", "You put the letter in a drawer.", "hap+1"]], pick: (i, r) => { if (r.ok && (p || i === 0)) { r.chips.push(["New school", 1]); C.sentence = () => move(); } } }, () => { const f = C.sentence; C.sentence = null; f ? f() : C.open(); });
    if (k === "sports" || k === "arts") { const body = page(title, null); U.hideBack(); return U.run(body, k === "sports" ? "PE" : "Arts", (x) => (x >= 0.55 ? talk() : result(x, title, [["Not this year", -1]], C.open))); }
    talk();
  };
  C.years.push((d) => {
    const s = state.school, c = mine(); bring();
    if (state.blSchoolType && !s.blType) s.blType = state.blSchoolType;
    if (c) { c.years++; if (c.played !== state.age - 1 && c.years > 1) c.pts = Math.max(0, c.pts - 10); if (!s.club && GAMECLUBS.includes(c.id) && C.level() !== "E") s.club = { id: c.id, years: c.years, hours: 3 }; }
    if (s.blType === "sports") { C.bump("PE", 6); state.athl = cl((state.athl || 40) + 8); } if (s.blType === "arts") { C.bump("Arts", 6); C.skill("performing", 5); }
    if (s.blType === "boarding") { aliveParents().forEach((p) => (p.rel = cl(p.rel - 3))); s.classmates.forEach((o) => (o.rel = cl(o.rel + 3))); }
  });
  C.ROOMS.dorm = { n: "Dormitory", bg: "dorm" };
  const rooms0 = C.rooms; C.rooms = () => rooms0().filter((k) => (state.school.blType === "boarding" ? k !== "out" : k !== "dorm"));
  C.acts.push((k, add) => { if (k === "arts" && C.level() !== "E") add(mine() ? mine().name : "Clubs", "clubs", () => { bring(); K.home(); }, true); if (k === "dorm") add("Call home", "callhome", () => { spend(); const p = aliveParents()[0]; C.play({ title: BL.text("Dormitory"), bg: "dorm", who: p || null, text: p ? "It rings twice. \"Is something wrong? Are you eating?\"" : "You dial the old number. It still rings, somewhere.", choices: p ? [["\"I'm fine. I just wanted to hear you\"", "", "It's quiet. \"Call again tomorrow.\"", "home+10 hap+5"], ["\"I want to come home\"", "", "They're there by evening. You eat in the car and talk. You stay.", "home+12 hap+3"], ["\"I'm eating.\" You're eating cereal", "", "\"I can HEAR the cereal.\"", "home+6 hap+4"]] : [["Listen to it ring", "", "It helps. You don't know why.", "hap+2"], ["Hang up and find a friend", "", "Somebody makes tea without asking.", "hap+5"]] }); }); });
  C.offices.push((add) => { if (C.level() !== "E") add(mine() ? mine().name : "Clubs", "One club, one game", "club", () => { bring(); K.home(); }); add("Yearbook", "What you really did", "book", () => K.yearbook()); });
  K.migrate = bring;
})();
