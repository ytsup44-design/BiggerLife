/* BiggerLife dating app "Flutter": read the profile, swipe, chat, and find out who really turns up. 18 and older, from 2012 on.
   Clues are honest: a careful reader can spot the married ones, the bots and the borrowed photos. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social, R = BL && BL.romance, M = BL && BL.meet;
  if (!S || !R || !M) return;
  const D = (BL.app = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const YEAR = 10, KEEP = 5;
  const o = (label, tone, warm, cool) => ({ label, tone, warm, cool });
  D.can = () => state.age >= 18 && !R.old() && state.birthYear + state.age >= 2012 && !BL.confined();
  const db = () => {
    const a = (state.blApp ||= { v: 1, goal: "", line: "", age: state.age, n: 0, list: [] });
    if (a.age !== state.age) { a.age = state.age; a.n = 0; }
    return a;
  };
  const GOALS = { love: ["Something real", "Looking for: something real"], fun: ["Something fun", "Looking for: fun, no strings"], open: ["I'll know when I see it", "Looking for: not sure yet"] };
  const LINES = { funny: ["Funny", "Two truths and a lie: I'm tall, I'm rich, I can cook."], honest: ["Honest", "New to this. I ask real questions and I show up on time."], bold: ["Bold", "Swipe right. You already want to."] };
  /* what you use the app for, and where the people are */
  const MODES = { date: ["Dating"], tonight: ["Just for tonight"], three: ["Looking for two"], spoiled: ["Find a sugar mom or dad"], spoil: ["Be a sugar mom or dad"] };
  const WHERE = { near: ["Near me"], far: ["In another country"], any: ["Anywhere"] };
  const TONIGHT = ["No small talk about jobs, please. I have good wine and a free evening.", "Not looking for forever. Looking for tonight.", "In town for one night. Hotel bed's enormous. It's a waste, really.", "Kind, clean, and gone by breakfast. Unless you cook.", "Swipe right if you laugh in bed.", "Bad at relationships. Very good at Saturdays.", "My flatmate's away. Just saying.", "I want someone to kiss me like the train's leaving."];
  /* two quick messages, then somebody picks an address. Both of you are here for the same thing, and either can still say no. */
  const QUICK = [
    ["They write first: \"So. Free tonight?\"", [
      o("Free, and freshly showered", "tease", "Ha! That's the best opening line on this app.", "Good to know."),
      o("Depends. Are you as fun as your photo?", "bold", "More. The photo's shy.", "Come and see."),
      o("Yes. I'd like that", "honest", "Straight answer. That's already hot.", "Cool."),
      o("Only if you promise to be nice to me", "sweet", "Very nice. And then a bit less nice.", "Sure.")]],
    ["\"Any rules?\" they ask.", [
      o("If one of us says stop, we stop", "honest", "Same. Good. Now I like you even more.", "Of course."),
      o("No feelings. Snacks allowed", "tease", "I'm bringing crisps. Don't fall in love with me.", "Fine by me."),
      o("Kiss me before you say hello", "bold", "I'll have to run up the stairs, then.", "We'll see."),
      o("Stay till morning, if you like", "sweet", "Careful. I'm warm and I steal blankets.", "Maybe.")]],
  ];
  const RICHBIO = { lonely: ["The house is too quiet. I'm a good listener and a better cook.", "Widowed garden, big library, one chair too many."], control: ["I know what I like. I expect you to be on time.", "Serious people only. My driver can pick you up."], wild: ["Life's short, my boat isn't.", "Looking for someone to say yes to bad ideas with."] };
  const HOPE = { gold: ["I have expensive taste and I'm honest about it.", "I like rooftops, good shoes, and being spoiled."], real: ["Student, two jobs, still smiling. I'd love some help and good company.", "I don't need much. A nice dinner and somebody kind."], grow: ["Not sure this is for me. Convince me.", "I've never done this. My friend made the profile."] };
  D.mode = () => (state.blApp && MODES[state.blApp.mode] ? state.blApp.mode : "date");
  const PROMPT = ["My perfect Sunday: nobody calls.", "I'm weirdly good at: parking.", "Worst habit: starting sentences and then", "Will argue about: pineapple. Always pineapple.", "First date: somewhere we can leave if it's awful.", "I'm looking for: someone who claps at the end of films.", "Green flag: you're nice to waiters.", "My mother thinks: I should be married. Hi, Mum.", "Let's agree: no fish photos.", "Biggest fear: group games.", "I'll bring: snacks. You bring: opinions.", "Last thing I laughed at: a goose."];
  const ODD = {
    bot: ["hello dear. i am very real person. i love walk on beach and your credit card is beautiful", "Click my link friend!! hot sun hot fun"],
    married: ["Can only talk on weekday lunch breaks. Don't ask why.", "Please don't call. Text only. Before six."],
    fake: ["All my photos are from the same day. In a studio. Funny story.", "People say I look like a model. A specific model. From a watch advert."],
    ghost: ["Bad at replying. Really bad. You've been warned.", "Just here because I'm bored, honestly."],
  };
  D.make = () => {
    const x = Math.random(), kind = x < 0.7 ? "real" : x < 0.76 ? "bot" : x < 0.84 ? "married" : x < 0.91 ? "fake" : "ghost";
    const set = BL.world ? { ...db(), ...BL.world.draw() } : db(), mode = D.mode(), sugar = ["spoil", "spoiled"].includes(mode) && BL.sugar;
    const p0 = sugar ? BL.sugar.make(mode === "spoil" ? "me" : "them") : M.make(), ob = p0.obj;
    const away = set.where === "far" || (set.where === "any" && Math.random() < 0.5), codes = Object.keys(COUNTRIES).filter((c) => c !== state.country);
    if (BL.abroad) BL.abroad.from(ob, set.from || (away ? roll(codes) : ""), away && set.from !== state.country);
    const p = M.entry(ob);
    if (sugar) {
      const r = ob.blRich;
      ob.blApp = { kind: x < 0.9 ? "real" : "ghost", sugar: true, goal: "open", km: 1 + Math.floor(Math.random() * 30), bio: roll(r.side === "them" ? RICHBIO[r.type] : HOPE[r.heart]), extra: r.side === "them" ? ["Comfortable", "Millionaire", "Billionaire"][r.level] : R.pick("app.prompt", PROMPT), chat: [], step: 0, mood: 0 };
      return p;
    }
    if (mode === "tonight") {
      const k = x < 0.8 ? "real" : x < 0.88 ? "married" : x < 0.94 ? "fake" : "ghost";
      ob.blApp = { kind: k, tonight: true, goal: "fun", km: 1 + Math.floor(Math.random() * 9), bio: k === "real" ? R.pick("app.tonight", TONIGHT) : roll(ODD[k]), extra: k === "real" ? M.who(p).bio : R.pick("app.prompt", PROMPT), chat: [], step: 0, mood: 0 };
      return p;
    }
    ob.blApp = { kind, goal: kind === "married" ? "fun" : roll(["love", "fun", "open"]), km: 1 + Math.floor(Math.random() * 30), bio: kind === "real" ? M.who(p).bio : roll(ODD[kind]), extra: R.pick("app.prompt", PROMPT), chat: [], step: 0, mood: 0 };
    return p;
  };
  function roll(a) { return a[Math.floor(Math.random() * a.length)]; }

  D.odds = (p, star) => {
    const a = p.obj.blApp, me = db();
    if (a.kind === "bot") return 1;
    if (a.sugar) return p.obj.blRich.side === "me" ? 0.85 : Math.max(0.1, Math.min(0.9, 0.35 + ((state.stats.Looks || 50) - 50) / 110 + (star ? 0.25 : 0)));
    return Math.max(0.08, Math.min(0.95, 0.38 + ((state.stats.Looks || 50) - 50) / 160 + (a.goal === me.goal || a.goal === "open" || me.goal === "open" ? 0.12 : -0.12) - ((p.obj.looks || 50) - 50) / 260 + (R.fits(p, { funny: "tease", honest: "honest", bold: "bold" }[me.line]) ? 0.12 : 0) + (star ? 0.25 : 0)));
  };
  /* returns true on a match */
  D.swipe = (p, how) => {
    const a = db();
    if (a.n >= YEAR) return false;
    a.n++;
    a.now = null;
    if (how === "no") return false;
    if (Math.random() >= D.odds(p, how === "star")) return false;
    a.list.unshift(p.obj);
    a.list.splice(KEEP);
    /* swiping while someone waits at home is a secret like any other */
    if (state.lovers.length) S.cheat(p);
    return true;
  };

  const TALK = [
    ["Say something first.", [
      o("If you were a biscuit, which one?", "tease", "Ginger nut. Hard at first, great in tea. You?", "A normal one?"),
      o("What made you smile today?", "honest", "A dog on the bus. He had his own seat. Now also this.", "Not much."),
      o("Your eyes made me forget my line", "bold", "Smooth! Did you practice that on the mirror?", "I've had that one three times today."),
      o("Hey", "sweet", "Hey yourself. Bold. Minimal. I like it.", "hey")]],
    ["They ask: \"So what are you like in real life?\"", [
      o("Shorter, louder, better with food", "tease", "I'm hungry, quiet and tall. We'd be a disaster. Go on.", "Okay."),
      o("Shy for ten minutes, then never again", "honest", "Me too! Who talks in the first ten minutes, then?", "Right."),
      o("Come and find out", "bold", "Ooh. Confident. I might.", "Bit fast."),
      o("Kind, mostly. I water my neighbor's plants", "sweet", "That's the best thing anyone's said to me on here.", "Cute.")]],
    ["It's late. They're still writing back.", [
      o("I don't want to stop talking to you", "sweet", "Then don't. I'm awake. I'm very awake.", "I've got work tomorrow."),
      o("What are you scared of on here?", "honest", "That I'll like someone and they'll vanish. You?", "Deep."),
      o("Tell me your worst date", "tease", "My date brought their mother along. She ordered for me. Your turn!", "Too many to choose."),
      o("Meet me. This week", "bold", "...Yes. Okay. Yes!", "Let's see.")]],
  ];
  const script = (a) => (a.tonight ? QUICK : TALK);
  D.say = (p, i) => {
    const a = p.obj.blApp, x = script(a)[a.step] && script(a)[a.step][1][i];
    if (!x) return;
    a.chat.push([1, x.label]);
    a.step++;
    if (a.kind === "bot") { a.chat.push([0, ["yes dear. do you have bank", "i am at beach. send gift card for beach", "[link removed]"][a.step - 1]]); return; }
    if (a.kind === "ghost" && a.step >= 2) { a.gone = true; return; }
    const fit = R.fits(p, x.tone), warm = fit > 0 || Math.random() < 0.25;
    a.mood += warm ? 1 : -1;
    a.chat.push([0, a.kind === "married" && a.step === 3 ? "Can't talk now, someone's home. I mean my roommate." : warm ? x.warm : x.cool]);
    if (warm) { R.add(p, 5); p.obj.rel = cl(p.obj.rel + 4); }
  };
  D.drop = (p) => { const a = db(); a.list = a.list.filter((x) => x !== p.obj); };

  const card = (p, title, lead, choices, mood = "happy") => jCard({ tag: "Love", iconSrc: "act/love.png", title: BL.text(title), person: { name: esc(p.name), look: p.obj.look, g: p.g, age: p.age, mood }, lead: esc(lead), choices: choices.map(([l, f]) => [BL.text(l), () => { f(); renderStats(); }]) });
  D.meet = (p, paid) => {
    const a = p.obj.blApp, kind = a.kind, far = BL.abroad && BL.abroad.far(p.obj);
    /* someone far away: fly there, or stay in touch and see */
    if (far && !paid) {
      const fare = BL.abroad.fare(), place = BL.abroad.name(p.obj.livesIn);
      return void card(p, "A Very Long Way", `${p.obj.first} lives in ${place}. A flight costs ${usd(fare)}.`, [
        ...(state.money >= fare ? [[`Fly to ${place}`, () => { state.money -= fare; say(`I flew to ${place} to meet someone from the internet.`); p.obj.blLivesIn = p.obj.livesIn; delete p.obj.livesIn; setTimeout(() => D.meet(p, true), 250); }]] : []),
        ...(kind === "bot" ? [] : [["Keep talking from far away", () => { D.drop(p); if (kind === "ghost") return notice(BL.text("Seen"), BL.text("The answers get shorter, then they stop."), null, true); if (kind === "married") { p.obj.blTaken = true; } delete p.obj.blApp; const now = M.keep(p, "You met on the internet, an ocean apart"); notice(BL.text("Pen pals"), esc(`${p.obj.first} is in your People now. Call, visit, or invite them over.`), null, true); return now; }]]),
        ["Stay home for now", () => {}]]);
    }
    D.drop(p);
    const open = () => { p.obj.blFun = a.goal === "fun" && db().goal !== "love"; delete p.obj.blApp; if (a.mood >= 2) R.add(p, 10); say(`I met ${esc(p.name)} from a dating app.`); BL.closeup.open(p); };
    const leave = () => { fx({ Happiness: -1 }, ""); say(`I met ${esc(p.obj.first)} from a dating app. I left early.`); };
    if (kind === "real" && a.mood < 0 && Math.random() < 0.6) { fx({ Happiness: -3 }, ""); say("My date from the app didn't come."); return notice(BL.text("Table for one"), esc(`You wait forty minutes. ${p.obj.first} never comes. The waiter brings you bread and pity.`), null, true) || "alone"; }
    if (kind === "real" && a.sugar) { delete p.obj.blApp; say(`I met ${esc(p.name)} from a dating app.`); void BL.sugar.meet(p); return "sugar"; }
    if (kind === "real" && a.tonight) {
      delete p.obj.blApp;
      p.obj.blFun = true;
      R.add(p, 15);
      say(`I met ${esc(p.name)} from a dating app. Neither of us wanted to talk much.`);
      M.home(p);
      return "tonight";
    }
    if (kind === "real") { open(); return "met"; }
    if (kind === "bot") { card(p, "Not a Person", `Nobody is there. Your phone buzzes: "dear i am in hospital in other country. please send ${usd(localPrice(500))}"`, [["Block and report", () => { state.stats.Smarts = clamp(state.stats.Smarts + 1); say("I reported a fake profile."); }], ["Send the money", () => { state.money -= Math.min(Math.max(0, state.money), localPrice(500)); fx({ Happiness: -4 }, ""); say("I sent money to someone who doesn't exist."); }]], "sad"); return "bot"; }
    if (kind === "married") { card(p, "The Ring", `${p.obj.first} is charming, funny, and has a pale line where a ring should be. "It's complicated," they say, before you've asked.`, [["Leave", () => { fx({ Happiness: 1 }, ""); say(`I walked out on ${esc(p.obj.first)}, who turned out to be married.`); }], ["Tell their partner", () => { say(`I told ${esc(p.obj.first)}'s partner the truth.`); notice(BL.text("The other end of the phone"), BL.text("A long silence. \"Thank you. I knew. I just needed somebody to say it.\""), null, true); }], ["Stay for one drink", () => { /* "married" on a partner would mean married to you */ p.obj.blTaken = true; BL.remember(p, "They turned out to be married"); delete p.obj.blApp; BL.closeup.open(p); }]], "sad"); return "married"; }
    if (kind === "fake") {
      p.obj.look = randomLook(p.g, p.age + 6);
      p.obj.ageOffset += 6; p.age += 6;
      card(p, "Someone Else's Face", `The person who waves at you isn't the person in the photos. "Okay. I can explain. I used my cousin's pictures. Everything I wrote was me, though."`, [["Stay. The messages were real", () => { p.obj.rel = cl(p.obj.rel + 8); open(); }], ["Leave. A lie is a lie", leave]], "sad");
      return "fake";
    }
    fx({ Happiness: -2 }, ""); notice(BL.text("Seen"), BL.text("They read your message. That was the last thing they ever did."), null, true); return "ghost";
  };

  /* ---- the screen ---- */
  D.open = () => {
    if (!D.can()) return;
    screen.classList.remove("open");
    const sheet = BL.sheet("blApp", "Flutter"), { body } = sheet;
    body.id = "blAppBody";
    const btn = (label, cls, fn, id) => { const b = BL.el("button", cls, BL.text(label)); b.type = "button"; if (id) b.dataset.app = id; b.onclick = fn; return b; };
    const setup = () => {
      const a = db(), ready = () => (go.disabled = !((a.goal || D.mode() !== "date") && a.line) || (a.mode === "spoil" && !BL.sugar.canSpoil()));
      a.mode ||= "date"; a.where ||= "near"; a.from ||= "";
      const chips = (title, set, key) => {
        const box = BL.el("div", "bl-chips");
        Object.entries(set).forEach(([k, v]) => { const b = btn(v[0], a[key] === k ? "on" : "", () => { a[key] = k; box.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); if (key === "mode") { ready(); hint(); D.drawAges && D.drawAges(); } else { bio(); ready(); } }, `${key}-${k}`); box.append(b); });
        body.append(BL.el("h3", "", BL.text(title)), box);
      };
      const line = BL.el("p", "bl-mybio"), bio = () => (line.textContent = [a.goal && BL.text(GOALS[a.goal][1]), a.line && BL.text(LINES[a.line][1])].filter(Boolean).join(". "));
      body.replaceChildren(BL.el("p", "bl-hint", BL.text("Make your profile. Everyone here is over 18.")));
      const face = BL.el("div", "bl-photo"); face.append(npcFace(state.look, PG(), state.age, "happy", "bl-bigface")); body.append(face, line);
      chips("What do you want to do here?", MODES, "mode");
      const poor = BL.el("p", "bl-hint"), hint = () => (poor.textContent = a.mode === "spoil" ? BL.text(BL.sugar.canSpoil() ? "You pay an allowance and choose the rules together." : "You need more money to spoil somebody.") : a.mode === "three" ? BL.text("Couples, friends, or two of your matches at once. No limit.") : a.mode === "tonight" ? BL.text("Two messages, one night, no strings.") : "");
      body.append(poor); hint();
      chips("What are you looking for?", GOALS, "goal");
      const ages = BL.el("div"), drawAges = () => { if (BL.ages) ages.replaceChildren(BL.ages.row(a.mode === "spoil" || a.mode === "spoiled" ? a.mode : "date")); }; body.append(BL.el("h3", "", BL.text("How old should they be?")), ages); drawAges(); BL.app.drawAges = drawAges;
      if (BL.world) body.append(BL.world.row(() => {})); else chips("Where should they live?", WHERE, "where");
      if (!BL.world) {
      const pick = BL.el("select", "bl-select"), any = BL.el("option", "", BL.text("Any nationality"));
      any.value = "";
      pick.setAttribute("aria-label", BL.text("Nationality"));
      pick.append(any, ...BL.abroad.list().map(([c, n]) => { const e = BL.el("option", "", n); e.value = c; return e; }));
      pick.value = a.from;
      pick.onchange = () => { a.from = pick.value; };
      body.append(BL.el("h3", "", BL.text("Nationality")), pick);
      }
      chips("How do you write?", LINES, "line");
      const go = btn("Start looking", "bl-go", () => { a.ready = true; a.now = null; feed(); }, "start");
      body.append(go); bio(); ready();
    };
    const tabs = (on) => { const t = BL.el("div", "bl-apptabs"), a = db(); t.append(btn("Find", on === "find" ? "on" : "", feed, "find"), btn(`${BL.text("Matches")} (${a.list.length})`, on === "list" ? "on" : "", list, "list"), btn("My profile", "", setup, "me")); return t; };
    const feed = () => {
      const a = db();
      body.replaceChildren(tabs("find"));
      if (D.mode() === "three" && BL.flutter3) return BL.flutter3.feed(body, tabs("find"));
      if (a.n >= YEAR) return body.append(BL.el("p", "bl-hint big", BL.text("That's everyone near you. New people join every year.")));
      const ob = a.now && loverAge(a.now) >= 18 ? a.now : (a.now = D.make().obj), p = M.entry(ob), x = ob.blApp;
      const c = BL.el("div", "bl-profile"), pic = BL.el("div", "bl-photo");
      pic.append(BL.figure({ look: ob.look, g: p.g, age: p.age, seed: p.name, mood: "happy" }));
      c.append(pic, BL.el("h4", "", `${ob.first}, ${p.age}`), BL.el("small", "", `${x.sugar && ob.blRich.side === "me" ? "" : `${ob.job} · `}${ob.livesIn && BL.abroad ? BL.abroad.name(ob.livesIn) : `${x.km} km${ob.blNat && ob.blNat !== state.country ? ` · ${BL.text("from")} ${BL.abroad.name(ob.blNat)}` : ""}`}`), BL.el("p", "", x.bio), BL.el("p", "", x.extra), x.sugar ? "" : BL.el("em", "", BL.text(GOALS[x.goal][1])));
      if (ob.blNat) { const f = BL.el("img", "bl-flag"); f.alt = BL.abroad.name(ob.blNat); f.src = `flags/${ob.blNat}.png`; f.onerror = () => f.remove(); pic.append(f); }
      const row = BL.el("div", "bl-swipe");
      const act = (how) => () => { if (row.dataset.used) return; row.dataset.used = 1; c.classList.add(how); const hit = D.swipe(p, how); setTimeout(() => { if (!sheet.root.isConnected) return; hit ? match(p) : feed(); }, 260); };
      const b = (label, icon, how) => { const e = btn(icon, how, act(how), how); e.setAttribute("aria-label", BL.text(label)); return e; };
      row.append(b("No", "✕", "no"), b("Super like", "★", "star"), b("Yes", "♥", "yes"));
      body.append(c, row, BL.el("p", "bl-hint", `${YEAR - a.n} ${BL.text("profiles left this year")}`));
      /* a real swipe works too */
      let x0 = null;
      c.onpointerdown = (e) => { x0 = e.clientX; c.setPointerCapture(e.pointerId); };
      c.onpointermove = (e) => { if (x0 != null) c.style.transform = `translateX(${e.clientX - x0}px) rotate(${(e.clientX - x0) / 18}deg)`; };
      c.onpointerup = c.onpointercancel = (e) => { const d = x0 == null ? 0 : e.clientX - x0; x0 = null; c.style.transform = ""; if (e.type === "pointerup" && Math.abs(d) > 80) act(d > 0 ? "yes" : "no")(); };
    };
    const match = (p) => {
      BL.sound("a16_sndHarp.wav");
      const box = BL.el("div", "bl-match"), pair = BL.el("div");
      pair.append(npcFace(state.look, PG(), state.age, "happy", "bl-bigface"), npcFace(p.obj.look, p.g, p.age, "happy", "bl-bigface"));
      box.append(BL.el("h3", "", BL.text("It's a match!")), pair, BL.el("p", "", `${BL.text("You and")} ${p.obj.first}`), btn("Say something", "bl-go", () => chat(p), "chat"), btn("Keep looking", "bl-plain", feed, "later"));
      body.replaceChildren(box);
      BL.hearts(box, 8);
    };
    const list = () => {
      const a = db(), box = BL.el("div", "bl-threads");
      body.replaceChildren(tabs("list"), box);
      { const two = a.list.filter((ob) => loverAge(ob) >= 18 && ob.blApp && !ob.blApp.gone && ob.blApp.kind === "real" && !ob.livesIn); if (two.length >= 2 && BL.flutter3) body.append(btn("Put two of them in one chat", "bl-go", () => { sheet.root.remove(); BL.flutter3.pairUp(two.map((ob) => M.entry(ob))); }, "pair")); }
      if (!a.list.length) box.append(BL.el("p", "bl-empty", BL.text("No matches yet.")));
      a.list.filter((ob) => loverAge(ob) >= 18).forEach((ob) => { const p = M.entry(ob), b = BL.el("button"); b.type = "button"; const last = ob.blApp.chat[ob.blApp.chat.length - 1]; b.append(BL.el("b", "", `${ob.first}, ${p.age}`), BL.el("span", "", ob.blApp.gone ? BL.text("Seen") : last ? last[1] : BL.text("Say hello"))); b.onclick = () => chat(p); box.append(b); });
    };
    const chat = (p) => {
      const a = p.obj.blApp, box = BL.el("div", "bl-chat"), keys = BL.el("div", "bl-keys");
      a.chat.forEach(([mine, t]) => box.append(BL.el("p", mine ? "me" : "", t)));
      const step = script(a)[a.step];
      if (a.gone) { box.append(BL.el("small", "", BL.text("Seen"))); keys.append(btn("Unmatch", "", () => { D.drop(p); list(); }, "drop")); }
      else if (step) { box.append(BL.el("small", "", BL.text(step[0]))); step[1].forEach((x, i) => keys.append(btn(x.label, "", () => { D.say(p, i); chat(p); }, `say-${i}`))); }
      else keys.append(btn(a.tonight ? "Meet tonight" : "Meet up", "hot", () => { sheet.close(); D.meet(p); }, "meet"), btn("Unmatch", "", () => { D.drop(p); list(); }, "drop"));
      const head = BL.el("div", "bl-chathead"); head.append(btn("‹", "", list, "back"), npcFace(p.obj.look, p.g, p.age, "happy", "bl-mface"), BL.el("b", "", `${p.obj.first}, ${p.age}`));
      body.replaceChildren(head, box, keys);
      box.scrollTop = box.scrollHeight;
    };
    db().ready ? feed() : setup();
  };
  /* always in reach: a pink heart in your room, and a button under your people */
  const heart = BL.el("button"); heart.id = "blFlutter"; heart.type = "button"; heart.setAttribute("aria-label", "Flutter"); heart.onclick = () => D.open();
  heart.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7-10 13z"/></svg>';
  const chip = BL.el("button", "", BL.text("Dating App")); chip.type = "button"; chip.dataset.act = "flutter"; chip.onclick = () => D.open(); const row = document.querySelector("#blPeople .bl-acts"); row && row.prepend(chip);
  D.show = () => { const ok = typeof state !== "undefined" && !!state.lifeId && !state.dead && D.can(); heart.hidden = chip.hidden = !ok; };
  setInterval(D.show, 900); D.show();
  (BL.townRows ||= []).push(["datingapp", "love", "act/love.png", "Flutter", "Meet people on a dating app", D.can, () => D.open()]);
})();
