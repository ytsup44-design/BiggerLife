/* BiggerLife: romance at university, built on what's already there (campus rooms, faculty, classmates, Make Love).
   University only, never school. Everybody is 18 or older; filthy-mouthed, never graphic; grades are never part of it. Test link only (?newlook=1). */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, U = BL && BL.uni, R = BL && BL.romance, S = BL && BL.social, V = BL && BL.love;
  if (!T || !U || !R || !S || !V || sessionStorage.getItem("blNewLook") !== "1") return;
  const L = (BL.uniLove = {}), P = Math.random, roll = (l) => l[Math.floor(P() * l.length)];
  const on = () => U.on() && state.age >= 18, grown = (p) => p && p.age >= 18 && !p.obj.dead;
  const shy = (p) => BL.bonds.model(p).traits.some((t) => /shy|quiet|reserved/i.test(t)) || T.hash(p.name) % 2 === 0;
  const get = (o) => BL.people.find(o) || T.person(o);
  /* faculty and classmates already count as "known", so keepFriend would skip them and they'd vanish at graduation */
  const keep = (p) => { if (!state.friends.includes(p.obj) && !state.lovers.includes(p.obj)) { p.obj.rel = Math.max(45, p.obj.rel || 0); state.friends.push(p.obj); } };
  T.fx.prheat = (n, p) => { const o = p.obj; o.blHeat = Math.max(0, Math.min(100, (o.blHeat || 0) + n)); return n > 0 ? ["♥", n] : ["♡", n]; };

  /* four new places on campus, in the same list Make Love already asks from */
  Object.assign(V.PLACES, {
    lockoffice: ["A locked office", 0, 0.04, () => "library", () => "home", "", on, 1], stacks: ["Between the library shelves", 0, 0.03, () => "library", () => "home", "", on, 1],
    hall: ["The empty lecture hall", 0, 0.03, () => "lecture", () => "home", "", on, 1], camproof: ["The campus roof, at night", 0, 0.05, () => "rooftop", () => "home", "city", on, 1],
  });

  /* what gets said once it's happening, on top of the words the game has */
  const STUDENT = ["Oh, fuck the seminar. I'm not leaving this bed for the seminar.", "Your roommate's going to hear. ...Good. Let the bastard hear.", "Holy shit, you've been sitting NEXT to me all term with THAT?", "Don't you dare stop. I'll fail. I'll happily fail.", "Fuck, that's... that's going in no notebook I've ever had.", "Quieter. No. I can't be quieter. YOU be less good."];
  if (BL.bed) { const was = BL.bed.during; BL.bed.during = (p) => (p.kind !== "lover" || U.on()) && p.age >= 18 && p.age < 30 && p.obj.blType && P() < 0.5 ? roll(STUDENT) : was(p); }

  const faculty = () => BL.people.school().filter((p) => p.kind === "staff" && p.g !== PG() && p.age >= 23 && !p.obj.dead && p.obj.sexuality !== "Gay");
  const scene = (p, title, bg, text, choices, after) => T.play({ title, bg, who: p, text, choices }, after);
  const where = { lecture: ["Stay behind after class", "lecture"], library: ["Find them in the stacks", "library"], bar: ["Find them at the student bar", "studentbar"], cafe: ["Coffee with them", "cafe"] };

  /* ================= the professor ================= */
  const MEET = {
    lecture: ["The hall's empty. {n} is wiping the board, very slowly. \"You had a question,\" says {n}. You didn't. The door swings shut.", [
      ["\"Yes. Are you always this strict?\"", "~tease.75", "{n} puts the chalk down. \"Only with people who sit at the front and stare.\" You weren't the only one staring.", "prheat+14 spk+9", "\"Office hours are Thursday,\" says {n}, without turning round.", "prheat+3"],
      ["Sit on the desk, next to their notes", "~bold.6", "\"Off,\" says {n}. You don't move. {n} doesn't say it again. \"...Fuck. You're trouble.\"", "prheat+20 spk+14", "\"Off,\" says {n}, and means it. You get off.", "prheat-4"],
      ["Ask something clever about the lecture", "S.50", "You talk until the cleaner arrives. {n} has forgotten there's anywhere else to be.", "prheat+10 spk+6", "It isn't very clever. {n} is kind about it.", "prheat+4"]]],
    library: ["Nearly midnight. {n} is up a little ladder between the shelves, and the lamp's gone out. \"Hold this,\" says {n}. It's the ladder. It's also, somehow, an ankle.", [
      ["Hold it. Don't let go when they come down", "~bold.65", "{n} comes down inside your arms, one rung at a time. \"That's not how you hold a damn ladder,\" {n} whispers, and doesn't move.", "prheat+19 spk+13", "\"Thank you,\" says {n}, very firmly, and takes the ladder away.", "prheat+2"],
      ["Whisper what the book's really about", "~tease.7", "It's about irrigation. The way you say it, it isn't. {n} goes red to the ears. \"Shh. Shh, or keep going. Shit. Pick one.\"", "prheat+14 spk+10", "\"Shh,\" says {n}, and points at the sign.", "prheat+3"],
      ["Just walk them to the door", "", "It's raining. You share {n}'s coat as far as the bus stop, and miss two buses on purpose.", "prheat+9 hap+6"]]],
    studentbar: ["{n} is at the end of the bar in a leather jacket, pretending not to be anybody's lecturer. \"You never saw me,\" says {n}, and pushes out a stool.", [
      ["\"Saw who?\" and sit very close", "~tease.8", "Knees. Elbows. \"If you keep looking at my mouth,\" says {n}, \"I'm going to have to do something about it.\" You keep looking.", "prheat+15 spk+11", "{n} laughs, and buys you crisps.", "prheat+6"],
      ["Make them dance", "~bold.6", "{n} dances like somebody with three degrees, for one song. Then they stop counting, and put both hands on your hips. \"Oh, fuck it.\"", "prheat+19 spk+13 hap+6", "\"Absolutely not,\" says {n}. There's a long silence and a warm beer.", "prheat+1"],
      ["Ask what they were like at your age", "~honest.75", "\"Shy. Broke. Very badly in love with a geography student.\" {n} looks at you too long. \"I didn't learn a bloody thing.\"", "prheat+12 tru+8", "\"Older than you think,\" says {n}, and changes the subject.", "prheat+4"]]],
    cafe: ["{n} is marking papers in the corner of the café and hasn't noticed the foam on their lip.", [
      ["Wipe it off with your thumb", "~bold.65", "The pen stops. {n} looks at your thumb, then at you. \"You can't just do that,\" says {n}. \"Do it again.\"", "prheat+18 spk+12", "\"I have a napkin,\" says {n}. So they do.", "prheat-2"],
      ["Sit opposite and say nothing until they look up", "~tease.7", "Four minutes. \"All right,\" says {n}, shutting the folder. \"You win. What the hell do you want?\" \"Guess.\"", "prheat+13 spk+9", "{n} gets through eleven essays. You get through one bun.", "prheat+2"],
      ["Get them another coffee", "", "\"Nobody ever does that,\" says {n}, quietly.", "prheat+9"]]],
  };
  /* who starts it: a shy professor waits for you, a bold one doesn't */
  const FIRST = ["{n} asks you to stay. Everybody else files out. {n} waits for the door to click. \"You've been driving me mad for three weeks,\" says {n}. ", "A note comes back with your essay. Not a mark. A time. "];
  L.meet = (o, place) => {
    let p = get(o); const h = p.obj.blHeat || 0, lead = !shy(p) && h < 30 && P() < 0.6 ? roll(FIRST) : "", [text, choices] = MEET[place];
    U.spend(); T.skin = "uni"; scene(p, p.obj.first, place === "studentbar" ? "studentbar" : place, lead + text, choices, () => {
      p = get(o);
      if ((p.obj.blHeat || 0) >= 25 && !p.obj.blProf) { p.obj.blProf = { at: state.age }; p.obj.job = "Professor"; keep(p); T.log(`Something started between me and ${p.name}. Somebody in the seminar is already whispering.`); }
      T.close(); p = get(o); if (p.obj.blProf) L.next(p);
    });
  };
  /* once it's started: the real Make Love, or dating */
  L.next = (p) => { BL.closeup.open(p); BL.closeup.ask(`What now with ${p.obj.first}?`, [
    ...((p.obj.blHeat || 0) >= 45 && V.can(p) ? [{ id: "ul-love", label: "Shut the door", cls: "pink", fn: () => V.open(p, false, true) }] : []),
    ...((p.obj.blHeat || 0) >= 60 && !T.partner() && !state.lovers.includes(p.obj) ? [{ id: "ul-date", label: "Make it official, quietly", cls: "pink", fn: () => { T.together(p); T.log(`${p.name} and I are together. The whole faculty has a theory.`); renderStats(); BL.closeup.open(get(p.obj)); } }] : []),
    { id: "ul-later", label: "Leave them wanting", cls: "", fn: () => BL.closeup.redraw() }]); };

  L.pick = (place) => {
    let l = faculty(); if (!l.length) l = [T.make({ g: PG() === "f" ? "m" : "f", ages: [29, 45] })];
    const mine = l.find((p) => p.obj.blProf); if (mine) l = [mine, ...l.filter((p) => p !== mine)];
    if (l.length === 1) return L.meet(l[0].obj, place);
    T.skin = "uni"; const body = T.page(BL.text("Which professor?"), () => U.open()); T.stage(body, "lecture", l.slice(0, 3), "work");
    BL.estate.acts(body, l.slice(0, 4).map((p, i) => [p.name, () => L.meet(p.obj, place), `ul-prof-${i}`]));
  };

  /* ================= classmates ================= */
  const TYPES = ["rival", "shy", "party", "best"], NAME = { rival: "The rival", shy: "The shy one", party: "The party one", best: "The best friend" };
  const type = (o) => (o.blType ||= TYPES[T.hash(`${o.first} ${o.last}`) % 4]);
  const C = {
    rival: ["\"You got question four wrong,\" says {n}, at midnight, at your door, with the book. You did not.", "\"Your notes are crap,\" says {n}, and sits much too close to prove it."],
    shy: ["{n} has written you a note, crossed it out, and given it to you anyway. You can still read it. It isn't about economics.", "{n} has saved you the seat by the radiator, and can't look at you while you take it."],
    party: ["{n} finds you in the kitchen of somebody else's party, wearing a traffic cone. \"Truth or me,\" says {n}.", "\"Skip the lecture,\" says {n}. \"I've got a better one.\""],
    best: ["It's three in the morning, and you and {n} are sharing one duvet, as you've done a hundred times. This is the first time either of you has noticed.", "{n} steals your jumper, sniffs it, and then pretends very hard that they didn't."],
  };
  const DO = [
    ["\"Come here, then\"", "~bold.7", "{n} comes there. It's a kiss with four months in it, and the chair goes over. \"Fucking FINALLY,\" says {n}.", "prheat+24 spk+17 hap+9", "\"Not like that,\" says {n}, and hits you with the book.", "prheat+2"],
    ["Say something filthy and go back to reading", "~tease.7", "Silence. The page doesn't turn. \"You can't say that and READ,\" says {n}, and takes the book, and your shirt collar.", "prheat+20 spk+15", "{n} throws a highlighter at you.", "prheat+6"],
    ["Put your knee against theirs, and leave it", "", "Neither of you moves it for two hours. Nobody's ever learned less.", "prheat+13 spk+9 hap+4"],
  ];
  L.flirt = (o) => {
    let p = get(o); const k = type(o), text = roll(C[k]);
    T.skin = "uni"; scene(p, NAME[k], roll(["library", "classroom", "love-dorm", "studentbar"]), text, DO, () => { p = get(o); if ((p.obj.blHeat || 0) >= 20) keep(p); T.close(); L.after(get(o)); });
  };
  L.after = (p) => { BL.closeup.open(p); BL.closeup.ask(`You and ${p.obj.first}...`, [
    ...((p.obj.blHeat || 0) >= 35 && V.can(p) ? [{ id: "ul-love", label: "Shut the door", cls: "pink", fn: () => V.open(p, false, true) }] : []),
    ...((p.obj.blHeat || 0) >= 35 && !T.partner() && !state.lovers.includes(p.obj) ? [{ id: "ul-date", label: "Start dating", cls: "pink", fn: () => { T.together(p); renderStats(); BL.closeup.open(get(p.obj)); } }] : []),
    ...(V.can(p) && !p.obj.blFun && (p.obj.blHeat || 0) >= 35 ? [{ id: "ul-casual", label: "Keep it casual", cls: "", fn: () => { p.obj.blFun = true; keep(p); T.log(`${p.name} and I agreed it doesn't mean anything. We've agreed it four times.`); BL.closeup.redraw(); } }] : []),
    { id: "ul-later", label: "Leave it there", cls: "", fn: () => BL.closeup.redraw() }]); };
  BL.closeup.extend((p, tab) => (tab === "love" && on() && p.kind === "mate" && grown(p) && S.attracted(p) ? [{ id: "ul-move", label: "Make a move", cls: "pink", fn: () => { BL.closeup.close(); L.flirt(p.obj); } }] : []));
  U.acts.push((k, add) => {
    if (on() && where[k]) add(where[k][0], `ul-${k}`, () => L.pick(where[k][1]), "A professor");
  });

  /* a good moment in class comes back round */
  U.LATER.ulmate = (p) => ({ title: "About the Other Day", bg: "campus", text: "{n} catches up with you on the steps. \"About the other day,\" says {n}. \"I keep thinking about it. It's really fucking annoying.\"", choices: DO.map((c) => c.slice()) });
  const next0 = U.next; U.next = (k) => { const e = next0(k), p = e && e.who; if (p && p.kind === "mate" && on() && grown(p) && !T.partner() && S.attracted(p) && !p.obj.blAgain && P() < 0.6) { p.obj.blAgain = state.age; U.later("ulmate", p, Math.max(0, U.data().left - 2)); } return e; };

  /* ================= what comes of it ================= */
  const mine = () => [...state.friends, ...state.lovers].find((o) => o.blProf && !o.dead) || null;
  const ev = (id, gap, when, run) => T.event({ id: `ul-${id}`, w: 12, gap, modern: 1, when: () => (state.age >= 18 && !BL.confined() ? when() : null), run });
  const during = () => (on() && mine() ? get(mine()) : null);
  const AFTER = [
    ["The Morning Lecture", "lecture", "{n} is explaining something to two hundred people, sees you, and loses the whole sentence. \"Where was I?\" Somewhere with your sock, probably.", [["Lick your pen", "~tease.7", "{n} drops the chalk, the notes and the will to live. Afterwards: \"You absolute menace. My office. Now.\"", "prheat+9 spk+9 hap+8", "A classmate asks if you've got something in your mouth.", "hap+2"], ["Behave. For once", "", "You get a text anyway. \"Stop being good, it's worse.\"", "prheat+6"]]],
    ["Is This Yours?", "lecture", "{n}'s tie turns up in your bag, in the middle of a seminar. Your neighbour's holding it up. \"Is this YOURS?\"", [["\"It's my grandfather's\"", "~tease.65", "Your neighbour believes it. {n}, across the room, has to leave for a glass of water.", "hap+9", "\"Your grandfather wears the same one as the professor.\" The whole table turns.", "pop-3"], ["Stuff it back and go scarlet", "", "Gossip by lunch. By dinner you're apparently engaged.", "pop-2 hap+3"]]],
    ["Keys in the Door", "library", "You're in {n}'s office, on the wrong side of the desk, when keys rattle. It's the cleaner.", [["Under the desk", "H.55", "Nine minutes of hoovering. {n}'s ankle. You bite it. {n} says \"FUCK\" to the cleaner, who says \"Same to you, love.\"", "prheat+8 hap+11", "Your foot sticks out. \"Evening,\" says the cleaner to your shoe.", "pop-3"], ["Sit in the chair and discuss footnotes", "~honest.6", "The most boring ten minutes of your life. {n} is shaking the whole way through.", "prheat+6 hap+6", "\"Your shirt's inside out, love,\" says the cleaner.", "pop-2"]]],
    ["One in the Morning", "love-small", "Your phone: \"I'm marking. I've read the same line nine times. It's your fault. What are you wearing, you bastard?\"", [["Tell them. In detail. Invent the detail", "", "\"Right,\" writes {n}. \"Fuck the marking.\"", "prheat+10 spk+10 hap+9"], ["\"A very large cardigan\"", "~tease.8", "\"God help me, that's working.\"", "prheat+8 spk+7", "\"Goodnight,\" writes {n}.", "prheat+1"]]],
    ["Someone Noticed", "campus", "A classmate corners you by the bins. \"You and {n}. Don't lie. I've got eyes and a very boring life.\"", [["\"Jealous?\"", "~tease.65", "\"Yes! Obviously yes!\" They want every detail. You give them none. It's on the whole course by Friday, as a rumour.", "pop+3 hap+5", "They don't laugh. Then they tell everyone anyway.", "pop-4"], ["Deny everything", "~honest.5", "\"Fine,\" they say, not believing a word.", "", "You deny it so hard that you say their name twice.", "pop-3"]]],
    ["Another Admirer", "studentbar", "Somebody from another department has their hand on {n}'s arm and is laughing much too much. {n} looks over at you.", [["Walk over and take your seat", "~bold.65", "\"This is taken,\" you say, about the stool. {n} knows it isn't about the stool. Later: \"That was the hottest damn thing I've ever seen.\"", "prheat+10 spk+11", "You knock over both drinks. It's memorable.", "hap-3"], ["Let {n} deal with it", "", "{n} removes the arm like a wet leaf, and texts you: \"Happy? Get over here.\"", "prheat+7 tru+6"]]],
  ];
  ev("after", 1, during, (p) => { const i = (state.blUlAfter = ((state.blUlAfter ?? -1) + 1) % AFTER.length), s = AFTER[i]; T.play({ title: s[0], bg: s[1], who: p, text: s[2], choices: s[3] }, () => { if (state.lovers.length && T.partner() && T.partner().obj !== p.obj) S.cheat(p); T.close(); }); });

  /* once you've left: choose, then run into them again */
  T.fx.ulchoose = (n, p) => { const o = p.obj; if (o.blProf) o.blProf.end = n; return null; };
  ev("grad", 99, () => { const o = mine(); return o && !U.on() && o.blProf.end === undefined ? get(o) : null; }, (p) => T.play({ title: "After the Ceremony", bg: "campus", who: p, text: "Hats, parents, a brass band. {n} finds you behind the marquee. \"You're not my student any more,\" says {n}. \"So what the hell are we?\"", choices: [["\"Together. Out loud\"", "", "{n} kisses you in front of the Dean. The Dean drops a scone.", "ulchoose+1 hap+16"], ["\"Ours. Nobody else's\"", "", "\"A secret,\" says {n}. \"I'm quite good at those now.\"", "ulchoose+2 hap+9"], ["\"I think this is goodbye\"", "", "{n} holds on a long time. \"Bring the library book back one day.\"", "ulchoose+3 hap-6"]] }, () => { const k = p.obj.blProf.end; if (k === 1 && !T.partner()) T.together(p); if (k === 1 || k === 2) { T.close(); L.next(get(p.obj)); } else T.close(); }));
  const AGAIN = [["An Overdue Book", "library", "You go back to return a book. It's very, very overdue. {n} is at the desk."], ["The Old Lecture Hall", "lecture", "You wander into your old lecture hall. {n} is alone at the front, and stops mid-rehearsal."], ["Of All the Cafés", "cafe", "{n}, in the queue ahead of you, with greyer hair and the same mouth."], ["After Midnight", "studentbar", "{n} is at the bar. \"Still causing trouble?\""], ["On the Dance Floor", "club", "{n}, dancing extremely badly, in the middle of a nightclub."]];
  ev("again", 4, () => { const o = [...state.friends].find((x) => x.blProf && !x.dead); return o && !U.on() && o.blProf.end !== 1 ? get(o) : null; }, (p) => { const s = roll(AGAIN); T.play({ title: s[0], bg: s[1], who: p, text: s[2], choices: [["\"I never gave that essay my best. Want another go?\"", "~tease.75", "\"Your place or mine?\" says {n}, without a second's thought. \"Actually, I don't give a shit which.\"", "prheat+30 spk+15 ulchoose+2", "\"Another time,\" says {n}, and means it. Probably.", "spk+3"], ["Just catch up", "", "Two hours go. Neither of you looks at a clock.", "prheat+8 spk+6 hap+8"]] }, () => { T.close(); if ((p.obj.blHeat || 0) >= 45) L.next(get(p.obj)); }); });
})();
