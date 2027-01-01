/* BiggerLife: some people have a usual place, and there's no question about where (the physio's room, the professor's office...). Somebody who's married is different:
   harder to win over, and a night with them has a ring, a phone and a clock in it. Also nights abroad, and somebody from another country at your place.
   Plugs into love.js (V.usual, V.note), flirting, travel.js (V.nightThere) and the story screens. Grown-ups only; the door shuts. Test link only (?newlook=1).
   On a person: blHap how the marriage is, blRegN nights at the usual place, blThink/blCold/blTold after a no, blSec secrets told. */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, V = BL && BL.love, R = BL && BL.romance, S = BL && BL.social, F = BL && BL.flirt;
  let on = false; try { on = sessionStorage.getItem("blNewLook") === "1"; } catch {}
  if (!on || !T || !V || !R || !S || !BL.closeup) return;
  const U = (BL.usual = {}), { roll, cl, hash } = T, P = Math.random;
  const grown = () => typeof state !== "undefined" && !!state.lifeId && !state.dead && state.age >= 18 && !BL.confined();
  const list = (f) => (grown() ? BL.people.list().filter((p) => !p.obj.dead && p.age >= 18 && S.romantic(p) && !p.obj.blCousin && f(p)) : []);
  const get = (o) => BL.people.find(o) || T.person(o);
  const put = (t, p) => String(t || "").split("{n}").join(p.obj.first).split("{s}").join(p.g === "f" ? "husband" : "wife");
  const scene = (p, s, done) => T.play({ title: put(s[0], p), bg: s[1], who: p, text: put(s[2], p), choices: s[3].map((c) => c.map((x, i) => (i === 1 || i === 3 || i === 5 ? x : put(x, p)))), ...(s[4] || {}) }, done || T.close);
  const event = (id, w, gap, find, run) => T.event({ id: `us-${id}`, w, gap, modern: 1, when: () => (grown() && find()) || null, run });
  const one = (f) => () => { const l = list(f); return l.length ? roll(l) : null; };
  const jobOf = (o) => String((o.job && (o.job.t || o.job.title)) || o.job || "");

  /* ================= who has a usual place ================= */
  U.role = (p) => {
    if (!p || !p.obj || p.kind === "lover" || p.obj.blCousin) return "";
    const o = p.obj, j = jobOf(o), r = p.role || o.blRole || o.blStaff;
    if (o.blProf && !o.blProf.end) return "prof";
    if (/^physio/i.test(j) || Object.values((state.blStar && state.blStar.c) || {}).some((c) => c && c.physio === o)) return "physio";
    if (r === "maid") return "maid";
    if (r === "cook" || r === "chef" || r === "butler") return "cook";
    if (/^(night nurse|surgeon)$/i.test(j)) return "ward";
    if (o.blMs) return "massage";
    if (["boss", "coworker", "employee"].includes(p.post) && state.job) return "work";
    return U.married(p) ? "wed" : "";
  };
  const seen = (k) => () => { const c = BL.closeup.current(); return !!c && U.role(c) === k && !R.old(); };
  Object.assign(V.PLACES, {
    physio: ["The physio room", 0, 0.06, () => "physio", () => "office", "", seen("physio"), 0, 1],
    ward: ["The empty room at the end of the ward", 0, 0.05, () => "hospital", () => "office", "", seen("ward"), 0, 1],
    laundry: ["The laundry room", 0, 0.05, () => "laundry", () => "home", "", seen("maid"), 0, 1],
    bigtable: ["The big table", 0, 0.05, () => "restaurant", () => "home", "", seen("cook"), 0, 1],
    table: ["The massage table", 0, 0.06, () => "spa", () => "suite", "", seen("massage"), 0, 1],
  });
  /* careful ones pay cash at a motel, bold ones take you home */
  U.bold = (p) => hash(`${p.name}|bold`) % 2 === 0;
  U.place = (p, r) => ({
    prof: () => (BL.uni && BL.uni.on() ? "lockoffice" : "theirs"), physio: () => "physio", maid: () => roll(["home", "laundry", "home"]),
    cook: () => (/butler/.test(p.role || p.obj.blRole || "") ? "bigtable" : "counter"), ward: () => "ward", massage: () => "table", work: () => "office",
    wed: () => (U.bold(p) ? "theirs" : "motel"),
  }[r] || (() => ""))();
  /* V.pin: "" the usual place, "choose" ask me, or { place, free, sure } for tonight */
  V.pin = "";
  V.usual = (p) => {
    const pin = V.pin; V.pin = ""; if (pin === "choose" || !grown() || R.old()) return null;
    const sure = !!p.obj.intimate && (Number(p.obj.rel) || 0) >= 35 && S.mind(p).resentment < 25 && p.obj.blNo !== state.age;
    if (pin) return { ...pin, sure: pin.sure || sure };
    const r = U.role(p); let place = U.place(p, r);
    if (!V.PLACES[place]) return null;
    if (V.price({ place }) > state.money) place = "home";
    return { place, sure };
  };
  const o0 = V.open; V.open = (p, idea = false, quick = false) => {
    /* once you know each other, nobody makes a speech first */
    const o = p.obj; if (V.pin !== "choose" && U.role(p) && o.intimate) { o.blWhO = state.age; o.blTyO = state.age; }
    return o0(p, idea, quick);
  };
  BL.closeup.extend((p, tab) => (tab === "love" && grown() && !R.old() && V.can(p) && U.role(p) ? [{ id: "us-else", label: "Make Love Somewhere Else", fn: () => { V.pin = "choose"; V.open(p); } }] : []));

  /* ================= small rituals. They grow, and now and then they go wrong ================= */
  const BODY = ["Breathe. Lower. I said LOWER. ...Fuck. Yes. There.", "On your back. Arms up. That's not a request, that's treatment.", "Your hips are a disgrace. Give them to me.", "Don't help. I do the work, you do as you're told."];
  const RIT = {
    physio: { go: ["The sign goes round to ENGAGED. {n} washes both hands, dries them, and looks at you like homework.", "{n} pats the table twice. It's always twice. You've started hearing it in your sleep.", "The sign, the key, two pats on the table. Nobody says hello any more. Nobody has to."], say: BODY, bad: ["The table gives up. It sinks to the floor, slowly, with both of you on it, humming. {n} doesn't even stop."] },
    strict: { go: ["{n} turns the key, straightens the pens, and only then looks at you.", "The key. The pens. \"You're four minutes late,\" and a hand in your hair.", "{n} has stopped straightening the pens. They're already on the floor."], say: ["\"Whom\". It's \"whom\". ...Oh, God. Say it wrong again.", "I'll tell you when you're finished.", "Full sentences. Tell me exactly what you want me to do to you."], bad: ["Somebody knocks. \"Office hours are OVER,\" says {n}, in a perfectly normal voice, with your belt in one hand."] },
    nervous: { go: ["{n} checks the lock. Then checks it again. Then checks you.", "\"We said last time was the last time,\" says {n}, closing the blinds.", "\"Last time,\" says {n}. The blinds are already shut. There's a second cup waiting for you."], say: ["I know better. I KNOW better. Don't stop.", "I wrote a whole speech about why we shouldn't. I've fucking lost it.", "If you keep looking at me like that, I'll resign on this desk."], bad: ["{n} locks the door so carefully that the key breaks. You've got all night now. And a caretaker on the way."] },
    charming: { go: ["{n} has cleared the desk. All of it. \"I had a feeling,\" says {n}.", "There's wine behind the dictionaries. There's always wine behind the dictionaries.", "You know which book the glasses are behind. {n} watches you reach for it, and doesn't hurry."], say: ["Come here. Let me teach you something that isn't on the list.", "I've thought about your mouth through two whole faculty meetings.", "Slowly. I've got tenure, and I've got you."], bad: ["A tower of essays comes down on both of you. \"Leave them,\" says {n}. \"They're all bad.\""] },
    maid: { go: ["{n} puts down the basket. \"The bed's half made,\" says {n}. \"So either help me, or stop being in the way like that.\"", "{n} throws the clean sheet over both of you. It's become a thing. It smells of soap.", "A cup's standing upside down by the sink. You both know what that means. You don't finish the dishes."], say: ["I ironed that shirt. Take it off. Carefully. ...Fuck it, don't.", "You're undoing three hours of work, and I've never cared less.", "I've been dusting the same shelf since ten, waiting for you."], bad: ["The washing machine starts its spin, and walks across the floor, and you have to go with it."] },
    cook: { go: ["{n} turns off the stove. One flame after the other. Looking at you the whole time.", "\"Wash your hands,\" says {n}. It's how all the good evenings start now.", "Apron off, lights down, one spoon held out to you. \"Taste,\" says {n}. Nobody means the soup."], say: ["You eat like you kiss. Too fast. Come here, I'll show you.", "Dinner can burn. Let it fucking burn.", "I've been watching that mouth chew for a year. My turn."], bad: ["The smoke alarm. Of course. {n} hits it with a ladle, without letting go of you."] },
    ward: { go: ["Room nineteen's been empty since spring. {n} knows which curtain squeaks.", "Two knocks, a pause, one knock. {n} opens before the last one.", "There's a second pillow in nineteen now. No one's asked who ordered it."], say: ["Your pulse is a hundred and forty. Good. I'm not finished.", "Quiet. People are sleeping. ...All right, not THAT quiet.", "Eleven hours on my feet. Get me off them."], bad: ["The pager. Both of you look at it. \"It'll be the vending machine again,\" says {n}, and throws it in the laundry."] },
    massage: { go: ["{n} warms the oil between both hands, and locks the door with an elbow.", "The clock's turned to the wall. {n} does it first thing now.", "Clock to the wall, oil on the heater, your towel on the lamp. It's practically home."], say: ["I've been good for sixty minutes. I'm off the fucking clock.", "You've got a knot right here. And here. And I think... here.", "Lie still. No? Good. Don't."], bad: ["Too much oil. You slide off one side, {n} slides off the other. You meet underneath."] },
    work: { go: ["The last printer goes to sleep. {n} closes the blinds, one by one, in no hurry.", "\"I've booked the room till nine,\" says {n}. Under your name. As \"budget\".", "\"Budget\" is in the calendar every other week now. Somebody from accounts has asked to join."], say: ["I've wanted you on this desk since the ten o'clock meeting.", "Say \"as per my last email\" again. Slower. Against my neck.", "The chair, the desk, I don't care. Just shut that fucking laptop."], bad: ["The lights go on. All of them. They're on a sensor. You both freeze, and after a minute they go off again."] },
  };
  const prof = (p) => ["strict", "nervous", "charming"][hash(`${p.name}|prof`) % 3];
  const SPOT = ["the Embassy", "Paris", "the Office of Lost Things", "number nine", "the meeting", "the gym"];

  /* ================= somebody else's wife, somebody else's husband ================= */
  U.married = (p) => { const o = p && p.obj; return !!o && p.kind !== "lover" && p.kind !== "ex" && !o.blGd && !(o.blMarr && o.blMarr.over) && !!((o.married || o.blTaken || o.blMarr || (o.prof && o.prof.marital === "Married"))); };
  const HAP = { happy: "Happily married", ignored: "It's complicated. Nobody asks about their day", cheated: "It's complicated. They've been cheated on", away: "It's complicated. Their partner's always away" };
  U.home = (p) => { const o = p.obj; if (!o.blHap) { const k = o.blMarr && { lonely: "ignored", older: "away", young: "away", revenge: "cheated" }[o.blMarr.k]; o.blHap = k || ["happy", "happy", "ignored", "cheated", "away"][hash(`${p.name}|home`) % 5]; } return o.blHap; };
  V.note = (p) => (grown() && p.age >= 18 && U.married(p) && S.romantic(p) ? `. ${BL.text(HAP[U.home(p)])}` : "");
  /* how much harder it is. Flutter, gold diggers and a deal are easy on purpose */
  const easy = (o) => !!(o.blApp || o.blGd || o.blSugar || o.blClub || o.blFun);
  U.hard = (p) => {
    const o = p.obj; let n = 0;
    if (U.married(p) && !o.intimate) n += U.home(p) === "happy" ? -0.3 : -0.02;
    else if (p.kind === "new" && !easy(o)) n -= 0.14;
    if (o.blThink != null && state.age > o.blThink) n += 0.18;
    if (o.blCold === state.age) n -= 0.25;
    return n;
  };
  const sc0 = S.chance; S.chance = (p, id) => {
    const c = sc0(p, id); if (!c || !grown() || !S.ACTIONS || !S.ACTIONS[id] || !S.ACTIONS[id].love) return c;
    /* the old rule takes 0.4 off for every marriage; an unhappy one gets most of it back */
    return Math.max(0.03, Math.min(0.95, c + U.hard(p) + (U.married(p) && p.obj.married && U.home(p) !== "happy" ? 0.25 : 0)));
  };
  const vc0 = V.chance; V.chance = (p, plan) => { const c = vc0(p, plan); return c ? Math.max(0.02, Math.min(0.96, c + U.hard(p) + (U.married(p) && U.home(p) !== "happy" ? 0.24 : 0))) : c; };
  if (F && F.lands) { const l0 = F.lands; F.lands = (p, ...a) => (l0(p, ...a) ? Math.max(0.07, Math.min(0.95, l0(p, ...a) + U.hard(p))) : 0); }
  /* a no from somebody married can go four ways */
  U.rebuff = (p) => {
    const o = p.obj; if (!grown() || !U.married(p) || o.intimate || o.blRb === state.age) return; o.blRb = state.age;
    const k = roll(U.home(p) === "happy" ? ["think", "tell", "cold", "", "tell"] : ["think", "think", "cold", "", "tell"]);
    if (k === "think") o.blThink = state.age; else if (k === "cold") { o.blCold = state.age; o.rel = cl((o.rel || 0) - 8); } else if (k === "tell") o.blTold = state.age;
  };
  const sa0 = S.act; S.act = (p, id) => { const r = sa0(p, id); if (r && !r.ok && S.ACTIONS && S.ACTIONS[id] && S.ACTIONS[id].love) U.rebuff(p); return r; };
  if (F && F.finish) { const f0 = F.finish; F.finish = (p, score) => { if (score <= 0) U.rebuff(p); return f0(p, score); }; }
  event("think", 9, 1, one((p) => p.obj.blThink != null && state.age > p.obj.blThink && !p.obj.blThinkT && U.married(p)), (p) => { p.obj.blThinkT = 1; scene(p, ["About What You Said", "evening", "A message from {n}, after months. \"I said no, and I was right,\" it says. \"I've been right about it every single night since.\"", [
    ["\"Then come and be wrong\"", "~bold.55", "Eleven minutes. Then: \"Where?\" Then: \"Shit.\" Then: \"WHERE?\"", "spk+17 hap+9", "\"I can't,\" writes {n}. And a minute later: \"Ask me again some time.\"", "spk+8"],
    ["\"You were right. Sleep well\"", "", "\"I hate how nice you are,\" writes {n}. You've never been liked so angrily.", "tru+11 rel+6"],
    ["Don't answer", "", "The three dots come, and go, and come, and go. Then it's quiet.", "spk+4"]]]); });
  event("told", 16, 1, one((p) => p.obj.blTold != null && state.age > p.obj.blTold), (p) => { p.obj.blTold = null; scene(p, ["{n}'s {s} Would Like a Word", "door", "It's {n}'s {s}. Quite small. Very ironed. \"{n} tells me everything,\" says the {s}. \"{n} told me what you said, at breakfast. Over the eggs. I'd like you to say it to ME.\"", [
    ["Say it. Word for word", "~honest.45", "It's very quiet. \"...That's good,\" says the {s}, in the end. \"I've never said anything like that. In nineteen years.\" The {s} goes home and says it.", "hap+9 rel-4", "You get as far as the second word. It's the longest walk back to a car anybody's ever had to watch.", "hap-9 rel-8"],
    ["\"I'm sorry. It won't happen again\"", "", "\"No,\" says the {s}. \"It won't.\" And then, turning round: \"Nice door.\"", "tru+6 hap-3"],
    ["\"Maybe YOU should be the one saying it\"", "~bold.4", "The {s} opens a mouth, and closes it. Something's landed. You aren't sure it was a good idea.", "hap+6", "You get a slap, with a glove. An actual glove.", "hap-8 loo-1"]], { alone: true }]); });
  /* they only stop it when it's getting dangerous */
  event("laststop", 7, 3, one((p) => U.married(p) && p.obj.intimate && (p.obj.blNights || 0) >= 4 && !p.obj.blLastN), (p) => { p.obj.blLastN = state.age; scene(p, ["Room Nine", "love-motel", "{n} hasn't taken off the coat. \"There was a receipt in my pocket,\" says {n}. \"My {s} put it on the table. Didn't say anything. Just put it there, and passed the salt.\" {n} looks at you. \"We've got to stop. ...After tonight.\"", [
    ["One last night", "", "You don't sleep. You learn all of it by heart. In the morning {n} leaves the key, and a button, and doesn't turn round. You see the shoulders.", "spk+14 hap-4 usend+1"],
    ["\"Then stop now. Go home\"", "", "{n} holds your face for a moment, with the gloves on. \"That's the nicest thing anybody's done to me,\" says {n}. \"Bastard.\"", "tru+15 hap-7 usend+1"],
    ["\"We'll be more careful\"", "~tease.5", "You buy a second phone and a terrible hat. {n} laughs so hard at the hat that it's settled.", "spk+12 hap+8", "\"That's what the receipt was FOR,\" says {n}. \"Being careful.\"", "res+9 usend+1"]]]); });
  T.fx.usend = (n, p) => { if (p) { const m = R.model(p); m.spark = Math.min(m.spark, 30); m.fwb = false; p.obj.blNo = state.age; p.obj.blCold = state.age; BL.remember(p, "You stopped, before it broke something"); } return null; };

  /* ================= what gets added to the night ================= */
  const line = (say, more = {}) => ({ who: 1, say, act: "nod", face: "blush", hearts: 4, ...more }), tell = (say, more = {}) => ({ who: null, say, cam: "wide", ...more });
  const add = (p, n, res = 0) => () => { R.add(p, n); if (res) S.mind(p).resentment = cl(S.mind(p).resentment + res); };
  const WEDIN = {
    ring: [
      { t: "{n} pulls at the ring. It doesn't want to. It comes off with a small sound, and goes into a shoe.", r: [["Kiss the white line it left", "sweet", "Don't. ...Do that again. Fuck. Do that again.", 7], ["Hold out your hand for it. Keep it safe", "tease", "If you lose that I'm a dead person. Come here.", 5]] },
      { t: "{n} leaves it on. It's cold, every time that hand finds your back. {n} sees you notice.", r: [["\"Leave it on\"", "bold", "You're terrible. I'm terrible. Get over here.", 8], ["Turn it round with one finger", "honest", "...It's only heavy when somebody looks at it.", 5]] }],
    mid: [
      { t: "A phone's buzzing its way across the floor. It says HOME. It's got a photo on it. They're both smiling.", r: [["Throw the blanket over it", "bold", "It's still RINGING. I can hear it through the... oh. Oh, never mind. Never mind it.", 7], ["\"Answer it. I'll be quiet\"", "tease", "\"Hi. No. Just tired. Yes, milk.\" You're not being quiet AT ALL, you utter bastard.", 9], ["Stop. Look at {n}", "sweet", "...Thank you. Give me a second. ...Okay. Now don't stop any more.", 6]] },
      { t: "{n} looks at the clock over your shoulder. \"I have to be home by six. It's twenty to.\"", r: [["\"Then stop talking\"", "bold", "Twenty minutes. I've waited nine YEARS for these twenty minutes.", 9], ["Turn the clock to the wall", "tease", "That doesn't stop it, you idiot. ...God. Do it anyway.", 7], ["Slow down. On purpose", "sweet", "You're going to get me divorced. Slower.", 8]] }],
    end: ["{n} sits on the edge of the bed with one sock, and cries a bit, and won't say why. You hold the other sock.", "{n} starts to laugh, face down in the pillow. \"I've got to make LASAGNA now,\" says {n}.", "{n} is dressed, with the keys out. Then the keys go back down on the table. \"Traffic,\" says {n}. \"I'll say there was traffic.\"", "\"I should feel worse,\" says {n}, looking for the ring under the bed. \"Why don't I feel worse?\"", "{n} checks the mirror, both sides, and the collar. {n} has gotten good at it. You both see that at the same time."],
  };
  const AGED = ["Something in your back says CLACK. \"Yours or mine?\" says {n}. \"Don't care. Carry on.\"", "You have to change sides, because of the knee. {n} moves without a word. {n} knows the knee by name.", "\"Glasses off or on?\" \"On,\" says {n}. \"I want you to see exactly what you're doing to me.\"", "You're out of breath, you've got a cramp coming, and you've never in your life been less willing to stop."];
  const FAMED = ["I had you on my WALL. I'm sorry. I'll stop saying it. ...I had you on my fucking wall.", "Nobody's ever going to believe me. I don't want them to. Come here.", "You're shorter than on television. And much, much dirtier. Good.", "Say my name. In THAT voice. The one from the interview. Oh, hell."];
  const NOTICE = ["{n} looks round. \"You sleep with the window OPEN?\" It's shut. Then it's open. You've just agreed on something, and you aren't sure what.", "{n} has taken your thickest jumper out of the wardrobe and put it on, and nothing else. \"Your country's trying to kill me,\" says {n}.", "\"One blanket,\" says {n}, staring at your bed. \"For TWO people?\" {n} looks at it for a long time. \"...Fine. Come close, then.\"", "{n} has taken all your ice. It's in a sock, on the back of {n}'s neck. \"How do you LIVE like this?\" says {n}. The next piece is for you."];
  const BRING = [["{n} has brought a box from home. Something with honey. It's on your fingers, and your chin, and in a minute it's going to be on the sheets.", "Don't wipe it. I'll do that."], ["{n} puts one finger on your mouth. \"Where I'm from, nobody rushes this,\" says {n}.", "Slower. No. Slower than THAT. ...There. Feel that?"], ["{n} has no patience at all. Your shirt loses two buttons, and the lamp loses its shade.", "You people talk so MUCH first. Shut up and come here."], ["{n} feeds you something from a paper bag. It's hot, then sweet, then very hot. {n} watches your face, delighted.", "Now kiss me. With that mouth. Ha! Now we're both on fire."]];
  const MIX = [["You try it in {n}'s language. You've practiced. {n} goes quiet.", "\"You've just told me that you want to marry my SOUP. ...Say it again. Say it filthier.\""], ["You say the sweet word you looked up.", "\"That's... a kind of bucket.\" {n} is crying with laughter, and pulling you closer. \"Call me your bucket again.\""], ["{n} says something long and low in your ear. You say yes. You've got no idea to what.", "\"You said YES? Do you know what you... oh, you're in so much trouble now.\""]];
  const DAWN = ["There's something on your stove that takes two hours and four pans. \"My grandmother's,\" says {n}, and hits your hand away from the lid. \"It isn't READY.\"", "\"Shoes,\" says {n}, pointing at your feet. In your own kitchen. You take them off. You'll be taking them off for the rest of your life.", "You want to talk. {n} holds up one finger. First the tea. Then, when the glass is empty: \"Good morning.\" You've started doing it, too.", "You're whistling. {n} comes running. \"Not INDOORS! You whistle the money away!\" You haven't whistled indoors since."];
  const STRICT = ["Two taxis, ten minutes apart. You come up the back stairs. {n} has already closed the curtains, and turned on a tap, for the noise.", "You left your shoes inside, not outside the door. {n} thinks of everything. \"The neighbor counts shoes,\" whispers {n}."];
  const strict = () => ["gulf", "iraq", "ir", "eg", "magh"].includes(BL.landCode(state.country)) && !R.old();
  const foreign = (p) => !!p.obj.blFrom && !!state.country && p.obj.blFrom !== state.country;
  const turn = (o, key, l) => { const d = (o.blUsT ||= {}), i = (d[key] = ((d[key] ?? hash(key + (o.first || "")) % l.length) + 1) % l.length); return l[i]; };

  const s0 = V.scene; V.scene = (p, plan) => { plan.who = p; return s0(p, plan); };
  const sh0 = V.short; V.short = (sc0x, plan) => {
    const sc = sh0(sc0x, plan), p = plan.who, b = sc && sc.beats; if (!p || !b || plan.interrupted || !grown() || R.old() || p.age < 18 || p.obj.blCousin) return sc;
    const o = p.obj, r = U.role(p), wed = U.married(p), f = (t) => put(t, p), n = o.blRegN || 0;
    const at0 = Math.max(0, b.findIndex((x) => x.bg && x.bg !== "restaurant")), first = b[at0], open = [], look = { bg: first.bg, pose: first.pose, music: first.music, air: first.air };
    const ask = (x) => [tell(f(x.t)), { ask: "You...", reply: x.r.map(([l, tone, s, k]) => ({ label: f(l), tone, run: add(p, k), then: line(f(s)) })) }];
    const usual = r && r !== "wed" && plan.place === U.place(p, r) || (r === "maid" && ["home", "laundry"].includes(plan.place));
    if (usual) {
      const x = RIT[r === "prof" ? prof(p) : r];
      open.push(tell(f(n && P() < 0.2 ? roll(x.bad) : x.go[Math.min(n, x.go.length - 1)])), line(f(turn(o, "say", x.say))));
      if (n >= 4) { o.blSpot ||= roll(SPOT); if (P() < 0.4) open.push(tell(f(`There's a blanket hidden here now. You call the place "${o.blSpot}". "See you at ${o.blSpot}," says {n}, in front of anybody at all.`))); }
      plan.reg = 1;
    }
    if (foreign(p) && plan.place === "home" && !o.livesIn) {
      const k = o.blAtMine || 0; o.blAtMine = k + 1;
      if (k % 2 === 0) open.push(tell(f(turn(o, "notice", NOTICE)))); else { const [t, s] = turn(o, "bring", BRING); open.push(tell(f(t)), line(f(s))); }
      if (k < 2 && BL.landOf(p) !== BL.landCode(state.country)) { const [t, s] = MIX[k % MIX.length]; open.push(tell(f(t)), tell(f(s))); }
      plan.dawn = f(turn(o, "dawn", DAWN));
    }
    if (strict() && !(p.kind === "lover" && o.married) && P() < 0.6) open.push(tell(f(roll(STRICT))));
    if (wed) open.push(...ask(roll(WEDIN.ring)));
    if (open.length) { open[0] = { ...open[0], ...look }; b.splice(at0, 0, ...open); }
    /* in the middle of it */
    const mid = []; if (wed) mid.push(...ask(roll(WEDIN.mid)));
    if (state.age >= 50 && P() < 0.55) mid.push(tell(f(roll(AGED)), { hearts: 3 })); else if (T.famous() > 40 && p.kind !== "lover" && P() < 0.5) mid.push(line(f(turn(o, "fame", FAMED)), { hearts: 7 }));
    const whisper = b.findIndex((x) => x.ask === "You put your mouth to their ear."); if (mid.length) b.splice(whisper < 0 ? Math.max(1, b.length - 2) : whisper, 0, ...mid);
    if (wed && !plan.left) b.push(tell(f(turn(o, "end", WEDIN.end))));
    if (plan.dawn && !plan.left) b.push(tell(plan.dawn, { bg: "morning", pose: "stand", hide: false, under: false }));
    return { ...sc, bg: b[0].bg || sc.bg, pose: b[0].pose || sc.pose, beats: b };
  };

  /* ================= afterwards ================= */
  const SECRET = ["{n} can't swim. {n} has been lying about it on boats for twenty years.", "{n} writes letters to a brother who doesn't answer. Every Sunday.", "{n} once got somebody else's prize, and kept it, and it's still on the shelf.", "{n} is afraid of being ordinary. And afraid that it's already happened.", "{n} reads the last page first. Of every book.", "{n} still has the dress rehearsal tape. The one where it all went wrong. {n} watches it on bad days.", "{n} was engaged once. For a weekend.", "{n} practices conversations in the shower. {n} practiced this one.", "{n} didn't cry at the funeral. {n} cried eight months later, about a spoon.", "{n} votes differently from what {n} says at dinner.", "{n} has a second name that nobody's allowed to know. You know it now.", "{n} wanted to be a dancer. There are still shoes, in a box."];
  const CAUGHT = ["A pair of glasses on the floor that belong to neither of you. They weren't there before. They're gone again on Thursday.", "Somebody's put a small sign on the door: PLEASE KNOCK. Nobody's ever needed it until now.", "\"You two always look so RESTED,\" says somebody, and holds the door open, and smiles for a little too long."];
  const a0 = V.after; V.after = (p, plan) => {
    const r = a0(p, plan); if (plan.interrupted || !grown() || R.old() || p.age < 18 || p.obj.blCousin) return r;
    const o = p.obj, good = R.model(p).spark >= 45, steps = [], l = (o.blSec ||= []), nx = BL.love.then;
    if (plan.reg) o.blRegN = (o.blRegN || 0) + 1;
    /* a good night makes a good week */
    if (good && state.blGoodWk !== state.age) { state.blGoodWk = state.age; fx({ Happiness: 4, Health: 2, Looks: 1 }, ""); plan.week = 1; }
    if (good && l.length < 4 && P() < 0.3) { const i = roll(SECRET.map((x, j) => j).filter((j) => !l.includes(j))); l.push(i); const t = put(SECRET[i], p); steps.push((done) => T.finish("Something Nobody Knows", `${BL.text("It's dark, and it's easier to say things.")} ${t}`, [[o.first, 5], ["Trust", 6], ...(plan.week ? [["A better week", 1]] : [])], done, (bd) => T.stage(bd, "evening", [get(o)], "sleep"))); o.rel = cl((o.rel || 0) + 5); S.mind(p).trust = cl(S.mind(p).trust + 6); BL.remember(p, t); }
    else if (plan.reg && (o.blRegN || 0) >= 4 && P() < 0.22) { o.blSeen = (o.blSeen || 0) + 1; steps.push((done) => T.finish("Somebody's Noticed", put(roll(CAUGHT), p), [["Careful", -1]], done, (bd) => T.stage(bd, "hallway", [get(o)]))); }
    const M = BL.messages, k = U.role(p); if (good && k && M && M.put && M.can(p) && P() < 0.35) M.put(BL.people.find(o) || p, false, put(roll(NEXT[k] || NEXT.wed), p));
    if (!steps.length) return r;
    BL.love.then = { obj: o, fn: () => { let i = 0; const run = () => { const s = steps[i++]; if (s && !state.dead) return s(run); if (nx && nx.obj === o) return nx.fn(); T.close(); const q = BL.people.find(o); q ? BL.closeup.open(q) : BL.closeup.close(); }; run(); } };
    return r;
  };
  const NEXT = {
    prof: ["Your essay was late. Everything else about you was exactly on time.", "I've found your sock under the faculty handbook. I'm keeping it."], physio: ["Ice it. Rest it. Then get that arse back here.", "You're walking funny. Good. That's technique."],
    maid: ["I've changed the sheets. Don't get attached to them.", "The cup's upside down."], cook: ["You've ruined risotto for me. I burned it. I was thinking about your neck.", "There's a plate in the fridge with your name on it. And a fucking filthy note."],
    ward: ["Somebody asked why I'm smiling. I said \"caffeine\".", "Room nineteen misses you. So do I, a bit. Don't tell anybody."], massage: ["My hands still smell of that oil. I'm no use to anybody today.", "Same time Thursday? The clock's already facing the wall."],
    work: ["I can see you over the top of my screen. Stop it. Don't stop it.", "I've booked \"budget\" again. It's an emergency budget."], wed: ["Delete this. ...Not yet. Read it twice. I can still feel you.", "I bought milk. I came home with milk, and nobody knows anything, and I can't stop fucking grinning."],
  };
  /* with staff and at work: signals, bad acting, and somebody who's known for weeks */
  const staffish = (p) => ["maid", "cook", "work", "ward", "physio", "prof"].includes(U.role(p)) && p.obj.intimate && (p.obj.lovedAt ?? -9) >= state.age - 2;
  event("signal", 7, 4, one(staffish), (p) => scene(p, ["Upside Down", "kitchen", "\"We need a sign,\" says {n}. \"So nobody has to say anything. If that cup's upside down, it means tonight.\" It's a good system. Until your mother visits, and does the dishes. ALL the cups are upside down.", [
    ["Look at {n}. Look at the cups", "~tease.8", "{n} counts them. Eleven. {n} has to leave the room.", "spk+14 hap+13", "\"What's so FUNNY?\" says your mother.", "spk+9 hap+9"],
    ["Turn them all over again, very fast", "", "\"They won't DRY like that!\" says your mother, and turns them back. You lose, four times.", "hap+12"],
    ["Choose a new sign. A better one", "", "It's a spoon in the plant now. Nobody puts a spoon in a plant. The plant has never been so well looked after.", "spk+10 hap+7"]]]));
  event("acting", 7, 4, one(staffish), (p) => scene(p, ["Far Too Polite", "livingroom", "There are people here. \"GOOD AFTERNOON,\" says {n}, like somebody reading it off a wall. \"How do you do?\" you say. You shake hands. You've known each other for years. Everybody's stopped talking.", [
    ["Shake hands for a bit longer", "", "Neither of you knows how to end it. It's been forty seconds. \"Lovely,\" says {n}. \"Firm.\"", "hap+14 spk+9"],
    ["Pretend you're having an argument", "~bold.55", "You shout at each other about a stapler. It's so convincing that somebody separates you. Separately, you both go to the same room.", "spk+16 hap+10", "You've picked a fight about a stapler. Neither of you owns one. Nobody's fooled.", "hap+5"],
    ["Leave. Quickly. By different doors", "", "They're the only two doors. They lead to the same hallway.", "spk+13 hap+9"]]]));
  event("guess", 7, 5, one((p) => staffish(p) && !p.obj.blGuess), (p) => { p.obj.blGuess = 1; scene(p, ["\"I've Known for Weeks\"", "kitchen", "Somebody you both see every day puts down a cup in front of you. \"You hum,\" says somebody. \"Both of you. The same song. In different rooms.\" {n} stops humming.", [
    ["\"Please don't say anything\"", "", "\"To who?\" says somebody. \"Everyone else knew before me.\"", "hap+8 tru+4"],
    ["\"It's a very popular song\"", "~tease.5", "\"It's from a washing machine advert,\" says somebody. \"From 1994.\" But that's the end of it.", "hap+13", "{n} has gone so red that the lie's over before you've finished it.", "hap+9 spk+6"],
    ["Ask {n}, in front of somebody, to dinner. Properly", "~honest.6", "\"FINALLY,\" says somebody, and takes the cup back.", "spk+18 rel+12 hap+12", "\"Not like THIS,\" hisses {n}, smiling with all the teeth.", "spk+4 res+4"]]]); });
  /* more than one at a time */
  const two = () => { const l = T.mix(list((p) => p.obj.intimate && (p.obj.lovedAt ?? -9) >= state.age - 1 && p.kind !== "ex")); return l.length >= 2 ? l.slice(0, 2) : null; };
  event("wrongmsg", 9, 2, two, ([p, q]) => { const k = q.obj.first; scene(p, ["Sent", "evening", `"I can still taste you. Same time tomorrow? Wear less." You press the button. It was for ${k}. It's gone to {n}. There's the little tick. There's the second little tick.`, [
    [`"Ha! Just practicing. For YOU"`, "~tease.45", "\"Practice more,\" writes {n}. You lie down on the kitchen floor for a bit.", "spk+13 hap+4", `"We've never done anything at 'the same time' before," writes {n}. "Who the fuck was that for?"`, "res+19 tru-15"],
    ["Turn up at {n}'s, same time tomorrow, wearing less", "~bold.65", "{n} opens the door and forgets every question. You have to cancel somebody. You know who.", "spk+18 hap+8", "{n} has had a whole day to think. {n} has thought.", "res+14 hap-6"],
    [`Tell the truth. "It was for somebody else"`, "", "A long time nothing. \"Thank you for not making me feel stupid,\" writes {n}. \"Now leave me alone till Friday.\"", "tru+7 res+12 spk-8"]]]); });
  event("perfume", 8, 3, () => { const l = two(); return l && l[0].kind !== "lover" ? l : null; }, ([p, q]) => scene(p, ["That Isn't Mine", "love-theirs", `{n} is kissing your neck, and stops. And sniffs. "Oranges," says {n}. "I don't smell of oranges." ${q.obj.first} smells of oranges.`, [
    ["\"I ate an orange\"", "~tease.4", "\"With your NECK?\" says {n}. But the corner of {n}'s mouth is moving. You've got away with it, by the width of a mouth.", "spk+9 hap+6", "\"Show me the peel,\" says {n}. There's no peel.", "res+16 tru-12"],
    ["\"We never said it was only us\"", "~honest.55", "{n} thinks. \"No,\" says {n}. \"We didn't. ...I'd still like you to shower.\"", "tru+11", "\"No,\" says {n}. \"I noticed that we never said that.\" {n} gives you your coat.", "res+15 spk-9"],
    ["Say nothing. Go and wash", "", "You come back smelling of {n}'s soap. \"Better,\" says {n}. You both know it isn't the end of it.", "res+7 spk+5"]]]));

  /* ================= a night abroad. Travel asks for it at the end of a trip ================= */
  const WHERE = {
    paris: ["fr", "The Attic on the Canal", "love-small", "Seven floors up, one round window, and a bed that fills the room from wall to wall. You have to climb in from the door."],
    london: ["gb", "The Narrowboat", "cruise", "It's a boat, on a canal, in the rain. It's two meters wide. \"Mind your head,\" and then the other head, and then it's too late for heads."],
    rome: ["it", "A Roof With Bells", "roof", "A mattress on a roof, a line of sheets for walls, and nine churches that all disagree about what time it is."],
    dubai: ["ae", "The Camp in the Desert", "ln-camp", "An hour out of the city, the road stops. There's one tent, far from the others, carpets on the sand, and more stars than you've ever been responsible for."],
    egypt: ["eg", "The Boat With Two Sails", "ln-egypt", "The captain's gone home across the field. The river's black and warm. There's one lamp, and nobody for miles except a donkey with an opinion."],
    tokyo: ["jp", "The Inn With the Paper Doors", "ln-japan", "Shoes at the door, two robes folded on the floor, hot water under the open sky. The walls are made of paper. You both look at the walls."],
    bali: ["id", "The House in the Trees", "bali", "It's got no walls at all. Only a roof, a net, a bed, and the whole jungle, listening."],
    newyork: ["us", "The Fire Escape", "newyork", "Somebody's cousin's apartment, eleven floors up. The bed folds out of the wall. So does the smell of pizza, at four in the morning."],
    rio: ["br", "The Hut Behind the Beach", "ln-brazil", "Four posts, a palm roof, two hammocks tied together, and drums from somewhere, coming closer."],
  };
  const HOTEL = ["The hotel room's got a view of another hotel. Somebody over there closes the curtain. You close yours.", "\"Do Not Disturb,\" in six languages, on the door handle. You check the lock, and the lamp, and each other.", "The key card works on the ninth try. By the ninth try one of you hasn't got a shirt on."];
  const lastly = (p, bg, done, solo) => {
    /* somebody new: what happens now? */
    const o = p.obj, end = () => { T.close(); done(); }; if (!solo) return end();
    T.play({ title: solo === "fly" ? "A Flight to Catch" : "Breakfast", bg: solo === "fly" ? "airport" : "morning", who: p, mood: "happy", text: solo === "fly" ? "{n} has two hours, one shoe, and no idea where the passport is. It's in your bag. Neither of you knows how it got there. \"I don't WANT to go to Gate 14,\" says {n}." : solo === "old" ? "{n} is stealing your toast, exactly the way {n} always did. \"So that's still true, then,\" says {n}. \"About us.\"" : "{n} has been up since six. There are nine small plates on the table. \"My grandmother's,\" says {n}. \"She'd want to know if you ate. You have to eat. I can't lie to her.\"", choices: [
      ["\"Come and visit me\"", "", "\"When?\" says {n}. Not \"maybe\". \"When?\" You write it down on the back of the bill.", "spk+12 hap+13 uskeep+1"],
      ["\"I could stay, you know\"", "~bold.5", "{n} puts down the cup. \"Don't say that unless you mean it.\" You ring each other every night for a month.", "spk+20 hap+14 uskeep+1", "\"You've got a return ticket,\" says {n}, softly. \"I've seen it.\" But {n} writes a number on it.", "spk+13 uskeep+1"],
      ["Leave it exactly here. Perfect", "", "You both promise not to look for each other. It's the only promise you've ever been sad to keep.", "hap+10"]] }, end);
    void o; void bg;
  };
  let code = "";
  T.fx.uskeep = (n, p) => { if (p) { const o = p.obj; T.keepFriend(p); if (code && code !== state.country && !state.lovers.includes(o)) o.livesIn = code; const q = get(o); R.add(q, 20); o.rel = Math.max(60, o.rel || 0); BL.remember(q, "A night far away from home"); } return ["You'll see each other again", 1]; };
  const book = (p, at, c) => { const d = state.blNightBook; if (d && d.d) { d.n++; d.d.push({ a: state.age, n: p.name, at, t: BL.text("The window was open. So were we."), ...(c !== state.country ? { f: c } : {}) }); } };
  const night = (city, p, solo, done) => {
    const [c, title, bg, text] = WHERE[city] || WHERE.paris, d = (state.blAbroadN ||= {}), special = !d[city]; d[city] = (d[city] || 0) + 1; code = solo === "fly" ? "" : c;
    const mix = solo && solo !== "old" && BL.landCode(c) !== BL.landCode(state.country) && !["gb", "us"].includes(c);
    const tight = ["ae", "eg"].includes(c) ? " You came up in two elevators, ten minutes apart, and the curtains were already shut." : "";
    const mixed = mix ? [["Say the word you've learned for \"beautiful\"", "~tease.5", "You get it right! {n} goes completely quiet, and takes the word, and you, and turns off the lamp.", "spk+20 hap+15", "You've said \"soup\". {n} laughs so hard that you both slide off the bed. Then {n} teaches you the right one, slowly, against your neck.", "spk+18 hap+17"]] : [["Say nothing. Turn off the lamp", "", "{n} finds you in the dark as if there were a map. \"God, I've wanted this all day,\" says {n}, into your mouth.", "spk+18 hap+14"]];
    T.play({ title: special ? title : "Do Not Disturb", bg: special ? bg : "love-suite", who: p, wear: "street", text: `${special ? text : roll(HOTEL)}${tight} ${solo ? "{n} locks the door, and leans on it. \"Well,\" says {n}. \"Here we are.\"" : "\"We never do this at home,\" says {n}. {n} means all of it."}`, choices: [...mixed,
      ["\"Tell me what you want. In your own words\"", "~bold.65", "{n} tells you. It's filthy, and very precise. You don't hear the street again until morning.", "spk+22 hap+14", "{n} goes red, and starts to giggle, and shows you instead.", "spk+17 hap+13"],
      ["Just lie here together. Listen to the city", "", "You fall asleep in the middle of each other's sentence, with all your clothes on.", "tru+12 rel+9 hap+9 usjust+1"]] }, () => {
      const just = U.just; U.just = 0; const o = p.obj;
      if (!just) { o.intimate = true; o.lovedAt = state.age; o.blNights = (o.blNights || 0) + 1; state.notVirgin = true; R.model(p).kissed = true; S.cheat(p, true); book(p, special ? title : "A hotel, far away", c); }
      T.log(just ? `${o.first} and I fell asleep with the window open.` : `I spent the night with ${p.name}, far away from home.`); renderStats(); lastly(p, bg, done, solo);
    });
  };
  T.fx.usjust = () => { U.just = 1; return null; };
  U.night = night;
  V.nightThere = (city, p, kids, done) => {
    if (!grown() || R.old() || kids || !WHERE[city]) return done();
    if (p) return p.kind === "lover" && p.age >= 18 && !p.obj.blCousin ? night(city, p, "", done) : done();
    const c = WHERE[city][0], ages = [Math.max(18, state.age - 6), state.age + 6], flame = (state.exes || []).find((o) => !o.dead && !o.blCousin && !o.blCzEx && !o.livesIn && BL.people.find(o) && S.attracted(BL.people.find(o)));
    const k = roll(["local", "local", "fly", ...(flame ? ["old"] : [])]), q = k === "old" ? get(flame) : T.make({ g: PG() === "f" ? "m" : "f", ages });
    if (k === "local" && BL.abroad && c !== state.country) { const job = q.obj.job; BL.abroad.from(q.obj, c, false); q.obj.blFrom = c; q.obj.job = job; } const p2 = k === "old" ? q : BL.meet.entry(q.obj);
    const text = { local: "{n} has corrected your order, your map, and the way you say the name of the street. \"You've seen it all wrong,\" says {n}. \"Give me one evening.\" It's been one evening. It's nearly two in the morning.", fly: "{n} is lost in exactly the same place as you. Same map, same wrong corner, different language on the backpack. You've been lost together since lunch. {n} flies home tomorrow.", old: "Of all the hotels in the world. {n} is standing at the desk with a wet suitcase. You both say \"No,\" at the same time. Then you both start to laugh." }[k];
    let go = 0; T.play({ title: { local: "One Evening", fly: "The Same Wrong Corner", old: "Of All the Hotels" }[k], bg: k === "old" ? "hotel" : (BL.TRAVEL_BG && BL.TRAVEL_BG[city]) || WHERE[city][2], who: p2, text, choices: [
      ["\"Show me where you're staying\"", "", "{n} takes your hand, and doesn't say anything clever.", "spk+14"],
      ["Kiss {n}, right here", "~bold.65", "{n} kisses you back, hard, and somebody on a scooter cheers.", "spk+18 hap+6", "You get an ear. \"Slowly,\" says {n}, and tries again, and doesn't miss.", "spk+14 hap+6"],
      ["Say good night, and mean it", "", T.partner() ? "You ring home from the stairs. It's good to hear that voice." : "You watch {n} walk to the corner. {n} turns round. So do you.", "hap+6"]], pick: (i) => { go = i < 2; } }, () => (go ? night(city, p2, k, done) : (T.close(), done())));
  };
  /* somebody from another country, here with you, asks you to come and see theirs */
  const LANDPIC = { ph: "ln-manila", lb: "ln-levant", gulf: "ln-gulf", eg: "ln-egypt", magh: "ln-souk", iraq: "ln-souk", br: "ln-brazil", latin: "ln-mexico", it: "ln-italy", fr: "ln-france", de: "ln-germany", gb: "ln-britain", jp: "ln-japan", kr: "ln-korea", india: "ln-india", us: "newyork" };
  event("invite", 9, 4, one((p) => foreign(p) && p.obj.intimate && !p.obj.livesIn && !p.obj.blInv && (p.obj.blAtMine || 0) >= 2), (p) => { const o = p.obj, c = o.blFrom, home = BL.names && BL.names.where ? BL.names.where(c) : BL.abroad.name(c), fare = BL.abroad.fare(); o.blInv = 1; let go = 0;
    T.play({ title: "Now You Come to Mine", bg: "livingroom", who: p, text: `{n} has taken off your jumper, and folded it. "I've been cold in your country for long enough," says {n}. "Come to ${home} with me. I want to see YOU not understand anything."`, choices: [
      [`"When do we leave?" (${usd(fare)})`, "", "{n} has already got the tickets open. In two names.", "spk+14 hap+10"], ["\"Next year. I promise\"", "", "\"I'm writing that down,\" says {n}. {n} really does. On your wall.", "tru-2"], ["\"I like you HERE\"", "~sweet.5", "\"That's not an answer,\" says {n}, and kisses you. \"It's a good one, though.\"", "spk+6", "\"Here,\" says {n}. \"Where I have to spell my name.\"", "res+8"]], pick: (i) => { go = i === 0 && state.money >= fare; if (i === 1) o.blInv = 0; } }, () => {
      if (!go) return T.close(); state.money -= fare; renderStats(); const q = get(o);
      T.play({ title: home, bg: LANDPIC[BL.landCode(c)] || "airport", who: q, photo: true, text: "{n} walks faster here. {n} is louder here, and funnier, and everybody knows {n}'s name. An old lady holds your face with both hands, says something long, and laughs until she has to sit down. \"What did she say?\" \"Nothing,\" says {n}, bright red.", choices: [
        ["\"Tell me. What did she say?\"", "~tease.7", "\"She says you've got good legs. She says what she'd do, if she were sixty again.\" {n} can't look at you. Then {n} can.", "spk+20 hap+16", "\"She says you look hungry.\" It's a lie. It's a kind one.", "spk+13 hap+12"],
        ["Kiss the old lady's hand", "", "You're family now. It took nine seconds. {n} looks at you as if somebody's turned on a light.", "rel+14 spk+14 hap+13"],
        ["\"Which one was your window?\"", "", "{n} shows you. There's a light on. You stand in the street for a long time, and {n} leans on you, and isn't cold.", "tru+14 spk+15 hap+11"]] }, () => { o.seenAt = state.age; T.log(`${o.first} took me home, to ${home}.`); T.close(); });
    }); });
})();
