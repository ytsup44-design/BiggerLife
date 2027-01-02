/* BiggerLife close-up: the person steps forward, and reacts to whatever happens between you.
   Buttons press the game's own menu rows, so rules and results stay the game's. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL || !BL.people) return;
  const phone = document.querySelector(".phone");
  const screenEl = document.getElementById("screen");
  const TABS = [["talk", "Talk"], ["hang", "Hang out"], ["give", "Give & Money"], ["favor", "Favors"], ["love", "Romance"], ["work", "Work"], ["drama", "Drama"], ["phone", "Phone"], ["secret", "Secrets"], ["plan", "Plans"], ["more", "More"]];
  /* every row of the game's own menu lands in a group; a row nobody has sorted yet goes under More */
  const GROUPS = {
    talk: "talk compliment checkin gmail call suckup",
    hang: "time movie befriend",
    give: "gift givemoney askmoney deal ask_gift",
    love: "askout flirt date propose wedding elope bc reconcile",
    work: "bonus foreman fire",
    drama: "insult mess actup disrespect prank rumor breakup calloff divorce end",
  };
  const groupOf = {};
  Object.entries(GROUPS).forEach(([t, ids]) => ids.split(" ").forEach((id) => (groupOf[id] = t)));
  const NAMES = { talk: "Conversation", compliment: "Praise", movie: "Movies", gift: "Give a Gift", deal: "Sell Something", wedding: "Plan the Wedding", gmail: "Send an Email", ask_gift: "Ask for a Gift", date: "Quick Date", prof: "Profile", mess: "Mess With Them", actup: "Act Up in Class", disrespect: "Disrespect", suckup: "Suck Up" };
  /* BiggerLife has its own fuller version of these */
  const REPLACED = { makelove: "makelove", hookup: "makelove", reconcile: "reunite", prank: "prank", propose: "bigask", wedding: "bigday" };
  const TWINS = [
    ["Write to Them", /^(write a love note|write a love letter|a letter by hand|write late at night|write at three|hide a note|send them a poem)/],
    ["Ring Them", /^ring /],
    ["The Two of Us", /^(our page|our list|the two of you|this year together)$/, true],
  ];
  /* what comes first for each sort of person */
  const PICKS = {
    lover: [/^make love/, /^kiss$/, /^plan a date/, /^flirt$/, /^(conversation|talk about something)/, /^give a gift/, /^hug$/],
    friend: [/^(keep it secret|your secret)/, /^conversation/, /^flirt$/, /^make love/, /^(see where|ask out)/, /^(spend time|hang out)/, /^give a gift/, /^praise/],
    ex: [/^(try again|reconcile)/, /^conversation/, /^flirt$/, /^make love/, /^apolog/, /message/],
    parent: [/^conversation/, /^spend time/, /^hug$/, /^give a gift/, /^ask for advice/, /^praise/, /money/],
    child: [/^conversation/, /^(spend time|play)/, /^hug$/, /^praise/, /^give a gift/, /money/],
  };
  let tab = "talk";
  const extras = [], decor = [];
  const DID = { talk: "You talked", time: "You spent time together", compliment: "You said something kind", gift: "You gave a gift", date: "You went on a date", movie: "You went to the movies" };
  const LINES = {
    baby: { up: ["Goo goo!", "Hehe!"], down: ["Waaah!"], same: ["Ba?"] },
    kid: { up: ["Yay!", "You're the best!", "Again, again!"], down: ["That's mean!", "I'm telling!"], same: ["Okay...", "Can we play now?"] },
    adult: { up: ["That means a lot.", "I needed that.", "You always know what to say.", "I'm glad you're here."], down: ["Seriously?", "That hurt.", "I expected better from you."], same: ["Hm. Fair enough.", "If you say so.", "Right..."] },
  };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  const root = BL.el("section");
  root.id = "blClose";
  root.hidden = true;
  phone.append(root);
  let cur = null, fig = null, stage, card, last = 0, poll = 0, tucked = false, action = "", waiting = 0;

  const role = (p) => (BL.ties && BL.ties.role(p) ? BL.ties.role(p) : p.kind === "inlaw" ? BL.people.kinRole(p) : p.kind === "parent" ? p.obj.role : p.kind === "fam" ? relTitle(p.obj) : p.kind === "lover" ? (BL.people.tie && BL.people.tie(p) || [loverTitle(p.obj)])[0] : p.kind === "ex" ? "Ex" : p.kind === "new" ? "Someone new" : p.kind === "mate" ? "Classmate" : p.kind === "staff" ? p.obj.role || "Teacher" : p.kind === "work" ? { boss: "Your boss", coworker: "Coworker", employee: "Your employee" }[p.post] : p.obj.blSugar && BL.sugar ? BL.sugar.title(p) : p.obj.blLove && p.obj.blLove.fwb ? "Friends with benefits" : p.obj.best ? "Best Friend" : "Friend");
  const ownMenu = (p) => p.kind !== "new" && p.kind !== "inlaw";
  const keyOf = (r) => r.dataset.a || r.dataset.mg || r.dataset.exAct || (r.dataset.prof ? "prof" : (r.querySelector("b") || r).textContent.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"));
  const rows = () => (ownMenu(cur) ? [...sList.querySelectorAll(".row")].filter((r) => !r.classList.contains("dis") && (r.classList.contains("sm") || r.dataset.a)) : []);
  const rowFor = (a) => rows().find((r) => keyOf(r) === a) || null;
  const loadMenu = () => { if (!ownMenu(cur)) return; try { BL.people.openMenu(cur); } catch (e) { sList.replaceChildren(); console.warn("[bl] menu", e); } };
  const memories = (p) => [
    ...(p.obj.blMem || []),
    ...((p.obj.lw && p.obj.lw.mem) || []).map((m) => ({ a: m.a, t: m.t })),
  ].filter((m) => m && m.t).sort((x, y) => y.a - x.a);
  const remember = (BL.remember = (p, text) => {
    const list = (p.obj.blMem ||= []);
    if (list.some((m) => m.a === state.age && m.t === text)) return;
    list.push({ a: state.age, t: text });
    if (list.length > 12) list.shift();
  });
  const plain = (html) => { const d = new DOMParser().parseFromString(String(html), "text/html"); return d.body.textContent; };

  const speak = (text) => {
    stage.querySelector(".bl-bubble")?.remove();
    stage.append(BL.el("span", "bl-bubble big", BL.text(text)));
  };
  const baseMood = () => (cur.obj.rel < 25 ? "sad" : cur.obj.rel < 40 ? "angry" : "happy");
  const react = (delta) => {
    const voice = LINES[cur.age < 3 ? "baby" : cur.age < 13 ? "kid" : "adult"];
    const way = delta > 0 ? "up" : delta < 0 ? "down" : "same";
    fig.setMood(way === "up" ? "happy" : way === "down" ? (delta < -6 ? "angry" : "sad") : baseMood());
    fig.act(way === "up" ? (action === "compliment" ? "shy" : delta > 5 ? "jump" : "cheer") : way === "down" ? "no" : "nod", 2000);
    speak(pick(voice[way]));
    if (delta) {
      const n = BL.el("span", `bl-delta ${way}`, `${delta > 0 ? "♥ +" : "♡ "}${Math.round(delta)}`);
      stage.append(n);
      setTimeout(() => n.remove(), 1800);
    }
    if (delta > 0 && DID[action]) remember(cur, DID[action]);
    if (delta <= -5) remember(cur, "You fell out");
    root.dataset.reaction = way;
    setTimeout(() => cur && fig.setMood(baseMood()), 2600);
  };

  let stay = false; const folds = {};
  const drawCard = () => {
    const p = cur;
    const rel = Math.round(Math.max(0, Math.min(100, p.obj.rel || 0)));
    card.replaceChildren();
    const x = BL.el("button", "bl-x round", "✕");
    x.type = "button";
    x.setAttribute("aria-label", "Close");
    x.onclick = close;
    const bar = BL.el("div", "bl-relbar");
    bar.style.setProperty("--rel", `${rel}%`);
    bar.append(BL.el("b", "", `${rel}%`));
    card.append(x, BL.el("h3", "", p.name), BL.el("p", "bl-sub", `${role(p)}, ${p.age} ${p.age === 1 ? "year" : "years"} old${p.obj.blFrom && BL.names && BL.names.where(p.obj.blFrom) ? `. ${BL.text("From")} ${BL.names.where(p.obj.blFrom)}` : ""}${BL.love && BL.love.note ? BL.love.note(p) : ""}`), bar);
    const notes = BL.el("div", "bl-notes");
    const m = memories(p)[0];
    if (m) notes.append(BL.el("p", "", `${state.birthYear + m.a}: ${plain(m.t)}`));
    const gap = p.obj.seenAt == null ? null : state.age - p.obj.seenAt;
    const wants = BL.people && BL.people.want ? BL.people.want(p) : null;
    if (wants) notes.prepend(BL.el("p", "", `${wants[0]} ${wants[1]}`));
    const traits = p.age >= 6 && BL.bonds ? BL.bonds.model(p).traits : [];
    if (traits.length) notes.append(BL.el("p", "", `${BL.text("Personality")}: ${traits.map((x) => BL.text(x)).join(", ")}`));
    notes.append(BL.el("p", "", gap === 0 ? "Spent time together this year" : gap > 1 ? `Has not seen you in ${gap} years` : "You haven't spent time together this year"));
    card.append(notes);
    const grid = BL.el("div", "bl-grid");
    const add = (id, label, fn, cls = "") => {
      const b = BL.el("button", cls, BL.text(label));
      b.type = "button";
      b.dataset.do = id;
      b.onclick = fn;
      grid.append(b);
    };
    const menu = [];
    rows().forEach((r) => { const id = keyOf(r); menu.some((m) => m[0] === id) || menu.push([id, NAMES[id] || (r.querySelector("b") || r).textContent.trim(), groupOf[id] || "more"]); });
    /* teenagers keep the game's innocent date, without a Romance tab */
    const young = state.age < 18 || p.age < 18 || p.obj.blMe || p.obj.blSweet;
    const added = Object.fromEntries(TABS.map(([t]) => [t, t === "love" && (p.obj.blMe || p.obj.blSweet) ? [] : extras.flatMap((f) => f(t === "love" && BL.cousins && BL.cousins.asFriend ? BL.cousins.asFriend(p) : p, t) || [])])), have = new Set(Object.values(added).flat().map((x) => x.id));
    const more = (t) => added[t];
    const own = (t) => menu.filter(([id, , g]) => {
      if (id === "makelove" || id === "hookup" || (REPLACED[id] && have.has(REPLACED[id]))) return false;
      if (young && g === "love") return t === "hang" && (id === "date" || id === "askout" || id === "flirt");
      return g === t;
    });
    /* one of each button, near-twins behind one, the six that fit this person up top and the rest in closed groups */
    const key = (x) => BL.text(x.label).toLowerCase().replace(/[^a-z0-9]+/g, " ").trim(), seen = new Set();
    let all = [];
    TABS.forEach(([t]) => [...own(t).map(([a, l]) => ({ id: a, label: l, fn: () => doIt(a) })), ...more(t)].forEach((x) => { const k = key(x); if (!seen.has(k)) { seen.add(k); all.push({ ...x, t }); } }));
    TWINS.forEach(([label, re, choose]) => {
      const m = all.filter((x) => re.test(key(x)));
      if (m.length < 2) return;
      const one = { ...m[0], id: `twin-${label.toLowerCase().replace(/ /g, "-")}`, label, fn: choose
        ? () => BL.closeup.ask(label, [...m.map((x) => ({ id: x.id, label: x.label, fn: x.fn })), { id: "back", label: "Back", fn: drawCard }])
        : () => pick(m).fn() };
      all.splice(all.indexOf(m[0]), 1, one);
      all = all.filter((x) => !m.includes(x));
    });
    const want = BL.people && BL.people.want ? BL.people.want(p) : null;
    const kind = p.kind === "lover" || p.kind === "ex" || p.kind === "parent" ? p.kind : p.kind === "fam" && /child/.test(p.obj.kind || "") ? "child" : p.kind === "fam" && p.obj.kind !== "cousin" ? "parent" : "friend";
    const order6 = [...(want && want[0] === "💢" ? [/apolog|make up|sorry/] : []), ...(want && want[0] === "💬" ? [/message/] : []), ...PICKS[kind]];
    const picks = [];
    order6.forEach((re) => { const x = picks.length < 6 && all.find((y) => !picks.includes(y) && re.test(key(y))); if (x) picks.push(x); });
    all.forEach((x) => picks.length < 6 && !picks.includes(x) && x.sub === "What Fits Now" && picks.push(x));
    all.forEach((x) => picks.length < 4 && !picks.includes(x) && picks.push(x));
    const rest = all.filter((x) => !picks.includes(x));
    const tintOf = (t) => (t === "love" ? "pink" : t === "drama" ? "red" : t === "more" ? "plain" : "");
    const go = (x) => () => { tab = x.t; x.fn(); };
    picks.forEach((x) => add(x.id, x.label, go(x), x.cls || tintOf(x.t)));
    const tabs = TABS.filter(([t]) => t === "more" || rest.some((x) => x.t === t));
    if (!tabs.some(([t]) => t === tab)) tab = tabs.length ? tabs[0][0] : "talk";
    const strip = BL.el("div", "bl-tabs");
    tabs.forEach(([t, label]) => {
      const b = BL.el("button", t === tab ? "on" : "", BL.text(label));
      b.type = "button";
      b.dataset.tab = t;
      b.onclick = () => { tab = t; mark(); };
      strip.append(b);
    });
    decor.forEach((f) => { const e = f(p); e && (e.tagName === "BUTTON" ? grid : card).append(e); }); /* buttons belong with the other buttons */
    card.dataset.tab = tab;
    /* only the open tab's buttons show; the six on top always do */
    const mark = () => {
      card.dataset.tab = tab;
      strip.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
      const on = strip.querySelector(".on"); if (on) strip.scrollLeft = on.offsetLeft - 60;
      let at = "";
      [...grid.children].forEach((e) => { if (e.dataset.cat) at = e.dataset.cat; e.hidden = !!at && (at !== tab || !!e.dataset.cat); });
    };
    let first = true;
    tabs.forEach(([t, label]) => {
      const h = BL.el("h4", "bl-cat", BL.text(label));
      h.dataset.cat = t;
      if (first) { grid.append(strip); first = false; }
      grid.append(h);
    });
    tabs.forEach(([t]) => {
      const tint = tintOf(t), before = grid.querySelector(`[data-cat="${t}"]`).nextElementSibling, put = (e) => grid.insertBefore(e, before);
      const sets = new Map();
      rest.filter((x) => x.t === t).forEach((x) => { const k = !x.sub || x.sub === "What Fits Now" ? "" : x.sub; sets.has(k) || sets.set(k, []); sets.get(k).push(x); });
      const loose = sets.get("") || []; sets.delete("");
      const usual = sets.size > 1 && loose.length > 4;
      if (usual) sets.set("The Usual", loose.map((x) => ({ ...x, icon: "🏡" })));
      else loose.forEach((x) => { add(x.id, x.label, go(x), x.cls || tint); put(grid.lastElementChild); });
      sets.forEach((xs, k) => {
        const fk = `${t}|${k}`, on = folds[fk] ?? (sets.size === 1 && !loose.length), h5 = BL.el("button", `bl-fold${on ? " open" : ""}`), box = BL.el("div", `bl-foldbox${on ? " open" : ""}`);
        h5.type = "button"; h5.dataset.fold = k; h5.setAttribute("aria-expanded", String(on));
        const pic = xs.find((x) => x.icon);
        h5.append(BL.el("i", "", pic ? pic.icon : "•"), BL.el("span", "", BL.text(k)), BL.el("small", "", String(xs.length)));
        h5.onclick = () => { const o = (folds[fk] = !box.classList.contains("open")); box.classList.toggle("open", o); h5.classList.toggle("open", o); h5.setAttribute("aria-expanded", String(o)); };
        put(h5); put(box);
        xs.forEach((x) => { add(x.id, x.label, go(x), x.cls || tint); box.append(grid.lastElementChild); });
      });
      if (t !== "more") return;
      add("memories", "Memories", showMemories, tint);
      if (ownMenu(p)) add("more", "Classic List", () => { loadMenu(); tuck(); }, tint);
    });
    mark();
    /* other files add their own buttons once the card is up */
    setTimeout(() => grid.isConnected && mark());
    card.append(grid);
    /* after an action the card is drawn again: stay where the player was */
    stay = false;
  };
  const showMemories = () => {
    const list = memories(cur);
    const box = BL.el("div", "bl-memlist");
    if (!list.length) box.append(BL.el("p", "", BL.text("No shared memories yet. Go make some.")));
    list.forEach((m) => box.append(BL.el("p", "", `${state.birthYear + m.a}: ${plain(m.t)}`)));
    const back = BL.el("button", "wide", BL.text("Back"));
    back.type = "button";
    back.dataset.do = "back";
    back.onclick = drawCard;
    card.querySelector(".bl-notes").replaceWith(box);
    card.querySelector(".bl-grid").replaceChildren(back);
  };

  const doIt = (a) => {
    stay = true;
    action = a;
    loadMenu();
    const title = sTitle.textContent;
    const row = rowFor(a);
    if (!row) return drawCard();
    fig.act("lean", 900);
    waiting = Date.now();
    row.click();
    setTimeout(() => {
      if (!cur || tucked) return;
      if (screenEl.classList.contains("open") && sTitle.textContent !== title) tuck();
      else screenEl.classList.remove("open");
    }, 60);
  };
  /* steps aside for a full game screen, then comes back */
  const tuck = () => { tucked = true; root.hidden = true; phone.classList.remove("bl-close"); };
  /* the menu's rows stay readable, but a screen left "open" would hold back the game's follow-up popups */
  const show = () => { tucked = false; screenEl.classList.remove("open"); root.hidden = false; phone.classList.add("bl-close"); };
  const stillHere = () => (cur.kind === "new" ? BL.people.find(cur.obj) || cur : BL.people.find(cur.obj));

  const tick = () => {
    if (!cur) return;
    if (tucked) {
      if (!screenEl.classList.contains("open") && !BL.popup() && !popupQueue.length) resume();
      return;
    }
    /* cards that need an answer cover the person, so the reaction waits for them */
    if (document.querySelector("#evWrap.open, #jmWrap.open")) return;
    const here = stillHere();
    if (!here || state.dead) return close();
    const delta = (cur.obj.rel || 0) - last;
    if (Math.abs(delta) >= 0.5 || (waiting && document.querySelector(".notice-wrap"))) {
      last = cur.obj.rel || 0;
      waiting = 0;
      cur = here;
      react(delta);
      drawCard();
    }
  };
  function resume() {
    if (!cur || !tucked) return;
    const here = stillHere();
    if (!here || BL.current() !== "people") return close();
    cur = here;
    loadMenu();
    show();
    drawCard();
    tick();
  }
  function open(p, from) {
    close();
    cur = p;
    last = p.obj.rel || 0;
    action = "";
    waiting = 0;
    tab = "talk";
    /* an ex starts from whatever warmth is left, not from nothing */
    if (p.kind === "ex" && !p.obj.blWarm) {
      p.obj.blWarm = 1;
      p.obj.rel = Math.max(p.obj.rel || 0, 12 + ([...p.name].reduce((h, c) => h + c.charCodeAt(0), 0) % 34));
      last = p.obj.rel;
    }
    loadMenu();
    stage = BL.el("div", "bl-stage");
    card = BL.el("div", "bl-card");
    fig = BL.figure({ look: p.obj.look, g: p.g, age: p.age, seed: p.name, mood: baseMood(), setting: p.kind === "work" || p.kind === "staff" ? "work" : p.kind === "mate" ? "school" : "" });
    stage.append(fig);
    root.replaceChildren(stage, card);
    delete root.dataset.reaction;
    drawCard();
    show();
    if (from) {
      const a = from.getBoundingClientRect(), b = fig.getBoundingClientRect();
      if (a.width && b.width) fig.animate([
        { transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.bottom - b.bottom}px) scale(${Math.min(1, a.height / b.height)})` },
        { transform: "none" },
      ], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
    setTimeout(() => {
      if (!cur || cur.obj !== p.obj) return;
      fig.act(last < 25 ? "no" : "wave", 1800);
      speak(p.age < 3 ? "Goo goo!" : last < 25 ? "What do you want?" : p.obj.seenAt != null && state.age - p.obj.seenAt >= 2 ? "It's been so long!" : last > 75 ? `${BL.names && BL.names.hello(p.obj) || "Hey"}! So good to see you!` : BL.names && p.obj.blFrom && Math.random() < 0.5 ? `${BL.names.hello(p.obj)}! Oh, hi.` : "Oh, hi.");
    }, 420);
    poll = setInterval(tick, 150);
  }
  function close() {
    if (!cur) return;
    clearInterval(poll);
    cur = null;
    tucked = false;
    root.hidden = true;
    phone.classList.remove("bl-close");
    screenEl.classList.remove("open");
  }
  /* both of you in the picture: hug, kiss, hands, dance, five, photo, play */
  let duoTimer = 0;
  const duo = (kind, ms = 2600) => {
    clearTimeout(duoTimer);
    stage.querySelector(".bl-me")?.remove();
    const me = BL.figure({ look: state.look, g: /^f/i.test(state.gender || "") ? "f" : "m", age: state.age, outfit: BL.plainOutfit(state.wardrobe), seed: state.lifeId });
    me.classList.add("bl-me");
    stage.prepend(me);
    stage.dataset.duo = kind;
    if (kind === "kiss" || kind === "dance" || kind === "hug") BL.hearts(stage, kind === "kiss" ? 7 : 3);
    const here = stage;
    duoTimer = setTimeout(() => { delete here.dataset.duo; me.remove(); }, ms);
  };
  BL.hearts = (box, n) => {
    for (let i = 0; i < n; i++) {
      const h = BL.el("i", "bl-heart", "♥");
      h.style.left = `${34 + Math.random() * 32}%`;
      h.style.animationDelay = `${i * 0.18}s`;
      box.append(h);
      setTimeout(() => h.remove(), 2600 + i * 180);
    }
  };
  /* another part of the game already changed the bond and knows what this person answers */
  const reply = (r) => {
    if (!cur) return;
    const delta = Math.round((cur.obj.rel || 0) - last);
    last = cur.obj.rel || 0;
    action = "";
    waiting = 0;
    cur = stillHere() || cur;
    if (r.duo) duo(r.duo);
    stay = true;
    drawCard();
    speak(r.line);
    r.mood && fig.setMood(r.mood);
    fig.setFace(r.face || "");
    if (!r.duo) fig.act(r.act || (r.ok ? "cheer" : "no"), 2000);
    if (delta) {
      const n = BL.el("span", `bl-delta ${delta > 0 ? "up" : "down"}`, `${delta > 0 ? "♥ +" : "♡ "}${delta}`);
      stage.append(n);
      setTimeout(() => n.remove(), 1800);
    }
    root.dataset.reaction = r.ok ? "up" : delta < 0 ? "down" : "same";
    const f = fig;
    setTimeout(() => cur && f === fig && fig.setMood(baseMood()), 2800);
  };
  /* swaps the buttons for a small set of choices */
  const ask = (title, options) => {
    const grid = card.querySelector(".bl-grid");
    card.querySelectorAll(".bl-tabs, .bl-path, .bl-spark, .bl-likes").forEach((e) => e.remove());
    const box = card.querySelector(".bl-notes, .bl-memlist");
    box && box.replaceChildren(BL.el("p", "", BL.text(title)));
    grid.replaceChildren(...options.map((o) => {
      const b = BL.el("button", `${o.half ? "" : "wide "}${o.cls || ""}`, BL.text(o.label));
      b.type = "button";
      b.dataset.do = o.id;
      b.disabled = !!o.off;
      b.onclick = o.fn;
      return b;
    }));
    card.scrollTop = 0;
  };
  BL.closeup = { open, close, resume, reply, ask, duo, speak, redraw: () => cur && drawCard(), stay: () => { if (!cur) return; const y = card.scrollTop; drawCard(); card.scrollTop = y; }, current: () => cur, extend: (f) => extras.push(f), decorate: (f) => decor.push(f), figure: () => fig, hide: () => cur && (root.hidden = true), unhide: () => cur && show() };
  BL.onChange(close);
})();
