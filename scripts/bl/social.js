/* BiggerLife social: the extra things two people can do. Who they are, their character and your shared past decide the answer.
   BL.social.act(person, id) judges, applies the result once and returns what they say. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL || !BL.closeup || !BL.bonds) return;
  const S = (BL.social = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const old = () => typeof isOldEra === "function" && isOldEra();
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const adult = (p) => state.age >= 18 && p.age >= 18;
  const FAMILY = ["parent", "fam"];

  /* ---- what someone is like, beyond their two traits ---- */
  const KEYS = ["respect", "jealousy", "ambition", "privacy"];
  const mind = (S.mind = (p) => {
    const o = p.obj;
    if (!o.blMind) {
      const seed = BL.bonds.model(p).seed;
      const m = (o.blMind = { v: 1, trust: Math.round(cl((Number(o.rel) || 0) * 0.7 + 10 + (seed % 21))), resentment: 0 });
      KEYS.forEach((k, i) => (m[k] = 20 + ((seed >>> (i * 5)) % 61)));
    }
    return o.blMind;
  });
  const traits = (p) => BL.bonds.model(p).traits;

  /* ---- who can be more than a friend: grown-ups only, and never family ---- */
  const names = () => new Set([...state.parents, ...state.family].map((f) => `${f.first} ${f.last || SURNAME}`));
  S.romantic = (p) => adult(p) && !FAMILY.includes(p.kind) && !names().has(p.name);
  S.attracted = (p) => {
    if (["lover", "ex", "new"].includes(p.kind)) return true;
    const o = p.obj;
    o.sexuality ??= chance(0.85) ? "Straight" : pickR(["Gay", "Bisexual"]);
    return o.sexuality === "Bisexual" || (o.sexuality === "Gay") === (p.g === PG());
  };
  S.voice = (p) =>
    p.kind === "lover" ? (p.obj.married || p.obj === state.spouse ? "spouse" : "lover")
    : p.kind === "work" ? p.post
    : p.kind === "parent" ? "parent"
    : p.kind === "fam" ? (p.age < 13 ? "kid" : "kin")
    : p.kind;

  const L = (ok, no) => ({ ok, no });
  /* id: tab, label, who may, base chance, gain, loss, what you both do, a line for the story, what they say */
  const A = (S.ACTIONS = {
    joke: { tab: "talk", label: "Tell a Joke", min: 3, base: 0.7, gain: 3, loss: 1, act: "cheer", log: "made {n} laugh", mem: "You made them laugh",
      say: L(["Ha! Where do you get these?", "Stop, my stomach hurts!", "That was so bad it was good."], ["I don't get it.", "Heard that one before.", "...Was that the joke?"]) },
    deep: { tab: "talk", label: "Deep Talk", min: 13, base: 0.55, gain: 6, loss: 1, act: "nod", trust: 5, log: "talked for hours with {n}", mem: "You talked until late",
      say: L(["I've never said that out loud before.", "You really listen. That's rare.", "I needed this more than I knew."], ["Can we keep it light today?", "I'm not ready to talk about that."]) },
    advice: { tab: "talk", label: "Ask for Advice", min: 8, base: 0.75, gain: 3, loss: 1, act: "nod", smart: 1, log: "asked {n} for advice", mem: "You asked for their advice",
      say: L(["Sleep on it. Then do the brave thing.", "Honestly? Trust your gut on this one.", "Write it down. It always looks smaller on paper."], ["I'm the wrong person to ask.", "I can't even sort out my own life!"]) },
    gossip: { tab: "talk", label: "Gossip", min: 10, base: 0.6, gain: 3, loss: 3, act: "cheer", like: "outgoing", hate: "private", log: "traded gossip with {n}", mem: "You traded gossip",
      say: L(["No! Tell me everything.", "I knew it. I KNEW it.", "You did not hear this from me..."], ["I don't talk about people like that.", "And what do you say about me?"]) },
    secret: { tab: "talk", label: "Share a Secret", min: 8, base: 0.6, gain: 6, loss: 2, act: "shy", trust: 7, log: "told {n} a secret", mem: "You trusted them with a secret",
      say: L(["It stays with me. I promise.", "Thank you for trusting me.", "Okay, now I owe you one of mine."], ["Why are you telling me this?", "I wish I didn't know that."]) },
    past: { tab: "talk", label: "Ask About the Past", min: 5, kinds: ["parent", "fam"], older: 1, base: 0.85, gain: 5, loss: 0, act: "shy", trust: 2, log: "heard old stories from {n}", mem: "They told you old stories",
      say: L(["We had nothing, and we laughed all the time.", "You have the same stubborn look I had.", "Did I ever tell you how I nearly missed your birth?"], ["Another time. It was a hard year."]) },
    apologize: { tab: "talk", label: "Apologize", min: 4, need: (p) => (p.obj.blNpc || {}).grudge !== "hurt" && (mind(p).resentment > 0 || p.obj.unresolvedArgument || p.obj.rel < 35), base: 0.6, gain: 7, loss: 1, act: "nod", heal: 1, log: "said sorry to {n}", mem: "You said sorry",
      say: L(["Okay. Thank you for saying it.", "I missed us, you know.", "Don't do it again. Come here."], ["Sorry isn't enough yet.", "Give me some time."]) },
    reminisce: { tab: "talk", label: "Remember the Old Days", kinds: ["ex"], min: 18, base: 0.6, gain: 6, loss: 2, act: "shy", log: "remembered the old days with {n}", mem: "You remembered the old days",
      say: L(["We were good at some of it, weren't we?", "I still have that awful photo of us.", "You always did order too much food."], ["Some doors I'd rather keep shut.", "I remember it differently."]) },

    cook: { tab: "hang", label: "Cook Together", min: 8, base: 0.75, gain: 5, loss: 1, duo: "five", log: "cooked with {n}", mem: "You cooked together",
      say: L(["We only set off the alarm once!", "This is actually delicious.", "You chop, I taste. Perfect team."], ["I burned mine. Let's order food.", "I'm not hungry."]) },
    game: { tab: "hang", label: "Play a Game", min: 4, base: 0.75, gain: 4, loss: 1, duo: "play", like: "playful", log: "played games with {n}", mem: "You played games all evening",
      say: L(["One more round! I almost had you.", "I let you win.", "Rematch. Right now."], ["You cheated!", "I hate losing. I'm done."]) },
    photo: { tab: "hang", label: "Take a Photo", min: 3, once: 1, base: 0.85, gain: 4, loss: 0, duo: "photo", hate: "private", log: "took a photo with {n}", mem: "You took a photo together",
      say: L(["Send me that one!", "Okay, now a silly one.", "I'm framing this."], ["No pictures of me today, please."]) },
    playkid: { tab: "hang", label: "Play Together", kid: 1, min: 6, base: 0.95, gain: 6, loss: 0, duo: "play", log: "played with {n}", mem: "You played together",
      say: L(["Again! Again!", "You're the monster now!", "Best day EVER!"], ["I'm tired..."]) },
    homework: { tab: "hang", label: "Help With Homework", kid: 1, from: 6, min: 14, base: 0.8, gain: 4, loss: 1, act: "nod", trust: 3, log: "helped {n} with homework", mem: "You helped with homework",
      say: L(["Ohhh. NOW I get it!", "My teacher explains it way worse."], ["This is boring!"]) },
    hugkin: { tab: "hang", label: "Give a Hug", kinds: ["parent", "fam", "friend"], min: 2, base: 0.85, gain: 4, loss: 1, duo: "hug", hate: "guarded", log: "hugged {n}", mem: "You hugged",
      say: L(["Mmm. I needed that.", "You give the best hugs.", "Okay, okay, I can't breathe!"], ["I'm not much of a hugger.", "Not today."]) },

    favor: { tab: "give", label: "Do a Favor", min: 8, base: 0.9, gain: 5, loss: 0, act: "cheer", trust: 4, log: "did {n} a favor", mem: "You did them a favor",
      say: L(["You didn't have to do that!", "I owe you one. A big one.", "You're a lifesaver."], ["I've got it, thanks."]) },

    flirt: { tab: "love", label: "Flirt", love: 1, base: 0.55, gain: 5, loss: 3, act: "shy", log: "flirted with {n}", mem: "You flirted",
      say: { spouse: L(["Still trying to charm me? It's working.", "After all these years, you can still do that."], ["Take out the trash first, then we'll talk."]), lover: L(["You're staring. Don't stop.", "Say that again, slower."], ["Not in the mood, trouble."]), ex: L(["Careful. I remember that smile.", "You always knew how to do that."], ["That stopped working on me years ago."]), friend: L(["Wait... are you flirting with me?", "Huh. I never saw you like that. Until now."], ["Ha, good one. ...Oh, you're serious?"]), new: L(["Smooth. Does that usually work?", "Buy me a drink and say it again."], ["I'm just here with friends, sorry."]), coworker: L(["Is this why you always need the printer?", "Meet me by the coffee machine."], ["Let's keep it professional."]), boss: L(["You're bold. I'll give you that.", "This conversation never happened. Go on."], ["I'm your boss. Let's leave it there."]), employee: L(["I like you too. Not because you're the boss, though.", "Outside work, okay? Then yes."], ["I'd rather keep this about work, please."]) } },
    hands: { tab: "love", label: "Hold Hands", love: 1, kinds: ["lover", "ex", "friend", "new"], base: 0.6, gain: 4, loss: 2, duo: "hands", log: "held hands with {n}", mem: "You held hands",
      say: L(["Your hands are always warm.", "Don't let go yet.", "I could walk like this all day."], ["My hands are cold. Maybe later.", "People are looking..."]) },
    hug: { tab: "love", label: "Hug", love: 1, kinds: ["lover", "ex", "new"], base: 0.75, gain: 4, loss: 1, duo: "hug", log: "held {n} close", mem: "You held each other",
      say: L(["Stay like this a minute.", "Now my day is better.", "You smell like home."], ["Not right now, okay?"]) },
    kiss: { tab: "love", label: "Kiss", love: 1, base: 0.45, gain: 7, loss: 5, duo: "kiss", bold: 1, secret: 1, log: "kissed {n}", mem: "You kissed",
      say: { spouse: L(["Mm. What was that for?", "Do that every morning, please."], ["I have flour on my face! Later."]), lover: L(["Wow. Hi.", "My knees just forgot how to work."], ["Slow down. Talk to me first."]), ex: L(["We said we wouldn't do this.", "Some things you don't forget."], ["No. We've been here before."]), friend: L(["...So that just happened.", "I've wondered about that for a while."], ["Whoa. I don't want to lose us as friends."]), new: L(["Well, hello to you too.", "I don't even know your last name!"], ["Easy. We just met."]), coworker: L(["If anyone asks, we were fixing the printer.", "That was a terrible idea. Again?"], ["We have to see each other every day. No."]), boss: L(["Close the door. Nobody hears about this.", "I should fire us both."], ["Absolutely not. Back to work."]), employee: L(["Okay. But at work you treat me like everyone else.", "I was hoping you'd do that."], ["No. And I need this job, so please don't ask again."]) } },
    dance: { tab: "love", label: "Slow Dance", love: 1, kinds: ["lover", "ex", "new"], base: 0.65, gain: 6, loss: 1, duo: "dance", log: "slow danced with {n}", mem: "You slow danced in the kitchen",
      say: L(["You're standing on my foot. I don't care.", "There isn't even any music.", "One more song."], ["I have two left feet.", "Not in front of everyone!"]) },
    note: { tab: "love", label: "Write a Love Note", love: 1, once: 1, base: 0.75, gain: 6, loss: 1, act: "shy", log: "wrote {n} a love note", mem: "You wrote them a love note",
      say: L(["I read it four times.", "I'm keeping this forever.", "You spelled my name with a heart."], ["That's... a lot.", "Did you copy this from somewhere?"]) },
    reunite: { tab: "love", label: "Try Again", love: 1, kinds: ["ex"], once: 1, base: 0.15, gain: 25, loss: 8, duo: "hug", log: "got back together with {n}", mem: "You got back together",
      say: L(["Slowly this time. Okay?", "I hoped you'd ask."], ["I can't go through that twice.", "We ended for a reason."]) },
    numbers: { tab: "love", label: "Swap Numbers", love: 1, kinds: ["new"], once: 1, base: 0.5, gain: 5, loss: 0, act: "cheer", log: "stayed in touch with {n}", mem: "You met by chance",
      say: L(["Call me. Actually call me.", "Don't wait three days."], ["Let's just enjoy tonight."]) },

    argue: { tab: "drama", label: "Argue", min: 10, base: 0.3, gain: 2, loss: 8, act: "no", mood: "angry", hurt: 12, log: "argued with {n}", mem: "You had a big argument",
      say: L(["Fine. You have a point. ONE point.", "I'm glad we said it out loud."], ["You never listen!", "I can't talk to you like this.", "Wow. So that's what you think of me."]) },
    prank: { tab: "drama", label: "Prank", min: 6, base: 0.5, gain: 4, loss: 5, act: "jump", like: "playful", hate: "guarded", hurt: 5, log: "pranked {n}", mem: "You pranked them",
      say: L(["You are SO dead! Ha!", "Okay, that was brilliant."], ["That wasn't funny.", "Grow up."]) },
    silent: { tab: "drama", label: "Silent Treatment", min: 8, base: 0, gain: 0, loss: 6, act: "no", mood: "sad", hurt: 8, log: "gave {n} the silent treatment", mem: "You stopped talking to them",
      say: L([""], ["Hello? Are you ignoring me?", "Fine. Two can play that game.", "Did I do something?"]) },
  });

  S.can = (p, id) => {
    const a = A[id];
    if (BL.confined() || (p.obj.jail && p.obj.jail.until > state.age)) return false;
    if (a.kid ? !(p.age >= (a.from || 1) && p.age < 13) : p.age < 3 && id !== "hugkin") return false;
    if (state.age < (a.min || 0) || (!a.kid && p.age < Math.min(a.min || 0, 13))) return false;
    if (a.kinds && !a.kinds.includes(p.kind)) return false;
    if (a.older && p.age < state.age + 14) return false;
    if (a.love && !S.romantic(p)) return false;
    if (p.kind === "new" && ["give", "drama"].includes(a.tab)) return false;
    return !a.need || a.need(p);
  };
  const done = (p, id) => {
    const o = p.obj;
    if (!o.blDid || o.blDid.age !== state.age) o.blDid = { age: state.age, n: {} };
    return o.blDid.n[id] || 0;
  };
  const line = (p, id, ok, n) => {
    const s = A[id].say;
    const set = s.ok ? s : s[S.voice(p)] || s.lover;
    const list = ok ? set.ok : set.no;
    return list[(BL.bonds.model(p).seed + n + state.age) % list.length];
  };

  S.chance = (p, id) => {
    const a = A[id], m = mind(p), t = traits(p), rel = Number(p.obj.rel) || 0;
    let c = a.base + (rel - 50) / 130 + (m.trust - 50) / 300 - m.resentment / 160;
    if (a.like && t.includes(a.like)) c += 0.15;
    if (a.hate && t.includes(a.hate)) c -= 0.25;
    if (a.love) {
      if (!S.attracted(p)) return 0;
      if (p.kind === "lover") c += 0.3;
      if (p.kind === "new") c += 0.15 + ((state.stats.Looks || 50) - 50) / 250;
      if (p.kind === "work") c -= p.post === "boss" ? 0.25 : 0.12;
      if (p.obj.married && p.kind !== "lover") c -= 0.4;
      if (a.bold && t.includes("guarded")) c -= 0.1;
    }
    if (id === "reunite") c += (rel - 40) / 70;
    return Math.max(a.base ? 0.04 : 0, Math.min(0.97, c));
  };

  S.act = (p, id) => {
    const a = A[id];
    if (!a || !S.can(p, id)) return null;
    const n = done(p, id), o = p.obj, m = mind(p);
    if (n >= (a.once ? 1 : 3)) return { ok: false, line: a.tab === "drama" ? "Enough. Leave me alone." : a.love ? "You're sweet. Let's not wear it out." : "Again? Maybe next year.", act: "nod" };
    const ok = Math.random() < S.chance(p, id);
    o.blDid.n[id] = n + 1;
    const said = line(p, id, ok, n);
    if (ok) {
      o.rel = cl((Number(o.rel) || 0) + Math.round(a.gain / (n + 1)));
      m.trust = cl(m.trust + (a.trust || 1));
      if (a.heal) { m.resentment = Math.max(0, m.resentment - 25); o.unresolvedArgument = false; }
      if (a.smart && !n) state.stats.Smarts = clamp(state.stats.Smarts + 1);
      BL.remember(p, a.mem);
      if (!n) { fx({ Happiness: a.love ? 3 : 1 }, ""); say(`I ${esc(a.log.replace("{n}", p.name))}.`); }
      if (["lover", "friend", "parent", "fam"].includes(p.kind)) o.seenAt = state.age;
    } else {
      o.rel = cl((Number(o.rel) || 0) - a.loss);
      m.resentment = cl(m.resentment + (a.hurt || (a.bold ? 6 : 0)));
      if (a.hurt) { BL.remember(p, a.mem); say(`I ${esc(a.log.replace("{n}", p.name))}.`); renderStats(); }
      if (a.love && p.kind === "work") S.gossip(p, 0.3);
    }
    if (ok && a.secret) S.cheat(p);
    if (ok && id === "reunite") {
      state.exes.splice(state.exes.indexOf(o), 1);
      o.since = state.age;
      delete o.exAt; delete o.blWarm;
      o.married = o.bride = false;
      addLover(o);
    }
    if (ok && id === "numbers") S.keep(p);
    return { ok, line: said, act: ok ? a.act : "no", mood: ok ? (a.mood === "angry" ? "" : "happy") : a.mood || "sad", duo: ok ? a.duo : "" };
  };

  /* a stranger becomes someone you can call: a partner if you are free, otherwise a friend */
  S.keep = (p) => {
    const o = p.obj;
    if ([...state.lovers, ...state.friends].includes(o)) return;
    if (state.lovers.length) state.friends.push(Object.assign(o, { rel: Math.max(45, o.rel) }));
    else { o.rel = Math.max(55, o.rel); addLover(o); say(`I started seeing ${esc(p.name)}.`); }
  };

  /* ---- work talks ---- */
  S.gossip = (p, odds) => {
    if (Math.random() > odds) return false;
    if (p.post === "employee" && p.biz) {
      (p.biz.crew || []).forEach((w) => w !== p.obj && Number.isFinite(w.rel) && (w.rel = cl(w.rel - 3)));
      say(`People at my business are talking about me and ${esc(p.name)}.`);
    } else if (state.job) {
      state.job.perf = cl((state.job.perf || 50) - 4);
      say(`People at work are talking about me and ${esc(p.name)}.`);
    }
    return true;
  };

  /* ---- being found out, sometimes years later ---- */
  const betrayed = (p) => state.lovers.find((l) => l.main && l !== p.obj) || (state.spouse && state.spouse.married && !state.spouse.dead && state.spouse !== p.obj ? state.spouse : null);
  S.betrayed = betrayed;
  S.cheat = (p, big = false) => {
    const b = betrayed(p);
    if (!b) return;
    const list = ((state.blSecrets ||= { v: 1, list: [] }).list);
    const known = list.find((s) => s.with === p.name && s.of === `${b.first} ${b.last}`);
    if (known) known.n++, (known.big ||= big);
    else list.push({ with: p.name, of: `${b.first} ${b.last}`, a: state.age, n: 1, big });
  };
  const CLUES = [
    "found an old photo of you and {w}", "saw a message from {w} light up your phone", "heard a friend mention you and {w}", "noticed you smile when someone said {w}'s name",
    "recognised a nickname you once called {w}", "found a receipt for two and asked who came along", "met {w} at a party, and {w} went very quiet",
  ];
  const OLDCLUES = ["found an old letter from {w}", "heard a neighbor mention you and {w}", "noticed you smile when someone said {w}'s name", "saw you walking home with {w}"];
  S.discover = (secret, partner) => {
    const w = secret.with, set = old() ? OLDCLUES : CLUES;
    state.blSecrets.list.splice(state.blSecrets.list.indexOf(secret), 1);
    const p = BL.people.find(partner) || { kind: "lover", obj: partner, name: secret.of, age: loverAge(partner) };
    const m = mind(p);
    partner.rel = cl(partner.rel - (secret.big ? 35 : 18));
    partner.discoveredCheating = partner.unresolvedArgument = true;
    m.trust = cl(m.trust - 35);
    m.resentment = cl(m.resentment + 40);
    BL.remember(p, `They found out about ${w}`);
    const clue = pickR(set).split("{w}").join(w);
    say(`${esc(partner.first)} found out about me and ${esc(w)}.`);
    renderStats();
    const answer = (odds, good, bad) => () => {
      const ok = Math.random() < odds;
      partner.rel = cl(partner.rel + (ok ? 14 : -8));
      m.resentment = cl(m.resentment + (ok ? -20 : 10));
      if (ok) partner.unresolvedArgument = false;
      const left = !ok && partner.rel < 12;
      if (left) { say(`${esc(partner.first)} left me.`); if (state.spouse === partner) { partner.married = false; partner.wasMarried = true; state.spouse = null; } toEx(partner); }
      renderStats();
      notice(BL.text(ok ? "A long night of talking" : left ? "It's over" : "Broken trust"), esc(ok ? `${partner.first}: "${good}"` : `${partner.first}: "${left ? "I packed a bag. Don't call." : bad}"`), null, true);
    };
    jCard({ tag: "Relationship", title: BL.text("They know"), iconSrc: "jobev/heart-broken.png", person: { name: esc(secret.of), look: partner.look, g: partner.g, age: loverAge(partner), mood: "angry" },
      lead: esc(`${partner.first} ${clue}. "Is there something you want to tell me?"`),
      choices: [
        [BL.text("Tell the whole truth"), answer(0.6 + (m.trust - 50) / 250, "It hurts. But you told me yourself.", "I almost wish you had lied.")],
        [BL.text("Apologize"), answer(0.45, "I need time. But I'm still here.", "Sorry you did it, or sorry I know?")],
        [BL.text("Brush it off"), answer(0.15, "...Maybe I'm seeing things.", "Don't you dare make me feel crazy.")],
      ] });
  };
  let lastAge = null, lastLife = null;
  const yearly = () => {
    if (!state.lifeId || state.dead) return;
    const aged = lastLife === state.lifeId && state.age === lastAge + 1;
    lastAge = state.age;
    lastLife = state.lifeId;
    if (!aged) return;
    [...state.lovers, ...state.friends, ...state.parents, ...state.family, ...state.exes].forEach((o) => o.blMind && (o.blMind.resentment = Math.max(0, o.blMind.resentment - 8)));
    if (!state.blSecrets || BL.confined()) return;
    for (const s of [...state.blSecrets.list]) {
      const partner = state.lovers.find((l) => `${l.first} ${l.last}` === s.of);
      if (!partner) { state.blSecrets.list.splice(state.blSecrets.list.indexOf(s), 1); continue; }
      const jealousy = mind({ kind: "lover", obj: partner, name: s.of, age: loverAge(partner) }).jealousy;
      if (Math.random() < Math.min(0.6, 0.06 + jealousy / 500 + s.n * 0.04 + (s.big ? 0.08 : 0))) {
        queuePopup(() => state.lovers.includes(partner) && state.blSecrets.list.includes(s) && S.discover(s, partner), 1);
        break;
      }
    }
  };
  new MutationObserver(BL.later(yearly)).observe(document.getElementById("log"), { childList: true });
  yearly();

  /* ---- buttons on the card ---- */
  BL.closeup.extend((p, tab) => Object.keys(A).filter((id) => A[id].tab === tab && S.can(p, id)).map((id) => ({
    id,
    label: A[id].label,
    cls: tab === "love" ? "pink" : "",
    fn: () => { const r = S.act(p, id); r && BL.closeup.reply(r); },
  })));
})();
