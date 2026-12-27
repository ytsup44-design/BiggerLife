/* BiggerLife Make Love: set up the evening, ask, and accept the answer. A kiss, a closed door, a talk under the blanket, the morning after.
   Adults only, never family, nothing explicit. Words come from love-lines.js through BL.romance.pick, so they do not repeat. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social, R = BL && BL.romance;
  if (!S || !R || !BL.cinema) return;
  const V = (BL.love = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const cost = (n) => (n ? localPrice(n) : 0);
  const owns = (re) => re.test(JSON.stringify([state.props, state.cars, state.boats, state.luxury].map((l) => (Array.isArray(l) ? l.map((x) => [x && x.name, x && x.t, x && x.title, x && x.type]) : ""))));
  const dorm = () => !!(state.school && state.school.college);

  /* label, price, mood bonus, background, comment pool, weather, when it is available */
  const PLACES = (V.PLACES = {
    home: ["Your place", 0, 0, () => (dorm() ? "love-dorm" : { mansion: "love-mansion", comfy: "love-nice" }[BL.roomKey(state)] || "love-small"), () => (dorm() ? "dorm" : { mansion: "mansion", comfy: "nicehome" }[BL.roomKey(state)] || "smallhome"), ""],
    theirs: ["Their place", 0, 0.03, () => "love-theirs", () => "theirs", ""],
    motel: ["A cheap motel", 45, -0.03, () => "love-motel", () => "motel", "city", () => !R.old()],
    suite: ["A luxury suite", 400, 0.13, () => "love-suite", () => "suite", "city"],
    cabin: ["A cabin by the lake", 320, 0.12, () => "love-cabin", () => "cabin", "fire"],
    beachhouse: ["A beach house", 450, 0.13, () => "love-beachhouse", () => "beachhouse", "waves"],
    yacht: ["Your yacht", 0, 0.18, () => "love-yacht", () => "yacht", "waves", () => owns(/yacht|boat/i)],
    island: ["Your island", 0, 0.2, () => "love-island", () => "island", "waves", () => owns(/island/i)],
    office: ["The office, after hours", 0, 0.02, () => "love-office", () => "office", "", () => !!state.job && !R.old(), 1],
    car: ["Your parked car", 0, 0.02, () => "love-car", () => "car", "rain", () => !!(state.cars || []).length && !R.old(), 1],
  });
  const TOUCHES = (V.TOUCHES = { dinner: ["Dinner first", 60, 0.1, "outgoing"], drinks: ["Drinks together", 25, 0.07, "outgoing"], candles: ["Candles", 8, 0.07, "private"], music: ["Their favorite song", 0, 0.07, "playful"], flowers: ["Flowers", 25, 0.08, "patient"], talk: ["Just talk for a while", 0, 0.08, "guarded"], toast: ["Toast to their success", 20, 0.08, "ambitious"], massage: ["A shoulder massage", 0, 0.07, "patient"] });
  const OUTFITS = { casual: ["Casual", null], dressy: ["Dressed up", { top: { color: "#23262f" }, bottom: { color: "#23262f" } }], cozy: ["Soft and cozy", { top: { color: "#d9b9a0" }, bottom: { color: "#8a93a6" } }] };

  V.can = (p) => S.romantic(p) && !BL.confined() && !(p.obj.jail && p.obj.jail.until > state.age) && !(p.obj.livesIn && p.obj.livesIn !== state.country);

  V.chance = (p, plan) => {
    const m = S.mind(p), l = R.model(p), rel = Number(p.obj.rel) || 0, t = BL.bonds.model(p).traits;
    if (!S.attracted(p)) return 0;
    let c = { spouse: 0.5, lover: 0.45, ex: 0.18, friend: 0.1, new: 0.3, coworker: 0.1, boss: 0.04, employee: 0.08 }[S.voice(p)];
    c += (rel - 50) / 130 + (l.spark - 40) / 190 + (m.trust - 50) / 300 - m.resentment / 110 + PLACES[plan.place][2];
    (plan.touches || []).forEach((k) => (c += TOUCHES[k][2] * (t.includes(TOUCHES[k][3]) || l.like.touch === k ? 2 : 1)));
    if (l.like.place === plan.place) c += 0.08;
    if (l.like.outfit === plan.outfit) c += 0.06;
    if (p.kind !== "lover") c += ((state.stats.Looks || 50) - 50) / 300;
    if (p.obj.married && p.kind !== "lover") c -= 0.35;
    if (["tired", "work", "exams"].includes(BL.bonds.circumstance(p))) c -= 0.12;
    if (p.obj.blNo === state.age) c -= 0.35;
    return Math.max(0.02, Math.min(0.96, c));
  };
  V.price = (plan) => cost(PLACES[plan.place][1]) + (plan.touches || []).reduce((n, k) => n + cost(TOUCHES[k][1]), 0);

  /* the game's own rules for babies, on a person it can read */
  const asPartner = (p) => (Number.isFinite(p.obj.ageOffset) ? p.obj : { first: p.obj.first, last: p.obj.last, g: p.g, look: p.obj.look, ageOffset: p.age - state.age, rel: p.obj.rel });
  V.babyPossible = (p) => p.g !== BIO() && LOVE.pregnancyOdds({ ...asPartner(p), bc: false }, false) > 0;
  const conceive = (p, safe) => {
    if (p.g === BIO() || !chance(LOVE.pregnancyOdds(asPartner(p), safe))) return false;
    const o = asPartner(p), cheated = S.betrayed(p), who = { first: o.first, last: o.last, g: o.g, look: o.look };
    if (p.kind === "lover") queuePopup(() => LOVE.pregnancyCard(p.obj, { partner: p.obj }));
    else if (BIO() === "f") queuePopup(() => LOVE.pregnancyCard(who, { fling: true, cheatingOn: cheated }));
    else (state.babies ||= []).push({ due: state.age + 1, keep: chance(0.7), other: who });
    return true;
  };

  V.occasion = (p, plan) => {
    const o = p.obj;
    if (S.mind(p).resentment >= 15 || o.unresolvedArgument) return "makeup";
    if (!o.intimate) return "first";
    if (p.kind === "lover" && o.married && plan.safe === false && V.babyPossible(p)) return "baby";
    if (p.kind === "lover" && o.since != null && state.age > o.since && (o.lovedAt ?? -1) < state.age) return "anniversary";
    return "again";
  };
  V.big = (kind) => kind !== "again";

  V.scene = (p, plan) => {
    const v = S.voice(p), kind = V.occasion(p, plan), big = V.big(kind), l = R.model(p), o = p.obj, old = R.old(), place = PLACES[plan.place];
    const L = (key) => R.fill(R.pick(key), p);
    const wear = (OUTFITS[plan.outfit] || OUTFITS.casual)[1] || BL.plainOutfit(state.wardrobe);
    const me = { look: state.look, g: /^f/i.test(state.gender || "") ? "f" : "m", age: state.age, name: BL.text("You"), outfit: wear, seed: state.lifeId, x: 30 };
    const them = { look: o.look, g: p.g, age: p.age, name: o.first, seed: p.name, x: 70 };
    const soft = l.conf === "shy" ? "shy" : "talk", glow = l.conf === "shy" ? "blush" : "laugh";
    const own = () => L(R.pick("coin", ["a", "b", "c"]) === "a" ? `voice.${l.conf}` : Math.random() < 0.5 ? `voice.${l.style}` : `trait.${BL.bonds.model(p).traits[Math.floor(Math.random() * 2)]}`);
    const age = p.age < 30 ? "young" : p.age < 50 ? "mid" : p.age < 70 ? "mature" : "old";
    const line = (say, more = {}) => ({ who: 1, say, act: soft, ...more });
    const tell = (say, more = {}) => ({ who: null, say, cam: "wide", ...more });
    const beats = [];
    const add = (...b) => beats.push(...b.filter((x) => x && (x.reply || x.say)));
    const touches = plan.touches || [];

    /* arriving */
    if (touches.includes("dinner") || touches.includes("drinks")) add(tell(touches.includes("dinner") ? "Dinner first. Neither of you looks at the menu for long." : "One drink each. The good glasses.", { bg: "restaurant", pose: "table", music: "dinner" }), line(own(), { act: "talk" }), big && R.reply(p, "compliment"));
    add(tell(kind === "makeup" ? "You both start to say sorry at the same time." : big ? "You close the door behind you. Neither of you says anything for a second." : "The evening gets quiet, in a good way.", { bg: place[3](), pose: "stand", music: "tender", air: place[5] || (Math.random() < 0.4 ? "rain" : "") }));
    add(line(L(`place.${place[4]()}`), { act: "talk" }));
    if (plan.outfit === "dressy" || l.like.outfit === plan.outfit) add(line(l.conf === "shy" ? "You look... wow. I had a sentence ready." : "Turn around once. Slowly. Yes. Good choice.", { face: glow }));
    if (big) add(R.reply(p, "room"), line(L(old ? "old.enter" : `enter.${v}`)));
    else add(line(L(old ? "old.enter" : `enter.${v}`)));
    if (touches.includes("music") || big) add(R.reply(p, "music", old ? "A fiddle plays down the street. You say..." : "You turn the lights down and put on some music. You say..."));
    if (touches.includes("massage")) add(tell(`You rub ${o.first}'s shoulders until they finally drop.`, { pose: "sofa" }), line("Right there. How did you know?", { face: "sleepy" }));
    add(kind !== "again" ? line(L(kind)) : null);
    if (big) {
      add(kind === "first" ? R.reply(p, "nerves") : line(L(`age.${age}`)));
      if (kind !== "first") add(line(L("sweet.met")));
      if (p.kind === "lover" && !o.blSaidLove && o.rel >= 75 && kind !== "makeup") add(line(L("sweet.ily"), { face: "blush", hearts: 4, run: () => { o.blSaidLove = true; BL.remember(p, "They said \"I love you\""); } }), R.reply(p, "iloveyou"));
    }
    add(line(L("sweet.comfort"), { pose: "stand" }), !big && R.reply(p, "comfort"));

    if (plan.interrupted) {
      add(tell(place[7] ? L("risky.caught") : old ? "Someone pounds on the front door. Your uncle, with a lost horse." : L("funny.phone"), { sound: place[7] ? "stall-door.mp3" : "" }), line("Ha! Okay. The universe says no. Come here, let's just laugh about it.", { act: "cheer", face: "laugh" }));
      return { key: "makelove", title: BL.text("Bad timing"), bg: beats[0].bg || place[3](), near: "in", cast: [me, them], beats, lastBg: place[3]() };
    }

    add(tell(`You kiss ${o.first}. The rest of the room goes away.`, { duo: "kiss", hearts: 7, sound: "a16_sndHarp.wav" }));
    add(line(L(old ? "old.during" : `during.${v}`), { face: glow }));
    if (Math.random() < (big ? 0.7 : 0.35)) { const f = old ? "giggles" : R.pick("funny", ["zipper", "giggles", "phone"]); add(line(L(`funny.${f}`), { act: "cheer", face: "laugh" })); }
    add(tell("The door closes.", { bg: "door", hide: true, sound: "door-open.mp3", pose: "stand" }), tell(L(old ? "hint.old" : "hint.modern"), { hide: true, hearts: 8 }), tell("...", { hide: true, fade: true }));
    if (place[7]) add(line(L("risky.thrill"), { bg: place[3](), act: "cheer", face: "laugh" }));

    /* under the blanket */
    if (!place[7] && (big || Math.random() < 0.4)) {
      const topics = p.kind === "lover" || kind === "makeup" ? ["secret", "future", "howwas", "joke"] : ["howwas", "joke", "secret"];
      const a = R.pick("pillow", topics), b = R.pick("pillow", topics);
      add(line(L(`pillow.${a}`), { bg: place[3](), pose: "bed", act: "nod", face: "blush" }), R.reply(p, a, "Under the blanket, you say..."));
      if (big) add(line(L(`pillow.${b}`), { act: "nod" }));
      add(line(R.pick("goodnight", ["Five more minutes of this. Then sleep.", "Goodnight, you.", "Don't let go when you fall asleep.", "Shh. Listen. Nothing. It's perfect.", "Your feet are freezing. Stay anyway."]), { act: "nod", face: "sleepy" }), tell("...", { fade: true }));
    }
    /* the next morning */
    const gone = ["new", "ex", "friend"].includes(p.kind) && Math.random() < 0.16;
    plan.left = gone;
    if (gone) add(tell("Morning. The other side of the bed is empty. There's a note.", { bg: "morning", pose: "stand", hide: true, air: "" }), tell(`"${L("note")}"`, { hide: true }));
    else {
      add(tell("Morning. Light on the wall, the smell of coffee.", { bg: "morning", pose: "stand" }), line(L(old ? "old.morning" : `morning.${v}`), { act: v === "boss" || v === "employee" ? "nod" : soft }));
      const w = Math.random();
      if (big || w < 0.35) add(line(L(w < 0.45 && !old ? "awkward" : "breakfast"), { act: "cheer", face: "laugh" }));
      if (p.kind !== "lover" || (kind === "first" && !l.agree)) add(R.reply(p, "talk", "What are we now? You say..."));
    }
    return { key: "makelove", title: BL.text({ makeup: "Making up", first: "The first night", baby: "Maybe a baby", anniversary: "Our night", again: "A night together" }[kind]), bg: beats[0].bg, pose: beats[0].pose, near: "in", cast: [me, them], beats, lastBg: "morning" };
  };

  const gain = (p, n, s = 0) => () => { p.obj.rel = cl((Number(p.obj.rel) || 0) + n); s && R.add(p, s); renderStats(); };
  V.morning = (p) => {
    const o = p.obj, v = S.voice(p), sure = S.mind(p).trust + o.rel > 125;
    const options = [{ label: "Make breakfast", say: v === "ex" ? "You remembered how I like my eggs." : "Breakfast? Okay, you can stay.", act: "cheer", run: gain(p, 5, 2) }];
    if (v === "friend") options.push(
      { label: "Ask for more than friendship", say: sure ? "I've been waiting for you to ask." : "I need my friend back more than I need a partner.", act: sure ? "jump" : "nod", mood: sure ? "happy" : "sad", run: () => (sure ? V.promote(p) : gain(p, -4)()) },
      { label: "Friends, with benefits", say: R.model(p).style === "casual" ? "Deal. No drama, and you bring the snacks." : "I'd only end up falling for you. So, no.", act: "nod", run: () => { if (R.model(p).style === "casual") { R.model(p).fwb = true; BL.remember(p, "You agreed on friends with benefits"); gain(p, 3)(); } else gain(p, -2)(); } },
      { label: "Agree to stay just friends", say: "Friends. Who had pancakes.", act: "nod", run: gain(p, 2) });
    else if (v === "ex") options.push({ label: "Ask if this means something", say: o.rel >= 55 ? "Maybe it does. Let's not rush." : "Please don't. Let it be one night.", act: o.rel >= 55 ? "shy" : "no", mood: o.rel >= 55 ? "happy" : "sad", run: gain(p, o.rel >= 55 ? 8 : -5) }, { label: "Say goodbye kindly", say: "Take care of yourself. Really.", act: "wave", run: () => { gain(p, 1)(); S.mind(p).resentment = 0; BL.remember(p, "You finally said a proper goodbye"); } });
    else if (v === "new") options.push({ label: "Ask to see them again", say: o.rel >= 50 ? "I hoped you'd ask. Yes." : "It was lovely. Let's leave it lovely.", act: o.rel >= 50 ? "jump" : "nod", run: () => o.rel >= 50 && S.keep(p) }, { label: "Slip out quietly", say: "...Hello? Typical.", act: "no", mood: "sad", run: gain(p, -20) });
    else if (["coworker", "boss", "employee"].includes(v)) options.push({ label: "Agree to keep it private", say: "Good. Nobody hears it from me.", act: "nod", run: () => { gain(p, 2)(); S.gossip(p, 0.12); } }, { label: "Say you want more", say: o.rel >= 60 ? "Then we do it properly. No hiding." : "Let's not make this complicated.", act: o.rel >= 60 ? "shy" : "no", run: () => { gain(p, o.rel >= 60 ? 6 : -4)(); S.gossip(p, 0.35); if (o.rel >= 60) V.hr(p); } });
    else options.push({ label: "Stay in bed a little longer", say: "Best idea you've had all year.", act: "shy", run: gain(p, 6, 3) }, { label: "Rush off to work", say: "Oh. Okay. Have a good day, I guess.", act: "no", mood: "sad", run: gain(p, -4, -4) });
    return { ask: "The morning after.", options };
  };
  /* being open about it at work: a form, a talk, and nobody has to hide */
  V.hr = (p) => {
    const o = p.obj;
    if (o.blHr || !["coworker", "employee", "boss"].includes(p.post)) return;
    o.blHr = true;
    queuePopup(() => jCard({ tag: "Work", title: BL.text("A Talk With HR"), iconSrc: "occ/job-coworkers.png", lead: esc(`You and ${p.name} tell HR before the rumors do. "Thank you for being honest. Neither of you may decide the other's pay."`), choices: [
      [BL.text("Agree to the rules"), () => { o.blOpenAtWork = true; if (state.job) state.job.perf = cl((state.job.perf || 50) + 2); say(`${esc(p.name)} and I told HR about us.`); }],
      [BL.text("Call it off instead"), () => { o.rel = cl(o.rel - 12); say(`I ended things with ${esc(p.name)} because of work.`); renderStats(); }],
    ] }));
  };
  V.promote = (p) => {
    const o = p.obj, i = state.friends.indexOf(o);
    if (i >= 0) state.friends.splice(i, 1);
    o.rel = Math.max(65, o.rel);
    o.since = state.age;
    addLover(o);
    say(`${esc(p.name)} and I are more than friends now.`);
  };

  /* an uninvited end to the evening; riskier in risky places */
  V.fate = (plan) => {
    const risky = PLACES[plan.place][7], x = Math.random();
    plan.interrupted = x < (risky ? 0.24 : 0.07);
    plan.trouble = !!risky && !plan.interrupted && x < 0.34;
  };
  V.ask = (p, plan) => {
    if (!V.can(p)) return { ok: false };
    const o = p.obj, m = S.mind(p), price = V.price(plan);
    if (price > state.money) return { ok: false, broke: true };
    if (price) state.money -= price;
    if (!plan.theirIdea && Math.random() >= V.chance(p, plan)) {
      o.blNo = state.age;
      if (p.kind === "work") { m.resentment = cl(m.resentment + 10); S.gossip(p, 0.35); }
      renderStats();
      return { ok: false, line: R.fill(R.pick(`no.${S.voice(p)}`), p) };
    }
    V.fate(plan);
    return { ok: true, scene: V.scene(p, plan) };
  };
  V.after = (p, plan) => {
    const o = p.obj, m = S.mind(p), v = S.voice(p), risky = PLACES[plan.place][7];
    if (plan.interrupted) {
      o.rel = cl(o.rel + 3);
      R.add(p, 3);
      BL.remember(p, "The night everything went wrong, and you laughed");
      say(`My evening with ${esc(p.name)} was interrupted. We laughed about it.`);
      fx({ Happiness: 2 }, "");
      return;
    }
    const kind = V.occasion(p, plan), fresh = o.lovedAt !== state.age;
    o.intimate = true;
    o.blNights = (o.blNights || 0) + 1;
    o.lovedAt = state.age;
    if (["lover", "friend"].includes(p.kind)) o.seenAt = state.age;
    state.notVirgin = true;
    o.rel = cl(o.rel + (fresh ? 6 : 1));
    m.trust = cl(m.trust + (fresh ? 4 : 0));
    if (kind === "makeup") { m.resentment = Math.max(0, m.resentment - 30); o.unresolvedArgument = false; R.add(p, 12); }
    R.tried(p, `place:${plan.place}`);
    (plan.touches || []).forEach((k) => { R.tried(p, `touch:${k}`); R.learn(p, k) && R.add(p, 4); });
    if (R.learn(p, plan.place)) R.add(p, 4);
    if (R.learn(p, plan.outfit)) R.add(p, 3);
    BL.remember(p, { makeup: "You made up after a fight", first: "Your first night together", baby: "You hoped for a baby", anniversary: "You celebrated another year", again: "You spent the night together" }[kind]);
    fx({ Happiness: fresh ? 6 : 2 }, "");
    say(p.kind === "lover" ? `I made love to ${esc(p.name)}.` : `I spent the night with ${esc(p.name)}.`);
    if (risky && !plan.trouble) R.add(p, 10);
    if (plan.trouble) {
      const fine = plan.place === "car" ? Math.min(Math.max(0, state.money), localPrice(150)) : 0;
      if (fine) state.money -= fine;
      else if (state.job) state.job.perf = cl((state.job.perf || 50) - 12);
      const t = R.pick("risky.trouble");
      say(plan.place === "car" ? `${esc(p.name)} and I were caught in my car. I paid a fine.` : `${esc(p.name)} and I were caught at the office. My boss is not amused.`);
      queuePopup(() => notice(BL.text("Caught"), esc(t), null, true));
    }
    S.cheat(p, true);
    if (["coworker", "employee", "boss"].includes(v) && !o.blOpenAtWork) S.gossip(p, 0.2);
    /* friends talk to friends */
    if (p.kind === "friend" && Math.random() < 0.2) { say(`Our friends found out about me and ${esc(p.name)}.`); state.friends.forEach((f) => f !== o && (f.rel = cl((f.rel || 0) + (Math.random() < 0.5 ? 2 : -3)))); }
    conceive(p, plan.safe);
    renderStats();
  };

  /* ---- the card ---- */
  V.open = (p, theirIdea = false) => {
    const plan = { place: "home", touches: [], outfit: "casual", safe: true, theirIdea };
    const price = (n) => (cost(n) ? ` (${usd(cost(n))})` : "");
    const back = (fn) => ({ id: "back", label: "Back", cls: "", fn: fn || (() => BL.closeup.redraw()) });
    const loves = (k) => (R.model(p).known.includes(k) ? " ♥" : "");
    const where = () => BL.closeup.ask("Where?", [
      ...Object.entries(PLACES).filter(([k, x]) => !(k === "theirs" && (S.voice(p) === "spouse" || R.model(p).home)) && (!x[6] || x[6]())).map(([k, x]) => ({ id: `place-${k}`, label: x[0] + price(x[1]) + loves(k), off: cost(x[1]) > state.money, half: true, fn: () => { plan.place = k; dress(); } })), back()]);
    const dress = () => BL.closeup.ask("What do you wear?", [...Object.entries(OUTFITS).map(([k, [label]]) => ({ id: `outfit-${k}`, label: label + loves(k), fn: () => { plan.outfit = k; mood(); } })), back(where)]);
    const mood = () => BL.closeup.ask("Set the mood. Pick up to two.", [
      { id: "ask", label: V.babyPossible(p) ? "Next" : theirIdea ? "Ready" : `Ask ${p.obj.first}`, cls: "pink", fn: () => (V.babyPossible(p) ? careful() : go()) },
      ...Object.entries(TOUCHES).map(([k, [label, c]]) => ({ id: `touch-${k}`, label: label + price(c) + loves(k), half: true, cls: plan.touches.includes(k) ? "picked" : "", fn: () => { plan.touches = plan.touches.includes(k) ? plan.touches.filter((x) => x !== k) : [...plan.touches, k].slice(-2); mood(); } })), back(dress)]);
    const careful = () => BL.closeup.ask("Use protection?", [
      { id: "safe", label: "Use protection", cls: "pink", fn: () => { plan.safe = true; go(); } },
      { id: "unsafe", label: p.kind === "lover" && p.obj.married ? "No, let's try for a baby" : "Don't use protection", cls: "pink", fn: () => { plan.safe = false; go(); } }, back(mood)]);
    const go = async () => {
      const r = V.ask(p, plan);
      if (r.broke) return BL.closeup.reply({ ok: false, line: "Can we even afford that?", act: "nod" });
      if (!r.ok) {
        BL.closeup.reply({ ok: false, line: r.line || "Not tonight.", act: "nod", mood: "sad" });
        return BL.closeup.ask("They said no.", [
          { id: "respect", label: "That's okay", cls: "", fn: () => { S.mind(p).trust = cl(S.mind(p).trust + 4); p.obj.rel = cl(p.obj.rel + 1); BL.closeup.reply({ ok: true, line: "Thank you for not making it weird.", act: "nod", mood: "happy" }); } },
          { id: "sulk", label: "Sulk", cls: "red", fn: () => { S.mind(p).resentment = cl(S.mind(p).resentment + 10); p.obj.rel = cl(p.obj.rel - 7); R.add(p, -8); BL.closeup.reply({ ok: false, line: "Wow. Really?", act: "no", mood: "angry" }); } }]);
      }
      const life = state.lifeId;
      BL.closeup.hide();
      const morning = plan.interrupted || plan.left ? null : V.morning(p);
      V.after(p, plan);
      if (BL.cinema.enabled()) await BL.cinema.play({ ...r.scene, choice: morning });
      if (state.lifeId !== life || state.dead) return;
      const now = BL.people.find(p.obj);
      now ? BL.closeup.open(now) : BL.closeup.close();
    };
    where();
  };
  BL.closeup.extend((p, tab) => (tab === "love" && V.can(p) ? [{ id: "makelove", label: "Make Love", cls: "pink", fn: () => V.open(p) }] : []));

  /* sometimes it is their idea; a no costs nothing */
  V.wants = (p) => p.kind === "lover" && V.can(p) && !p.obj.blAsked?.includes?.(state.age) && p.obj.lovedAt !== state.age && p.obj.rel >= 60 && S.mind(p).resentment < 15 && R.model(p).spark >= 45;
  V.theyAsk = (p) => {
    p.obj.blAsked = [state.age];
    BL.closeup.reply({ ok: true, line: R.fill(R.pick(`start.${S.voice(p)}`), p), act: "shy", face: "blush", mood: "happy" });
    BL.closeup.ask(`${p.obj.first} has something in mind.`, [
      { id: "accept", label: "I'd love that", cls: "pink", fn: () => V.open(p, true) },
      { id: "later", label: "Not tonight", cls: "", fn: () => BL.closeup.reply({ ok: true, line: "That's okay. Come here anyway.", act: "nod", duo: "hug", mood: "happy" }) }]);
  };
  const open0 = BL.closeup.open;
  let busy = false;
  document.getElementById("blClose").addEventListener("click", () => (busy = true), true);
  BL.closeup.open = (p, from) => {
    open0(p, from);
    busy = false;
    if (from && V.wants(p) && Math.random() < 0.3) setTimeout(() => !busy && BL.closeup.current() && BL.closeup.current().obj === p.obj && !BL.popup() && V.theyAsk(BL.closeup.current()), 1500);
  };
})();
