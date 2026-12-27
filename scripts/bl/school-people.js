/* BiggerLife school, part 2: groups, the bully, crushes, life after school and parents' rules.
   Kept on the life: state.blCrew { id, rank, rep, own, bridge }, state.blBully { name, why, heat, known, done, o }, state.blCrush { name, step }, state.blHome { rule, grounded }.
   Classmates remember their group in o.blGroup and being picked on in o.blHurt. Event format: see school-data.js; "grp" is standing with the group on screen, "heat" is the bully's anger, "crush" how close you two are. */
(() => {
  "use strict";
  const BL = window.BL, C = BL && BL.school;
  if (!C || !C.ui) return;
  const U = C.ui, { page, btn, bar, spend, person, name, full, cl, roll, hash, old } = U;
  const P = (C.people = {});
  const mates = () => (state.school && state.school.classmates) || [];
  const byName = (n) => mates().find((o) => full(o) === n);
  const log = (t) => say(U.esc(t));

  /* ---------------- groups ---------------- */
  const GROUPS = (P.GROUPS = {
    pop: { n: "Popular Kids", sub: "Athletes, parties, perfect hair", c: "#e0568c" },
    smart: { n: "Smart Kids", sub: "Top marks, games, very long jokes", c: "#3f82d6" },
    art: { n: "Artists", sub: "Music, theater, paint on everything", c: "#8a4fc9" },
    rebel: { n: "Rebels", sub: "Outsiders, patches, no homework", c: "#4a5568" },
  });
  const crew = (P.crew = () => { const c = (state.blCrew ||= { v: 1, id: "", rank: 0, rep: { pop: 18, smart: 18, art: 18, rebel: 18 }, own: null, bridge: {} }); return c; });
  P.groupOf = (o) => (o.blGroup ??= ["pop", "smart", "art", "rebel", "pop", "smart", "art", ""][hash(o.first + o.last) % 8]);
  P.members = (id) => (id === "own" ? (crew().own.names || []).map(byName).filter(Boolean) : mates().filter((o) => P.groupOf(o) === id));
  const gname = (id) => (id === "own" ? crew().own.name : BL.text(GROUPS[id].n));
  let now = "";
  C.fx.grp = (n) => { const c = crew(); if (now === "own") { c.own.heart = cl(c.own.heart + n); return [gname("own"), n]; } c.rep[now] = cl(c.rep[now] + n); return [gname(now), n]; };

  /* what happens at their table */
  const TABLE = (P.TABLE = {
    pop: [
      ["{n} looks at your shoes. The whole table waits for the verdict.", [["\"They're from the future\"", "P.5", "\"I want them,\" says {n}. Two people buy the same pair.", "grp+10 pop+4", "\"Which future? The sad one?\"", "grp-4 hap-3"], ["Compliment theirs first", "", "Everyone relaxes. You passed something.", "grp+6 rel+4"], ["\"Are we really doing this?\"", "L.45", "A long second. Then {n} laughs. \"Okay, no. We're not.\"", "grp+12 rel+6", "You eat the rest of lunch in silence.", "grp-6"]]],
      ["{n} is planning a party. Your friend from class isn't invited.", [["\"I'll come if they come\"", "P.4", "\"Fine. But they bring snacks.\" They bring great snacks.", "grp+5 rel+8 tru+6", "\"Then don't come.\"", "grp-8 tru+4"], ["Go alone", "", "It's a great party. You look at your phone a lot.", "grp+9 hap+1 >leftout"], ["Throw your own, same night", "P.55", "Half the school picks yours.", "pop+12 grp-9 hap+6", "Four people and a very big cake.", "pop-4 hap-2 grp-6"]]],
      ["\"Say something mean about that kid,\" says {n}. \"Just for fun.\"", [["\"Only if you say it about yourself first\"", "", "{n} blinks. Changes the subject. Respects you a bit.", "rel+6 grp+3 tru+5"], ["Say it", "", "They laugh. That kid heard you.", "grp+9 pop+3 hap-4 rec+1"], ["Get up and sit with that kid", "", "The table goes quiet. That kid slides you half a cookie.", "grp-9 tru+9 hap+5"]]],
      ["The team needs a chant. {n} looks at you. Everyone looks at you.", [["Make one up on the spot", "S.45", "It's stupid. It's perfect. They sing it all season.", "grp+12 pop+6", "It rhymes \"win\" with \"win\".", "grp+1 hap-1"], ["Get everyone to shout one word each", "", "It makes no sense. It's the loudest thing ever heard.", "grp+8 hap+4"], ["\"I'll clap\"", "", "You clap well.", "grp+3"]]],
    ],
    smart: [
      ["\"One question,\" says {n}. \"A train leaves at noon. What color is the driver's hat?\"", [["Ask to see the train", "S.4", "\"Finally! Someone who checks the source!\"", "grp+12 sma+1", "\"The train is in your MIND.\"", "grp-2"], ["\"Blue\"", "C.5", "\"...How did you know?!\" You didn't.", "grp+10 hap+3", "\"It's obviously green.\" Obviously.", "grp+1"], ["\"I'd rather eat\"", "", "\"A practical mind. We need one.\"", "grp+5"]]],
      ["{n} built a game. Nobody can finish level one.", [["Play it until you win", "S.5", "Forty minutes. The bell rang ages ago. YOU WIN. There's crying.", "grp+13 rel+8", "You never win. {n} watches with shining eyes.", "grp+6 hap-1"], ["Tell {n} it's too hard", "", "\"Too hard,\" they write down. \"Nobody ever told me that.\"", "grp+7 tru+6"], ["Say it's fun and leave", "", "They know. They always know.", "grp-3 tru-3"]]],
      ["Someone here sold homework answers. {n} got blamed. It wasn't {n}.", [["Work out who it was", "S.45", "The handwriting. The purple pen. It's solved by Tuesday.", "grp+14 rel+10 staff+5", "You accuse the wrong one too.", "grp-6 pop-2"], ["Speak up for {n}", "", "\"They never even let ME copy.\" The teacher believes you.", "grp+9 rel+11"], ["Stay out of it", "", "{n} sits in detention with a book. And looks at you.", "grp-6 rel-5"]]],
      ["Quiz night. Last question, and it's yours: \"Which planet has the shortest day?\"", [["\"Jupiter\"", "", "Ten hours! {n} lifts you off the ground. Tries to.", "grp+11 Science+3 hap+4"], ["\"Mercury\"", "", "\"So close.\" It wasn't. They're being kind.", "grp+2"], ["\"Whichever one has Monday on it\"", "P.45", "Wrong. It gets the biggest cheer of the night.", "grp+6 pop+5", "Wrong, and quiet.", "grp-2"]]],
    ],
    art: [
      ["{n} painted you. You have three eyes and a crown. \"What do you think?\"", [["\"Why three?\"", "", "\"Because you notice things.\" You keep it forever.", "grp+9 rel+8"], ["\"The crown's too small\"", "P.45", "{n} laughs and paints it bigger. Then bigger.", "grp+11 hap+3", "{n} turns the painting to the wall.", "grp-4"], ["Paint {n} back", "Arts.45", "It's all wrong and exactly them.", "grp+12 Arts+3", "It looks like a potato. {n} hangs it up anyway.", "grp+7 Arts+1"]]],
      ["The band has a gig tonight and no singer. {n} holds out the microphone.", [["Take it", "L.5", "Your voice cracks. Then it doesn't.", "grp+15 pop+7 hap+6", "You forget verse two. You sing verse one again. With feeling.", "grp+7 pop-1"], ["Hum into it, quietly", "", "\"That's... kind of a style?\"", "grp+7"], ["Offer to hold the lights", "", "You make them look like stars.", "grp+6 rel+4"]]],
      ["{n} wants to paint a wall. It isn't their wall.", [["Ask the owner first", "P.45", "\"I hate that wall. Go wild.\" It's legal and it's huge.", "grp+10 Arts+4 pop+4", "\"Touch it and I'll call the police.\"", "grp-1"], ["Go tonight", "C.5", "In the morning the whole street stops to look.", "grp+14 pop+8 rec+1", "Torchlight. Running. One lost shoe.", "grp+8 rec+2"], ["Chalk. It washes off", "", "It rains at noon. For one hour it was beautiful.", "grp+8 hap+4"]]],
      ["Everyone's reading their poem out loud. {n} nods at you. You don't have one.", [["Read your shopping list, slowly", "P.4", "\"Eggs... Eggs... Butter.\" Somebody wipes away a tear.", "grp+13 hap+4", "\"Is that a shopping list?\"", "grp-1"], ["Say one true thing", "", "It's five words long. Nobody claps. They don't need to.", "grp+12 tru+8"], ["\"Next time\"", "", "They'll remember that you said it.", "grp+2 >poem"]]],
    ],
    rebel: [
      ["\"Nobody sits here,\" says {n}. There's one empty chair.", [["Sit down", "", "Nobody moves. Nobody speaks. {n} passes you a chip.", "grp+10"], ["\"Good. I'm nobody\"", "P.4", "{n}'s mouth moves. That might have been a smile.", "grp+13 rel+6", "\"Clearly.\"", "grp-2"], ["Take the chair somewhere else", "", "They follow the chair. You sort of have a group now.", "grp+8 hap+3"]]],
      ["{n} is skipping the afternoon. \"There's a lake. You coming or not?\"", [["Go", "C.55", "Bare feet, bread, no clock. You'd do it again.", "grp+14 hap+9 rec+1", "The teacher counted heads twice.", "grp+9 rec+2"], ["\"After school\"", "", "They wait for you. That never happens.", "grp+8 hap+4 tru+4"], ["\"Not today\"", "", "\"Your loss.\" It's raining an hour later. It's their loss.", "grp-1"]]],
      ["They're cutting patches for their jackets. {n} hands you a needle. \"Yours needs a word.\"", [["\"NO\"", "", "Simple. Everyone wants one.", "grp+9 pop+2"], ["\"PLEASE\"", "", "{n} laughs so hard they stab themselves.", "grp+13 hap+3"], ["Sew a small dinosaur", "Arts.4", "It's the best one. Nobody says it. Everybody knows it.", "grp+11 Arts+2", "\"Is it a boat?\" It's a boat now.", "grp+7"]]],
      ["A teacher shouts at a little kid for nothing. {n} is already standing up.", [["Stand up too", "", "Then the whole table does. The teacher leaves the room.", "grp+14 staff-7 tru+7"], ["Take the kid out for air", "", "He holds your sleeve all the way.", "grp+7 tru+9 hap+3"], ["Pull {n} back down", "F.45", "\"He'll throw you out this time.\" They shake. They sit.", "rel+12 tru+6", "{n} goes anyway. Gets detention. Doesn't talk to you.", "grp-8 rel-9"]]],
    ],
    own: [
      ["Someone new wants in. {n} says no. The others look at you.", [["\"The rule is the rule\"", "", "It hurts. It holds.", "grp+7 hap-2"], ["\"Everyone was new once\"", "", "{n} thinks about it. Moves over.", "grp+9 tru+6 pop+3"], ["Let them vote", "", "Four to one. The one gets a cookie.", "grp+11"]]],
      ["{n} told someone what was said at your table.", [["Talk to {n} alone", "F.5", "\"I wanted them to like me.\" It's a real answer.", "grp+7 rel+8 tru+5", "{n} walks off. It's a cold week.", "grp-6 rel-7"], ["Say it in front of everybody", "", "It never happens again. Neither does the easy laughing.", "grp+2 rel-11"], ["Tell a much better secret. A fake one", "S.45", "By noon the whole school believes the principal was a clown.", "grp+13 pop+5 hap+4", "By noon the principal wants to see you.", "grp+6 rec+1"]]],
      ["It's been a whole year. {n} says you should do something. Something big.", [["Raise money for the animal shelter", "", "You smell of dog for a month. The mayor shakes your hand.", "grp+12 pop+6 tru+7"], ["Take over the school radio for a day", "P.45", "Nobody has ever heard lunch like this.", "grp+14 pop+11", "Two songs and then a very long talk with the principal.", "grp+9 rec+1"], ["Just sit on the roof and watch the sun", "", "Nobody takes a photo. That's how you know.", "grp+10 hap+8"]]],
    ],
  });
  /* the way in: a choice, not a roll */
  const TEST = (P.TEST = {
    pop: ["\"One thing,\" says {n}. \"Tell us a secret about somebody else. A good one.\"", [["Tell somebody's secret", "", "They gasp. You're in. It's all over school by three.", "pop+9 hap-5 tru-9", 1], ["Tell one about yourself", "", "Nobody has ever done that. {n} moves over. \"Sit.\"", "pop+6 tru+8 rel+8", 1], ["\"No\"", "P.4", "{n} smiles slowly. \"That was the right answer, by the way.\"", "pop+7 tru+8", 1, "\"Then no.\"", "hap-3 grp-6"]]],
    smart: ["{n} puts a locked box on the table. \"Everybody here opened it once. You've got until the bell.\"", [["Think about the numbers", "S.5", "It's the school's phone number. Backwards. Click.", "sma+2 hap+4", 1, "The bell. The box. The silence.", "hap-2 grp-3"], ["Pick it up and look underneath", "", "The key's taped to the bottom. \"NOBODY ever looks!\"", "hap+5", 1], ["Offer to share the answer with all of them", "", "\"Teamwork,\" whispers {n}, writing it down. \"Interesting.\"", "rel+8", 1]]],
    art: ["\"Everybody here gave something up on stage once,\" says {n}. \"Pride, mostly.\"", [["Sing the school song as an opera", "L.4", "Someone throws a flower. It's from a real vase.", "pop+4 hap+5 Arts+3", 1, "The high note calls three dogs.", "hap+2 pop-2", 1], ["Show them the thing you made and never showed anyone", "", "They pass it around like it's glass.", "Arts+5 tru+7 hap+4", 1], ["\"I'd rather help than perform\"", "", "\"We've got nine singers and nobody who can plug in a cable. WELCOME.\"", "rel+7", 1]]],
    rebel: ["{n} nods at the principal's garden gnome. \"Bring it here. That's the whole test.\"", [["Get the gnome", "C.5", "It's heavier than it looks. It sits at your table now. Its name is Kevin.", "hap+7 rec+1", 1, "The principal is watering the plants. You water them together.", "rec+1 staff+3 grp-2"], ["Ask the principal for it", "P.4", "\"...Nobody ever asked.\" You carry it in through the front door. Legend.", "pop+8 hap+6", 1, "\"No, but I admire the question.\"", "grp+3 staff+4"], ["\"I don't do tests\"", "", "\"Correct,\" says {n}.", "hap+3", 1]]],
  });
  const BRIDGE = [
    ["Two groups that never speak. You're sitting between them with a tray.", [["Start a card game big enough for both", "", "By Friday it has teams. Mixed ones.", "pop+4 hap+3", 1], ["Tell each side the other likes them", "C.5", "It wasn't true. It is now.", "pop+6 hap+3", 1, "They compare notes. Everyone's angry at you.", "pop-5 hap-3"], ["Get them all in trouble together", "", "Nothing builds friendship like cleaning a gym.", "rec+1 hap+2", 1]]],
    ["Somebody from one side insulted somebody from the other. It could all fall apart.", [["Get the two of them alone in a room", "S.45", "Shouting. Then quiet. Then, somehow, a joke.", "tru+7 pop+3", 1, "Just the shouting.", "pop-3"], ["Take the blame yourself", "", "Nobody believes it. Everyone understands it.", "tru+10 pop-2", 1], ["Let them sort it out", "C.4", "They do. It takes a month.", "", 1, "They don't.", "pop-3"]]],
    ["One long table. Both groups. {n} stands up on a chair and points at you.", [["Make a speech", "P.4", "You say eleven words. They bang on the table for a minute.", "pop+15 hap+8", 1, "You forget it. They cheer anyway.", "pop+9 hap+6", 1], ["Point back at everyone", "", "It's the best photo in the yearbook.", "pop+11 hap+9 tru+5", 1], ["Hide under the table", "", "They all join you. Forty people under one table.", "pop+10 hap+12", 1]]],
  ];
  /* runs an event whose choices may carry 1 after the good result (and after the bad one): it worked */
  const fix = (choices) => choices.map((c) => (c[4] === 1 ? [c[0], c[1], c[2], c[3], c[5], c[6]] : c));
  const trial = (e, win) => C.play({ ...e, choices: fix(e.choices), pick: (i, r) => { const c = e.choices[i], ok = r.ok ? c[4] === 1 : c[7] === 1; if (ok) win(r); } });

  P.join = (id) => {
    const c = crew(), was = c.id;
    if (was && was !== "own" && was !== id) { P.members(was).forEach((o) => (o.rel = cl(o.rel - 9))); c.rep[was] = cl(c.rep[was] - 30); }
    c.id = id; c.rank = 1; c.since = state.age;
    if (id !== "own") { c.rep[id] = Math.max(55, c.rep[id]); P.members(id).forEach((o) => (o.rel = cl(o.rel + 8))); }
    log(id === "own" ? `I started my own group at school: ${c.own.name}.` : `I joined the ${GROUPS[id].n.toLowerCase()} at school.`);
  };
  const face = (o) => npcFace(o.look, o.g, personAge(o), moodOf(o.rel), "bl-mface");
  P.tables = () => {
    const c = crew(), body = page(BL.text("Choose Your Table"), () => C.room("cafeteria"));
    const list = BL.el("div", "bl-tables");
    const card = (id, title, sub, color, v) => { const b = btn("", "", () => P.group(id), `table-${id}`), f = BL.el("span", "bl-whos"); b.style.setProperty("--c", color); P.members(id).slice(0, 4).forEach((o) => f.append(face(o))); b.append(BL.el("b", "", title), BL.el("small", "", c.id === id ? BL.text(["", "You're one of them", "They listen to you", "You lead them"][c.rank] || "You lead them") : BL.text(sub)), f, bar("Standing", v)); list.append(b); };
    if (c.own) card("own", c.own.name, c.own.rule, "#2f9e4a", c.own.heart);
    Object.entries(GROUPS).forEach(([id, g]) => card(id, BL.text(g.n), g.sub, g.c, c.rep[id]));
    body.append(list);
    const d = C.days();
    if (!c.own && state.age >= 12) { const b = btn("Start your own group", "bl-officebtn", P.start, "startgroup"); b.disabled = d.left <= 0; body.append(b); }
    const good = Object.keys(GROUPS).filter((k) => c.rep[k] >= 50).sort((a, b) => c.rep[b] - c.rep[a]);
    if (good.length >= 2 && !c.bridge.done && c.bridge.age !== state.age) { const b = btn(`${BL.text("Bring them together")}: ${gname(good[0])} + ${gname(good[1])}`, "bl-officebtn", () => P.bridge(good[0], good[1]), "bridge"); b.disabled = d.left <= 0; body.append(b); }
  };
  P.group = (id) => {
    now = id;
    const c = crew(), d = C.days(), g = GROUPS[id], body = page(gname(id), P.tables), folk = P.members(id), mine = c.id === id, rep = id === "own" ? c.own.heart : c.rep[id];
    U.stage(body, "cafeteria", folk.slice(0, 3));
    body.append(BL.el("p", "bl-hint", folk.length ? BL.text(id === "own" ? c.own.rule : g.sub) : BL.text("Nobody from this group is in your class this year.")));
    const w = BL.el("div", "bl-minis two"); w.append(bar("Standing", rep), bar("Popularity", state.school.popularity)); body.append(w);
    const box = BL.el("div", "bl-schoolacts"), add = (label, key, fn, off, free) => { const b = btn(label, free ? "free" : "", fn, key); if (!free) b.append(BL.el("i", "", "●")); b.disabled = !!off; box.append(b); return b; };
    const someone = () => roll(folk.length ? folk : mates());
    add(mine ? "Do something together" : "Sit with them", "sit", () => {
      spend();
      const seen = (state.blTables ||= []), pool = TABLE[id]; let k = pool.findIndex((_, i) => !seen.includes(`${id}${i}`));
      if (k < 0) { state.blTables = seen.filter((x) => !x.startsWith(id)); k = Math.floor(Math.random() * pool.length); }
      state.blTables.push(`${id}${k}`);
      C.play({ title: gname(id), bg: "cafeteria", who: someone(), text: pool[k][0], choices: pool[k][1], pick: () => { if (mine && c.rank < 3 && (id === "own" ? c.own.heart : c.rep[id]) >= [0, 68, 84][c.rank]) { c.rank++; log(c.rank === 3 ? `I became the leader of the ${gname(id)}.` : `The ${gname(id)} listen to me now.`); } } }, () => { C.on() && P.group(id); });
    }, d.left <= 0 || !folk.length);
    if (!mine && id !== "own") {
      const b = add(c.id && c.id !== "own" ? `Ask to join (leaves the ${gname(c.id)})` : "Ask to join", "join", () => { spend(); trial({ title: gname(id), bg: "cafeteria", who: someone(), text: TEST[id][0], choices: TEST[id][1] }, (r) => { P.join(id); r.chips.unshift(["You're in", 1]); }); }, d.left <= 0 || rep < 38 || !folk.length);
      if (rep < 38) b.append(BL.el("small", "", BL.text("They don't know you well enough yet")));
    }
    if (mine) add("Leave the group", "leave", () => { c.id = ""; c.rank = 0; if (id !== "own") { c.rep[id] = cl(c.rep[id] - 20); folk.forEach((o) => (o.rel = cl(o.rel - 5))); } else c.own = null; log(`I left the ${id === "own" ? "group I started" : GROUPS[id].n.toLowerCase()}.`); P.tables(); }, false, true);
    body.append(box);
  };
  const NAMES = ["The Night Owls", "Table Nine", "The Leftovers", "Rain Club", "The Odd Socks", "Second Breakfast", "The Quiet Riot", "Lost and Found"], RULES = ["Nobody eats alone", "What's said here stays here", "Be on time or bring cake", "No bragging, ever", "Everyone gets one bad day", "We finish what we start"];
  P.start = () => {
    const body = page(BL.text("Your Own Group"), P.tables), pickd = { name: "", rule: "", names: [] }, go = btn("Start it", "bl-go", () => { spend(); const c = crew(); c.own = { name: pickd.name, rule: pickd.rule, names: pickd.names, heart: 45 }; pickd.names.forEach((n) => { const o = byName(n); if (o) o.rel = cl(o.rel + 12); }); P.join("own"); P.group("own"); }, "found");
    const row = (title, opts, key) => { const w = BL.el("div", "bl-picks"); opts.forEach((t, i) => { const b = btn(t, "", () => { pickd[key] = t; w.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); check(); }, `${key}-${i}`); w.append(b); }); body.append(BL.el("h3", "", BL.text(title)), w); };
    const check = () => (go.disabled = !(pickd.name && pickd.rule && pickd.names.length === 3)), some = (a, n) => [...a].sort(() => Math.random() - 0.5).slice(0, n);
    row("Pick a name", some(NAMES, 4), "name"); row("One rule", some(RULES, 3), "rule");
    const w = BL.el("div", "bl-picks people");
    [...mates()].sort((a, b) => b.rel - a.rel).slice(0, 6).forEach((o, i) => { const b = btn("", "", () => { const k = pickd.names.indexOf(full(o)); k >= 0 ? pickd.names.splice(k, 1) : pickd.names.length < 3 && pickd.names.push(full(o)); b.classList.toggle("on", pickd.names.includes(full(o))); check(); }, `member-${i}`); b.append(face(o), BL.el("span", "", o.first)); w.append(b); });
    body.append(BL.el("h3", "", BL.text("The first three members")), w, go); check();
  };
  P.bridge = (a, b) => {
    spend();
    const c = crew(), step = c.bridge.step || 0; c.bridge.age = state.age;
    trial({ title: `${gname(a)} + ${gname(b)}`, bg: "cafeteria", who: roll(P.members(a).concat(mates())), others: P.members(b).slice(0, 1), text: BRIDGE[step][0], choices: BRIDGE[step][1] }, (r) => { c.bridge.step = step + 1; [a, b].forEach((k) => (c.rep[k] = cl(c.rep[k] + 8))); r.chips.push([step === 2 ? "One big table" : "They're getting closer", 1]); if (step === 2) { c.bridge.done = true; log(`I brought the ${gname(a)} and the ${gname(b)} together. The whole school talked about it.`); } });
  };

  /* ---------------- the bully: one lasting person with a reason ---------------- */
  const WHY = (P.WHY = {
    home: ["You see {n} after school, sitting on the steps with a packed bag. \"What? I'm just early for tomorrow.\"", [["Sit down next to them", "", "\"My dad's in one of his moods.\" That's all they say. It's a lot.", "heat-35 tru+8 know+1"], ["Bring them food", "", "They eat it without looking at you. They fold the paper very carefully.", "heat-30 rel+9 know+1"], ["Tell a teacher you trust", "", "Nobody ever says who told. {n} starts coming to school in clean shirts.", "heat-28 staff+7 tru+4 know+1"]]],
    fear: ["You find {n} in an empty classroom, reading a page out loud. Slowly. Letter by letter.", [["Pretend you heard nothing", "", "{n} saw you. {n} saw you say nothing.", "heat-26 tru+7 know+1"], ["\"I can help. Nobody has to know\"", "F.35", "Library, Thursdays, the back table. You never talk about it.", "heat-42 rel+16 English+3 know+1", "\"Say one word and you're dead.\" But they don't hit you.", "heat-8 know+1"], ["Leave an easy book in their bag", "", "It comes back a week later. With a new one for you.", "heat-34 rel+11 know+1"]]],
    envy: ["\"You think you're so great,\" says {n}. \"With your marks. And your lunch with a NOTE in it.\"", [["\"Nobody writes you notes?\"", "", "It's quiet for a long time. \"Shut up,\" they say, but softly.", "heat-24 tru+6 know+1"], ["Put a note in their lunch tomorrow", "", "\"Have a good day. From nobody.\" They keep it in their shoe.", "heat-38 rel+14 hap+3 know+1"], ["\"You could sit with us\"", "P.35", "They say no four times. The fifth day, they sit.", "heat-34 rel+12 know+1", "\"With YOU?\" Not yet.", "heat-10 know+1"]]],
  });
  const HIT = (P.HIT = [
    ["{n} blocks the corridor. \"Toll. Everybody pays.\"", [["Joke: \"Do you take cards?\"", "P.45", "Even their friends laugh. {n} steps aside.", "heat-12 pop+5", "{n} takes the card. And the wallet.", "heat+6 mon-8 hap-4"], ["Walk past, eyes up", "H.4", "A shoulder. You don't fall.", "heat-9 hap+2", "You fall. Your books fall further.", "heat+4 hea-3 hap-4"], ["Pay", "", "It's easier. That's what's wrong with it.", "heat+5 mon-6 hap-3"], ["Go back and get your friends", "F.45", "Five of you walk through. It's a very quiet corridor.", "heat-14 pop+3", "They're busy. All of them. Suddenly.", "heat+5 hap-4"]]],
    ["Your bag is in the toilet. {n} is washing their hands. Slowly.", [["Say nothing, fish it out", "", "{n} expected tears. Or shouting. Not this.", "heat-6 hap-4"], ["\"Why me?\"", "S.4", "They open their mouth. Nothing comes out.", "heat-14 tru+3", "\"Why not?\"", "heat+4 hap-3"], ["Tell a teacher", "T.5", "{n} gets a week of detention, and a talk that takes an hour.", "heat-10 staff+3", "\"Boys and girls will be...\" Useless.", "heat+9 hap-4"], ["Throw theirs in too", "", "Now you're both fishing. It's nearly funny.", "heat-5 pop+4 rec+1"]]],
    ["There's a drawing of you on the board. It has a pig's nose. The class is waiting.", [["Add a curly tail and sign it", "P.4", "The class roars. {n} doesn't know where to look.", "heat-15 pop+8 hap+3", "The laugh is the wrong kind.", "heat+3 hap-4"], ["Wipe it off", "", "Your hand shakes a bit. {n} sees that.", "heat+5 hap-4"], ["\"You draw really well\"", "", "It's the first compliment they've had all year. They don't know what to do with it.", "heat-13 rel+6"], ["Stand up to {n} right there", "H.45", "You're nose to nose. {n} blinks first.", "heat-18 pop+7", "Now it's a real fight. You both get sent out.", "heat+2 hea-4 rec+1"]]],
    ["{n} tells everyone you cried at the film. You did. It was about a dog.", [["\"The dog DIED, {n}\"", "", "Someone sniffs. Then half the class. They all cried.", "heat-11 pop+7 hap+3"], ["\"You were there. You cried too\"", "C.5", "Silence. {n} goes the color of a tomato.", "heat-8 pop+4 rel-4", "\"I had something in BOTH eyes.\"", "heat-3 pop+1"], ["Hide in the library until it's over", "", "Two weeks and nine books.", "heat+3 English+4 hap-4"]]],
    ["{n} is doing it to someone smaller now. Nobody's looking. You are.", [["Step between them", "H.4", "\"Move.\" You don't. {n} does.", "heat-10 tru+9 pop+5", "You take the push. The small one gets away.", "heat+4 hea-4 tru+9"], ["Start clapping, slowly", "P.45", "Everybody turns round. {n} hates being watched.", "heat-9 pop+6", "Nobody joins in. {n} turns to you.", "heat+8 hap-3"], ["Walk the small one home afterwards", "", "\"Does it stop?\" they ask. \"It does,\" you say.", "tru+8 hap+2"]]],
  ]);
  const PEACE = (P.PEACE = ["{n} stands in front of you. No friends this time. \"I'm not good at this.\" A long breath. \"Sorry.\"", [["\"Thank you. It mattered\"", "", "They nod about nine times. You see them smile when they think you've gone.", "rel+28 tru+12 end+1"], ["\"Prove it\"", "", "They do. Every day, for a year. In small ways.", "rel+20 tru+9 end+1"], ["\"I don't forgive you\"", "", "\"Okay. That's fair.\" It is. It's over all the same.", "hap+4 rel+4 end+1"], ["Offer a hand", "", "They look at it like it might bite. Then they take it.", "rel+32 best+1 end+1"]]]);
  const bully = (P.bully = () => state.blBully);
  C.fx.heat = (n) => { const b = bully(); if (!b) return null; b.heat = cl(b.heat + n); return [n < 0 ? "Bully backs off" : "Bully gets worse", n < 0 ? Math.abs(n) : -n]; };
  C.fx.know = () => { const b = bully(); if (b) b.known = true; return ["Now you know why", 1]; };
  C.fx.end = () => { const b = bully(); if (b) { b.done = true; const o = byName(b.name); if (o) o.blBully = "peace"; log(`${b.name} stopped picking on me. It's over.`); } return ["It's over", 1]; };
  P.bullyYear = () => {
    let b = bully();
    if (!b && state.age >= 9 && state.age <= 14 && mates().length && Math.random() < 0.4) {
      const o = [...mates()].filter((x) => !state.friends.includes(x)).sort((x, y) => x.rel - y.rel)[0];
      if (o) { b = state.blBully = { name: full(o), why: roll(Object.keys(WHY)), heat: 45, known: false, done: false, o }; o.rel = Math.min(o.rel, 18); o.blBully = "yes"; }
    }
    /* the same person goes on to your next school */
    if (b && !b.done && b.o && !byName(b.name)) mates().push(b.o);
    if (b && !b.done) { b.due = true; const o = byName(b.name); if (o) b.o = o; }
  };
  P.bullyEvent = () => {
    const b = bully(), o = b && byName(b.name);
    if (!b || b.done || !o) return null;
    if (b.heat <= 12) return { text: PEACE[0], choices: PEACE[1], who: o };
    if (!b.known && b.met >= 1 && Math.random() < 0.6) return { text: WHY[b.why][0], choices: WHY[b.why][1], who: o };
    const k = (b.at = ((b.at ?? -1) + 1) % HIT.length);
    b.met = (b.met || 0) + 1;
    return { text: HIT[k][0], choices: HIT[k][1], who: o };
  };
  /* being the one who does it: works at once, costs for a long time */
  const MEAN = ["{n} is an easy target. Your friends are watching.", [["Trip them", "C.5", "Everybody laughs. {n} looks up at you. Just looks.", "pop+7 rel-22 rec+1 mean+1", "A teacher saw every bit of it.", "rec+2 rel-20 pop-3 mean+1"], ["Give them a cruel nickname", "", "It sticks. For years. You'll hear it at the reunion.", "pop+8 rel-24 mean+1"], ["Stop. Ask if they're all right instead", "", "\"...Why?\" You don't have a good answer. It's a start.", "rel+10 tru+6 pop-1"]]];
  C.fx.mean = () => { const o = P.target; if (o) o.blHurt = (o.blHurt || 0) + 1; const b = bully(); if (b && !b.done) b.heat = cl(b.heat - 4); return ["They'll remember this", 0]; };

  /* ---------------- first crushes: notes, blushing, nerves. Nothing more. ---------------- */
  const CRUSH = (P.CRUSH = [
    ["You have a pen, a tiny piece of paper, and {n}'s name on it eleven times.", [["\"Do you like me? Yes / No / Goose\"", "", "It comes back. All three are ticked.", "crush+16 hap+6"], ["Write a joke, no name", "", "You hear {n} laugh across the room. That's enough for a week.", "crush+10 hap+5"], ["Eat the paper", "", "It tastes like courage. The lack of it.", "hap-2 crush+2"]]],
    ["{n} says \"hi\". You have prepared for this for nine days.", [["\"Hi\"", "", "Perfect. No notes.", "crush+12 hap+4"], ["Say the joke you practiced", "P.4", "{n} laughs so hard they get hiccups. You get hiccups too.", "crush+18 hap+7", "You say the end first.", "crush+5 hap-1"], ["\"You too\"", "", "It wasn't a question. {n} thinks about it all day.", "crush+9 hap+1"]]],
    ["Your best friend whispers a secret: they like someone. It's {n}.", [["\"...Me too\"", "", "You stare at each other. Then you both start laughing.", "crush+3 tru+8 hap+2 rival+1"], ["Say nothing", "", "It sits in your stomach like a stone.", "hap-5 crush+4 rival+1"], ["\"You go first. I mean it\"", "", "They ask. {n} says \"I kind of like somebody else.\" And looks at you.", "crush+15 tru+10"]]],
    ["It starts raining at the gate. {n} has an umbrella. A very small one.", [["Share it", "", "Your left arm gets soaked. You don't notice until dinner.", "crush+16 hap+7"], ["Give {n} your jacket and run", "H.35", "You're a hero. You have a cold for two weeks.", "crush+18 hea-3 hap+4", "You slip. {n} helps you up, laughing.", "crush+13 hea-2 hap+3"], ["Stand in the rain and talk", "", "Neither of you says \"we should go\".", "crush+17 hap+8"]]],
    ["You're on the wall behind school. {n}'s hand is four centimeters from yours.", [["Move two centimeters", "", "{n} moves the other two.", "crush+22 hap+10"], ["Ask first", "", "\"Can I...?\" \"I've been waiting since OCTOBER.\"", "crush+24 hap+10 tru+6"], ["Talk about birds", "", "\"That one's a sparrow,\" you say. {n} takes your hand anyway.", "crush+20 hap+9"]]],
  ]);
  const crush = (P.crush = () => { const c = state.blCrush; return c && byName(c.name) ? c : null; });
  C.fx.crush = (n) => { const c = state.blCrush; if (!c) return null; c.love = cl((c.love || 0) + n); const o = byName(c.name); if (o) o.rel = cl(o.rel + n / 2); return ["♥", n]; };
  C.fx.rival = () => { state.blCrush.rival = true; return ["Complicated", 0]; };
  P.crushPick = () => {
    const mine = PG(), pool = mates().filter((o) => o.g !== mine && o.blBully !== "yes").sort((a, b) => hash(a.first + state.age) - hash(b.first + state.age)).slice(0, 3);
    if (!pool.length) return C.room("hall");
    const body = page(BL.text("Somebody Makes You Blush"), () => C.room("hall"));
    const st = U.stage(body, "lockers", pool);
    body.append(BL.el("p", "bl-hint big", BL.text("Your ears are red. Who just walked past?")));
    const box = BL.el("div", "bl-schoolacts");
    pool.forEach((o, i) => box.append(btn(o.first, "", () => { state.blCrush = { name: full(o), step: 0, love: 10, age: state.age }; o.blCrush = true; log(`I have a crush on ${full(o)}. I will never tell anyone.`); st.people[i].setFace("laugh"); C.room("hall"); }, `crush-${i}`)));
    box.append(btn("Nobody. It's just hot in here", "free", () => { state.blNoCrush = state.age; C.room("hall"); }, "crush-no"));
    body.append(box);
  };

  /* ---------------- home: rules, being grounded, parent-teacher evening ---------------- */
  const home = (P.home = () => (state.blHome ||= { v: 1, rule: "", grounded: 0 }));
  const parent = () => aliveParents()[0];
  C.fx.home = (n) => { const p = parent(); if (!p) return null; p.rel = cl(p.rel + n); return [p.role, n]; };
  C.fx.ground = (n) => { home().grounded = n > 0 ? state.age : 0; return [n > 0 ? "Grounded" : "Free again", n > 0 ? -1 : 1]; };
  const RULE = ["{n} puts a list on the fridge. RULES, it says. Underlined twice.", [["Agree to all of it", "", "\"That was easy.\" They look a bit suspicious.", "home+6 hap-2 ruleA+1"], ["Bargain", "S.4", "Homework first, then you're free until dark. You shake on it.", "home+5 hap+4 sma+1 ruleB+1", "\"This isn't a market.\"", "home-2 ruleA+1"], ["Tear it down", "", "By evening there's a new one. It's laminated.", "home-9 hap+2 ruleA+1"]]];
  C.fx.ruleA = () => { home().rule = "strict"; return ["Strict rules", 0]; };
  C.fx.ruleB = () => { home().rule = "deal"; return ["A fair deal", 1]; };
  const STUCK = ["You're grounded. Through the window you can see everyone else.", [["Climb out", "C.45", "The drainpipe holds. It's the best evening of the year.", "hap+9 pop+4", "{n} is standing under the drainpipe. With a torch.", "home-8 ground+1 hap-3"], ["Do every chore in the house", "", "\"...Who are you?\" You're free by Sunday.", "home+9 ground-1"], ["Write a letter saying why it's unfair", "S.45", "{n} reads it three times. \"Two good points out of four. Fine.\"", "home+5 ground-1 English+2", "\"Your spelling is what's unfair.\"", "English+2 home+1"], ["Sit it out", "", "You read nine books and learn to juggle.", "English+3 hap-3"]]];
  P.evening = () => {
    const s = state.school, p = parent(), t = s.faculty[0], d = C.days(), wild = (d.rec || 0) >= 1 || (s.trouble || 0) >= 1, good = s.grades >= 65;
    d.evening = state.age;
    const text = wild ? "\"There's something we need to talk about,\" says {n}, and opens a very thick folder." : good ? "\"I wish I had ten more like this one,\" says {n}. You look at the ceiling." : "\"There's more in there than the marks show,\" says {n}.";
    const choices = wild ? [["\"I can explain all of it\"", "S.45", "You explain. It takes a while. They nearly smile.", "home+3 staff+6", "You explain some things they didn't know about yet.", "home-7 rec+1"], ["\"It's true. I'm sorry\"", "", "On the way home nobody shouts. That's how you know it counted.", "home+4 staff+8 tru+4 rec-1"], ["Knock over the water", "C.5", "The folder! The folder is ruined! What a shame.", "hap+5 staff-3", "They have a second folder.", "staff-9 home-5"]]
      : good ? [["\"I had a good teacher\"", "", "{n} has to look for something in a drawer for a moment.", "staff+12 home+6"], ["Ask for something harder", "", "An extra book. Your parent carries it home like a trophy.", "sma+2 home+7 English+3"], ["\"Can we get pizza now?\"", "", "You can. You get two.", "hap+7 home+4"]]
        : [["\"I'm trying\"", "", "\"I know,\" they say. Both. At the same time.", "home+6 staff+5 hap+3"], ["Ask for help with Math", "", "Your parent learns fractions with you. You're both terrible. Then you're not.", "Math+6 home+9"], ["\"School's boring\"", "", "\"Then we'll find the part that isn't.\" {n} means it.", "staff+3 home-3 >mentor"]];
    C.play({ title: "Parent-Teacher Evening", bg: "classroom", who: t, others: p ? [p] : [], text, choices }, C.open);
  };

  /* ---------------- plug it all in ---------------- */
  C.caught = (chips) => { const p = parent(); if (p && home().rule === "strict" && Math.random() < 0.7) { home().grounded = state.age; chips.push(["Grounded", -1]); } };
  C.years.push(() => { P.bullyYear(); const c = crush(); if (c) c.due = true; if (home().grounded && home().grounded < state.age) home().grounded = 0; });
  C.tops.push((body, d) => {
    const add = (label, id, fn) => body.append(btn(label, "bl-go", fn, id));
    if (parent() && [9, 12, 15].includes(state.age) && d.evening !== state.age) add("Parent-teacher evening is tonight", "evening", P.evening);
    if (parent() && state.age >= 10 && !home().rule) add("There's a list on the fridge", "rules", () => C.play({ title: "Home", bg: "livingroom", who: parent(), text: RULE[0], choices: RULE[1] }, C.open));
  });
  C.acts.push((k, add, d) => {
    if (k === "cafeteria" && C.level() !== "E") add("Choose your table: the groups", "tables", P.tables, true);
    if (k === "hall") {
      const b = bully();
      if (b && !b.done && b.due && byName(b.name)) add(b.heat <= 12 ? `${b.o.first} is waiting for you` : `${b.o.first} is blocking the way`, "bully", () => { b.due = false; const e = P.bullyEvent(); C.play({ title: "Hallway", bg: "lockers", ...e }); }, true);
      if (state.age >= 11) {
        const c = crush();
        if (c && c.step < CRUSH.length) add(`♥ ${byName(c.name).first}`, "crush", () => { spend(); const e = CRUSH[c.step++]; c.due = false; C.play({ title: "♥", bg: c.step === 4 ? "street" : c.step === 5 ? "school" : "lockers", who: byName(c.name), text: e[0], choices: e[1] }); });
        if (!c && state.blNoCrush !== state.age && mates().some((o) => o.g !== PG())) add("Somebody makes you blush", "newcrush", P.crushPick, true);
      }
      if (C.level() !== "E" || state.age >= 9) add("Pick on somebody", "mean", () => { spend(); P.target = roll(mates().filter((o) => o.rel < 60 && !o.blBully)) || roll(mates()); C.play({ title: "Hallway", bg: "lockers", who: P.target, text: MEAN[0], choices: MEAN[1] }); });
    }
    if (k === "out") {
      if (home().grounded === state.age && parent()) add("You're grounded. Do something about it", "grounded", () => { spend(); C.play({ title: "Grounded", bg: "evening", who: parent(), text: STUCK[0], choices: STUCK[1] }); });
      if (!state.job && state.age >= (old() ? 7 : 14)) add("Find a part-time job", "job", () => U.openList(() => schoolAction("parttime")), true);
    }
  });
})();
