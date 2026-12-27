/* BiggerLife bonds: people have a character, a year of their own, and a memory for promises.
   BL.bonds.ask only judges. invite, promise, keep, apologise and settle change something, each once. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL || !BL.people || !BL.closeup) return;
  const B = (BL.bonds = {});
  const TRAITS = ["outgoing", "guarded", "ambitious", "patient", "playful", "private"];
  /* every pair of traits, except the ones that contradict each other */
  const PAIRS = TRAITS.flatMap((a, i) => TRAITS.slice(i + 1).map((b) => [a, b])).filter(([a, b]) => !(a === "outgoing" && (b === "guarded" || b === "private")));
  const hash = (s) => {
    let h = 2166136261;
    for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return (h ^ (h >>> 16)) >>> 0;
  };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const old = () => typeof isOldEra === "function" && isOldEra();

  /* ---- the person model, kept on the person and saved with the life ---- */
  const modelOf = (obj, name) => {
    let n = obj.blNpc;
    if (!n || typeof n !== "object") n = obj.blNpc = { v: 1 };
    if (!Number.isFinite(n.seed)) n.seed = hash(name);
    if (!Array.isArray(n.traits) || n.traits.length !== 2) n.traits = [...PAIRS[n.seed % PAIRS.length]];
    if (!n.promise || !PROMISES[n.promise.what] || !Number.isFinite(n.promise.due)) n.promise = null;
    return n;
  };
  B.PAIRS = PAIRS;
  const model = (B.model = (p) => modelOf(p.obj, p.name));

  /* what this year is like for them: same person, same year, same answer */
  B.circumstance = (p) => {
    if (p.age < 13) return "free";
    const n = model(p);
    const roll = hash(`${n.seed}|${state.birthYear + state.age}`) % 100;
    if (p.age >= 67) return roll < 22 ? "tired" : "free";
    const exams = old() || p.age > 22 ? 0 : p.age < 18 ? 35 : 20;
    const work = (p.age >= 18 || old() ? 22 : 0) + (p.age >= 18 && n.traits.includes("ambitious") ? 10 : 0);
    const money = p.age >= 18 ? 16 : 0;
    return roll < exams ? "exams" : roll < exams + work ? "work" : roll < exams + work + money ? "money" : "free";
  };

  const INVITES = {
    walk: { label: "Go for a Walk", mem: "You went for a walk", log: "went for a walk", gain: 5 },
    meal: { label: "Share a Meal", mem: "You shared a meal", log: "shared a meal", gain: 6, cost: 30 },
    help: { label: "Offer to Help", mem: "You helped out", log: "", gain: 6 },
  };
  const PROMISES = { visit: "Promise to Visit", help: "Promise to Help" };

  /* ---- what they say, and the reason in your own words ---- */
  const LINES = (B.LINES = {
    "you-jailed": ["Let's wait until you're out."],
    "too-young": ["You're a bit small for that."],
    ex: ["That's behind us now."],
    jailed: ["They won't let me out for that."],
    abroad: ["I live too far away for that. Write to me?"],
    minor: ["I'd have to ask at home first."],
    baby: ["Ba?"],
    unknown: ["Hm?"],
    "broken-promise": ["You promised, and you didn't come. Why would I say yes?"],
    distant: ["I don't think so. We're not that close."],
    "already-out": ["We already had our day this year. Next year again?"],
    "no-money": ["Save your money. Another time."],
    exams: ["I have exams to study for. Another time?"],
    work: ["Work is too much right now. Can we do it later?"],
    money: ["Money is tight, and I don't like being treated. No, thank you."],
    tired: ["My legs are tired these days. Maybe another time."],
    drifted: ["It's been years. You can't just show up like that."],
    guarded: ["A whole meal? I don't know you that well yet."],
    private: ["I'd rather sort out my own things, thanks."],
    ambitious: ["I have plans to work on. Not today."],
    careful: ["I heard your sorry. I'm just not there yet."],
    "real-help": ["You have no idea how much I needed that."],
    break: ["A break? Yes, please. Books can wait!"],
    "made-time": ["I'm busy, but I'll make time for you."],
    outgoing: ["Yes! I was hoping somebody would ask."],
    playful: ["Race you to the corner!"],
    glad: ["I'd like that. Let's go."],
    promised: ["Next year, then. I'll remember that."],
    "still-promised": ["You already promised me something. I haven't forgotten."],
    kept: ["You came! You really kept your word."],
    sorry: ["Okay. Thank you for saying it. Now show me."],
    praised: ["You already told me that this year.", "Again? You said that before."],
  });
  const KID = {
    "broken-promise": "You said you'd come. You didn't!",
    distant: "I don't want to.",
    "already-out": "We did that already! Next year again?",
    glad: "Yay! Let's go!",
    careful: "I'm still a little mad.",
    "no-money": "We can do it another time!",
    promised: "Pinky promise? Okay!",
    kept: "You came! You came!",
    sorry: "Okay. But next time you really have to!",
    praised: "You said that already!",
  };
  LINES.praised.push(KID.praised, "Goo goo!");
  const WHY = {
    "you-jailed": "Not possible: you are in prison", "too-young": "Not possible: you are too young", ex: "Declined: you broke up", jailed: "Not possible: in prison",
    abroad: "Not possible: lives too far away", minor: "Not possible: ask the parents first", baby: "Not possible: too little for that", unknown: "Not possible",
    "broken-promise": "Declined: you broke a promise", distant: "Declined: you are not close enough", "already-out": "Postponed: you already went out this year",
    "no-money": "Not possible: you can't pay for it", exams: "Postponed: studying for exams", work: "Postponed: busy at work", money: "Declined: worried about money",
    tired: "Postponed: feeling tired this year", drifted: "Declined: you lost touch", guarded: "Declined: guarded, and needs to know you better",
    private: "Declined: private, and needs to trust you more", ambitious: "Declined: busy with big plans", careful: "Declined: still careful after your broken promise",
    "real-help": "Accepted: the help came at the right time", break: "Accepted: needed a break from studying", "made-time": "Accepted: busy, but made time for you",
    outgoing: "Accepted: loves company", playful: "Accepted: always up for fun", glad: "Accepted: glad you asked",
    promised: "Your promise is due next year", "still-promised": "One promise at a time", kept: "You kept your promise", sorry: "Now keep a promise to make it right",
  };
  const lineFor = (p, reason) => BL.text(p.age < 3 ? "Goo goo!" : (p.age < 13 && KID[reason]) || LINES[reason][0]);

  const away = (p) => (typeof livesAbroad === "function" ? livesAbroad(p.obj) : p.tag === "Abroad");
  const locked = (p) => !!(p.obj.jail && p.obj.jail.until > state.age);
  const family = (p) => p.kind === "parent" || p.kind === "fam";
  const costOf = (p, id) => {
    const c = INVITES[id].cost;
    /* a grown-up treats a child */
    return !c || (state.age < 16 && p.age >= 18) ? 0 : cents(localPrice(c));
  };

  /* things that make any plan impossible, whatever they think of you */
  const blocked = (p) =>
    state.prison ? "you-jailed" : state.age < 5 ? "too-young" : away(p) ? "abroad" : !family(p) && p.age < 16 && state.age >= 18 && state.age - p.age >= 4 ? "minor" : "";

  const judge = (p, id) => {
    if (!Object.hasOwn(INVITES, id)) return ["unavailable", "unknown"];
    if (p.kind === "ex") return ["declined", "ex"];
    const stop = blocked(p) || (locked(p) ? "jailed" : p.age < 3 && id !== "walk" ? "baby" : "");
    if (stop) return ["unavailable", stop];
    const n = model(p), rel = Number(p.obj.rel) || 0, is = (t) => n.traits.includes(t), now = B.circumstance(p);
    if (n.grudge === "hurt") return ["declined", "broken-promise"];
    if (p.obj.abandoned || rel < 20) return ["declined", "distant"];
    if (n.outAt === state.age) return ["postponed", "already-out"];
    let yes = "glad";
    if (p.age >= 13) {
      if (id === "help" && ["exams", "work", "money"].includes(now)) yes = "real-help";
      else if (now === "exams") { if (id === "walk" && is("playful")) yes = "break"; else return ["postponed", "exams"]; }
      else if (now === "work") { if (rel >= 85) yes = "made-time"; else return ["postponed", "work"]; }
      else if (now === "money" && id === "meal" && (is("guarded") || is("private"))) return ["declined", "money"];
      else if (now === "tired" && id === "walk") return ["postponed", "tired"];
      if (p.obj.seenAt != null && state.age - p.obj.seenAt >= 4 && rel < 50) return ["declined", "drifted"];
      if (id === "meal" && is("guarded") && rel < 50) return ["declined", "guarded"];
      if (id === "help" && is("private") && rel < 55 && yes !== "real-help") return ["declined", "private"];
      if (id === "walk" && is("ambitious") && rel < 40) return ["declined", "ambitious"];
      const need = 35 - (is("outgoing") ? 10 : 0) - (is("patient") ? 5 : 0);
      if (rel < need) return ["declined", "distant"];
      if (n.grudge === "sorry" && rel < need + 15) return ["declined", "careful"];
      if (yes === "glad") yes = is("outgoing") ? "outgoing" : id === "walk" && is("playful") && p.age < 67 ? "playful" : "glad";
    }
    const cost = costOf(p, id);
    return cost && state.money < cost ? ["unavailable", "no-money"] : ["accepted", yes];
  };
  const answer = (p, outcome, reason, more) => ({ outcome, reason, line: lineFor(p, reason), ...more });
  /* the one place where a social question gets its answer. Asking changes nothing between you. */
  B.ask = (p, id) => answer(p, ...judge(p, id));

  /* ---- effects ---- */
  const remember = (obj, t) => {
    const list = (obj.blMem ||= []);
    if (list.some((m) => m.a === state.age && m.t === t)) return;
    list.push({ a: state.age, t });
    if (list.length > 12) list.shift();
  };
  const shift = (obj, d) => (obj.rel = clamp((Number(obj.rel) || 0) + d));

  B.invite = (p, id) => {
    const a = B.ask(p, id);
    if (a.outcome !== "accepted") return a;
    const n = model(p), it = INVITES[id], cost = costOf(p, id);
    n.outAt = state.age;
    p.obj.seenAt = state.age;
    if (cost) state.money = cents(state.money - cost);
    const liked = a.reason === "real-help" ? 4 : id === "walk" && n.traits.includes("playful") ? 2 : id === "meal" && n.traits.includes("outgoing") ? 2 : 0;
    shift(p.obj, it.gain + liked);
    remember(p.obj, it.mem);
    say(id === "help" ? `I gave ${esc(p.name)} a hand.` : `${esc(p.name)} and I ${it.log}.`);
    fx({ Happiness: 3 }, "");
    return a;
  };

  const result = (p, ok, reason) => ({ ok, reason, line: lineFor(p, reason) });
  B.promise = (p, what) => {
    const n = model(p);
    const no = !Object.hasOwn(PROMISES, what) ? "unknown" : p.kind === "ex" ? "ex" : blocked(p) || (p.age < 3 ? "baby" : n.grudge === "hurt" ? "broken-promise" : n.promise ? "still-promised" : "");
    if (no) return result(p, false, no);
    n.promise = { what, made: state.age, due: state.age + 1 };
    remember(p.obj, what === "visit" ? "You promised to visit" : "You promised to help");
    return result(p, true, "promised");
  };
  const isDue = (p) => { const q = model(p).promise; return !!q && q.due === state.age && !blocked(p); };
  B.keep = (p) => {
    const n = model(p);
    if (!isDue(p)) return result(p, false, n.promise ? "still-promised" : "unknown");
    const { what } = n.promise;
    n.promise = null;
    n.grudge = null;
    p.obj.seenAt = state.age;
    shift(p.obj, 12);
    remember(p.obj, what === "visit" ? "You kept your promise to visit" : "You kept your promise to help");
    say(`I kept my promise to ${what} ${esc(p.name)}.`);
    fx({ Happiness: 4 }, "");
    return result(p, true, "kept");
  };
  B.apologise = (p) => {
    const n = model(p);
    if (n.grudge !== "hurt") return result(p, false, "unknown");
    n.grudge = "sorry";
    shift(p.obj, 2);
    remember(p.obj, "You said sorry");
    return result(p, true, "sorry");
  };

  /* closes promises whose year has passed. Safe to run as often as you like. */
  B.settle = () => {
    if (typeof state === "undefined" || !state.lifeId || state.dead) return;
    for (const p of BL.people.list()) {
      if (!p.obj.blNpc || !p.obj.blNpc.promise) continue;
      const n = model(p), q = n.promise;
      if (!q) continue;
      if (p.kind === "ex") { n.promise = null; continue; }
      /* you could not possibly have met this year, so it waits a year without blame */
      if (q.due === state.age && blocked(p)) { q.due++; continue; }
      if (state.age <= q.due) continue;
      n.promise = null;
      n.grudge = "hurt";
      shift(p.obj, n.traits.includes("patient") ? -8 : n.traits.includes("guarded") ? -15 : -12);
      remember(p.obj, `You broke your promise to ${q.what}`);
      say(`I broke my promise to ${q.what} ${esc(p.name)}.`);
    }
  };
  const settleSoon = BL.later(B.settle);
  new MutationObserver(settleSoon).observe(document.getElementById("log"), { childList: true });
  addEventListener("bl-life-ready", settleSoon);

  /* ---- kind words wear off: from the third time in a year they change nothing ---- */
  const act0 = window.parentAction;
  if (typeof act0 === "function") {
    window.parentAction = function (o, what, ...rest) {
      if (what !== "compliment" || !o) return act0.call(this, o, what, ...rest);
      const before = Number(o.rel) || 0;
      const back = act0.call(this, o, what, ...rest);
      const n = modelOf(o, `${o.first || ""} ${o.last || (o.role && o.ageAtBirth != null ? SURNAME : "")}`.trim());
      if (!n.praise || n.praise.age !== state.age) n.praise = { age: state.age, n: 0 };
      if (++n.praise.n > 2) {
        o.rel = Math.min(o.rel, before);
        renderStats();
        if (cur && cur.obj === o && !root.hidden) {
          /* the close-up answers within its next look at things; this is what it should say */
          const pool = cur.age < 3 ? ["Goo goo!"] : cur.age < 13 ? [KID.praised] : LINES.praised.slice(0, 2);
          expect(BL.text(pool[n.praise.n % pool.length]), "nod", "", 5000);
        }
      }
      return back;
    };
  }

  /* ---- the close-up ---- */
  const root = document.getElementById("blClose");
  let cur = null, wish = null, why = "", moodTimer = 0;
  const fig = () => root.querySelector(".bl-stage .bl-fig");
  const gesture = (w) => {
    const f = fig();
    if (!f) return;
    if (w.mood) f.setMood(w.mood);
    f.act(w.act, 2000);
  };
  /* The close-up talks by itself when the bond changes. While a wish is open, its words become ours,
     and it may not file the change under the last button pressed ("You talked"). */
  const expect = (line, act, mood, ms, mem) => (wish = { line, act, mood, mem, until: Date.now() + ms });
  const present = (line, act, mood) => {
    const stage = root.querySelector(".bl-stage");
    if (!cur || !stage) return;
    stage.querySelector(".bl-bubble")?.remove();
    expect(line, act, mood, 700, [...(cur.obj.blMem || [])]);
    stage.append(BL.el("span", "bl-bubble big", line));
    gesture(wish);
    clearTimeout(moodTimer);
    const who = cur.obj;
    moodTimer = setTimeout(() => cur && cur.obj === who && fig() && fig().setMood(who.rel < 25 ? "sad" : who.rel < 40 ? "angry" : "happy"), 2600);
  };

  const button = (id, label, fn, cls = "") => {
    const b = BL.el("button", cls, label);
    b.type = "button";
    b.dataset.do = id;
    b.onclick = fn;
    return b;
  };
  /* closeup.js redraws its card on the way back from Memories */
  let memBtn = null;
  const redraw = () => {
    memBtn.click();
    root.querySelector("[data-do=back]").click();
    decorate();
    root.querySelector(".bl-card").scrollTop = 0;
  };
  const MOOD = { accepted: "happy", declined: "sad", postponed: "", unavailable: "" };
  const respond = (key, reason, line, act, mood) => {
    root.dataset.answer = key;
    why = BL.text(WHY[reason]);
    redraw();
    present(line, act, mood);
  };
  const menu = (options) => {
    const grid = root.querySelector(".bl-grid");
    const back = button("back", BL.text("Back"), redraw, "wide");
    grid.replaceChildren(...options, back);
    delete root.dataset.answer;
    back.scrollIntoView({ block: "nearest" });
  };
  const askInvite = () => menu(Object.entries(INVITES).map(([id, it]) => {
    const cost = costOf(cur, id);
    const b = button("ask", BL.text(it.label) + (cost ? ` (${usd(cost)})` : ""), () => {
      const a = B.invite(cur, id);
      const act = a.outcome === "accepted" ? (id === "walk" ? "jump" : "cheer") : a.outcome === "declined" ? "no" : a.outcome === "postponed" ? "shy" : "nod";
      respond(a.outcome, a.reason, a.line, act, a.reason === "broken-promise" ? "angry" : MOOD[a.outcome]);
    }, "wide");
    b.dataset.invite = id;
    return b;
  }));
  const say2 = (r, key, act, mood) => respond(r.ok ? key : "refused", r.reason, r.line, r.ok ? act : "no", r.ok ? mood : "");
  const askPromise = () => {
    /* explains itself at once when a promise makes no sense now */
    const q = model(cur).promise;
    if (q || blocked(cur) || cur.age < 3) return say2(B.promise(cur, "visit"));
    menu(Object.entries(PROMISES).map(([what, label]) => {
      const b = button("vow", BL.text(label), () => say2(B.promise(cur, what), "promised", "nod", "happy"), "wide");
      b.dataset.promise = what;
      return b;
    }));
  };

  const decorate = () => {
    const mem = root.querySelector(".bl-grid > [data-do=memories]");
    if (!cur || root.hidden || !mem || mem.dataset.bonds) return;
    mem.dataset.bonds = "1";
    memBtn = mem;
    if (state.age < 5 || cur.kind === "new" || cur.kind === "ex" || ["work", "mate", "staff"].includes(cur.kind)) return;
    const n = model(cur), grid = mem.parentNode;
    const head = grid.querySelector("[data-cat=hang]");
    let after = head;
    while (after && after.nextElementSibling && !after.nextElementSibling.dataset.cat) after = after.nextElementSibling;
    const hang = !!head, put = (b) => { after.after(b); after = b; };
    if (hang) put(button("invite", BL.text("Invite Out"), askInvite));
    if (n.grudge === "hurt") grid.prepend(button("sorry", BL.text("Apologize"), () => say2(B.apologise(cur), "sorry", "nod", "sad"), "wide"));
    else if (isDue(cur)) grid.prepend(button("keep", BL.text(n.promise.what === "visit" ? "Keep Your Promise: Visit" : "Keep Your Promise: Help"), () => say2(B.keep(cur), "kept", "jump", "happy"), "wide"));
    else if (hang) put(button("promise", BL.text(n.promise ? "Promise Made" : "Make a Promise"), askPromise));
    if (why) root.querySelector(".bl-notes").prepend(BL.el("p", "bl-why", why));
  };

  new MutationObserver((records) => {
    if (!cur || root.hidden) return;
    const spoke = records.some((r) => [...r.addedNodes].some((n) => n.classList && n.classList.contains("bl-bubble")));
    if (wish && Date.now() > wish.until) wish = null;
    if (wish && spoke) {
      const b = root.querySelector(".bl-stage .bl-bubble");
      if (b && b.textContent !== wish.line) {
        b.textContent = wish.line;
        gesture(wish);
        if (wish.mem) cur.obj.blMem = [...wish.mem];
      }
    }
    decorate();
  }).observe(root, { childList: true, subtree: true });
  /* another button means another subject */
  root.addEventListener("click", (e) => {
    const b = e.target.closest(".bl-grid button");
    if (!b || !e.isTrusted) return;
    wish = null;
    if (!["memories", "back"].includes(b.dataset.do)) why = "";
  }, true);

  const open0 = BL.closeup.open;
  BL.closeup.open = (p, from) => {
    B.settle();
    cur = null;
    wish = null;
    why = "";
    delete root.dataset.answer;
    open0(p, from);
    cur = p;
    decorate();
  };
  settleSoon();
})();
