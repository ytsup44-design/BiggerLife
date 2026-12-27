/* BiggerLife close-up: the person steps forward, and reacts to whatever happens between you.
   Buttons press the game's own menu rows, so rules and results stay the game's. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL || !BL.people) return;
  const phone = document.querySelector(".phone");
  const screenEl = document.getElementById("screen");
  const MAIN = [["talk", "Talk"], ["time", "Spend Time"], ["compliment", "Praise"], ["gift", "Give a Gift"], ["date", "Date"], ["movie", "Movies"]];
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

  const role = (p) => (p.kind === "parent" ? p.obj.role : p.kind === "fam" ? relTitle(p.obj) : p.kind === "lover" ? loverTitle(p.obj) : p.obj.best ? "Best Friend" : "Friend");
  const rowFor = (a) => sList.querySelector(`.row[data-a="${a}"]:not(.dis)`);
  const memories = (p) => [
    ...(p.obj.blMem || []),
    ...((p.obj.lw && p.obj.lw.mem) || []).map((m) => ({ a: m.a, t: m.t })),
  ].filter((m) => m && m.t).sort((x, y) => y.a - x.a);
  const remember = (p, text) => {
    const list = (p.obj.blMem ||= []);
    if (list.some((m) => m.a === state.age && m.t === text)) return;
    list.push({ a: state.age, t: text });
    if (list.length > 12) list.shift();
  };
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
    card.append(x, BL.el("h3", "", p.name), BL.el("p", "bl-sub", `${role(p)}, ${p.age} ${p.age === 1 ? "year" : "years"} old`), bar);
    const notes = BL.el("div", "bl-notes");
    const m = memories(p)[0];
    if (m) notes.append(BL.el("p", "", `${state.birthYear + m.a}: ${plain(m.t)}`));
    const gap = p.obj.seenAt == null ? null : state.age - p.obj.seenAt;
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
    MAIN.filter(([a]) => rowFor(a)).slice(0, 6).forEach(([a, label]) => add(a, label, () => doIt(a)));
    add("memories", "Memories", showMemories, "wide");
    add("more", "Everything Else...", () => { BL.people.openMenu(cur); tuck(); }, "wide red");
    card.append(grid);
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
    action = a;
    BL.people.openMenu(cur);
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
  const stillHere = () => BL.people.list().find((p) => p.obj === cur.obj);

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
    BL.people.openMenu(cur);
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
    BL.people.openMenu(p);
    stage = BL.el("div", "bl-stage");
    card = BL.el("div", "bl-card");
    fig = BL.figure({ look: p.obj.look, g: p.g, age: p.age, seed: p.name, mood: baseMood() });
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
      speak(p.age < 3 ? "Goo goo!" : last < 25 ? "What do you want?" : p.obj.seenAt != null && state.age - p.obj.seenAt >= 2 ? "It's been so long!" : last > 75 ? "Hey! So good to see you!" : "Oh, hi.");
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
  BL.closeup = { open, close, resume };
  BL.onChange(close);
})();
