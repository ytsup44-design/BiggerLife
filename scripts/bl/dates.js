/* BiggerLife dates: pick a place, play the evening, decide how it ends. Adults only. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social, R = BL && BL.romance;
  if (!S || !R || !BL.cinema) return;
  const D = (BL.dates = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const cost = (n) => (n ? localPrice(n) : 0);
  /* o(label, tone, what they answer) */
  const o = (label, tone, say) => ({ label, tone, say });
  const V = (D.VENUES = {
    dinner: { label: "Candlelit Dinner", type: "classic", cost: 90, bg: "restaurant", pose: "table", music: "dinner", era: 1, open: "The waiter lights the candle and vanishes like a ghost.", moments: [
      ["The menu is entirely in French.", [o("Order with great confidence", "bold", "You ordered us two spoons and an apology."), o("Admit you're lost", "honest", "Thank goodness. I was about to order the chair."), o("Let them choose for you", "sweet", "Dangerous. I'm getting you the snails.")]],
      ["One dessert left. Two forks arrive.", [o("Give them the last bite", "sweet", "You just won the evening."), o("Fight for the last bite", "tease", "En garde! ...Ow. Fine. Yours."), o("Feed them the first bite", "bold", "Smooth. Very smooth. More.")]]] },
    movie: { label: "The Movies", type: "classic", cost: 30, bg: "cinema", pose: "sofa", music: "", open: "The lights go down. The popcorn is already half gone.", moments: [
      ["The scary part is coming.", [o("Offer your hand", "sweet", "I'm not scared. I'm keeping your hand warm."), o("Whisper a spoiler", "tease", "I will never forgive you. Tell me the rest."), o("Admit you're scared too", "honest", "Good. Then we can both hide.")]],
      ["The credits roll. Nobody moves.", [o("Ask what they thought", "honest", "I missed the ending. I was looking at you."), o("Act out the final scene", "bold", "People are clapping! Bow! Bow!"), o("Claim you never cried", "tease", "Your sleeve is soaked.")]]] },
    picnic: { label: "Picnic in the Park", type: "classic", cost: 15, bg: "park", music: "playful", era: 1, open: "A blanket, a basket, and one very interested duck.", moments: [
      ["The duck steals your sandwich.", [o("Chase the duck", "bold", "You lost to a duck! I've never liked you more."), o("Share theirs instead", "sweet", "Half each. That's how it starts, you know."), o("Name the duck", "tease", "Gerald. Obviously he's a Gerald.")]],
      ["You lie back and look at the clouds.", [o("Point out a heart", "sweet", "That's a potato. But I'll allow it."), o("Ask what they dream about", "honest", "A little house. A loud kitchen. Someone in it."), o("Fall asleep on purpose", "tease", "You're smiling. Sleeping people don't smile.")]]] },
    stars: { label: "Stargazing", type: "classic", cost: 0, bg: "stars", music: "tender", era: 1, open: "No lights for miles. The sky looks unreal.", moments: [
      ["A shooting star crosses the sky.", [o("Make a wish out loud", "honest", "You can't say it! ...I wished the same thing."), o("Wish in secret", "sweet", "Your face just told me everything."), o("Claim you arranged it", "bold", "Do another one, then.")]],
      ["It gets cold.", [o("Share the blanket", "sweet", "Closer. The blanket is small. That's my story."), o("Complain dramatically", "tease", "Poor thing. Come here."), o("Say you never want to leave", "honest", "Then let's be late for everything tomorrow.")]]] },
    bowling: { label: "Bowling and Arcade", type: "active", cost: 35, bg: "arcade", music: "playful", open: "Neon, rented shoes, and something to prove.", moments: [
      ["They're winning by a lot.", [o("Accuse them of cheating", "tease", "It's called talent. Look it up."), o("Ask them to teach you", "sweet", "Stand here. Like this. ...This is not about bowling."), o("Bet a kiss on the last throw", "bold", "Deal. I'm suddenly very bad at this.")]],
      ["The claw machine has one last teddy bear.", [o("Win it for them", "bold", "Eleven tries! He's hideous. I love him."), o("Let them win it for you", "sweet", "Here. His name is your problem now."), o("Admit you're terrible at it", "honest", "Me too. Let's be terrible together.")]]] },
    hike: { label: "A Long Hike", type: "active", cost: 0, bg: "park", pose: "walk", music: "", era: 1, open: "The sign says two hours. The sign is lying.", moments: [
      ["You are clearly lost.", [o("Pretend you planned this", "tease", "This is the third time we've met this tree."), o("Say you're lost", "honest", "Lost with you is fine. Hungry with you is not."), o("Pick a path and march", "bold", "Lead on, fearless explorer.")]],
      ["The view from the top is worth it.", [o("Take their hand", "sweet", "My legs hurt. My heart's fine."), o("Shout their name", "bold", "The whole valley knows me now!"), o("Collapse on the ground", "tease", "Move over. I'm collapsing too.")]]] },
    skating: { label: "Ice Skating", type: "active", cost: 25, bg: "rink", music: "playful", era: 1, open: "Lights on strings, music in the cold air, and very little balance.", moments: [
      ["They wobble badly.", [o("Catch them", "sweet", "I'd like to fall again, please."), o("Fall together", "tease", "We took out a whole family!"), o("Show off with a spin", "bold", "Okay, where did THAT come from?")]],
      ["You stop for hot chocolate.", [o("Wipe the cream off their nose", "sweet", "How long was that there?!"), o("Say nothing about the cream", "tease", "Why are you grinning? What? WHAT?"), o("Tell them you're happy", "honest", "Me too. It's a bit scary.")]]] },
    boat: { label: "Sunset Cruise", type: "luxury", cost: 600, bg: "love-yacht", music: "dinner", air: "waves", era: 1, open: "The harbor lights get smaller. The band only knows slow songs.", moments: [
      ["The band starts to play.", [o("Ask for a dance", "bold", "I thought you'd never ask."), o("Sway where you stand", "sweet", "This counts. This definitely counts."), o("Say you can't dance", "honest", "Neither can I. Stand on my feet.")]],
      ["A dolphin jumps beside the boat.", [o("Scream with joy", "honest", "You're louder than the engine!"), o("Say you ordered it", "tease", "Tip him well."), o("Look at them, not the dolphin", "sweet", "You're missing the... oh. Hi.")]]] },
    paris: { label: "One Night in Paris", type: "luxury", cost: 4000, bg: "paris", pose: "walk", music: "tender", open: "This morning you were at home. Now there's a tower.", moments: [
      ["A street painter wants to draw you both.", [o("Pose nobly", "tease", "He gave you two chins. It's art."), o("Look at them the whole time", "sweet", "The painter said we look married."), o("Buy the painting whatever it costs", "bold", "It's awful. Hang it over the bed.")]],
      ["Midnight. The tower starts to sparkle.", [o("Say something true", "honest", "Say it again when we're old."), o("Kiss their hand", "bold", "Who are you, and where's my date?"), o("Whisper 'très bien'", "tease", "Your accent is a crime. Don't stop.")]]] },
    opera: { label: "Night at the Opera", type: "luxury", cost: 500, bg: "opera", music: "dinner", era: 1, open: "Velvet seats, tiny binoculars, and a very loud death scene.", moments: [
      ["She has been dying for ten minutes.", [o("Whisper a bet on when she'll stop", "tease", "I've got money on act four."), o("Hold their hand", "sweet", "Shh. I'm crying. Don't look."), o("Admit you don't understand it", "honest", "He loves her, she's ill, everyone sings. Done.")]],
      ["Champagne in the interval.", [o("Toast to them", "sweet", "To us. And to comfortable shoes later."), o("Pretend to be royalty", "bold", "Your Highness, you've spilled on your crown."), o("Say you'd be happy anywhere with them", "honest", "Even a parking lot? Good answer.")]]] },
  });
  const CHAT = [
    ["\"What were you like before I knew you?\"", [o("Worse hair, bigger dreams", "tease", "I need photos. All of them."), o("Lonelier than I showed", "honest", "I wish I'd found you sooner."), o("Waiting for this, I think", "sweet", "That's not fair. Now I have to be charming too.")]],
    ["\"Tell me something nobody at your work knows.\"", [o("I sing in the car. Loudly", "tease", "Song. Now. I'm waiting."), o("I'm scared of getting it all wrong", "honest", "Everyone is. You just said it out loud."), o("I tell everyone about you", "sweet", "What do you tell them? Be specific.")]],
    ["\"If we robbed a bakery, what's your job?\"", [o("The brains", "bold", "So I'm the muscle? In these shoes?"), o("I'd eat the evidence", "tease", "We'd be caught in four minutes. Worth it."), o("I'd take the blame for you", "sweet", "That's the most romantic crime I've heard of.")]],
    ["\"What do you want your life to look like in ten years?\"", [o("Quiet, warm and full of people", "sweet", "Save me a chair."), o("I honestly don't know", "honest", "Good. We can be surprised."), o("Ridiculously big", "bold", "I'll bring the confetti.")]],
    ["\"Do you believe people can change?\"", [o("I did", "honest", "I'd like to hear that story."), o("Only their socks", "tease", "Deep. Truly deep."), o("With the right person near", "sweet", "Careful. I'll believe you.")]],
    ["\"What's the bravest thing you've ever done?\"", [o("Asking you out", "sweet", "And look. You survived."), o("Ate at that place on the corner", "tease", "You have a medal coming."), o("Walked away when I had to", "honest", "That is brave. Really.")]],
    ["\"Ask me anything. One question.\"", [o("What makes you feel safe?", "honest", "Someone who stays when it's boring."), o("Do you like me?", "bold", "I'm on my best behavior, aren't I?"), o("Pineapple on pizza?", "tease", "We were doing so well.")]],
    ["They go quiet and look at you.", [o("Smile back", "sweet", "I was only checking if you're real."), o("\"Is there food on my face?\"", "tease", "Yes. Has been for an hour."), o("\"What are you thinking?\"", "honest", "That I nearly stayed home tonight.")]],
  ];
  const DISASTER = [
    ["The waiter arrives. It's your ex.", [o("Introduce everyone politely", "honest", "That was graceful. And horrifying."), o("Hide behind the menu", "tease", "It's upside down, dear."), o("Leave a huge tip and run", "bold", "RUN! My coat! Leave the coat!")], "modern"],
    ["Something you ate begins to disagree with you. Loudly.", [o("Tell the truth", "honest", "Oh no. Me too. Where's the door?"), o("Blame the chair", "tease", "That chair needs a doctor."), o("Suffer in noble silence", "bold", "You're green. You're actually green.")]],
    ["It starts to pour. No umbrella.", [o("Dance in it", "bold", "We're going to be so ill! Spin me again!"), o("Cover them with your coat", "sweet", "Now you're soaked. You lovely idiot."), o("Swear at the sky", "tease", "The sky heard you. It got worse.")]],
    ["You call them by the wrong name.", [o("Apologize at once", "honest", "I'm letting that go. Once."), o("Insist it's a nickname", "tease", "It's a nickname for a completely different person."), o("Say every name you know", "bold", "Stop! Stop, I'm crying!")]],
    ["Your wallet is at home.", [o("Confess", "honest", "Honest and poor. My type."), o("Offer to wash dishes", "bold", "I'll dry. This is the best date ever."), o("Wink at the owner", "tease", "He's not blinking.")]],
    ["A small child sits down at your table and stays.", [o("Offer them a chair", "sweet", "I think we have a son now."), o("Ask for relationship advice", "tease", "He says you should buy me a horse."), o("Look for the parents", "honest", "You're good with kids. Noted.")]],
  ];
  D.can = (p) => S.romantic(p) && S.attracted(p) && !BL.confined() && !(p.obj.jail && p.obj.jail.until > state.age) && !(p.obj.livesIn && p.obj.livesIn !== state.country) && (p.kind !== "work" || R.stage(p) >= 1);
  D.list = () => Object.keys(V).filter((k) => !R.old() || V[k].era);

  D.accepts = (p, k) => {
    const rel = Number(p.obj.rel) || 0, m = R.model(p);
    return Math.max(0.05, Math.min(0.97, { lover: 0.8, new: 0.6, ex: 0.3, friend: 0.35, work: 0.3 }[p.kind] + (rel - 50) / 140 + (m.spark - 30) / 250 - S.mind(p).resentment / 130 + (m.like.date === V[k].type ? 0.1 : 0)));
  };
  D.scene = (p, k, score) => {
    const v = V[k], m = R.model(p);
    const me = { look: state.look, g: /^f/i.test(state.gender || "") ? "f" : "m", age: state.age, name: BL.text("You"), outfit: BL.plainOutfit(state.wardrobe), seed: state.lifeId, x: 30 };
    const them = { look: p.obj.look, g: p.g, age: p.age, name: p.obj.first, seed: p.name, x: 70 };
    const ask = ([text, options]) => {
      const quote = /^"/.test(text);
      return [quote ? { who: 1, say: text.replace(/^"|"$/g, ""), act: "talk" } : { who: null, say: text, cam: "wide" }, { ask: quote ? "You answer..." : "What do you do?", reply: options.map((x) => { const n = R.fits(p, x.tone); return { label: x.label, tone: x.tone, run: () => { score.n += n; R.add(p, n); if (x.tone === "honest") S.mind(p).trust = cl(S.mind(p).trust + 1); }, then: { who: 1, say: x.say, act: n ? (m.conf === "shy" ? "shy" : "cheer") : "nod", face: n === 2 ? (m.conf === "shy" ? "blush" : "laugh") : "" } }; }) }];
    };
    const talk = () => R.pick("date.chat", CHAT);
    const bad = R.old() ? DISASTER.filter((d) => d[2] !== "modern") : DISASTER;
    score.disaster = Math.random() < 0.18;
    const beats = [{ who: null, say: v.open, cam: "wide" }, ...ask(v.moments[0]), ...ask(talk()), ...(score.disaster ? ask(R.pick("date.disaster", bad)) : []), ...ask(v.moments[1])];
    return { key: "date", title: BL.text(v.label), bg: v.bg, near: v.pose === "table" || /love|opera|cinema|arcade|restaurant/.test(v.bg) ? "in" : "out", pose: v.pose || "stand", music: v.music, air: v.air, cast: [me, them], beats };
  };
  D.finish = (p, k, score) => {
    const ob = p.obj, m = R.model(p), v = V[k], good = score.n >= 4 || (score.disaster && score.n >= 3), fresh = R.tried(p, `date:${k}`);
    ob.seenAt = state.age;
    if (R.learn(p, v.type)) R.add(p, 5);
    R.add(p, good ? 10 : score.n >= 2 ? 4 : -4);
    ob.rel = cl((Number(ob.rel) || 0) + (good ? 7 : score.n >= 2 ? 3 : -3));
    fx({ Happiness: good ? 5 : 2 }, "");
    BL.remember(p, score.disaster ? "The date where everything went wrong" : `${v.label}${fresh ? ", for the first time" : ""}`);
    say(`I took ${esc(p.name)} on a date: ${v.label.toLowerCase()}.`);
    if (p.kind !== "lover") S.cheat(p);
    renderStats();
    return good;
  };
  D.ending = (p, score) => {
    const nice = () => score.n >= 3, options = [
      { label: "Hug goodnight", say: "Text me when you're home. Or knock on my window.", act: "shy", run: () => { p.obj.rel = cl(p.obj.rel + 2); } },
      { label: "Kiss them goodnight", get say() { return nice() || p.kind === "lover" ? "...Okay. Now I really can't sleep." : "Oh! Um. Slower, maybe?"; }, act: "shy", run: () => { if (nice() || p.kind === "lover") { R.model(p).kissed = true; R.add(p, 5); S.cheat(p); } else { p.obj.rel = cl(p.obj.rel - 3); } } },
      { label: "Walk them home and talk", say: "We passed my door twice. I didn't say anything.", act: "talk", run: () => { S.mind(p).trust = cl(S.mind(p).trust + 4); } },
    ];
    if (p.kind === "new") options.push({ label: "Ask for a second date", get say() { return nice() ? "I was going to ask you. Yes." : "You're nice. I don't think so, though."; }, act: "nod", run: () => nice() && S.keep(p) });
    else if (p.kind === "friend" && R.stage(p) >= 1) options.push({ label: "Ask to be together", get say() { return nice() && p.obj.rel >= 55 ? "I thought you'd never say it. Yes." : "Not yet. But don't stop asking me out."; }, act: "shy", run: () => { if (nice() && p.obj.rel >= 55) { if (state.lovers.length) S.cheat(p, true); else BL.love.promote(p); } } });
    else if (BL.love && BL.love.can(p) && (p.kind === "lover" || p.obj.intimate)) options.push({ label: "Ask if they want to stay over", say: "I packed a toothbrush. Just in case.", act: "cheer", run: () => (score.stay = true) });
    if (R.old()) options[0].say = "Write to me when you're home. Or knock on my window.";
    return { ask: "How does the evening end?", options };
  };
  D.go = async (p, k) => {
    const v = V[k], price = cost(v.cost), ob = p.obj;
    const n = ob.blDates && ob.blDates.age === state.age ? ob.blDates.n : 0;
    if (n >= 3) return BL.closeup.reply({ ok: false, line: "I need a quiet week! Soon, okay?", act: "nod" });
    if (Math.random() >= D.accepts(p, k)) { ob.blDates = { age: state.age, n: n + 1 }; return BL.closeup.reply({ ok: false, line: R.pick("date.no", ["I can't this time. Ask me again?", "That's sweet, but no.", "I'm not up for going out right now.", "Let me think about it. ...No. But thank you."]), act: "nod" }); }
    state.money -= price;
    ob.blDates = { age: state.age, n: n + 1 };
    const score = { n: 0 }, life = state.lifeId;
    BL.closeup.hide();
    if (BL.cinema.enabled()) await BL.cinema.play({ ...D.scene(p, k, score), choice: D.ending(p, score) });
    else score.n = Math.floor(Math.random() * 6);
    if (state.lifeId !== life || state.dead) return;
    const good = D.finish(p, k, score);
    const now = BL.people.find(ob);
    if (!now) return BL.closeup.close();
    BL.closeup.open(now);
    if (score.stay) BL.love.open(now, good);
  };
  D.open = (p) => {
    const m = R.model(p), kinds = [["classic", "Classic"], ["active", "Active"], ["luxury", "Luxury"]].filter(([t]) => D.list().some((k) => V[k].type === t));
    const back = (fn) => ({ id: "back", label: "Back", cls: "", fn });
    BL.closeup.ask("What kind of date?", [...kinds.map(([t, label]) => ({ id: `kind-${t}`, label: label + (m.known.includes(t) ? " ♥" : ""), cls: "pink", fn: () => BL.closeup.ask("Where to?", [...D.list().filter((k) => V[k].type === t).map((k) => ({ id: `date-${k}`, label: V[k].label + (V[k].cost ? ` (${usd(cost(V[k].cost))})` : ""), off: cost(V[k].cost) > state.money, cls: "pink", fn: () => D.go(p, k) })), back(() => D.open(p))]) })), back(() => BL.closeup.redraw())]);
  };
  BL.closeup.extend((p, tab) => (tab === "love" && D.can(p) ? [{ id: "plandate", label: "Plan a Date", cls: "pink", fn: () => D.open(p) }] : []));
})();
