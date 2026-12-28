/* BiggerLife love, part 2: more ways to be close. New places with their own interruptions, surprises, what each person likes (learned, then known),
   dares and games, and the night after a fight. Adults only, both say yes, nothing explicit. Adds to love.js, which still asks and still takes no for an answer. */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, S = BL && BL.social, R = BL && BL.romance, V = BL && BL.love;
  if (!T || !V || !V.PLACES) return;
  const X = (BL.loveMore = {}), { roll } = T;

  /* ---- new places: label, price, bonus, picture, comment pool, sound, when, risky ---- */
  Object.assign(V.PLACES, {
    bath: ["The bathtub, with too much foam", 0, 0.08, () => "love-bath", () => "home", "", () => state.age >= 18],
    shower: ["The shower", 0, 0.05, () => "love-bath", () => "home", "rain", () => !R.old()],
    hottub: ["A hot tub under the stars", 180, 0.12, () => "love-bath", () => "suite", "", () => !R.old()],
    tent: ["A tent in the woods", 40, 0.07, () => "love-tent", () => "cabin", "rain"],
    beachnight: ["The beach, after sunset", 0, 0.08, () => "beach", () => "beachhouse", "waves", null, 1],
    rooftop: ["The roof of your building", 0, 0.05, () => "rooftop", () => "car", "city", () => !R.old(), 1],
  });
  /* what's said on the way in, and what goes wrong, for places love-lines.js has never heard of */
  const ARRIVE = (X.ARRIVE = {
    bath: ["That's not a bath, that's a cloud. Move over.", "The water's hot. So is... never mind. Move.", "If you splash me, I'm marrying the duck."], shower: ["You take all the warm water. I've decided I don't care.", "I came to ask where the towels are. That was a lie.", "Your glasses are steaming up. Take them off. Take it all off."],
    hottub: ["Stars, bubbles, you. Somebody pinch me. Gently.", "I can feel my toes again. I'd like to feel yours.", "Come here before I float away."], tent: ["There's one sleeping bag. I brought two. I'm lying. One.", "Listen. Rain. Nobody for miles. Come here.", "It's freezing. That's my excuse. What's yours?"],
    beachnight: ["There's nobody here. I checked. Twice. Come here.", "You've got sand in your hair. I plan to make it worse.", "The moon's looking. Let it."], rooftop: ["The door locks from this side. I'm just saying.", "The whole city's down there, and not one of them knows.", "It's windy. Hold on to me. No, tighter."],
  });
  const WRONG = (X.WRONG = { bath: "The foam reaches the floor. Then the hallway. The neighbor downstairs is knocking with a broom.", shower: "The hot water runs out. All at once. Two screams, one towel.", hottub: "A raccoon has taken your clothes. It looks you right in the eye as it goes.", tent: "The tent falls down. Slowly. On both of you. You can't find the zipper for laughing.", beachnight: "A dog. A very happy dog. Then the dog's owner, with a very strong lamp.", rooftop: "The door opens. It's the caretaker. He's come to feed his pigeons." });

  /* ---- what someone likes. You find out by trying, or by asking. ---- */
  const LIKES = (X.LIKES = { slow: ["slow and soft", ["\"Slower. We've got all night.\"", "\"Like that. Exactly like that.\""]], play: ["playful", ["\"You're laughing! Stop it. No. Don't stop.\"", "\"Truce! TRUCE! ...I lied. Come here.\""]], lead: ["being bossed around", ["\"Yes, boss.\"", "\"Tell me again. I wasn't listening. On purpose.\""]], dream: ["all the romance", ["\"Say my name like that again.\"", "\"I'm going to remember this when I'm ninety.\""]] });
  X.like = (p) => { const m = R.model(p), s = BL.bonds.model(p).seed; return m.want || (m.want = m.conf === "shy" ? (m.style === "romantic" ? (s % 3 ? "slow" : "dream") : s % 2 ? "play" : "lead") : m.style === "romantic" ? (s % 2 ? "dream" : "slow") : s % 2 ? "play" : "lead"); };
  X.known = (p) => !!R.model(p).wantKnown;

  /* ---- a surprise you prepare; it changes how the evening begins ---- */
  const SURPRISE = (X.SURPRISE = {
    key: ["A hotel key in their coat pocket", 260, "suite", "A key. A number. An hour. They turn up ten minutes early, out of breath.", "Room four-one-two. I ran up the stairs. There was an elevator."],
    outfit: ["Something new to wear, just for them", 90, "home", "You're standing in the doorway in something new. A plate breaks somewhere.", "I had a whole sentence ready. It's gone. All my sentences are gone."],
    note: ["Notes leading through the house", 0, "home", "Nine notes. Each one a little warmer. The last one is on the bedroom door. It says: \"Knock.\"", "Note six. NOTE SIX. I read it on the stairs and had to sit down."],
    bath: ["A bath, forty candles, their song", 25, "bath", "Steam, candles, their song through the door. You hear a bag drop in the hallway.", "I had the worst day. I can't remember any of it now."],
  });
  /* ---- games ---- */
  const DARES = (X.DARES = [
    ["The card says: \"Describe the other person in three words.\"", [["\"Trouble. Trouble. Mine.\"", "tease", "Two of those are the same word. Come here."], ["\"Kind. Warm. Close.\"", "sweet", "Not close enough. Fix it."], ["\"Too. Many. Clothes.\"", "bold", "That's a complaint AND a plan."]]],
    ["The dice say: \"Neck\" and \"ten seconds\".", [["Take exactly ten seconds", "tease", "You COUNTED? Out loud? ...Do it again."], ["Take thirty", "bold", "That wasn't ten. I'm not calling anyone."], ["Ask first, in a whisper", "sweet", "Yes. God. Obviously yes."]]],
    ["\"Truth,\" they say. \"When did you first think about this?\"", [["\"The first evening. The soup.\"", "honest", "You burned your mouth on that soup. NOW I get it."], ["\"About a minute ago\"", "tease", "Liar. Your ears are red."], ["\"I've never really stopped\"", "sweet", "Put the cards away. Now."]]],
    ["\"Dare. Say what you want. No jokes. Look at me.\"", [["Say it", "bold", "...Okay. Wow. Okay. Yes."], ["Say it, bright red", "honest", "You're shaking. That's the bravest thing I've ever seen."], ["Write it on their hand", "sweet", "I'm never washing this hand."]]],
    ["You lose. The rule was: one thing off per round. You're wearing nine things.", [["Start with one sock. Slowly", "tease", "Stop! I can't breathe! That's the best sock I've ever seen."], ["Start with the shirt", "bold", "Skipping ahead, are we? Good."], ["\"Help me with the buttons\"", "sweet", "There are eleven. I'll take my time."]]],
  ]);
  /* ---- after a fight ---- */
  const MAKEUP = (X.MAKEUP = [
    ["{n} is standing in the doorway. Still angry. Still here.", [["\"I hate fighting with you\"", "honest", "Me too. I hate it so much. Shut the door."], ["Hold out a hand", "sweet", "...I'm still a bit mad. Hold on tighter."], ["\"You were right. Don't let it go to your head\"", "tease", "Say it again. Slower. I want to enjoy it."]]],
    ["Neither of you can sleep. Two backs. One blanket. Somebody has to turn round first.", [["Turn round", "honest", "Took you long enough. I turned round an hour ago."], ["Put one cold foot on them", "tease", "ARGH! You monster. Come here, you monster."], ["Say their name. Nothing else", "sweet", "I know. Me too. Come here."]]],
  ]);

  const line = (p, say, more = {}) => ({ who: 1, say, act: R.model(p).conf === "shy" ? "shy" : "talk", ...more });
  const ask = (p, [text, opts], reward) => [{ who: null, say: R.fill(text.split("{n}").join(p.obj.first), p), cam: "wide" }, { ask: "You...", reply: opts.map(([label, tone, say]) => ({ label, tone, run: () => { R.add(p, R.fits(p, tone) ? reward : 2); }, then: line(p, say, { face: "blush", hearts: 4 }) })) }];

  const scene0 = V.scene;
  V.scene = (p, plan) => {
    const s = scene0(p, plan), k = plan.place, start = [], first = s.beats.findIndex((b) => b.who === 1);
    if (ARRIVE[k] && first >= 0 && !plan.extra) s.beats[first] = { ...s.beats[first], say: R.pick(`more.arrive.${k}`, ARRIVE[k]) };
    if (plan.interrupted && WRONG[k]) { const i = s.beats.findIndex((b, x) => x > first && b.who === null); if (i >= 0) s.beats[i] = { ...s.beats[i], say: WRONG[k] }; return s; }
    if (plan.interrupted) return s;
    const at = { bg: s.beats[Math.max(0, first)].bg || s.bg, pose: "stand", music: "tender" };
    if (plan.extra === "surprise") { const x = SURPRISE[plan.surprise]; start.push({ who: null, say: x[3], cam: "wide", ...at }, line(p, x[4], { face: "blush", act: "jump" })); R.tried(p, `surprise:${plan.surprise}`); }
    if (plan.extra === "game") { start.push({ who: null, say: "Cards on the bed. Two dice. One rule: no lying.", cam: "wide", ...at }); T.mix(DARES).slice(0, 2).forEach((d) => start.push(...ask(p, d, 6))); R.tried(p, "dares"); }
    if (V.occasion(p, plan) === "makeup") start.push(...ask(p, roll(MAKEUP), 8).map((b, i) => (i ? b : { ...b, ...at })));
    /* water is for the kiss; the rest happens in a dry bed */
    if (["bath", "shower", "hottub"].includes(k)) { const wet = "love-bath", dry = k === "hottub" ? "love-suite" : V.PLACES.home[3](), i = s.beats.findIndex((b) => b.pose === "bed"); if (i >= 0) { s.beats.forEach((b, x) => { if (x >= i && b.bg === wet) b.bg = dry; }); s.beats.splice(i, 0, { who: null, say: roll(["Two towels, wet footprints all the way to the bedroom. Neither of you looks at the floor.", "Somebody slips. Somebody laughs. You arrive at the bed in a heap."]), cam: "wide", bg: dry, pose: "stand" }); if (s.lastBg === wet) s.lastBg = dry; } }
    if (start.length && first >= 0) s.beats.splice(first, plan.extra || V.occasion(p, plan) === "makeup" ? 1 : 0, ...start);
    /* halfway: they show what they like; guess right and it stays known */
    const kiss = s.beats.findIndex((b) => b.duo === "kiss"), want = X.like(p);
    if (!X.known(p) && kiss >= 0 && Math.random() < 0.75) {
      const others = T.mix(Object.keys(LIKES).filter((x) => x !== want)).slice(0, 2);
      s.beats.splice(kiss + 1, 0, { ask: `${p.obj.first} ${BL.text("looks at you, waiting. You try...")}`, reply: T.mix([want, ...others]).map((k2) => ({ label: { slow: "Slowly. Very slowly", play: "Tickling, then running away", lead: "\"Sit. Stay. Look at me\"", dream: "Saying everything you never said" }[k2], tone: { slow: "sweet", play: "tease", lead: "bold", dream: "honest" }[k2], run: () => { if (k2 === want) { R.model(p).wantKnown = true; R.add(p, 10); BL.remember(p, `You found out: they like it ${LIKES[want][0]}`); } else R.add(p, 1); }, then: line(p, k2 === want ? roll(LIKES[want][1]).replace(/^"|"$/g, "") : "Mm. Nice. Not quite. Keep looking.", { face: k2 === want ? "blush" : "", hearts: k2 === want ? 6 : 1 }) })) });
    } else if (X.known(p) && kiss >= 0) s.beats.splice(kiss + 1, 0, { who: null, say: `You know what ${p.obj.first} likes by now: ${LIKES[want][0]}.`, hearts: 4 }, line(p, roll(LIKES[want][1]).replace(/^"|"$/g, ""), { face: "blush", hearts: 5 }));
    return s;
  };
  const chance0 = V.chance;
  V.chance = (p, plan) => { const c = chance0(p, plan); return c && Math.max(0.02, Math.min(0.96, c + (plan.extra === "surprise" ? 0.18 : plan.extra === "game" ? 0.08 : 0) + (X.known(p) ? 0.06 : 0))); };
  const price0 = V.price; V.price = (plan) => price0(plan) + (plan.extra === "surprise" && plan.surprise ? localPrice(SURPRISE[plan.surprise][1]) - (plan.place === "suite" ? price0({ place: "suite" }) : 0) : 0);

  /* ---- the buttons: both go through the same question, and a no is a no ---- */
  X.start = async (p, plan) => {
    const go = async (safe) => {
      plan.safe = safe; const r = V.ask(p, plan);
      if (r.broke) return BL.closeup.reply({ ok: false, line: "Can we even afford that?", act: "nod" });
      if (!r.ok) { BL.closeup.reply({ ok: false, line: plan.extra === "surprise" ? "This is so sweet. I'm just so tired. Hold me instead?" : r.line || "Not tonight.", act: "nod", mood: "sad" }); return BL.closeup.ask("They said no.", [{ id: "respect", label: "That's okay", cls: "", fn: () => { S.mind(p).trust = T.cl(S.mind(p).trust + 4); p.obj.rel = T.cl(p.obj.rel + 1); BL.closeup.reply({ ok: true, line: "Thank you for not making it weird.", act: "nod", duo: "hug", mood: "happy" }); } }]); }
      const life = state.lifeId; BL.closeup.hide(); const morning = plan.interrupted || plan.left || !plan.morning ? null : V.morning(p); V.after(p, plan);
      if (BL.cinema.enabled()) await BL.cinema.play({ ...r.scene, choice: morning });
      if (state.lifeId !== life || state.dead) return; const now = BL.people.find(p.obj); const nx = BL.love.then; BL.love.then = null; if (nx && nx.obj === p.obj) { BL.closeup.close(); return nx.fn(); } now ? BL.closeup.open(now) : BL.closeup.close();
    };
    if (!V.babyPossible(p)) return go(true);
    BL.closeup.ask("Use protection?", [{ id: "safe", label: "Use protection", cls: "pink", fn: () => go(true) }, { id: "unsafe", label: p.kind === "lover" && p.obj.married ? "No, let's try for a baby" : "Don't use protection", cls: "pink", fn: () => go(false) }, { id: "back", label: "Back", cls: "", fn: () => BL.closeup.redraw() }]);
  };
  const near = (p) => V.can(p) && (p.kind === "lover" || (p.obj.intimate && ["friend", "ex"].includes(p.kind)));
  X.surprise = (p) => BL.closeup.ask("What do you prepare?", [...Object.entries(SURPRISE).filter(([k]) => !(R.old() && k === "key")).map(([k, x]) => ({ id: `sur-${k}`, label: x[0] + (x[1] ? ` (${usd(localPrice(x[1]))})` : ""), cls: "pink", off: localPrice(x[1]) > state.money, fn: () => X.start(p, { place: x[2], touches: [], outfit: k === "outfit" ? "dressy" : "casual", extra: "surprise", surprise: k }) })), { id: "back", label: "Back", cls: "", fn: () => BL.closeup.redraw() }]);
  BL.closeup.extend((p, tab) => (tab === "love" && near(p) ? [{ id: "surprise", label: "Surprise Them", cls: "pink", fn: () => X.surprise(p) }, { id: "dares", label: "Dares and Dice", cls: "pink", fn: () => X.start(p, { place: "home", touches: [], outfit: "casual", extra: "game" }) }] : []));
  BL.closeup.decorate((p) => (S.romantic(p) && p.obj.blLove && p.obj.blLove.wantKnown ? BL.el("p", "bl-likes", `${BL.text("In private")}: ${BL.text(LIKES[X.like(p)][0])}`) : null));
})();
