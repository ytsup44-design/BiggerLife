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
  const OUTFITS = { casual: ["Casual", null], dressy: ["Dressed up", { look: "smart" }], cozy: ["Soft and cozy", { look: "cozy" }] };

  V.can = (p) => S.romantic(p) && !BL.confined() && !(p.obj.jail && p.obj.jail.until > state.age) && !(p.obj.livesIn && p.obj.livesIn !== state.country);

  V.chance = (p, plan) => {
    const m = S.mind(p), l = R.model(p), rel = Number(p.obj.rel) || 0, t = BL.bonds.model(p).traits;
    if (!S.attracted(p)) return 0;
    let c = { spouse: 0.5, lover: 0.45, ex: 0.18, friend: 0.1, new: 0.3, coworker: 0.1, boss: 0.04, employee: 0.08 }[S.voice(p)];
    c += (rel - 50) / 130 + (l.spark - 40) / 190 + (m.trust - 50) / 300 - m.resentment / 110 + PLACES[plan.place][2];
    (plan.touches || []).forEach((k) => (c += TOUCHES[k][2] * (t.includes(TOUCHES[k][3]) || l.like.touch === k ? 2 : 1)));
    if (l.like.place === plan.place) c += 0.08;
    if (l.like.outfit === plan.outfit) c += 0.06;
    if (l.fwb || p.obj.blFun) c += 0.35;
    if (p.kind !== "lover") c += ((state.stats.Looks || 50) - 50) / 300;
    if (p.obj.married && p.kind !== "lover") c -= 0.35;
    if (["tired", "work", "exams"].includes(BL.bonds.circumstance(p))) c -= 0.12;
    if (p.obj.blNo === state.age) c -= 0.35;
    return Math.max(0.02, Math.min(0.96, c));
  };
  V.price = (plan) => (plan.free ? 0 : cost(PLACES[plan.place][1])) + (plan.touches || []).reduce((n, k) => n + cost(TOUCHES[k][1]), 0);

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

  /* One flirty line and a kiss, talk in bed, the blanket, and talk when it's over. Only dinner or drinks come with conversation first.
     Words are in bed-lines.js, sorted by how somebody flirts: teasing, bossy, needy or sweet. */
  const BED = (k) => (window.BL_BED_LINES || {})[k];
  V.style = (p) => {
    const shy = R.model(p).conf === "shy", x = Math.random();
    return shy ? (x < 0.4 ? "sweet" : x < 0.75 ? "needy" : x < 0.92 ? "tease" : "bossy") : x < 0.42 ? "tease" : x < 0.78 ? "bossy" : x < 0.92 ? "needy" : "sweet";
  };
  V.MOVES = { neck: ["Kiss their neck", "sweet"], whisper: ["Whisper what you want", "bold"], ontop: ["Pull them on top of you", "bold"], wait: ["Tease them and make them wait", "tease"] };
  V.scene = (p, plan) => {
    const v = S.voice(p), kind = V.occasion(p, plan), big = V.big(kind), l = R.model(p), o = p.obj, old = R.old(), place = PLACES[plan.place];
    const L = (key) => R.fill(R.pick(key), p), touches = plan.touches || [];
    /* words that only suit some couples and some places */
    const odd = (t) => (p.kind !== "lover" && /love you|my love|creaky|years|marr/i.test(t)) || (!["home", "theirs"].includes(plan.place) && /stair|hallway|neighbo|\bcat\b|roof|garden|street|key|chess|house/i.test(t)) || (!touches.includes("dinner") && /dinner|soup|guest/i.test(t)) || (!touches.includes("candles") && /candle/i.test(t));
    const B = (key) => { let t = ""; const own = BL.voices && BL.voices.bed(p, key); if (own && (BL.voices.sure || !odd(own))) return R.fill(own, p); for (let i = 0; i < 12; i++) { t = R.pick(`bed.${key}`, BED(key) || []); if (!odd(t)) break; } return R.fill(t, p); };
    /* someone you met out there has a home and words of their own */
    const W = BL.meet && o.blWho ? BL.meet.lines(p, plan) : null;
    const room = W && plan.place === "theirs" ? W.bg : place[3](), bed = !place[7] && !place[8];
    const wear = (OUTFITS[plan.outfit] || OUTFITS.casual)[1] || BL.plainOutfit(state.wardrobe);
    const me = { look: state.look, g: /^f/i.test(state.gender || "") ? "f" : "m", age: state.age, name: BL.text("You"), outfit: wear, seed: state.lifeId, x: 30 };
    const them = { look: o.look, g: p.g, age: p.age, name: o.first, seed: p.name, x: 70 };
    const glow = l.conf === "shy" ? "blush" : "laugh", soft = l.conf === "shy" ? "shy" : "talk";
    const line = (say, more = {}) => ({ who: 1, say, act: soft, ...more });
    const mine = (say, more = {}) => ({ who: 0, say, act: "talk", ...more });
    const tell = (say, more = {}) => ({ who: null, say, cam: "wide", ...more });
    const beats = [], put = (list, ...b) => list.push(...b.filter((x) => x && (x.reply || x.say || x.silent)));
    const add = (...b) => put(beats, ...b);
    const style = () => V.style(p);
    plan.morning = kind === "first" || p.kind === "new";

    /* dinner or drinks: the only place for a conversation first */
    if (touches.includes("dinner") || touches.includes("drinks")) add(tell(touches.includes("dinner") ? "Dinner first. Neither of you looks at the menu for long." : "One drink each. The good glasses.", { bg: "restaurant", pose: "table", music: "dinner" }), line(L(`voice.${l.conf}`), { act: "talk" }), R.reply(p, "compliment"));

    /* through the door: one line, one kiss */
    const mood = [touches.includes("candles") && "Candles everywhere.", touches.includes("music") && "Their song is playing.", touches.includes("flowers") && "Petals on the floor.", touches.includes("massage") && "Your hands find the knot in their shoulders first."].filter(Boolean).join(" ");
    const enter = kind === "makeup" || kind === "baby" || (kind === "anniversary" && Math.random() < 0.6) ? L(kind) : W && kind === "first" && W.home ? W.home : B(`arrive.${style()}`);
    add(line(enter, { bg: room, pose: "stand", music: "tender", air: place[5] || (Math.random() < 0.35 ? "rain" : ""), face: glow }));

    if (plan.interrupted) {
      add(tell(place[7] ? L("risky.caught") : old ? "Someone pounds on the front door. Your uncle, with a lost horse." : L("funny.phone"), { sound: place[7] ? "stall-door.mp3" : "" }), line("Ha! Okay. The universe says no. Come here, let's just laugh about it.", { act: "cheer", face: "laugh" }));
      return { key: "makelove", title: BL.text("Bad timing"), bg: beats[0].bg, pose: beats[0].pose, near: "in", cast: [me, them], beats, lastBg: room };
    }
    add(tell(`${mood} You kiss ${o.first}. The rest of the room goes away.`.trim(), { duo: "kiss", hearts: 7, sound: "a16_sndHarp.wav" }));

    /* the three things you decide: who's in charge, where, and later what you whisper. They remember all of it */
    const TK = !old && p.age >= 18 && state.age >= 18 ? BL.bed : null;
    if (TK) {
      const mem = TK.memory(p); if (mem) add(line(R.fill(mem, p), { act: "nod", face: glow }));
      add({ ask: "Who's in charge tonight?", reply: TK.LEAD.map(([k, label, tone, said]) => ({ label, tone, run: () => { R.add(p, R.fits(p, tone) ? 5 : 2); TK.keep(p, { lead: k }); }, then: line(R.fill(TK.pick(`lead.${k}`, said), p), { act: "nod", face: glow, hearts: 3 }) })) });
      if (["home", "theirs", "suite"].includes(plan.place)) { const other = ["wall", "shower", "kitchen", ...(plan.place === "suite" ? [] : ["car"])].sort(() => Math.random() - 0.5).slice(0, 2); add({ ask: "Where?", reply: ["bed", ...other].map((k) => { const [label, tell2, said] = TK.WHERE[k]; return { label, tone: k === "bed" ? "sweet" : "bold", run: () => { R.add(p, 3); TK.keep(p, { place: k }); }, then: [tell(R.fill(TK.pick(`where.${k}`, tell2), p), { hearts: 5, ...(TK.BG[k] ? { bg: TK.BG[k], pose: "stand" } : {}) }), line(R.fill(TK.pick(`wsay.${k}`, said), p), { act: "nod", face: glow, hearts: 4 }), ...(k === "bed" ? [] : [line(TK.during(p) || B(`during.${style()}`), { hearts: 7 }), tell("Much later, you do make it to the bed.", { bg: room, pose: "bed" })])] }; }) }); }
    }

    /* in bed, before */
    const lie = bed ? { bg: room, pose: "bed" } : {};
    add(line((W && kind === "first" && W.room) || B(`talk.${style()}`), { ...lie, act: "nod", face: glow }));
    add(mine(B(`you.${style()}`), { face: "blush" }));
    add(line(big ? B("sure") : B(`talk.${style()}`), { act: "nod", face: "blush" }));
    add({ ask: big ? "Your move." : "You...", reply: Object.entries(V.MOVES).map(([k, [label, tone]]) => ({ label, tone, run: () => { R.add(p, R.fits(p, tone) ? 5 : 2); R.tried(p, `move:${k}`); }, then: [tell(B(`${k}.do`), { hearts: 3 }), line(B(`${k}.say`), { act: "nod", face: glow, hearts: 3 })] })) });

    /* during: a moving blanket, hearts, and what they say */
    const on = bed ? { under: true } : plan.place === "office" ? { bg: "door", hide: true } : place[8] ? { hide: false, duo: "kiss" } : { hide: true };
    const during = (n, more = {}) => {
      const list = [];
      put(list, tell(bed ? B("narrate") : L(old ? "hint.old" : "hint.modern"), { ...on, hearts: 6, ...more }));
      for (let i = 0; i < n; i++) put(list, line(B(`during.${style()}`), { hearts: 5 }));
      return list;
    };
    add(...during(big ? 2 : 1));
    if (TK) { const w = ["sweet", "bold", "filthy"].map((k) => [k, TK.pick(`whisper.${k}`, TK.SAY[k])]); add({ ask: "You put your mouth to their ear.", reply: w.map(([k, [label, them2]]) => ({ label, tone: k === "sweet" ? "sweet" : "bold", run: () => { R.add(p, k === "filthy" ? 6 : 4); TK.keep(p, { said: k }); }, then: line(R.fill(them2, p), { hearts: 8, face: "blush" }) })) }); }
    add({ ask: "Do you...", reply: [["slow", "Slow it right down", "sweet"], ["tease", "Tease them. Stop. Start again", "tease"], ["lead", TK ? "Faster" : "Take the lead", "bold"]].map(([k, label, tone]) => ({ label, tone, run: () => { if (TK) TK.keep(p, { pace: k === "lead" ? "fast" : k }); const n = R.fits(p, tone); R.add(p, n ? 5 : 2); o.rel = cl(o.rel + (n ? 1 : 0)); }, then: line(B(`${k}.say`), { hearts: 6 }) })) });
    add(line(B(`during.${style()}`), { hearts: 8 }), Math.random() < 0.6 && tell(B("narrate"), { hearts: 9 }));
    if (Math.random() < 0.1) add(line(L(old ? "funny.giggles" : `funny.${R.pick("funny", ["giggles", "phone"])}`), { act: "cheer", face: "laugh" }));

    /* after */
    const off = bed ? { under: false, bg: room, pose: "bed" } : { hide: false, bg: room };
    add(tell(bed ? "You both fall back onto the pillows." : "You fix your clothes and try to look normal. It isn't working.", { ...off, hearts: 3 }), line(B("breath"), { act: "cheer", face: "laugh" }));
    if (place[7]) add(line(L("risky.thrill"), { act: "cheer", face: "laugh" }));
    if (big || Math.random() < 0.5) {
      const r = [0, 1, 2].map(() => R.pick("bed.rate", BED("rate") || [])).filter((x, i, a) => x && a.indexOf(x) === i);
      if (r.length) add({ ask: `"So?" ${o.first} asks. You say...`, reply: r.map((x) => ({ label: R.fill(x.you, p), tone: "tease", then: line(R.fill(x.them, p), { act: "cheer", face: "laugh" }) })) });
    }
    if (TK) TK.done(p);
    add(line(B("cuddle"), { act: "nod", face: "blush" }));
    if (big && p.kind === "lover" && !o.blSaidLove && o.rel >= 75 && kind !== "makeup") add(line(L("sweet.ily"), { act: "nod", face: "blush", hearts: 4, run: () => { o.blSaidLove = true; BL.remember(p, "They said \"I love you\""); } }), R.reply(p, "iloveyou"));

    /* what follows depends on whether anybody still has the energy */
    const gone = plan.morning && ["new", "ex", "friend"].includes(p.kind) && Math.random() < 0.16;
    plan.left = gone;
    const rest = () => {
      if (bed) add(line(B("sleep"), { under: false, pose: "bed", act: "nod", face: "sleepy" }), plan.morning && tell("...", { fade: true }));
      if (!plan.morning) return;
      if (gone) return add(tell("Morning. The other side of the bed is empty. There's a note.", { bg: "morning", pose: "stand", hide: true, air: "" }), tell(`"${L("note")}"`, { hide: true }));
      add(tell("Morning. Light on the wall, the smell of coffee.", { bg: "morning", pose: "stand" }), line((W && W.morning) || L(old ? "old.morning" : `morning.${v}`), { act: v === "boss" || v === "employee" ? "nod" : soft }));
      if (W && W.surprise) add(tell(W.surprise[0]), line(W.surprise[1], { act: "cheer", face: "laugh" }));
    };
    const more = () => { plan.twice = true; add(...during(1), line(B("second"), { hearts: 9 }), tell("This time nobody says anything for a while. You're both too busy grinning.", { under: false, ...(bed ? { pose: "bed" } : {}) })); rest(); };
    if (!bed) rest();
    else if (Math.random() < 0.45) add(line(B("again.ask"), { act: "nod", face: glow }), { ask: "Again?", reply: [
      { label: "Come here", tone: "bold", run: more }, { label: "Give me five minutes", tone: "tease", run: more, then: line("Four. I'm counting.", { act: "nod", face: "laugh" }) }, { label: "Sleep. I'm finished", tone: "honest", run: rest, then: line("Ha. Fine. I win, then.", { act: "nod", face: "laugh" }) }] });
    else add({ ask: "The lamp is still on.", reply: [
      { label: "\"Again?\"", tone: "bold", run: () => { const yes = Math.random() < 0.35 + l.spark / 200; add(line(B(yes ? "again.yes" : "again.no"), { act: "nod", face: yes ? glow : "sleepy" })); yes ? more() : rest(); } },
      { label: "Hold them until they sleep", tone: "sweet", run: () => { S.mind(p).trust = cl(S.mind(p).trust + 2); rest(); } }] });
    return { key: "makelove", title: BL.text({ makeup: "Making up", first: "The first night", baby: "Maybe a baby", anniversary: "Our night", again: "A night together" }[kind]), bg: beats[0].bg, pose: beats[0].pose, near: "in", cast: [me, them], beats, lastBg: plan.morning ? "morning" : room };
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
    else if (v === "new") options.push({ label: "Ask to see them again", say: o.rel >= 50 ? "I hoped you'd ask. Yes." : "It was lovely. Let's leave it lovely.", act: o.rel >= 50 ? "jump" : "nod", run: () => o.rel >= 50 && S.keep(p) }, { label: "Keep it casual", say: R.model(p).style === "casual" || p.obj.blFun ? "Deal. Here's my number. No good-morning poems." : "I'm not built for casual. But I'm glad I met you.", act: "nod", run: () => { if ((R.model(p).style === "casual" || p.obj.blFun) && BL.meet) { const now = BL.meet.keep(p); R.model(now).fwb = true; BL.remember(now, "You agreed to keep it casual"); } } }, { label: "Slip out quietly", say: "...Hello? Typical.", act: "no", mood: "sad", run: gain(p, -20) });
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
    if (state.lovers.includes(o)) return;
    /* married to somebody else does not make them your husband or wife */
    if (o.married) { o.married = false; o.blTaken = true; }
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
  /* short: you decide who leads, your move and what you whisper. The other questions go, and the talk between is thinned */
  const KEEP = /^(Who's in charge|Your move|You\.\.\.|You put your mouth|Nobody's breathing|It's up to you)|is looking at you\. Waiting/;
  V.short = (sc, plan) => {
    if (plan.interrupted || !sc || !sc.beats) return sc;
    const out = []; let run = [];
    const flush = (end) => {
      const must = new Set([run[0], ...(end ? run.slice(-2) : [])]), extra = run.filter((b) => !must.has(b));
      if (extra.length) must.add(extra[Math.floor(Math.random() * extra.length)]);
      out.push(...run.filter((b) => must.has(b) || b.run || b.fade)); run = [];
    };
    sc.beats.forEach((b) => { if (!b.ask) run.push(b); else if (KEEP.test(b.ask)) { flush(); out.push(b); } });
    flush(true);
    return { ...sc, beats: out };
  };
  V.ask = (p, plan) => {
    if (!V.can(p)) return { ok: false };
    const o = p.obj, m = S.mind(p), price = V.price(plan);
    if (price > state.money) return { ok: false, broke: true };
    if (price) state.money -= price;
    if (!plan.theirIdea && !plan.sure && Math.random() >= V.chance(p, plan)) {
      o.blNo = state.age;
      if (p.kind === "work") { m.resentment = cl(m.resentment + 10); S.gossip(p, 0.35); }
      renderStats();
      return { ok: false, line: R.fill(R.pick(`no.${S.voice(p)}`), p) };
    }
    V.fate(plan);
    return { ok: true, scene: V.short(V.scene(p, plan), plan) };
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
  V.open = (p, theirIdea = false, quick = false) => {
    const last = state.blBed || {};
    const plan = { place: "home", touches: [...(last.touches || [])], outfit: last.outfit || "casual", safe: last.safe !== false, theirIdea };
    const price = (n) => (cost(n) ? ` (${usd(cost(n))})` : "");
    const back = (fn) => ({ id: "back", label: "Back", cls: "", fn: fn || (() => BL.closeup.redraw()) });
    const loves = (k) => (R.model(p).known.includes(k) ? " ♥" : "");
    const open = () => Object.entries(PLACES).filter(([k, x]) => !(k === "theirs" && (S.voice(p) === "spouse" || R.model(p).home)) && (!x[6] || x[6]()));
    const place = ([k, x]) => ({ id: `place-${k}`, label: x[0] + price(x[1]) + loves(k), off: cost(x[1]) > state.money, half: true, fn: () => { plan.place = k; quick || !plan.change ? ready() : dress(); } });
    const ready = () => (V.babyPossible(p) && !(state.blBed && "safe" in state.blBed && !plan.change) ? careful() : go());
    /* four that fit: what they like, home, theirs, somewhere risky, then whatever else */
    const four = () => {
      const all = open(), pick = [], add = (x) => x && pick.length < 4 && !pick.includes(x) && pick.push(x), has = (k) => all.find((x) => x[0] === k);
      R.model(p).known.forEach((k) => add(has(k))); add(has("home")); add(has("theirs"));
      const risky = all.filter((x) => x[1][7]); add(risky[Math.floor(Math.random() * risky.length)]);
      [...all].sort(() => Math.random() - 0.5).forEach(add);
      return pick;
    };
    const where = (every) => BL.closeup.ask("Where?", [
      ...(every === true ? open() : four()).map(place),
      ...(every === true ? [] : [{ id: "place-more", label: "Somewhere else...", cls: "", fn: () => where(true) }, { id: "setup", label: "Change clothes, mood or protection", cls: "", fn: () => { plan.change = true; dress(); } }]),
      quick ? { id: "back", label: "Say good night instead", cls: "", fn: () => { p.obj.rel = cl(p.obj.rel + 2); BL.closeup.reply({ ok: true, line: "Good night, then. Get home safe.", act: "wave", mood: "happy" }); } } : back()]);
    const dress = () => BL.closeup.ask("What do you wear?", [...Object.entries(OUTFITS).map(([k, [label]]) => ({ id: `outfit-${k}`, label: label + loves(k), fn: () => { plan.outfit = k; mood(); } })), back(where)]);
    const mood = () => BL.closeup.ask("Set the mood. Pick up to two.", [
      { id: "ask", label: V.babyPossible(p) ? "Next" : theirIdea ? "Ready" : `Ask ${p.obj.first}`, cls: "pink", fn: () => ready() },
      ...Object.entries(TOUCHES).map(([k, [label, c]]) => ({ id: `touch-${k}`, label: label + price(c) + loves(k), half: true, cls: plan.touches.includes(k) ? "picked" : "", fn: () => { plan.touches = plan.touches.includes(k) ? plan.touches.filter((x) => x !== k) : [...plan.touches, k].slice(-2); mood(); } })), back(dress)]);
    const careful = () => BL.closeup.ask("Use protection?", [
      { id: "safe", label: "Use protection", cls: "pink", fn: () => { plan.safe = true; go(); } },
      { id: "unsafe", label: p.kind === "lover" && p.obj.married ? "No, let's try for a baby" : "Don't use protection", cls: "pink", fn: () => { plan.safe = false; go(); } }, back(quick ? where : mood)]);
    const go = async () => {
      while (plan.touches.length && V.price(plan) > state.money) plan.touches.pop();
      state.blBed = { outfit: plan.outfit, touches: plan.touches, safe: plan.safe };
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
      const morning = plan.interrupted || plan.left || !plan.morning ? null : V.morning(p);
      V.after(p, plan);
      if (BL.cinema.enabled()) await BL.cinema.play({ ...r.scene, choice: morning });
      if (state.lifeId !== life || state.dead) return;
      const now = BL.people.find(p.obj);
      const nx = BL.love.then; BL.love.then = null; if (nx && nx.obj === p.obj) { BL.closeup.close(); return nx.fn(); } now ? BL.closeup.open(now) : BL.closeup.close();
    };
    /* some people have a usual place (usual.js): no question, the door just shuts */
    const u = V.usual && V.usual(p);
    if (u) { plan.place = u.place; plan.sure = u.sure; plan.free = u.free; ready(); } else where();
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
