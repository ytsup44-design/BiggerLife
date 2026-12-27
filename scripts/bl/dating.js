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
  const PROMPT = ["My perfect Sunday: nobody calls.", "I'm weirdly good at: parking.", "Worst habit: starting sentences and then", "Will argue about: pineapple. Always pineapple.", "First date: somewhere we can leave if it's awful.", "I'm looking for: someone who claps at the end of films.", "Green flag: you're nice to waiters.", "My mother thinks: I should be married. Hi, Mum.", "Let's agree: no fish photos.", "Biggest fear: group games.", "I'll bring: snacks. You bring: opinions.", "Last thing I laughed at: a goose."];
  const ODD = {
    bot: ["hello dear. i am very real person. i love walk on beach and your credit card is beautiful", "Click my link friend!! hot sun hot fun"],
    married: ["Can only talk on weekday lunch breaks. Don't ask why.", "Please don't call. Text only. Before six."],
    fake: ["All my photos are from the same day. In a studio. Funny story.", "People say I look like a model. A specific model. From a watch advert."],
    ghost: ["Bad at replying. Really bad. You've been warned.", "Just here because I'm bored, honestly."],
  };
  D.make = () => {
    const x = Math.random(), kind = x < 0.7 ? "real" : x < 0.76 ? "bot" : x < 0.84 ? "married" : x < 0.91 ? "fake" : "ghost";
    const p = M.make(), ob = p.obj;
    ob.blApp = { kind, goal: kind === "married" ? "fun" : roll(["love", "fun", "open"]), km: 1 + Math.floor(Math.random() * 30), bio: kind === "real" ? M.who(p).bio : roll(ODD[kind]), extra: R.pick("app.prompt", PROMPT), chat: [], step: 0, mood: 0 };
    return p;
  };
  function roll(a) { return a[Math.floor(Math.random() * a.length)]; }

  D.odds = (p, star) => {
    const a = p.obj.blApp, me = db();
    if (a.kind === "bot") return 1;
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
  D.say = (p, i) => {
    const a = p.obj.blApp, x = TALK[a.step] && TALK[a.step][1][i];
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
  D.meet = (p) => {
    const a = p.obj.blApp, kind = a.kind;
    D.drop(p);
    const open = () => { p.obj.blFun = a.goal === "fun" && db().goal !== "love"; delete p.obj.blApp; if (a.mood >= 2) R.add(p, 10); say(`I met ${esc(p.name)} from a dating app.`); BL.closeup.open(p); };
    const leave = () => { fx({ Happiness: -1 }, ""); say(`I met ${esc(p.obj.first)} from a dating app. I left early.`); };
    if (kind === "real" && a.mood < 0 && Math.random() < 0.6) { fx({ Happiness: -3 }, ""); say("My date from the app didn't come."); return notice(BL.text("Table for one"), esc(`You wait forty minutes. ${p.obj.first} never comes. The waiter brings you bread and pity.`), null, true) || "alone"; }
    if (kind === "real") { open(); return "met"; }
    if (kind === "bot") { card(p, "Not a Person", `Nobody is at the café. Your phone buzzes: "dear i am in hospital in other country. please send ${usd(localPrice(500))}"`, [["Block and report", () => { state.stats.Smarts = clamp(state.stats.Smarts + 1); say("I reported a fake profile."); }], ["Send the money", () => { state.money -= Math.min(Math.max(0, state.money), localPrice(500)); fx({ Happiness: -4 }, ""); say("I sent money to someone who doesn't exist."); }]], "sad"); return "bot"; }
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
      const a = db(), ready = () => (go.disabled = !(a.goal && a.line));
      const chips = (title, set, key) => {
        const box = BL.el("div", "bl-chips");
        Object.entries(set).forEach(([k, v]) => { const b = btn(v[0], a[key] === k ? "on" : "", () => { a[key] = k; box.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); bio(); ready(); }, `${key}-${k}`); box.append(b); });
        body.append(BL.el("h3", "", BL.text(title)), box);
      };
      const line = BL.el("p", "bl-mybio"), bio = () => (line.textContent = [a.goal && BL.text(GOALS[a.goal][1]), a.line && BL.text(LINES[a.line][1])].filter(Boolean).join(". "));
      body.replaceChildren(BL.el("p", "bl-hint", BL.text("Make your profile. Everyone here is over 18.")));
      const face = BL.el("div", "bl-photo"); face.append(npcFace(state.look, PG(), state.age, "happy", "bl-bigface")); body.append(face, line);
      chips("What are you looking for?", GOALS, "goal"); chips("How do you write?", LINES, "line");
      const go = btn("Start looking", "bl-go", () => { a.ready = true; feed(); }, "start");
      body.append(go); bio(); ready();
    };
    const tabs = (on) => { const t = BL.el("div", "bl-apptabs"), a = db(); t.append(btn("Find", on === "find" ? "on" : "", feed, "find"), btn(`${BL.text("Matches")} (${a.list.length})`, on === "list" ? "on" : "", list, "list"), btn("My profile", "", setup, "me")); return t; };
    const feed = () => {
      const a = db();
      body.replaceChildren(tabs("find"));
      if (a.n >= YEAR) return body.append(BL.el("p", "bl-hint big", BL.text("That's everyone near you. New people join every year.")));
      const ob = a.now && loverAge(a.now) >= 18 ? a.now : (a.now = D.make().obj), p = M.entry(ob), x = ob.blApp;
      const c = BL.el("div", "bl-profile"), pic = BL.el("div", "bl-photo");
      pic.append(BL.figure({ look: ob.look, g: p.g, age: p.age, seed: p.name, mood: "happy" }));
      c.append(pic, BL.el("h4", "", `${ob.first}, ${p.age}`), BL.el("small", "", `${ob.job} · ${x.km} km`), BL.el("p", "", x.bio), BL.el("p", "", x.extra), BL.el("em", "", BL.text(GOALS[x.goal][1])));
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
      if (!a.list.length) box.append(BL.el("p", "bl-empty", BL.text("No matches yet.")));
      a.list.filter((ob) => loverAge(ob) >= 18).forEach((ob) => { const p = M.entry(ob), b = BL.el("button"); b.type = "button"; const last = ob.blApp.chat[ob.blApp.chat.length - 1]; b.append(BL.el("b", "", `${ob.first}, ${p.age}`), BL.el("span", "", ob.blApp.gone ? BL.text("Seen") : last ? last[1] : BL.text("Say hello"))); b.onclick = () => chat(p); box.append(b); });
    };
    const chat = (p) => {
      const a = p.obj.blApp, box = BL.el("div", "bl-chat"), keys = BL.el("div", "bl-keys");
      a.chat.forEach(([mine, t]) => box.append(BL.el("p", mine ? "me" : "", t)));
      const step = TALK[a.step];
      if (a.gone) { box.append(BL.el("small", "", BL.text("Seen"))); keys.append(btn("Unmatch", "", () => { D.drop(p); list(); }, "drop")); }
      else if (step) { box.append(BL.el("small", "", BL.text(step[0]))); step[1].forEach((x, i) => keys.append(btn(x.label, "", () => { D.say(p, i); chat(p); }, `say-${i}`))); }
      else keys.append(btn("Meet up", "hot", () => { sheet.close(); D.meet(p); }, "meet"), btn("Unmatch", "", () => { D.drop(p); list(); }, "drop"));
      const head = BL.el("div", "bl-chathead"); head.append(btn("‹", "", list, "back"), npcFace(p.obj.look, p.g, p.age, "happy", "bl-mface"), BL.el("b", "", `${p.obj.first}, ${p.age}`));
      body.replaceChildren(head, box, keys);
      box.scrollTop = box.scrollHeight;
    };
    db().ready ? feed() : setup();
  };
  (BL.townRows ||= []).push(["datingapp", "love", "act/love.png", "Flutter", "Meet people on a dating app", D.can, D.open]);
})();
