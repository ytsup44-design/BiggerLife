/* BiggerLife moments: notices when something big happened in the life and queues its cutscene.
   It only watches the game's state and story lines. It never decides the outcome. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL || !BL.cinema) return;
  const logEl = document.getElementById("log");
  const G = (g) => (/^f/i.test(g || "") ? "f" : "m");
  const any = (a) => a[Math.floor(Math.random() * a.length)];
  const me = (extra) => ({ look: state.look, g: G(state.gender), age: state.age, name: BL.text("You"), outfit: BL.plainOutfit(state.wardrobe), seed: state.lifeId, ...extra });
  const them = (o, age, extra) => ({ look: o.look, g: G(o.g || o.gender), age, name: o.first, seed: `${o.first} ${o.last || ""}`.trim(), ...extra });
  const parents = () => state.parents.filter((p) => !p.dead).map((p) => them(p, p.ageAtBirth + state.age, { name: p.role || p.first }));
  const stranger = (name, age, g = any(["m", "f"])) => ({ look: randomLook(g, age), g, age, name });
  const old = () => typeof isOldEra === "function" && isOldEra();
  const work = () => (old() ? "street" : "office");
  const happy = (n) => () => fx({ Happiness: n }, "");
  const bond = (o, n, h = 0) => () => { o.rel = clamp((o.rel || 0) + n); h && fx({ Happiness: h }, ""); };
  const DARK = { top: { color: "#2b2d33" }, bottom: { color: "#2b2d33" } };
  const WHITE = { top: { color: "#fafafa" }, bottom: { color: "#fafafa" } };
  const suit = (p) => ({ ...p, outfit: p.g === "f" ? WHITE : DARK });

  const S = (BL.moments = {
    /* Earth, your country, then the first thing you ever see */
    born: () => {
      const two = parents().slice(0, 2), seen = two.length ? two : [stranger("Nurse", 40, "f")], mom = seen.findIndex((p) => p.g === "f"), a = mom < 0 ? 0 : mom, b = seen.length > 1 ? 1 - a : a;
      return { title: "Welcome to the world", intro: BL.birth && BL.birth.earth, pov: true, bg: old() ? "birth-old" : "birth", near: "in", sound: "a16_sndBaby.wav", music: "tender", cast: seen.map((p, i) => ({ ...p, enter: false, x: seen.length === 1 ? 50 : i ? 78 : 22 })),
        beats: [{ who: null, say: "Light. Noise. Two enormous faces.", cam: "wide" }, { who: a, say: `Hello, ${state.first || "little one"}. We've been waiting for you.`, act: "nod", face: "cry" },
          { who: b, say: any(["Look at those tiny fingers. Ten of them. I counted twice.", "You have your mother's frown already.", "I'm not crying. The room is just very dusty."]), act: "nod", face: any(["cry", "laugh", "blush"]) },
          { who: null, say: "You have a lot of opinions about all this. You share them loudly.", cam: "wide", sound: "a16_sndBaby.wav" }, { who: a, say: "Shh. I've got you. I've always got you.", act: "nod" }] };
    },
    steps: () => ({ title: "First steps", bg: "park", cast: [...parents().slice(0, 1), me({ stand: true })], beats: [{ who: null, say: "You let go of the bench. The whole world wobbles.", cam: "wide" }, { who: parents().length ? 1 : 0, say: "...!", act: "walk" }, ...(parents().length ? [{ who: 0, say: "You're walking! You're actually walking!", act: "jump" }] : [])] }),
    birthday: () => ({ title: `Happy ${state.age}${[, "st", "nd", "rd"][state.age % 10] || "th"} birthday`, bg: "hall", near: "in", sound: "a16_sndRewardReveal.wav", cast: [me(), ...[...parents(), ...state.friends.slice(0, 2).map((f) => them(f, friendAge(f)))].slice(0, 2)],
      beats: [{ who: null, say: `${state.age} candles. Everyone looks at you.`, cam: "wide" }, { who: 0, say: "Okay, okay. I'm making a wish.", act: "shy" }],
      choice: { ask: "What do you wish for?", options: [{ label: "A big adventure", who: 0, say: "Something exciting. Soon!", act: "jump", run: happy(3) }, { label: "More days like this", who: 0, say: "Just more of this, please.", act: "shy", run: happy(3) }] } }),
    school: () => { const c = (state.school.classmates || [])[0]; const first = c ? them(c, state.age) : stranger("Classmate", state.age);
      return { title: `First day at ${state.school.name}`, bg: "school", cast: [me(), first], beats: [{ who: null, say: "New building. New faces. Your bag feels too heavy.", cam: "wide" }, { who: 1, say: "Hey. Are you new too?", act: "wave" }],
        choice: { ask: `${first.name} is waiting for an answer.`, options: [{ label: "Introduce yourself", say: "Cool. Sit with me at lunch!", act: "jump", run: () => { c && bond(c, 10)(); happy(2)(); } }, { label: "Make a joke", say: "Ha! You're funny.", act: "cheer", run: () => { c && bond(c, 6)(); happy(3)(); } }, { label: "Say nothing", say: "Oh. Okay then...", act: "nod", mood: "sad", run: () => c && bond(c, -4)() }] } }; },
    graduate: (line) => ({ title: "Graduation day", bg: "hall", near: "in", sound: "a16_sndRoyalTrumpet.wav", cast: [me({ outfit: DARK }), ...parents().slice(0, 2)], beats: [{ who: null, say: line.replace(/^I /, "You "), cam: "wide" }, { who: 0, say: "I did it. I actually did it!", act: "jump" }, ...(parents().length ? [{ who: 1, say: "We are so proud of you.", act: "cheer" }] : [])] }),
    uni: () => ({ title: "Accepted!", bg: "school", sound: "a16_sndBookPageFlip.wav", cast: [me()], beats: [{ who: null, say: `The letter is real. You're in${state.uni && state.uni.name ? ` at ${state.uni.name}` : ""}.`, cam: "wide" }, { who: 0, say: "Everything starts now.", act: "cheer" }] }),
    lover: (o) => ({ title: `You and ${o.first}`, bg: "park", sound: "a16_sndHarp.wav", cast: [me(), them(o, loverAge(o))], beats: [{ who: null, say: "The sun is low. Neither of you wants to go home yet.", cam: "wide" }, { who: 1, say: "I had a really nice time today.", act: "shy" }],
      choice: { ask: "What do you say?", options: [{ label: "Me too. Let's do it again.", say: "I'd like that a lot.", act: "jump", run: bond(o, 5, 3) }, { label: "Tell a terrible joke", say: "That was awful. Tell me another.", act: "cheer", run: bond(o, 3, 4) }, { label: "It was fine, I guess", say: "Oh... right.", act: "no", mood: "sad", run: bond(o, -8) }] } }),
    engaged: (o) => ({ title: "Engaged", bg: "park", sound: "a16_sndViolin.wav", cast: [me(), them(o, loverAge(o))], beats: [{ who: null, say: "One question. One answer. Everything changes.", cam: "wide" }, { who: 1, say: "Yes. A thousand times, yes!", act: "jump" }, { who: 0, say: "We're really doing this!", act: "cheer" }] }),
    wedding: (o) => ({ title: "The wedding", bg: "church", near: "out", sound: "church-bells.wav", cast: [suit(me()), suit(them(o, loverAge(o)))], beats: [{ who: null, say: "The doors open. Everyone stands.", cam: "wide" }, { who: 1, say: "I choose you. Today and every day after.", act: "shy" }],
      choice: { ask: "Your vows.", options: [{ label: "Speak from the heart", say: "Now I'm crying. Look what you did.", act: "cheer", run: bond(o, 6, 4) }, { label: "Keep it short and funny", say: "That is exactly why I'm marrying you.", act: "jump", run: bond(o, 4, 5) }] } }),
    breakup: (o) => ({ title: "It's over", bg: "park", sound: "a16_sndPiano.wav", cast: [me({ mood: "sad" }), them(o, loverAge(o), { mood: "sad" })], beats: [{ who: null, say: "You both know why you're here.", cam: "wide" }, { who: 1, say: "I think this is goodbye.", act: "no", mood: "sad" }],
      choice: { ask: "Last words?", options: [{ label: "Thank you for all of it", who: 0, say: "I'll be okay. Eventually.", act: "nod", mood: "sad", run: happy(3) }, { label: "Walk away", who: 0, say: "...", act: "walk", mood: "angry" }] } }),
    child: (o) => { const mate = state.lovers.find((l) => l.main) || state.lovers[0]; return { title: `Hello, ${o.first}`, bg: "hospital", near: "in", sound: "a16_sndBaby.wav", cast: [me(), them(o, Math.max(0, relAge(o)), { x: 50 }), ...(mate ? [them(mate, loverAge(mate))] : [])].map((p, i) => ({ ...p, x: [20, 50, 80][i] })), beats: [{ who: null, say: "Somebody new is here.", cam: "wide" }, { who: 1, say: "Goo!", act: "jump" }],
      choice: { ask: `What do you promise ${o.first}?`, options: [{ label: "I'll always be there", who: 0, say: "Always. I mean it.", act: "shy", run: bond(o, 5, 3) }, { label: "We'll have so much fun", who: 0, say: "Just you wait!", act: "jump", run: bond(o, 3, 5) }] } }; },
    job: () => ({ title: `First day: ${state.job.t}`, bg: work(), near: old() ? "out" : "in", cast: [me(), stranger("Your boss", 48)], beats: [{ who: null, say: `${state.job.emp || "Your new workplace"}. You check the address twice.`, cam: "wide" }, { who: 1, say: "Welcome aboard. Any questions?", act: "wave" }],
      choice: { ask: "How do you start?", options: [{ label: "Ready to work hard", say: "That's what I like to hear.", act: "nod", run: () => (state.job.perf = clamp((state.job.perf || 50) + 3)) }, { label: "Where's the coffee?", say: "Ha! Down the hall.", act: "cheer", run: happy(2) }] } }),
    promoted: (line) => ({ title: "Promoted!", bg: work(), near: old() ? "out" : "in", sound: "a16_sndAchievement.wav", cast: [me(), stranger("Your boss", 50)], beats: [{ who: 1, say: "Got a minute? It's good news.", act: "wave" }, { who: null, say: line.replace(/^I /, "You ").replace(/\bI\b/g, "you").replace(/\bmy\b/gi, "your"), cam: "wide" }, { who: 0, say: "Yes! Thank you!", act: "jump" }] }),
    fired: () => ({ title: "Let go", bg: work(), near: old() ? "out" : "in", sound: "a16_sndClosingBell.wav", cast: [me({ mood: "sad" }), stranger("Your boss", 50)], beats: [{ who: 1, say: "I'm sorry. This isn't working out.", act: "no", mood: "sad" }],
      choice: { ask: "How do you leave?", options: [{ label: "Head held high", who: 0, say: "Their loss.", act: "nod", run: happy(3) }, { label: "Slam the door", who: 0, say: "And I'm keeping the stapler!", act: "jump", mood: "angry", run: happy(2) }] } }),
    house: () => ({ title: "The keys are yours", bg: "street", sound: "door-open.mp3", cast: [me()], beats: [{ who: null, say: "The key sticks a little. Then the door swings open.", cam: "wide" }, { who: 0, say: "Home. This one is mine.", act: "jump" }] }),
    car: () => ({ title: "New ride", bg: "street", sound: "car-ignition.mp3", cast: [me()], beats: [{ who: null, say: "You walk around it twice, just to look.", cam: "wide" }, { who: 0, say: "Okay. Where to first?", act: "cheer" }] }),
    vacation: () => ({ title: "Getting away", bg: old() ? "street" : "airport", sound: old() ? "gallop.wav" : "plane-engine.mp3", cast: [me()], beats: [{ who: 0, say: "Bags packed. Phone off. Bye!".replace("Phone off. ", old() ? "" : "Phone off. "), act: "wave" }] }),
    moved: () => ({ title: "A new country", bg: old() ? "street" : "airport", sound: old() ? "ship-creak.mp3" : "plane-engine.mp3", cast: [me()], beats: [{ who: null, say: "Everything you own fits in two bags.", cam: "wide" }, { who: 0, say: "New place. New me. Let's see.", act: "nod" }] }),
  });

  const go = (key, ...args) => {
    try { BL.cinema.queue({ key, ...S[key](...args) }); } catch (e) { console.warn("[bl] moment", key, e); }
  };
  BL.moment = go;

  const snap = () => ({
    id: state.lifeId, who: `${state.first}|${state.birthYear}`, age: state.age, school: state.school && state.school.name, uni: !!state.uni,
    lovers: [...state.lovers], bride: state.lovers.filter((l) => l.bride), married: state.lovers.filter((l) => l.married), exes: state.exes.length,
    kids: state.family.filter((f) => f.kind === "child"), job: state.job && `${state.job.emp}`, props: state.props.length, cars: (state.cars || []).length,
    country: state.country, vac: state.vacationAt, lines: logEl.querySelectorAll("p").length,
  });
  let was = null;
  const check = () => {
    if (typeof state === "undefined" || !state.lifeId || state.dead || document.getElementById("picker")) return;
    const now = snap(), b = was;
    was = now;
    if (!b || b.id !== now.id || b.who !== now.who) {
      /* a brand-new life opens on the birth; a loaded one does not replay anything */
      if (state.age === 0 && !state.blBorn && logEl.querySelectorAll(".year").length === 1) { state.blBorn = 1; go("born"); }
      return;
    }
    const lines = [...logEl.querySelectorAll("p")].slice(b.lines).map((p) => p.textContent.trim());
    const line = (re) => lines.find((t) => re.test(t));
    const aged = now.age === b.age + 1;
    if (now.age - b.age > 1 || now.age < b.age) return;
    const fresh = (a, o) => a.filter((x) => !o.includes(x));
    const wed = fresh(now.married, b.married)[0], bride = fresh(now.bride, b.bride)[0], love = fresh(now.lovers, b.lovers)[0], kid = fresh(now.kids, b.kids).find((k) => relAge(k) <= 1);
    const grad = line(/^I graduated from/);
    if (wed) go("wedding", wed);
    else if (bride) go("engaged", bride);
    else if (love) go("lover", love);
    if (kid) go("child", kid);
    if (now.exes > b.exes) go("breakup", state.exes[state.exes.length - 1]);
    if (grad && (!now.school || /degree/.test(grad))) go("graduate", grad);
    else if (now.school && now.school !== b.school) go("school");
    if (now.uni && !b.uni) go("uni");
    const up = line(/^I (was|got) promoted/);
    if (up) go("promoted", up);
    else if (line(/^I (was fired|lost my job|was laid off)|let me go from my job/)) go("fired");
    else if (now.job && now.job !== b.job) go("job");
    if (now.props > b.props) go("house");
    if (now.cars > b.cars) go("car");
    if (now.country !== b.country) go("moved");
    else if (now.vac != null && now.vac !== b.vac) go("vacation");
    if (aged && now.age === 1) go("steps");
    if (aged && [10, 18, 30, 50, 75, 100].includes(now.age)) go("birthday");
  };
  const soon = BL.later(check);
  new MutationObserver(soon).observe(logEl, { childList: true, subtree: true });
  new MutationObserver(soon).observe(document.getElementById("stats"), { childList: true });
  new MutationObserver(soon).observe(document.querySelector(".phone"), { childList: true });
  soon();
})();
