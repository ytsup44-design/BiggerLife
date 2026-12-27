/* BiggerLife Make Love: set the mood, ask, and accept the answer. The scene is a kiss, a closed door and the morning after.
   Adults only, never family, nothing explicit. What they say depends on who they are to you, their character and your past. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social;
  if (!S || !BL.cinema) return;
  const V = (BL.love = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const old = () => typeof isOldEra === "function" && isOldEra();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

  const PLACES = { home: ["Your place", 0, 0], theirs: ["Their place", 0, 0.03], hotel: ["A nice hotel", 180, 0.12], cabin: ["A cabin by the lake", 320, 0.16] };
  const TOUCHES = { dinner: ["Dinner first", 60, 0.1, "outgoing"], candles: ["Candles", 8, 0.07, "private"], music: ["Their favorite song", 0, 0.07, "playful"], flowers: ["Flowers", 25, 0.08, "patient"], talk: ["Just talk for a while", 0, 0.08, "guarded"], toast: ["Toast to their success", 20, 0.08, "ambitious"] };
  const cost = (n) => (n ? localPrice(n) : 0);

  V.can = (p) => S.romantic(p) && !BL.confined() && !(p.obj.jail && p.obj.jail.until > state.age) && !(p.obj.livesIn && p.obj.livesIn !== state.country);

  /* ---- words ---- */
  const YES = {
    spouse: ["The kids can wait. The dishes can definitely wait.", "Lock the door. I'll get the lights.", "You remembered the song from our wedding.", "Come here, you. I've missed this."],
    lover: ["I was hoping you'd say that all evening.", "Stay. Please stay.", "My heart is going so fast. Feel it?", "I don't want tonight to end at the door."],
    ex: ["This doesn't mean we're back together. ...Come in.", "One night. No talking about the past.", "I hate that you still know exactly what to say.", "You kept the key? Of course you kept the key."],
    friend: ["If this gets weird, we blame the wine.", "Are we really doing this? Us?", "Promise me we'll still be friends on Monday.", "I've thought about this more often than I should admit."],
    new: ["I never do this. I mean it. Okay, come on.", "Tell me your name again. I want to get it right.", "My friends will never believe this.", "You're either very charming or I'm very tired."],
    coworker: ["Nobody at work can know. Nobody.", "So much for keeping it professional.", "If we carpool tomorrow, people will talk.", "This beats the Monday meeting."],
    boss: ["Tonight I'm not your boss. Tomorrow I am. Clear?", "I'm breaking my own rules here.", "Leave the job outside that door.", "Don't expect a promotion for this."],
    employee: ["I'm here because I want to be. I need you to know that.", "Tomorrow you're the boss again. Tonight you're just you.", "No special treatment at work. Deal?", "I thought about it. I'm sure."],
  };
  const NO = {
    spouse: ["I'm exhausted, love. Just hold me?", "Not tonight. Rain check?"],
    lover: ["Can we just fall asleep to a movie?", "I'm not feeling it tonight. It's not you."],
    ex: ["No. I worked hard to get over you.", "We both know how that story ends."],
    friend: ["I love you, but not like that.", "I don't want to risk what we have."],
    new: ["You seem nice, but no. I'm going home.", "Let's stop at the kiss goodnight."],
    coworker: ["We work together. I can't.", "Let's forget you asked, okay?"],
    boss: ["No. And we won't discuss this again.", "That would end both our careers."],
    employee: ["No. I'd like us to stay professional.", "I'm not comfortable with that. Please respect it."],
  };
  const DURING = {
    spouse: ["All these years, and you still make me nervous.", "Shh. The walls are thin and the neighbors are nosy."],
    lover: ["I think I'm falling even harder.", "Wait, my sleeve is stuck. Don't laugh!"],
    ex: ["We were always good at this part.", "Don't say anything. You'll ruin it."],
    friend: ["Stop giggling! You're making ME giggle.", "This is so strange. Don't stop."],
    new: ["Is that your cat watching us?", "I like your laugh."],
    coworker: ["Your phone keeps buzzing. Is that the office?", "If you say 'synergy', I'm leaving."],
    boss: ["Turn off that phone. That's an order.", "Not a word about spreadsheets."],
    employee: ["You're different outside work.", "I like this version of you."],
  };
  const FLAVOR = {
    outgoing: "I want to tell the whole world about you.", guarded: "I don't let many people this close.", ambitious: "I cancelled a meeting for this.", patient: "No rush. We have all night.", playful: "Last one there makes breakfast!", private: "This stays between us.",
  };
  const MORNING = {
    spouse: ["You stole the blanket again. I forgive you.", "Coffee's on. Marry me again?"],
    lover: ["Good morning. You snore, by the way.", "Can we stay here until noon?"],
    ex: ["So. That happened. Again.", "I should go before I start hoping."],
    friend: ["So... do we talk about it, or do we eat pancakes?", "You're wearing my shirt."],
    new: ["Morning! It's... don't tell me... I know your name.", "I had a really good time."],
    coworker: ["You leave first. I'll come in ten minutes later.", "We have a meeting at nine. Together."],
    boss: ["This never happened. The report is still due.", "Take the back door. And... thank you."],
    employee: ["See you at work, boss. Act normal.", "I'll clock in like always. Nothing changes."],
  };
  const HINTS = ["Somewhere behind the door, a lamp falls over. Then laughing.", "The neighbor knocks on the wall. Twice.", "The dog next door starts to howl along.", "The record ends. Nobody gets up to turn it over.", "Rain on the window. A light goes out."];
  const pick = (list, p, n) => list[(BL.bonds.model(p).seed + n + state.age) % list.length];

  /* ---- the answer ---- */
  V.chance = (p, plan) => {
    const m = S.mind(p), rel = Number(p.obj.rel) || 0, t = BL.bonds.model(p).traits;
    if (!S.attracted(p)) return 0;
    let c = { spouse: 0.55, lover: 0.5, ex: 0.2, friend: 0.12, new: 0.32, coworker: 0.12, boss: 0.05, employee: 0.1 }[S.voice(p)];
    c += (rel - 50) / 120 + (m.trust - 50) / 300 - m.resentment / 110 + PLACES[plan.place][2];
    plan.touches.forEach((k) => (c += TOUCHES[k][2] * (t.includes(TOUCHES[k][3]) ? 2 : 1)));
    if (p.kind !== "lover") c += ((state.stats.Looks || 50) - 50) / 300;
    if (p.obj.married && p.kind !== "lover") c -= 0.35;
    const mood = BL.bonds.circumstance(p);
    if (mood === "tired" || mood === "work" || mood === "exams") c -= 0.12;
    if (p.obj.blNo === state.age) c -= 0.35;
    return Math.max(0.02, Math.min(0.96, c));
  };
  V.price = (plan) => cost(PLACES[plan.place][1]) + plan.touches.reduce((n, k) => n + cost(TOUCHES[k][1]), 0);

  /* the same rules the game uses for babies, on a person it can read */
  const asPartner = (p) => (Number.isFinite(p.obj.ageOffset) ? p.obj : { first: p.obj.first, last: p.obj.last, g: p.g, look: p.obj.look, ageOffset: p.age - state.age, rel: p.obj.rel });
  V.babyPossible = (p) => p.g !== BIO() && LOVE.pregnancyOdds({ ...asPartner(p), bc: false }, false) > 0;
  const conceive = (p, safe) => {
    if (p.g === BIO() || !chance(LOVE.pregnancyOdds(asPartner(p), safe))) return false;
    const o = asPartner(p), cheated = S.betrayed(p);
    if (p.kind === "lover") queuePopup(() => LOVE.pregnancyCard(p.obj, { partner: p.obj }));
    else if (BIO() === "f") queuePopup(() => LOVE.pregnancyCard({ first: o.first, last: o.last, g: o.g, look: o.look }, { fling: true, cheatingOn: cheated }));
    else (state.babies ||= []).push({ due: state.age + 1, keep: chance(0.7), other: { first: o.first, last: o.last, g: o.g, look: o.look } });
    return true;
  };

  /* what kind of night it is */
  V.occasion = (p, plan) => {
    const o = p.obj;
    if (S.mind(p).resentment >= 15 || o.unresolvedArgument) return "makeup";
    if (!o.intimate) return "first";
    if (p.kind === "lover" && o.married && !plan.safe && V.babyPossible(p)) return "baby";
    if (p.kind === "lover" && o.since != null && state.age > o.since && (o.lovedAt ?? -1) < state.age) return "anniversary";
    return "again";
  };
  const OPEN = {
    makeup: ["You both start to say sorry at the same time.", "I don't want to fight anymore."],
    first: ["You have never been this close before.", "I'm a little nervous. Are you?"],
    baby: ["You talked about it for weeks. Tonight you mean it.", "Do you think they'll have your nose?"],
    anniversary: ["Another year together. You kept the date in mind.", "Do you remember our first one?"],
    again: ["The evening gets quiet, in a good way.", "I had a feeling tonight would end like this."],
  };

  V.scene = (p, plan) => {
    const v = S.voice(p), n = p.obj.blNights || 0, first = p.obj.first, kind = V.occasion(p, plan);
    const me = { look: state.look, g: /^f/i.test(state.gender || "") ? "f" : "m", age: state.age, name: BL.text("You"), outfit: BL.plainOutfit(state.wardrobe), seed: state.lifeId };
    const them = { look: p.obj.look, g: p.g, age: p.age, name: first, seed: p.name };
    const broken = plan.interrupted;
    const quiet = v === "boss" || v === "employee" || v === "coworker";
    const beats = [
      { who: null, say: OPEN[kind][0], cam: "wide" },
      { who: 1, say: kind === "again" ? pick(YES[v], p, n) : OPEN[kind][1], act: "shy" },
      ...(kind === "again" ? [] : [{ who: 1, say: pick(YES[v], p, n), act: "talk" }]),
      { who: null, say: `You kiss ${first}. The rest of the room goes away.`, duo: "kiss", hearts: 6, sound: "a16_sndHarp.wav" },
      ...(broken ? [
        { who: null, say: pick(old() ? ["Someone pounds on the front door. Your uncle, with a lost horse."] : ["The smoke alarm goes off. It was the candles.", "Your mother calls. On video.", "The bed breaks. Before anyone even sits down."], p, n), cam: "wide" },
        { who: 1, say: "Ha! Okay. Universe says no. Come here, let's just laugh about it.", act: "cheer" },
      ] : [
        { who: 1, say: pick(DURING[v], p, n + 1), act: "cheer" },
        { who: 1, say: FLAVOR[BL.bonds.model(p).traits[n % 2]], act: "shy" },
        { who: null, say: "The door closes.", bg: "door", hide: true, sound: "door-open.mp3" },
        { who: null, say: pick(HINTS, p, n), bg: "door", hide: true, hearts: 8 },
        { who: null, say: "...", bg: "door", hide: true, fade: true },
        { who: null, say: "Morning. Light on the wall, the smell of coffee.", bg: "morning", cam: "wide" },
        { who: 1, say: pick(MORNING[v], p, n), bg: "morning", act: quiet ? "nod" : "shy" },
      ]),
    ];
    return { key: "makelove", title: BL.text(broken ? "Bad timing" : { makeup: "Making up", first: "The first night", baby: "Maybe a baby", anniversary: "Our night", again: "A night together" }[kind]), bg: "evening", near: "in", cast: [{ ...me, x: 30 }, { ...them, x: 70 }], beats, lastBg: broken ? "evening" : "morning" };
  };

  /* the morning is a choice, and it decides what this night becomes */
  const gain = (p, n) => () => { p.obj.rel = cl((Number(p.obj.rel) || 0) + n); renderStats(); };
  V.morning = (p) => {
    const o = p.obj, v = S.voice(p);
    const options = [{ label: "Make breakfast", say: v === "ex" ? "You remembered how I like my eggs." : "Breakfast? Okay, you can stay.", act: "cheer", run: gain(p, 5) }];
    if (v === "friend") options.push({ label: "Ask for more than friendship", say: S.mind(p).trust + o.rel > 125 ? "I've been waiting for you to ask." : "I need my friend back more than I need a partner.", act: S.mind(p).trust + o.rel > 125 ? "jump" : "nod", mood: S.mind(p).trust + o.rel > 125 ? "happy" : "sad", run: () => { if (S.mind(p).trust + o.rel > 125) V.promote(p); else gain(p, -4)(); } }, { label: "Agree to stay friends", say: "Friends. Who had pancakes.", act: "nod", run: gain(p, 2) });
    else if (v === "ex") options.push({ label: "Ask if this means something", say: o.rel >= 55 ? "Maybe it does. Let's not rush." : "Please don't. Let it be one night.", act: o.rel >= 55 ? "shy" : "no", mood: o.rel >= 55 ? "happy" : "sad", run: gain(p, o.rel >= 55 ? 8 : -5) }, { label: "Say goodbye kindly", say: "Take care of yourself. Really.", act: "wave", run: gain(p, 1) });
    else if (v === "new") options.push({ label: "Ask to see them again", say: o.rel >= 50 ? "I already saved my number in your phone." : "It was lovely. Let's leave it lovely.", act: o.rel >= 50 ? "jump" : "nod", run: () => o.rel >= 50 && S.keep(p) }, { label: "Slip out quietly", say: "...Hello? Typical.", act: "no", mood: "sad", run: gain(p, -20) });
    else if (["coworker", "boss", "employee"].includes(v)) options.push({ label: "Agree to keep it private", say: "Good. Nobody hears it from me.", act: "nod", run: () => { gain(p, 2)(); S.gossip(p, 0.12); } }, { label: "Say you want more", say: o.rel >= 60 ? "Then we do it properly. No hiding." : "Let's not make this complicated.", act: o.rel >= 60 ? "shy" : "no", run: () => { gain(p, o.rel >= 60 ? 6 : -4)(); S.gossip(p, 0.35); } });
    else options.push({ label: "Stay in bed a little longer", say: "Best idea you've had all year.", act: "shy", run: gain(p, 6) }, { label: "Rush off to work", say: "Oh. Okay. Have a good day, I guess.", act: "no", mood: "sad", run: gain(p, -4) });
    return { ask: "The morning after.", options };
  };
  V.promote = (p) => {
    const o = p.obj, i = state.friends.indexOf(o);
    if (i >= 0) state.friends.splice(i, 1);
    o.rel = Math.max(65, o.rel);
    o.since = state.age;
    addLover(o);
    say(`${esc(p.name)} and I are more than friends now.`);
  };

  /* ---- a night, start to end ---- */
  V.ask = (p, plan) => {
    if (!V.can(p)) return { ok: false };
    const o = p.obj, m = S.mind(p), v = S.voice(p), n = o.blNights || 0;
    const price = V.price(plan);
    if (price > state.money) return { ok: false, broke: true };
    if (price) state.money -= price;
    if (Math.random() >= V.chance(p, plan)) {
      o.blNo = state.age;
      if (p.kind === "work") { m.resentment = cl(m.resentment + 10); S.gossip(p, 0.35); }
      renderStats();
      return { ok: false, line: pick(NO[v], p, n) };
    }
    plan.interrupted = Math.random() < 0.08;
    return { ok: true, scene: V.scene(p, plan) };
  };
  V.after = (p, plan) => {
    const o = p.obj, m = S.mind(p), v = S.voice(p);
    if (plan.interrupted) {
      o.rel = cl(o.rel + 3);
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
    if (kind === "makeup") { m.resentment = Math.max(0, m.resentment - 30); o.unresolvedArgument = false; }
    BL.remember(p, { makeup: "You made up after a fight", first: "Your first night together", baby: "You hoped for a baby", anniversary: "You celebrated another year", again: "You spent the night together" }[kind]);
    fx({ Happiness: fresh ? 6 : 2 }, "");
    say(p.kind === "lover" ? `I made love to ${esc(p.name)}.` : `I spent the night with ${esc(p.name)}.`);
    S.cheat(p, true);
    if (["coworker", "employee", "boss"].includes(v)) S.gossip(p, 0.2);
    if (p.kind === "new" && !BL.people.find(o)) (state.blFlings ||= []).push({ a: state.age, first: o.first, last: o.last });
    conceive(p, plan.safe);
  };

  /* ---- the card ---- */
  V.open = (p) => {
    const plan = { place: "home", touches: [], safe: true };
    const back = { id: "back", label: "Back", cls: "", fn: () => BL.closeup.redraw() };
    const price = (n) => (cost(n) ? ` (${usd(cost(n))})` : "");
    const askTouches = () => BL.closeup.ask("Set the mood. Pick up to two.", [
      ...Object.entries(TOUCHES).map(([k, [label, c]]) => ({ id: `touch-${k}`, label: label + price(c), cls: plan.touches.includes(k) ? "picked" : "", fn: () => {
        plan.touches = plan.touches.includes(k) ? plan.touches.filter((x) => x !== k) : [...plan.touches, k].slice(-2);
        askTouches();
      } })),
      { id: "ask", label: V.babyPossible(p) ? "Next" : `Ask ${p.obj.first}`, cls: "pink", fn: () => (V.babyPossible(p) ? askSafe() : go()) }, back,
    ]);
    const askSafe = () => BL.closeup.ask("Use protection?", [
      { id: "safe", label: "Use protection", cls: "pink", fn: () => { plan.safe = true; go(); } },
      { id: "unsafe", label: p.kind === "lover" && p.obj.married ? "No, let's try for a baby" : "Don't use protection", cls: "pink", fn: () => { plan.safe = false; go(); } }, back,
    ]);
    const go = async () => {
      const r = V.ask(p, plan);
      if (r.broke) return BL.closeup.reply({ ok: false, line: "Can we even afford that?", act: "nod" });
      if (!r.ok) {
        BL.closeup.reply({ ok: false, line: r.line || "Not tonight.", act: "nod", mood: "sad" });
        return BL.closeup.ask("They said no.", [
          { id: "respect", label: "That's okay", cls: "", fn: () => { S.mind(p).trust = cl(S.mind(p).trust + 4); p.obj.rel = cl(p.obj.rel + 1); BL.closeup.reply({ ok: true, line: "Thank you for not making it weird.", act: "nod", mood: "happy" }); } },
          { id: "sulk", label: "Sulk", cls: "red", fn: () => { S.mind(p).resentment = cl(S.mind(p).resentment + 10); p.obj.rel = cl(p.obj.rel - 7); BL.closeup.reply({ ok: false, line: "Wow. Really?", act: "no", mood: "angry" }); } },
        ]);
      }
      const life = state.lifeId;
      BL.closeup.hide();
      const morning = plan.interrupted ? null : V.morning(p);
      V.after(p, plan);
      if (BL.cinema.enabled()) await BL.cinema.play({ ...r.scene, choice: morning });
      if (state.lifeId !== life || state.dead) return;
      const now = BL.people.find(p.obj);
      if (now) BL.closeup.open(now);
      else BL.closeup.close();
    };
    BL.closeup.ask("Where?", [
      ...Object.entries(PLACES).filter(([k]) => !(k === "theirs" && S.voice(p) === "spouse")).map(([k, [label, c]]) => ({ id: `place-${k}`, label: label + price(c), off: cost(c) > state.money, fn: () => { plan.place = k; askTouches(); } })), back,
    ]);
  };
  BL.closeup.extend((p, tab) => (tab === "love" && V.can(p) ? [{ id: "makelove", label: "Make Love", cls: "pink", fn: () => V.open(p) }] : []));
})();
