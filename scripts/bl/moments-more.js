/* BiggerLife moments-more: friends, exams, interviews, dates, arguments, business, family, loss and retirement.
   Same idea as moments.js: it only watches the game's state and story lines and never decides the outcome.
   At most one of these scenes a year, remembered in state.blSeen = { v, id, last, at:{ key: age }, due }. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL || !BL.cinema || !BL.moments) return;
  const logEl = document.getElementById("log");
  const S = BL.moments;

  /* ---------------- people and small effects ---------------- */
  const G = (g) => (/^f/i.test(g || "") ? "f" : "m");
  const any = (a) => a[Math.floor(Math.random() * a.length)];
  const old = () => typeof isOldEra === "function" && isOldEra();
  const isParent = (o) => o.ageAtBirth != null;
  const ageOf = (o) => (isParent(o) ? o.ageAtBirth + state.age : state.lovers.includes(o) ? loverAge(o) : Math.max(0, state.age + (o.ageOffset || 0)));
  const callName = (o) => (isParent(o) && o.role) || o.first;
  const me = (extra) => ({ look: state.look, g: G(state.gender), age: state.age, name: BL.text("You"), outfit: BL.plainOutfit(state.wardrobe), seed: state.lifeId, ...extra });
  const them = (o, extra) => ({ look: o.look, g: G(o.g || o.gender), age: ageOf(o), name: callName(o), seed: `${o.first} ${o.last || ""}`.trim(), ...extra });
  const stranger = (name, age = state.age, extra) => { const g = any(["m", "f"]); return { look: randomLook(g, age), g, age, name, ...extra }; };
  const alive = (o) => o && !o.dead;
  const parents = () => state.parents.filter(alive);
  const partner = () => state.lovers.find((l) => l.main && alive(l)) || state.lovers.find(alive);
  const kin = () => [...parents(), ...state.family.filter((f) => alive(f) && !f.away && !f.adoptedOut && !f.abandoned && ageOf(f) >= 4)];
  const one = (o, name, age) => (o && o.look ? them(o) : stranger(name, age));
  /* one side of a choice: a little relationship and a little mood */
  const nudge = (o, n, h = 0) => () => { o && o.rel != null && (o.rel = clamp(o.rel + n)); fx({ Happiness: h }, ""); };
  const toYou = (t) => t.replace(/^I /, "You ").replace(/\bI\b/g, "you").replace(/\bmy\b/g, "your").replace(/\bMy\b/g, "Your").replace(/\bme\b/g, "you");
  const wide = (say) => ({ who: null, say, cam: "wide" });
  const room = () => (old() ? "street" : "office");
  const minor = (o) => state.age < 18 || (o && ageOf(o) < 18);

  /* two people step together and a small heart rises. It runs inside the scene that is on screen. */
  const embrace = () => {
    const cast = document.querySelector("#blCinema .bl-cast");
    const spots = cast ? [...cast.querySelectorAll(".bl-actor")] : [];
    if (spots.length !== 2) return;
    const ms = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : 900;
    const gap = Math.abs(spots[1].offsetLeft - spots[0].offsetLeft);
    const step = Math.max(0, (gap - spots[0].firstChild.offsetHeight * 0.29) / 2);
    spots.forEach((s, i) => s.animate([{ transform: "none" }, { transform: `translateX(${i ? -step : step}px) rotate(${i ? -3 : 3}deg)` }], { duration: ms, easing: "ease-in-out", fill: "forwards" }));
    const heart = BL.el("div");
    heart.style.cssText = "position:absolute;left:50%;bottom:60%;width:44px;margin-left:-22px;opacity:0";
    heart.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#e4576f" stroke="#fff" stroke-width="1.5" d="M12 21C4 15 2 11 2 7.500a5 5 0 0 1 10-1.500a5 5 0 0 1 10 1.500C22 11 20 15 12 21z"/></svg>';
    cast.append(heart);
    heart.animate([{ opacity: 0, transform: "translateY(20px) scale(.6)" }, { opacity: 1, transform: "none" }], { duration: ms, delay: ms * 0.7, fill: "forwards" });
  };

  /* ---------------- the scenes. Every builder also works with no arguments ---------------- */
  Object.assign(S, {
    friend: (f = state.friends[state.friends.length - 1]) => {
      const kid = state.age < 13, p = one(f, "New friend");
      return { title: f ? `A new friend: ${f.first}` : "A new friend", bg: state.age < 18 ? "park" : "cafe", near: state.age < 18 ? "out" : "in", sound: "a16_sndHarp.wav", cast: [me(), p],
        beats: [wide(kid ? "Two hours ago you were strangers. Now you have a secret handshake." : "You only meant to say hello. That was three hours ago."), { who: 1, say: kid ? "You're weird. I like it. Friends?" : "It's strange. I feel like I've known you for years.", act: "wave" }],
        choice: { ask: `What do you say to ${p.name}?`, options: [
          { label: kid ? "Friends forever!" : "Same time next week?", say: kid ? "Forever and ever!" : "I'll save you the good seat.", act: "jump", run: nudge(f, 6, 2) },
          { label: "Tell them something true", say: "Thank you for trusting me with that.", act: "nod", run: nudge(f, 8, 1) },
          { label: "Play it cool", say: "Ha. Okay, cool person. See you around.", act: "wave", run: nudge(f, 2, 2) }] } };
    },
    exam: () => {
      const grades = (n) => () => { state.school && state.school.grades != null && (state.school.grades = clamp(state.school.grades + n)); fx({ Happiness: n > 1 ? -1 : 2 }, ""); };
      return { title: "Exam day", bg: "classroom", near: "in", sound: "clock-tick.mp3", cast: [me(), stranger("Teacher", 46)],
        beats: [wide("Rows of desks. One clock. It has never ticked this loudly."), { who: 1, say: "You may turn over your papers... now.", act: "nod" }, { who: 0, say: "Question one. Okay. I know this. I think I know this.", act: "shy" }],
        choice: { ask: "How do you get through it?", options: [
          { label: "Check every answer twice", who: 1, say: "Pens down, everyone. You used every minute. Good.", act: "nod", run: grades(3) },
          { label: "Trust your first instinct", who: 0, say: "Done. No looking back.", act: "cheer", run: grades(1) },
          { label: "Breathe and look outside", who: 0, say: "It's one exam. The sky is still up there.", act: "nod", run: grades(1) }] } };
    },
    /* got: true = the game hired you, false = it said no, nothing = no answer yet */
    interview: (title = "", emp = "", got) => {
      const work = (n, h) => () => { got && state.job && (state.job.perf = clamp((state.job.perf || 50) + n)); fx({ Happiness: h }, ""); };
      const end = got === true ? "I've heard enough. When can you start?" : got === false ? "Thank you for coming. I'm afraid we chose someone else." : "Thank you. You'll hear from us soon.";
      const reply = got === false ? { act: "no", mood: "sad" } : { act: "nod" };
      return { title: emp ? `Interview at ${emp}` : "The interview", bg: old() ? "shop" : "office", near: old() ? "out" : "in", sound: "door-open.mp3", cast: [me(), stranger(old() ? "The owner" : "Interviewer", 47)],
        beats: [wide(`${title ? `They want someone for this job: ${title}. ` : ""}You sit up very straight.`), { who: 1, say: old() ? "Show me your hands. Hm. And why should I pick you?" : "So. Tell me why it should be you.", act: "talk" }],
        choice: { ask: "Your answer?", options: [
          { label: "I learn fast and I show up", say: `A good answer. ${end}`, ...reply, run: work(3, 1) },
          { label: "Honestly? I need this", say: `Honest. I respect that. ${end}`, ...reply, run: work(2, 2) },
          { label: "Tell a joke", say: `Ha! Nobody has done that before. ${end}`, ...reply, run: work(0, 3) }] } };
    },
    /* how: "great", "friends", "bad" or "night" (a date with someone you are already seeing) */
    firstdate: (o = partner(), how = "great") => {
      const p = one(o, "Your date"), teen = minor(o);
      const base = { title: how === "night" ? "Date night" : "The first date", bg: "cafe", near: "in", sound: "a16_sndHarp.wav" };
      if (how === "bad") return { ...base, sound: "a16_sndPiano.wav", cast: [me({ mood: "sad" }), { ...p, mood: "sad" }],
        beats: [wide("The silence has its own chair at the table."), { who: 1, say: "I think... I'm going to head home.", act: "no", mood: "sad" }],
        choice: { ask: "How do you take it?", options: [
          { label: "Laugh about it", who: 0, say: "Well. That will be a great story one day.", act: "cheer", run: nudge(null, 0, 3) },
          { label: "Order dessert for one", who: 0, say: "The cake was the best part anyway.", act: "nod", run: nudge(null, 0, 2) }] } };
      const friends = how === "friends";
      return { ...base, cast: [me(), p],
        beats: [wide(teen ? "You both ordered the same thing. You both pretended it was an accident." : "You practiced this in the mirror. Then they smiled, and you forgot all of it."), { who: 0, say: "Hi. You look... hi.", act: "shy" }, { who: 1, say: friends ? "You're really easy to talk to. Like an old friend." : "Relax. I changed my shirt four times.", act: friends ? "nod" : "shy" }],
        choice: { ask: "Dessert arrives. One plate, two spoons.", options: [
          { label: "Give them the last bite", say: "Okay. You're one of the good ones.", act: "shy", run: nudge(o, 6, 2) },
          { label: "Ask what makes them laugh", say: "This. Right now. This is pretty good.", act: "cheer", run: nudge(o, 5, 3) },
          { label: "Race for the last bite", say: "Hey! That was war!", act: "jump", run: nudge(o, 3, 4) }] } };
    },
    /* adults only. With anyone under 18 it becomes the sweet afternoon below */
    kiss: (o = partner()) => {
      if (minor(o)) return S.hangout(o);
      const p = one(o, "Your date", Math.max(18, state.age));
      return { title: "The first kiss", bg: "park", sound: "a16_sndViolin.wav", cast: [me({ x: 32 }), { ...p, x: 68 }],
        beats: [wide("The walk home takes twice as long as it should. Nobody complains."), { who: 1, say: "So... this is me. I should go in.", act: "shy" }, wide(`${p.name} does not go in.`)],
        choice: { ask: "One second. It feels like a whole year.", options: [
          { label: "Kiss them", say: "...Oh. Hi. I was hoping you'd do that.", act: "shy", run: () => { nudge(o, 8, 4)(); embrace(); } },
          { label: "Hold their hand a little longer", say: "Your hand is freezing. Don't let go.", act: "shy", run: nudge(o, 6, 3) },
          { label: "Say good night", say: "Good night. Walk slowly, okay?", act: "wave", run: nudge(o, 2, 1) }] } };
    },
    hangout: (o = partner()) => {
      const p = one(o, "Your friend");
      return { title: `An afternoon with ${p.name}`, bg: "park", sound: "a16_sndPetBird.wav", cast: [me(), p],
        beats: [wide("No plan. No money. The best kind of afternoon."), { who: 1, say: "Bet you can't name that cloud.", act: "wave" }],
        choice: { ask: "What do you do?", options: [
          { label: "That one is a duck", say: "It IS a duck! How did you see that?", act: "jump", run: nudge(o, 5, 3) },
          { label: "Share your snack", say: "You gave me the big half. I noticed.", act: "shy", run: nudge(o, 6, 2) },
          { label: "Race to the tree", say: "Not fair, you started early!", act: "cheer", run: nudge(o, 4, 4) }] } };
    },
    argue: (o = partner() || state.friends[0] || parents()[0]) => {
      const p = one(o, "Someone close"), home = o && (isParent(o) || o.married);
      return { title: `Trouble with ${p.name}`, bg: home ? "livingroom" : "park", near: home ? "in" : "out", sound: "a16_sndPiano.wav", cast: [me({ mood: "angry" }), { ...p, mood: "angry" }],
        beats: [wide("It got loud. Now it is very, very quiet."), { who: 1, say: "Do you even know how much that hurt?", act: "no", mood: "angry" }],
        choice: { ask: `${p.name} is waiting.`, options: [
          { label: "Apologize", say: "...Thank you. That can't have been easy to say.", act: "nod", run: nudge(o, 9, 1) },
          { label: "Stand firm", say: "Fine. Then we disagree.", act: "no", mood: "angry", run: nudge(o, -4, 2) },
          { label: "Ask for some time", say: "Okay. Tomorrow, then.", act: "nod", mood: "sad", run: nudge(o, 3, 0) }] } };
    },
    business: (name = "") => {
      const o = partner() || state.friends[0] || parents()[0];
      return { title: name || "Open for business", bg: "shop", sound: "store-bell.mp3", cast: [me(), one(o, "Your neighbor", 45)],
        beats: [wide(`The papers are signed. ${name || "The business"} is yours. So are all of its problems.`), { who: 1, say: "Look at you. So you're the boss now?", act: "cheer" }],
        choice: { ask: "What kind of boss will you be?", options: [
          { label: "A fair one", say: "Good. People remember that.", act: "nod", run: nudge(o, 3, 3) },
          { label: "A rich one", say: "Ha! Then you're buying dinner.", act: "cheer", run: nudge(o, 1, 4) },
          { label: "A terrified one", say: "Good. Scared people double-check the locks.", act: "nod", run: nudge(o, 5, 2) }] } };
    },
    celebrate: (o, line = "") => {
      const near = kin().filter((k) => k !== o), guests = [o, ...near].filter((k) => k && k.look).slice(0, 2);
      return { title: "The whole family", bg: "livingroom", near: "in", sound: "a16_sndRewardReveal.wav", cast: [...(guests.length ? guests.map((k) => them(k)) : [stranger("A cousin")]), me()].map((p, i, a) => ({ ...p, x: a.length === 3 ? [24, 76, 50][i] : [30, 70][i] })),
        beats: [wide(line ? toYou(line) : "Too many people, not enough chairs. Perfect."), { who: 0, say: "Nobody leaves until the food is gone!", act: "cheer" }],
        choice: { ask: "Someone taps a glass. Everyone looks at you.", options: [
          { label: "Make a little speech", who: 0, say: "I'm not crying. It's the onions.", act: "cheer", run: () => { guests.forEach((g) => nudge(g, 5)()); fx({ Happiness: 2 }, ""); } },
          { label: "Start the dancing", who: 0, say: "Oh no. Oh yes. Move the table!", act: "jump", run: () => { guests.forEach((g) => nudge(g, 3)()); fx({ Happiness: 4 }, ""); } },
          { label: "Help with the dishes", who: 0, say: "This is why you're the favorite.", act: "nod", run: () => { guests.forEach((g) => nudge(g, 6)()); fx({ Happiness: 1 }, ""); } }] } };
    },
    parenttime: (o = parents()[0], line = "") => {
      const kid = state.age < 13, inside = /dinner|movie|theater|board games|cooking|recipe/i.test(line);
      return { title: o ? `Time with ${o.role === "Mother" ? "Mom" : o.role === "Father" ? "Dad" : o.first}` : "Time together", bg: inside ? "livingroom" : "park", near: inside ? "in" : "out", sound: "a16_sndPetBird.wav", cast: [me(), one(o, "An old neighbor", state.age + 30)],
        beats: [wide(line ? toYou(line) : "Nowhere to be. Nobody in a hurry."), { who: 1, say: kid ? "Come here, you. You're getting too big for this." : "You know, I used to carry you everywhere. Now look at us.", act: "nod" }],
        choice: { ask: "What do you talk about?", options: [
          { label: "Ask about the old days", say: "Oh, sit down. This is a long one.", act: "cheer", run: nudge(o, 7, 2) },
          { label: "Tell them what's on your mind", say: "I'm glad you told me. Really.", act: "nod", run: nudge(o, 6, 3) },
          { label: "Just enjoy the quiet", say: "...Nice, isn't it?", act: "shy", run: nudge(o, 4, 3) }] } };
    },
    quarrel: (o = kin()[0], line = "") => {
      const third = kin().find((k) => k !== o && k.look), topic = (line.match(/ about ([^.]+)\.?$/) || [])[1];
      const cast = [me({ mood: "angry", x: third ? 24 : 30 }), { ...one(o, "A cousin"), mood: "angry", x: third ? 76 : 70 }, ...(third ? [them(third, { mood: "sad", x: 50 })] : [])];
      return { title: "A family matter", bg: "livingroom", near: "in", sound: "a16_sndPiano.wav", cast,
        beats: [wide(topic ? `It started with ${toYou(topic)}. Now it is about everything since you were born.` : "It started small. Now it is about everything since you were born."), { who: 1, say: "You always do this!", act: "no", mood: "angry" }, ...(third ? [{ who: 2, say: "Can we please just eat?", act: "shy", mood: "sad" }] : [])],
        choice: { ask: "The whole room holds its breath.", options: [
          { label: "Say sorry first", who: 1, say: "...I'm sorry too. Come here.", act: "nod", run: nudge(o, 8, 1) },
          { label: "Stand firm", who: 1, say: "Stubborn. I wonder where you got that.", act: "no", mood: "angry", run: nudge(o, -4, 2) },
          { label: "Put the kettle on", who: 1, say: "Two sugars. And I'm still angry.", act: "nod", run: nudge(o, 4, 2) }] } };
    },
    /* quiet on purpose: soft voices, no jokes */
    loss: (o) => {
      const comfort = (partner() && partner() !== o && partner()) || kin().find((k) => k !== o && k.look);
      const name = o ? callName(o) : "";
      return { title: name ? `Remembering ${name}` : "Remembering", bg: "cemetery", sound: "a16_sndPiano.wav", cast: [me({ mood: "sad", outfit: { top: { color: "#2b2d33" }, bottom: { color: "#2b2d33" } }, x: comfort ? 24 : 26 }), ...(comfort ? [them(comfort, { mood: "sad", x: 76 })] : [])],
        beats: [wide("The evening light is soft. The flowers are still fresh."), { who: 0, say: name ? `Hello, ${name}. It's me.` : "Hello. It's me.", act: "shy", mood: "sad" }, ...(comfort ? [{ who: 1, say: "Take all the time you need. I'm here.", act: "nod", mood: "sad" }] : [])],
        choice: { ask: "You have a moment alone.", options: [
          { label: "Say thank you", who: 0, say: "Thank you. For all of it.", act: "nod", mood: "sad", run: nudge(null, 0, 3) },
          { label: "Tell them about today", who: 0, say: "It was an ordinary day. I wish you had seen it.", act: "nod", mood: "sad", run: nudge(null, 0, 3) },
          { label: "Stand in silence", who: 0, say: "...", act: "shy", mood: "sad", run: nudge(null, 0, 2) }] } };
    },
    retire: (line = "") => ({ title: "The last day", bg: room(), near: old() ? "out" : "in", sound: "a16_sndClosingBell.wav", cast: [me(), stranger("Colleague", 38)],
      beats: [wide(line ? toYou(line) : "All those years, and it fits in one small box."), { who: 1, say: "Who is going to fix everything now?", act: "wave" }, { who: 0, say: "You are. You always knew how.", act: "nod" }],
      choice: { ask: "How do you leave?", options: [
        { label: "Give a speech", say: "Now the whole floor is crying. Nice work.", act: "cheer", run: nudge(null, 0, 4) },
        { label: "Slip out quietly", say: "Hey. We saw you. Goodbye, friend.", act: "wave", run: nudge(null, 0, 3) },
        { label: "Sleep until noon tomorrow", say: "Do it for all of us!", act: "jump", run: nudge(null, 0, 5) }] } }),
  });

  /* ---------------- memory, kept in the save ---------------- */
  const seen = () => {
    const id = `${state.lifeId}|${state.birthYear}`;
    if (!state.blSeen || state.blSeen.v !== 1 || (state.blSeen.id && state.blSeen.id !== id)) state.blSeen = { v: 1 };
    state.blSeen.id = id;
    state.blSeen.at ||= {};
    return state.blSeen;
  };
  const keep = () => { try { typeof saveLife === "function" && saveLife(); } catch {} };
  /* years before the same scene can return, and the chance that it does. The first one always plays. */
  const AGAIN = { friend: [5, 0.25], exam: [5, 0.5], interview: [4, 0.35], firstdate: [999, 0], kiss: [999, 0], hangout: [3, 0.6], argue: [2, 1], business: [4, 0.6], celebrate: [4, 0.6], parenttime: [4, 0.6], quarrel: [4, 0.7], loss: [0, 1], retire: [8, 1] };
  /* the first in this list wins when two things happen together */
  const ORDER = ["loss", "retire", "business", "firstdate", "kiss", "interview", "friend", "argue", "quarrel", "exam", "celebrate", "hangout", "parenttime"];
  /* these are too important to lose: if the year already had a scene they wait for the next one */
  const LATER = {
    loss: (n) => { const o = [...state.parents, ...state.family].find((p) => p.dead && p.first === n); return o ? [o] : n ? [{ first: n }] : null; },
    retire: (line) => [line],
    business: (n) => (owned().some((b) => b.name === n) ? [n] : null),
  };
  const due = (key) => { const at = seen().at[key]; if (at == null) return true; const [years, odds] = AGAIN[key]; return state.age - at >= years && Math.random() < odds; };
  const yearUsed = () => seen().last === state.age;

  let pending = null;
  const want = (key, make, ref) => {
    if (!BL.cinema.enabled()) return;
    const s = seen(), waits = ref != null && LATER[key];
    if (!due(key)) return;
    if (waits && !(s.due && s.due.key === "loss" && key !== "loss")) s.due = { key, ref };
    if (state.prison || yearUsed()) return;
    if (pending && ORDER.indexOf(pending.key) <= ORDER.indexOf(key)) return;
    pending = { key, make, age: state.age, life: s.id };
    settle();
  };
  const launch = () => {
    const p = pending;
    pending = null;
    if (!p || state.dead || state.prison || !BL.cinema.enabled() || yearUsed() || seen().id !== p.life || state.age - p.age > 1 || state.age < p.age) return;
    let args = null;
    try { args = p.make(); } catch (e) { console.warn("[bl] moment", p.key, e); }
    if (!args) return;
    const s = seen();
    s.last = s.at[p.key] = state.age;
    if (s.due && s.due.key === p.key) delete s.due;
    keep();
    BL.moment(p.key, ...args);
  };
  /* the game often opens a popup a moment after the story line, so wait until the screen has been calm for a second */
  const calm = () => !BL.busy() && !BL.cinema.waiting().length && !state.funeralPending && !(typeof deathQueue !== "undefined" && deathQueue.length) && !(typeof overlayOpen === "function" && overlayOpen());
  let settling = false;
  async function settle() {
    if (settling) return;
    settling = true;
    for (let n = 0; pending; ) {
      await new Promise((r) => setTimeout(r, 250));
      n = calm() ? n + 1 : 0;
      if (n >= 4 || state.dead) launch();
    }
    settling = false;
  }
  /* the interview belongs before the first day, and the first date before the "you and ..." scene of moments.js */
  const queue = BL.cinema.queue;
  BL.cinema.queue = (scene) => {
    const before = { job: "interview", lover: "firstdate" }[scene.key];
    if (before) {
      check();
      if (pending && pending.key === before && !BL.cinema.waiting().length) launch();
    }
    queue(scene);
  };

  /* remembers who the date was with: the game only names them in the story */
  let dated = null;
  const firstDate = window.firstDate;
  if (typeof firstDate === "function") window.firstDate = function (o, ...rest) { dated = o; return firstDate.call(this, o, ...rest); };

  /* ---------------- the watcher ---------------- */
  const owned = () => [...(state.biz || []), ...((state.empire && state.empire.cos) || [])];
  const close = () => [...state.lovers, ...state.friends, ...parents()];
  const snap = () => ({ id: `${state.lifeId}|${state.birthYear}`, age: state.age, parents: state.parents, lost: state.parents.filter((p) => p.dead), lovers: [...state.lovers], friends: [...state.friends], rel: new Map(close().map((o) => [o, o.rel])),
    school: state.school && state.school.level, job: state.job && `${state.job.t}|${state.job.emp}`, biz: owned(), retired: state.retired, scene: !!document.getElementById("blCinema"), last: [...logEl.querySelectorAll("p")].pop() });

  const FAMILY = /\b(step|half[- ]?|grand)?(mother|father|mom|mum|dad|parents?|brother|sister|sibling|twin|son|daughter|grandma|grandpa|aunt|uncle|cousin|niece|nephew)\b/i;
  const QUARREL = /\bargued\b|\barguing\b|\bargument\b|agreed to disagree|fistfight|family fight|Thanksgiving fight|^I had a fight with my/i;
  const NOT_MINE = /^I (spent time|apologi[sz]ed|stayed|skipped|calmed|covered|went to my room)|my parents argued/i;
  const PARTY = /family reunion|at the reunion|(birthday|anniversary|surprise|retirement|goodbye) party|60th birthday|for the holidays|host(ed)? .*the holidays|holidays over my|family dinner|college acceptance|at a party/i;
  const NO_PARTY = /\b(skipped|stayed out|missed|walked out|forgot|refused|let my)\b/i;
  const PARENT_TIME = [/^I spent time(:| with) /i, /^\S+( \S+){0,3} and I (?!argued|agreed|had a chat|broke up)/i, /^I took my (mother|father) to the theater/i, /^I had dinner at my (mother|father|mom|dad)/i, /^I went on vacation with my (mother|father|mom|dad)/i];
  /* "I did a game night with Rosa, Bo and Ann." from the Living World pack: only a family party when it is mostly family */
  const outing = (t) => { const m = t.match(/^I did an? .+? with (.+)\.$/); return m ? kin().filter((k) => m[1].split(/[\s,.']+/).includes(k.first)) : []; };
  const DATE = [[/^I went on a first date with (\S+) at .*went great/, "great"], [/^I went on a date with (\S+), but .* friends now/, "friends"], [/^My first date with (\S+) went terribly/, "bad"], [/^(\S+) walked out of our first date/, "bad"], [/ and (\S+) \S+ agreed to let me court/, "great"], [/^I took my [^,]+, ([^,]+), on a date to/, "night"]];

  const named = (list, line) => list.find((o) => o.first && line.split(/[\s,.']+/).includes(o.first));
  const parentIn = (line) => named(parents(), line) || parents().find((p) => (p.role === "Mother" ? /\b(mother|mom|mum)\b/i : /\b(father|dad)\b/i).test(line));
  const relative = (line) => named(kin(), line) || parentIn(line) || (/my parents/i.test(line) ? parents()[0] : null);

  let was = null;
  function check() {
    if (typeof state === "undefined" || !state.lifeId || state.dead || document.getElementById("picker")) return;
    const now = snap(), b = was;
    was = now;
    seen();
    /* a new life, a loaded save (its log is rebuilt) and an age jump only set the starting point */
    if (!b || b.id !== now.id || b.parents !== now.parents || (b.last && !b.last.isConnected) || now.age < b.age || now.age - b.age > 1) { pending = null; return; }
    const all = [...logEl.querySelectorAll("p")];
    const lines = all.slice(b.last ? all.indexOf(b.last) + 1 : 0).map((p) => p.textContent.trim());
    const line = (re) => lines.find((t) => re.test(t));
    const added = (a, o) => a.filter((x) => !o.includes(x));
    const aged = now.age === b.age + 1;
    if (state.age < 4) return;

    /* loss: a parent, or a partner the game marked dead. Never when the player (or a murder plot) did it */
    const lost = added(now.lost, b.lost)[0] || b.lovers.find((l) => l.dead && !now.lovers.includes(l));
    if (lost) {
      const queued = typeof deathQueue !== "undefined" && deathQueue.find((d) => d.murdered && String(d.name).startsWith(lost.first));
      if (!queued || lines.some((t) => t.includes(`${lost.first} was killed.`))) want("loss", () => [lost], lost.first);
    }

    const bye = line(/^I retired from (?!my gang)/);
    if (bye || (now.retired && now.retired !== b.retired)) want("retire", () => [bye || ""], bye || "");

    const shop = added(now.biz, b.biz).pop();
    if (shop && now.biz.length > b.biz.length && !line(/^I rebuilt/)) want("business", () => [shop.name], shop.name);

    const firm = line(/^I opened my own firm: /);
    if (firm) want("business", () => [firm.slice(23).replace(/\.$/, "")]);

    /* dates */
    let date = null;
    for (const [re, how] of DATE) { const t = line(re); if (t) { date = { name: t.match(re)[1], how }; break; } }
    const who = date && (() => [...state.lovers, ...state.friends].find((o) => o.first === date.name) || (dated && dated.first === date.name ? dated : null));
    const sweet = (o) => {
      if (minor(o)) want("hangout", () => (state.lovers.includes(o) ? [o] : null));
      else if (o.since != null && state.age - o.since <= 1 && !o.married && o.rel >= 50) want("kiss", () => (state.lovers.includes(o) && !minor(o) ? [o] : null));
    };
    if (date) {
      const o = who();
      if (date.how !== "night" || (o && !o.married && seen().at.firstdate == null && state.age - (o.since ?? -9) <= 1)) want("firstdate", () => { const p = who(); return p ? [p, date.how] : null; });
      else if (o) sweet(o);
    } else if (aged && partner()) sweet(partner());

    /* interviews: the game's own answer decides how the scene ends */
    const met = line(/^I attended a job interview for /), no = line(/ decided not to hire me\.$/);
    if (met) {
      const [, t, emp, not] = met.match(/^I attended a job interview for (.+?) at (.+?)(, but they didn't hire me)?\.$/) || [];
      if (emp) want("interview", () => [t, emp, not ? false : !!(state.job && state.job.emp === emp)]);
    } else if (no) want("interview", () => ["", no.replace(/ decided not to hire me\.$/, ""), false]);
    else if (now.job && now.job !== b.job && /^(fulltime|parttime|restaurant)$/.test(state.job.kind || "") && !/Mafia|Cartel|Streets/.test(state.job.c || "") && line(/^I got a (part-time )?job as/)) want("interview", () => (state.job ? [state.job.t, state.job.emp, true] : null));

    const pals = added(now.friends, b.friends);
    if (pals.length && pals.length <= 2) want("friend", () => (state.friends.includes(pals[0]) ? [pals[0]] : null));

    /* arguments: a quarrel line, or a relationship that suddenly fell. Birthdays and our own choices also move it, so they do not count */
    const drop = (o) => (b.rel.has(o) ? b.rel.get(o) - o.rel : 0);
    const fell = aged || now.scene || b.scene ? [] : close().filter((o) => drop(o) >= 5);
    const words = line(/^I (called|insulted|argued with|yelled at|told)\b/);
    const hurt = fell.sort((x, y) => drop(y) - drop(x))[0];
    const row = lines.find((t) => FAMILY.test(t) && !NOT_MINE.test(t) && (QUARREL.test(t) || /^I insulted my/.test(t)) && /\b(I|me|we)\b/i.test(t) && relative(t));
    if (row) want("quarrel", () => [relative(row), row]);
    else if (hurt && fell.length <= 2 && ageOf(hurt) >= 4 && (drop(hurt) >= 8 || words)) want("argue", () => (close().includes(hurt) ? [hurt] : null));
    else {
      const sharp = line(/^I (insulted|argued with|yelled at|had a fight with) /), o = sharp && named([...state.lovers, ...state.friends], sharp);
      if (o) want("argue", () => (close().includes(o) ? [o] : null));
    }

    if ((aged && now.age === 17 && now.school === "High School") || (now.school && line(/^I studied (with .+ for the big test|for the exam the honest way)/))) want("exam", () => (state.school ? [] : null));

    const party = lines.find((t) => outing(t).length >= 2 || /^(I|We) /.test(t) && PARTY.test(t) && !NO_PARTY.test(t) && !QUARREL.test(t) && (FAMILY.test(t) || /holidays|family/.test(t)));
    if (party && kin().length) want("celebrate", () => [relative(party) || undefined, party]);
    const visit = lines.find((t) => (PARENT_TIME.some((re) => re.test(t)) && parentIn(t)) || (outing(t).length === 1 && outing(t)[0].ageAtBirth != null));
    if (visit) want("parenttime", () => (parentIn(visit) ? [parentIn(visit), /^I spent time with/.test(visit) ? "" : visit.replace(/^I spent time: /, "")] : null));

    /* something important waited for a new year */
    const wait = seen().due;
    if (aged && wait && !pending && !yearUsed()) {
      const args = LATER[wait.key] && LATER[wait.key](wait.ref);
      if (args) { pending = { key: wait.key, make: () => args, age: state.age, life: seen().id }; settle(); } else delete seen().due;
    }
  }
  const soon = BL.later(check);
  new MutationObserver(soon).observe(logEl, { childList: true, subtree: true });
  new MutationObserver(soon).observe(document.getElementById("stats"), { childList: true });
  new MutationObserver(soon).observe(document.querySelector(".phone"), { childList: true });
  soon();
})();
