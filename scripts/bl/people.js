/* BiggerLife People: everyone you know, standing in the yard. Tapping someone opens the game's own menu. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  const phone = document.querySelector(".phone");
  const screenEl = document.getElementById("screen");
  const P = (BL.people = {});
  let filter = "all";
  let classic = false;

  const jailed = (e) => !!(e.jail && e.jail.until > state.age);
  const tagOf = (kind, e) => (kind === "ex" ? "Ex" : jailed(e) ? "In prison" : e.livesIn && e.livesIn !== state.country ? "Abroad" : "");
  const entry = (kind, obj, i, age, g) => ({
    key: `${kind}:${i}`,
    kind,
    obj,
    i,
    age,
    g: g || "m",
    name: `${obj.first || ""} ${obj.last || (kind === "parent" ? SURNAME : "")}`.trim(),
    rel: Math.max(0, Math.min(100, Number(obj.rel) || 0)),
    tag: tagOf(kind, obj),
  });
  P.list = () => [
    ...state.parents.map((o, i) => !o.dead && entry("parent", o, i, o.ageAtBirth + state.age, o.gender)),
    ...state.family.map((o, i) => !o.dead && famOn(o) && relAge(o) >= 0 && entry("fam", o, i, relAge(o), o.g)),
    ...state.lovers.map((o, i) => entry("lover", o, i, loverAge(o), o.g)),
    ...state.exes.map((o, i) => !o.dead && entry("ex", o, i, loverAge(o), o.g)),
    ...state.friends.map((o, i) => !o.dead && entry("friend", o, i, friendAge(o), o.g)),
  ].filter(Boolean);
  /* people from work stand apart, so the yard stays about your own life */
  const once = (o, fallback) => { if (!Number.isFinite(o.rel)) o.rel = fallback; return o; };
  P.work = () => {
    const out = [];
    const job = state.job || {};
    if (job.boss && job.boss.look) out.push({ ...entry("work", once(job.boss, 50), 0, job.boss.age || 45, job.boss.g), key: "boss:0", post: "boss" });
    (job.coworkers || []).forEach((o, i) => o.look && out.push({ ...entry("work", once(o, 50), i, o.age || 30, o.g), key: `coworker:${i}`, post: "coworker" }));
    (state.biz || []).forEach((b, n) => (b.crew || []).slice(0, 12).forEach((o, i) => o.look && out.push({ ...entry("work", once(o, 50), i, bizYear() - o.born, o.g), key: `employee:${n}-${i}`, post: "employee", biz: b })));
    return out;
  };
  /* your class and teachers, while you go to school. Teachers and pupils are never a couple. */
  P.school = () => {
    const s = state.school;
    if (!s || state.dead) return [];
    return [...(s.classmates || []).map((o, i) => ({ ...entry("mate", once(o, 40), i, personAge(o), o.g), key: `mate:${i}` })), ...(s.faculty || []).map((o, i) => ({ ...entry("staff", once(o, 50), i, personAge(o), o.g), key: `staff:${i}`, name: o.title || `${o.first} ${o.last}` }))];
  };
  P.find = (obj) => P.list().find((p) => p.obj === obj) || P.work().find((p) => p.obj === obj) || P.school().find((p) => p.obj === obj) || (P.kin ? P.kin("all", true).find((p) => p.obj === obj) : undefined);
  /* someone you have never met before; they are only in your life if you keep in touch */
  P.stranger = () => {
    const o = makeLover({ g: PG() === "f" ? "m" : "f", sexuality: "Straight" });
    return { ...entry("new", o, 0, loverAge(o), o.g), key: "new:0" };
  };
  const GROUP = { family: ["parent", "fam"], love: ["lover", "ex"], friends: ["friend"] };

  const root = BL.el("section");
  root.id = "blPeople";
  root.hidden = true;
  const head = BL.el("header");
  const listBtn = BL.el("button", "bl-list", "☰");
  listBtn.type = "button";
  listBtn.setAttribute("aria-label", "Full list");
  head.append(BL.el("h2", "", BL.text("Your People")), listBtn);
  const wall = BL.el("div", "bl-wall");
  const tree = BL.el("button", "bl-tree", BL.text("Family Tree"));
  tree.type = "button";
  const portraits = BL.el("div", "bl-portraits");
  wall.append(tree, portraits);
  const yard = BL.el("div", "bl-yard");
  const ground = BL.el("div", "bl-ground");
  yard.append(ground);
  const filters = BL.el("div", "bl-filters");
  [["all", "Everyone"], ["family", "Family"], ["love", "Love"], ["friends", "Friends"], ["work", "Work"], ["school", "School"]].forEach(([k, label]) => {
    const b = BL.el("button", "", BL.text(label));
    b.type = "button";
    b.dataset.f = k;
    b.onclick = () => { filter = k; render(); yard.scrollLeft = 0; };
    filters.append(b);
  });
  const sides = BL.el("div", "bl-filters bl-sides"); let sideOf = "all"; sides.hidden = true;
  const status = BL.el("p", "bl-status");
  const acts = BL.el("div", "bl-acts");
  const act = (id, label, fn) => {
    const b = BL.el("button", "", BL.text(label));
    b.type = "button";
    b.dataset.act = id;
    b.onclick = fn;
    acts.append(b);
    return b;
  };
  act("friends", "Make Friends", () => (BL.town && BL.town.enterTab() ? BL.town.enter("park") : openActivities()));
  act("memories", "Memories", () => (window.FL_LW && FL_LW.openJournal ? (FL_LW.openJournal(), screenEl.classList.add("open")) : BL.history.open()));
  const meet = act("meet", "Meet Someone New", () => {
    const m = (state.blMet = state.blMet && state.blMet.age === state.age ? state.blMet : { age: state.age, n: 0 });
    if (m.n >= 4) return notice(BL.text("Quiet night"), BL.text("You've met everyone worth meeting this year. Try again next year."), null, true);
    m.n++;
    BL.closeup.open(P.stranger());
  });
  const spend = act("spend", "Spend Time With All", () => spendTimeWithAll());
  root.append(head, wall, yard, filters, sides, status, acts);
  phone.append(root);

  tree.onclick = () => openFamilyTree();
  listBtn.onclick = () => { classic = true; openRelationships(); };

  /* renders the game's own menu for this person */
  const open = (P.openMenu = (p) => {
    if (p.kind === "parent") openParent(p.i);
    else if (p.kind === "fam") openRelative(p.i);
    else if (p.kind === "lover") openLover(p.i);
    else if (p.kind === "friend") openFriend(p.i);
    else if (p.kind === "mate" || p.kind === "staff") openSchoolPerson(p.kind === "mate" ? "cm" : "fac", p.i, () => document.getElementById("screen").classList.remove("open"));
    else if (p.post === "employee") openCrewPerson(p.biz, p.i);
    else if (p.kind === "work") openCoworkerPerson(p.post === "boss" ? "boss" : p.i);
    else {
      openExes();
      const row = sList.querySelector(`[data-ex="${p.i}"]`);
      row && row.click();
    }
    sSub.style.display = "none";
    screenEl.classList.add("open");
  });

  /* prison and the psychiatric ward cut you off: you can look, but visits go through the Work tab's own menu */
  const missYou = (b) => {
    fig(b).act("wave");
    b.querySelector(".bl-bubble")?.remove();
    const s = BL.el("span", "bl-bubble", BL.text("I miss you. Come home soon."));
    fig(b).append(s);
    setTimeout(() => s.remove(), 2400);
  };
  const fig = (b) => b.fig;

  const person = (p, self) => {
    const b = BL.el("button", "bl-person");
    b.type = "button";
    b.dataset.key = self ? "me" : p.key;
    const label = BL.el("span", "bl-name");
    label.append(BL.el("b", "", self ? BL.text("You") : p.name.split(" ")[0] || "?"));
    if (!self && p.kind !== "ex") {
      const bar = BL.el("i", p.rel < 25 ? "low" : p.rel < 50 ? "mid" : "");
      bar.style.setProperty("--rel", `${p.rel}%`);
      label.append(bar);
    }
    if (!self && p.tag) label.append(BL.el("em", "", BL.text(p.tag))); const tie = !self && P.tie(p); if (tie) label.append(BL.el("em", `tie ${tie[1]}`, BL.text(tie[0])));
    const g = self ? (/^f/i.test(state.gender || "") ? "f" : "m") : p.g;
    const fig = BL.figure(self
      ? { look: state.look, g, age: state.age, outfit: BL.plainOutfit(state.wardrobe), seed: state.lifeId }
      : { look: p.obj.look, g, age: p.age, seed: p.name, mood: p.rel < 25 ? "sad" : p.rel < 40 ? "angry" : "happy" });
    b.append(fig, label);
    b.onclick = () => (BL.confined() && !self ? missYou(b) : self ? openProfile() : BL.closeup.open(p, b));
    b.fig = fig;
    b.p = p;
    return b;
  };

  /* Two front rows of three fill the first view, closest first. Exes go in a third row at the back. */
  /* what somebody is to you, in two words. [short name, kind] */
  P.tie = (p) => {
    const o = p.obj, f = p.g === "f"; if (!o || p.kind === "ex") return null;
    if (o.blSugar) return o.blSugar.side === "me" ? ["Sugar baby", "client"] : [f ? "Sugar mommy" : "Sugar daddy", "sugar"];
    const main = state.lovers.find((l) => l.main) || state.lovers[0], taken = !!main && main !== o, open = main && main.blLove && main.blLove.agree === "open";
    if (p.kind === "lover") { if (o === main || o.married) return [loverTitle(o), "main"]; return [open ? "Also yours" : f ? "Side chick" : "Side guy", "side"]; }
    const secret = state.blSecrets && state.blSecrets.list && state.blSecrets.list.some((s) => s.with === p.name && state.age - s.a <= 3), affair = o.blNbx && o.blNbx.affair != null && state.age - o.blNbx.affair <= 3;
    if (taken && !open && (secret || affair)) return [f ? "Side chick" : "Side guy", "side"];
    if (o.blLove && o.blLove.fwb) return ["Friends with benefits", "fwb"];
    return null;
  };
  const LOVE = { main: 0, sugar: 1, fwb: 2, side: 3, client: 4 }, clients = (l) => l.filter((p) => (P.tie(p) || [])[1] === "client");
  const PITCH = 118;
  const place = (node, x, row) => {
    node.style.left = `${x}px`;
    node.classList.add(`row${row}`);
    ground.append(node);
    return x + PITCH;
  };

  const portraitList = () => [...state.parents, ...state.family].filter((e) => e.dead);
  function render() {
    if (root.hidden || typeof state === "undefined") return;
    const all = P.list();
    if (filter === "school" && !state.school) filter = "all";
    const shown = filter === "work" ? P.work() : filter === "school" ? P.school() : filter === "family" && P.kin ? [...(["all", "mine"].includes(sideOf) ? all.filter((p) => GROUP.family.includes(p.kind)) : []), ...(sideOf === "mine" ? [] : P.kin(sideOf))] : all.filter((p) => filter === "all" || GROUP[filter].includes(p.kind) || (filter === "love" && P.tie(p)));
    /* love: your partner first, then the others. The ones you spoil stand on their own, to the side */
    const side = filter === "love" ? clients(shown) : [], rank = (p) => (filter === "love" ? LOVE[(P.tie(p) || [])[1]] ?? 2 : 0);
    const near = shown.filter((p) => p.kind !== "ex" && !side.includes(p)).sort((a, b) => rank(a) - rank(b) || b.rel - a.rel);
    const exes = shown.filter((p) => p.kind === "ex");
    root.style.setProperty("--fh", `${Math.max(96, Math.min(196, Math.round(yard.clientHeight * 0.5)))}px`);
    const left = Math.max(0, (yard.clientWidth - 3 * PITCH) / 2);
    ground.replaceChildren();
    place(person(null, true), left + PITCH, 0);
    let width = yard.clientWidth;
    near.forEach((p, n) => {
      /* slots 0-4 surround you; after that, pairs continue to the right */
      const slot = n < 5 ? [[0, 0], [0, 2], [1, 0.5], [1, 1.5], [1, 2.5]][n] : [(n - 5) % 2, 3 + Math.floor((n - 5) / 2) + ((n - 5) % 2) * 0.5];
      const [row, col] = [slot[0], slot[1]];
      width = Math.max(width, place(person(p), left + col * PITCH, row) + left);
    });
    if (side.length) {
      const from = Math.max(left + 3 * PITCH, near.length > 5 ? width : 0) + 18, sign = BL.el("div", "bl-sidesign", BL.text("The ones you spoil")); sign.style.left = `${from}px`; sign.style.width = `${Math.max(150, Math.ceil(side.length / 2) * PITCH + 24)}px`; ground.append(sign);
      side.forEach((p, n) => (width = Math.max(width, place(person(p), from + 12 + Math.floor(n / 2) * PITCH + (n % 2) * PITCH * 0.5, n % 2) + 30)));
    }
    exes.forEach((p, n) => (width = Math.max(width, place(person(p), left + (n + 0.25) * PITCH, 2))));
    ground.style.width = `${width}px`;

    portraits.replaceChildren(...portraitList().map((e) => {
      const fig = BL.el("figure", "bl-portrait");
      const frame = BL.el("div");
      try { frame.append(npcFace(e.look, e.g || e.gender || "m", e.diedAge || 70, "happy", "bl-pface")); } catch {}
      const died = state.birthYear + e.diedAt;
      const years = Number.isFinite(died - e.diedAge) ? `${died - e.diedAge} to ${died}` : "";
      fig.append(frame, BL.el("figcaption", "", e.first || ""), BL.el("small", "", years));
      return fig;
    }));

    filters.querySelectorAll("button").forEach((b) => { b.classList.toggle("on", b.dataset.f === filter); if (b.dataset.f === "school") b.hidden = !state.school; if (b.dataset.f === "work") b.hidden = !!state.school && !state.job && !(state.biz || []).length; });
    const names = filter === "family" && P.sides ? P.sides() : []; sides.hidden = !names.length; if (!sides.hidden) sides.replaceChildren(...[{ id: "all", label: BL.text("Everybody") }, { id: "mine", label: BL.text("My side") }, ...names].map((s) => { const b = BL.el("button", s.id === sideOf ? "on" : "", s.label); b.type = "button"; b.dataset.side = s.id; b.onclick = () => { sideOf = s.id; render(); yard.scrollLeft = 0; }; return b; })); else sideOf = "all";
    const missed = all
      .filter((p) => p.kind !== "ex" && p.obj.seenAt != null && state.age - p.obj.seenAt >= 2)
      .sort((a, b) => a.obj.seenAt - b.obj.seenAt)[0];
    status.textContent = `${all.length} ${all.length === 1 ? "person" : "people"}.` + (missed ? ` ${missed.name} has not seen you in years.` : "");
    const shut = BL.confined();
    acts.hidden = listBtn.hidden = shut;
    if (shut) status.textContent = BL.text("You can't reach anyone from in here. Visits and letters are in Work.");
    if (filter === "work" && !shut) status.textContent = shown.length ? `${shown.length} ${shown.length === 1 ? "person" : "people"} at work.` : BL.text("Nobody at work yet. Get a job or start a business.");
    if (filter === "family" && !shut) status.textContent = `${shown.length} ${BL.text("in the family")}.${P.shut ? P.shut() : ""}`;
    if (filter === "school" && !shut) status.textContent = `${shown.length} people at your school.`;
    if (filter === "love" && !shut) { const n = side.length; status.textContent = near.length || n ? `${near.length} ${BL.text(near.length === 1 ? "person" : "people")}${n ? ` · ${n} ${BL.text(n === 1 ? "you spoil, on the right" : "you spoil, on the right")} →` : ""}` : BL.text("Nobody yet. Your phone knows some people."); }
    spend.hidden = state.age < 13 || filter === "work" || filter === "school";
    meet.hidden = filter !== "love" || state.age < 18;
  }
  const soon = BL.later(render);

  BL.onChange((name) => {
    root.hidden = name !== "people";
    if (!root.hidden) { filter = "all"; yard.scrollLeft = 0; render(); }
  });
  /* The game's menus go "back" to the Relationships list. While in People, that means back to the yard. */
  new MutationObserver(() => {
    if (BL.current() !== "people" || classic || sTitle.textContent !== "RELATIONSHIPS" || !sList.querySelector("[data-p],[data-fam],[data-fr],[data-lover],[data-exes],[data-pet]")) return;
    screenEl.classList.remove("open");
    soon();
    BL.closeup.resume();
  }).observe(sList, { childList: true });
  new MutationObserver(() => {
    if (!screenEl.classList.contains("open")) classic = false;
    soon();
  }).observe(screenEl, { attributes: true, attributeFilter: ["class"] });
  for (const id of ["evWrap", "jmWrap", "toast"]) new MutationObserver(soon).observe(document.getElementById(id), { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(soon).observe(document.getElementById("log"), { childList: true, subtree: true });
  addEventListener("resize", soon);

  /* the yard is alive: every few seconds someone in view waves, or says something true about the two of you */
  const lineFor = (p) => {
    if (p.age < 3) return "Goo goo!";
    if (p.rel < 25) return "Hmph.";
    if (p.obj.seenAt != null && state.age - p.obj.seenAt >= 2) return "Where have you been?";
    return p.rel > 75 ? "Hey, you!" : "Hi there.";
  };
  setInterval(() => {
    if (root.hidden || document.hidden || BL.busy()) return;
    const box = yard.getBoundingClientRect();
    const seen = [...ground.querySelectorAll(".bl-person")].filter((b) => {
      const r = b.getBoundingClientRect();
      return b.p && b.p.kind !== "ex" && r.left >= box.left && r.right <= box.right;
    });
    const b = seen[Math.floor(Math.random() * seen.length)];
    if (!b) return;
    b.fig.act(b.p.rel < 25 ? "no" : "wave");
    const bubble = BL.el("span", "bl-bubble", BL.text(lineFor(b.p)));
    b.fig.append(bubble);
    setTimeout(() => bubble.remove(), 2200);
  }, 4200);
})();
