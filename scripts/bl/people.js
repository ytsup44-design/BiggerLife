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
  const tree = BL.el("button", "bl-tree", BL.text("Family Tree")); tree.type = "button"; tree.dataset.act = "tree";
  const portraits = BL.el("div", "bl-portraits");
  const yard = BL.el("div", "bl-yard");
  const ground = BL.el("div", "bl-ground");
  yard.append(ground);
  const filters = BL.el("div", "bl-filters");
  [["all", "All"], ["family", "Family"], ["love", "Love"], ["friends", "Friends"], ["side", "On the Side"], ["work", "Work"], ["school", "School"]].forEach(([k, label]) => {
    const b = BL.el("button", "", BL.text(label));
    b.type = "button";
    b.dataset.f = k;
    b.onclick = () => { filter = k; render(); yard.scrollLeft = 0; hello(); };
    filters.append(b);
  });
  const sides = BL.el("div", "bl-filters bl-sides"); sides.hidden = true;
  const status = BL.el("button", "bl-status"); status.type = "button";
  /* everything you can do here sits in one menu, with pictures. Other files put their own buttons in .bl-acts */
  const menu = BL.el("div", "bl-domenu"); menu.hidden = true;
  const acts = BL.el("div", "bl-acts");
  const foot = BL.el("div", "bl-peoplefoot"), doBtn = BL.el("button", "bl-dosome", BL.text("Do Something")); doBtn.type = "button"; doBtn.dataset.do = "menu"; foot.append(doBtn);
  const PIC = { friends: "scene-park", memories: "scene-fh-stairs", meet: "scene-vip", spend: "scene-restaurant", street: "scene-street", flutter: "scene-evening", news: "scene-cafe", party: "scene-frat", tree: "famtree", house: "scene-fh-1", trio: "scene-love-suite", kin: "scene-kitchen" };
  const dress = () => acts.querySelectorAll("button").forEach((b) => { if (b.dataset.pic) return; const k = PIC[b.dataset.act] || "scene-street"; b.dataset.pic = k; b.style.setProperty("--pic", `url("${new URL(`bl/${k}.${k === "famtree" ? "svg" : "webp"}`, document.baseURI).href}")`); });
  P.menu = (on) => { menu.hidden = !on; doBtn.classList.toggle("on", !!on); if (on) dress(); };
  doBtn.onclick = () => P.menu(menu.hidden);
  menu.onclick = (e) => { if (e.target === menu || e.target.closest(".bl-acts button")) P.menu(false); };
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
    m.n++;
    BL.closeup.open(P.stranger());
  });
  const spend = act("spend", "Spend Time With All", () => spendTimeWithAll());
  acts.append(tree); act("house", "Family House", () => BL.dynasty && BL.dynasty.page());
  menu.append(BL.el("h3", "", BL.text("Do Something")), acts);
  root.append(head, filters, sides, yard, status, foot, menu);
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
  const fig = (b) => b.draw();

/* how they feel about you right now, as one small face */
  P.moodOf = (p) => { const o = p.obj, S = BL.social, m = S && S.mind ? S.mind(p) : {}, rel = p.rel; if (p.age < 3) return "👶"; if (jailed(o)) return "😔"; if (o.unresolvedArgument || (m.resentment || 0) >= 45) return "😡"; if (p.kind === "ex") return rel >= 60 ? "🙂" : rel >= 30 ? "😐" : "😒"; if (rel < 25) return "😠"; const hot = S && S.romantic && S.romantic(p) && S.attracted(p) && BL.romance ? BL.romance.model(p).spark : 0; if (hot >= 70) return "😍"; if (hot >= 48) return "😏"; if (o.seenAt != null && state.age - o.seenAt >= 2) return "🥺"; return rel >= 82 ? "🤗" : rel >= 55 ? "😊" : rel >= 38 ? "😐" : "🙁"; };
  /* what they want from you: [sign, in words] */
  P.want = (p) => { const o = p.obj, t = state.blMsgs && state.blMsgs.t && state.blMsgs.t[p.name], n = p.name.split(" ")[0], tx = BL.text; if (p.dead || jailed(o)) return null; if (o.unresolvedArgument) return ["💢", `${n} ${tx("is still angry with you.")}`]; if (t && t.new) return ["💬", `${n} ${tx("wrote to you.")}`]; if (p.kind === "lover" && BL.romance && p.age >= 18 && BL.romance.model(p).spark < 30) return ["💔", `${n} ${tx("needs some love.")}`]; if (["parent", "fam", "friend", "lover"].includes(p.kind) && p.age >= 3 && o.seenAt != null && state.age - o.seenAt >= 2) return ["🥺", `${n} ${tx("hasn't seen you in years.")}`]; if (o.pregnant || (state.babies || []).some((b) => b && b.mother === o)) return ["🍼", `${n} ${tx("is expecting.")}`]; return null; };
  const tieOf = (p) => { const t = P.tie(p); if (t) return t; const o = p.obj, f = p.g === "f"; if (p.kind === "parent") return [f ? "Mother" : "Father", "kin"]; if (p.kind === "fam") { let l = ""; try { l = relLabel(o) || ""; } catch {} return [l ? l[0].toUpperCase() + l.slice(1) : "Family", "kin"]; } if (p.kind === "ex") return ["Ex", "ex"]; if (p.bed) return [o.n > 1 ? `${o.n} ${BL.text("nights")}` : "One night", "bed"]; if (p.street) return ["Neighbor", "bed"]; if (p.kind === "friend") return [p.rel >= 82 ? "Best friend" : "Friend", "pal"]; if (p.kind === "work") return [{ boss: "Boss", employee: "Employee" }[p.post] || "Coworker", "pal"]; if (p.kind === "staff") return ["Teacher", "pal"]; if (p.kind === "mate") return ["Classmate", "pal"]; return ["", ""]; };
  const person = (p, self) => {
    const b = BL.el("button", "bl-person");
    b.type = "button";
    b.dataset.key = self ? "me" : p.key;
    const label = BL.el("span", "bl-name"), first = self ? BL.text("You") : p.name.split(" ")[0] || "?";
    const nm = BL.el("b", ""); if (!self) nm.append(BL.el("s", "", P.moodOf(p))); nm.append(first); label.append(nm);
    const tie = !self && tieOf(p); if (tie && tie[0]) label.append(BL.el("em", `tie ${tie[1]}`, BL.text(tie[0]).replace(/^\w/, (c) => c.toUpperCase()))); if (!self && p.tag && p.tag !== "Ex") label.append(BL.el("em", "tag", BL.text(p.tag)));
    const holder = BL.el("span", "bl-stand"), g = self ? (/^f/i.test(state.gender || "") ? "f" : "m") : p.g;
    b.append(holder, label);
    /* the figure is only drawn once somebody comes into view: a big family doesn't slow the page down */
    b.draw = () => { if (b.fig) return b.fig; const fig = BL.figure(self
      ? { look: state.look, g, age: state.age, outfit: BL.plainOutfit(state.wardrobe), seed: state.lifeId }
      : { look: p.obj.look, g, age: p.age, seed: p.name, mood: p.rel < 25 ? "sad" : p.rel < 40 ? "angry" : "happy" }); holder.append(fig); b.fig = fig; const w = !self && P.want(p); if (w) { const s = BL.el("i", "bl-want", w[0]); s.title = w[1]; holder.append(s); } return fig; };
    b.onclick = () => (BL.confined() && !self ? missYou(b) : self ? openProfile() : BL.closeup.open(p, b));
    b.p = p;
    return b;
  };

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
  /* ================= little groups, each in its own place ================= */
  let PITCH = 108; const FLOOR = { livingroom: "#ce6857", kitchen: "#a94a36", garden: "#cfe6ac", "fh-1": "#a9b56d", "fh-2": "#adb970", "fh-3": "#acb76e", park: "#cfc477", studentbar: "#824d2f", cafe: "#dca361", office: "#91a0b0", breakroom: "#dcded4", evening: "#8a416f", street: "#79818a", vip: "#3f2a3f", "love-motel": "#6f2f35", morning: "#e1a85a", restaurant: "#69342c", hallway: "#e9dfca", nursery: "#e4bb7e", playground: "#f1e09e", cafeteria: "#dc8154", yard: "#e8af6c", "ln-gulf": "#e2cc98", "ln-souk": "#cba160", "ln-home-gulf": "#9b3c37", "ln-home-europe": "#af5c39", "ln-home-asia": "#c1ad66", "ln-home-india": "#993e52", "ln-home-latin": "#dc615a", "ln-home-levant": "#728172", "ln-britain": "#8f8c95", "ln-france": "#b2a99d", "ln-italy": "#c6ab7d", "ln-japan": "#43436d", "ln-germany": "#a1958a", campus: "#d4d18c", cemetery: "#b5a977" };
  const portraitList = () => [...state.parents, ...state.family].filter((e) => e.dead), byRel = (l) => l.sort((a, b) => b.rel - a.rel);
  const FAM = [["Parents", "livingroom", (p) => p.kind === "parent" || /stepparent/.test(p.obj.kind)], ["Brothers and Sisters", "kitchen", (p) => /sibling/.test(p.obj.kind || "")], ["Children", "playground", (p) => p.obj.kind === "child"], ["Grandchildren", "nursery", (p) => p.obj.kind === "grandchild"], ["Grandparents", "garden", (p) => p.obj.kind === "grandparent"], ["Aunts, Uncles, Cousins", "house", (p) => ["auntuncle", "cousin", "cousinkid"].includes(p.obj.kind)], ["Nieces and Nephews", "playground", (p) => p.obj.kind === "nibling"]];
  const ROLES = ["mother", "father", "sister", "brother", "grandmother", "grandfather", "aunt", "uncle", "aunt2", "uncle2", "cousin", "cousin2", "cousin3", "niece", "nephew", "exwife", "exhusband"], house = () => `fh-${BL.dynasty && BL.dynasty.lvl ? BL.dynasty.lvl() : 1}`;
  const familyOf = (l) => { const out = [], left = new Set(l); FAM.forEach(([t, bg, ok]) => { const x = l.filter((p) => left.has(p) && ok(p)); x.forEach((p) => left.delete(p)); if (x.length) out.push({ id: t, title: t, bg: bg === "house" ? house() : bg, l: x }); }); if (left.size) out.push({ id: "rest", title: "More Family", bg: "morning", l: [...left] }); return out; };
  const sideGroups = (all) => { const exes = all.filter((p) => p.kind === "ex"), s = P.slept ? P.slept() : [], ago = (p) => state.age - (p.obj.lovedAt ?? p.obj.at ?? state.age), hot = s.filter((p) => ago(p) <= 1 && !(p.bed && (p.obj.n || 1) < 2)), rest = s.filter((p) => !hot.includes(p)), year = (l) => l.sort((a, b) => ago(a) - ago(b)); return [{ id: "now", title: "Still Going On", bg: "love-motel", l: year(hot) }, { id: "once", title: "One Night", bg: "vip", l: year(rest.filter((p) => ago(p) < 6 && p.bed)) }, { id: "was", title: "It Was Something", bg: "evening", l: year(rest.filter((p) => ago(p) < 6 && !p.bed)) }, { id: "long", title: "Long Ago", bg: "restaurant", l: year(rest.filter((p) => ago(p) >= 6)) }, { id: "exgood", title: "Exes: Still Friends", bg: "cafe", l: byRel(exes.filter((p) => p.rel >= 50)) }, { id: "exbad", title: "Exes: Better Not", bg: "street", l: byRel(exes.filter((p) => p.rel < 50)) }].filter((g) => g.l.length); };
  const groupsOf = (f, all) => {
    const love = all.filter((p) => p.kind === "lover"), fam = all.filter((p) => ["parent", "fam"].includes(p.kind)), fr = byRel(all.filter((p) => p.kind === "friend")), seeing = fr.filter((p) => P.tie(p)), me = (l) => ["me", ...l];
    if (f === "family") return [...familyOf(fam), ...(P.sides ? P.sides().map((s) => ({ id: s.id, title: `${s.label.replace(/ side$/, "")} ${BL.text("Family")}`, raw: true, bg: "morning", l: P.kin(s.id).sort((a, b) => ROLES.indexOf(a.obj.role) - ROLES.indexOf(b.obj.role)) })).filter((g) => g.l.length) : []), ...(portraitList().length ? [{ id: "gone", title: "Not Forgotten", bg: "cemetery", l: [], gone: 1 }] : [])];
    if (f === "love") { const l = [...love, ...seeing].sort((a, b) => (LOVE[(P.tie(a) || [])[1]] ?? 2) - (LOVE[(P.tie(b) || [])[1]] ?? 2) || b.rel - a.rel), c = clients(l), main = l.filter((p) => (P.tie(p) || [])[1] === "main" && !c.includes(p)), others = l.filter((p) => !main.includes(p) && !c.includes(p)); return [{ id: "you", title: main.length ? "You Two" : "You", bg: "park", l: me(main) }, ...(others.length ? [{ id: "seeing", title: "You're Seeing Them", bg: "restaurant", l: others }] : []), ...(c.length ? [{ id: "spoil", title: "The ones you spoil", bg: "vip", l: c }] : [])]; }
    if (f === "friends") { const far = fr.filter((p) => p.obj.seenAt != null && state.age - p.obj.seenAt >= 2), best = fr.filter((p) => p.rel >= 75 && !far.includes(p)), ok = fr.filter((p) => !best.includes(p) && !far.includes(p)); return [{ id: "best", title: best.length ? "Best Friends" : "You", bg: "studentbar", l: me(best) }, ...(ok.length ? [{ id: "ok", title: "Friends", bg: "cafe", l: ok }] : []), ...(far.length ? [{ id: "far", title: "Call Them Again", bg: "street", l: far }] : [])]; }
    if (f === "side") { const g = sideGroups(all); return g.length ? g : [{ id: "none", title: "Nobody. Yet", bg: "love-motel", l: ["me"] }]; }
    if (f === "work") { const w = P.work(), b = w.filter((p) => p.post === "boss"), c = byRel(w.filter((p) => p.post === "coworker")), e = w.filter((p) => p.post === "employee"); return [{ id: "work", title: "Your Workplace", bg: "office", l: me(b) }, ...(c.length ? [{ id: "cow", title: "Coworkers", bg: "breakroom", l: c }] : []), ...(e.length ? [{ id: "emp", title: "Your Own People", bg: "startup", l: e }] : [])]; }
    if (f === "school") { const s = P.school(); return [{ id: "class", title: "Your Class", bg: "cafeteria", l: me(byRel(s.filter((p) => p.kind === "mate"))) }, { id: "staff", title: "Teachers", bg: "campus", l: s.filter((p) => p.kind === "staff") }].filter((g) => g.l.length); }
    const s = sideGroups(all), sl = s.flatMap((g) => g.l), slept = new Set(sl.map((p) => p.name)), pals = fr.filter((p) => !slept.has(p.name) && !(P.tie(p) && !clients([p]).length)), l2 = [...love, ...seeing.filter((p) => !slept.has(p.name))]; return [{ id: "you", title: l2.length ? "Love" : "You", bg: "park", l: me(l2) }, ...(fam.length ? [{ id: "fam", title: "Family", bg: house(), l: familyOf(fam).flatMap((g) => g.l) }] : []), ...(pals.length ? [{ id: "pals", title: "Friends", bg: "yard", l: pals }] : []), ...(sl.length ? [{ id: "side", title: "On the Side", bg: "vip", l: sl.slice(0, 8), more: sl.length > 8 ? sl.length - 8 : 0 }] : [])];
  };
  /* who belongs together, and who'd better stand far apart */
  const pairOf = (l) => { const out = [], ppl = l.filter((p) => p !== "me"), par = ppl.filter((p) => p.kind === "parent"), kin = (r) => ppl.find((p) => p.kind === "inlaw" && p.obj.role === r); if (par.length === 2 && !state.parentsDivorced && !par.some((p) => p.obj.divorced || p.obj.left)) out.push(par); if (kin("mother") && kin("father")) out.push([kin("mother"), kin("father")]); if (kin("grandmother") && kin("grandfather")) out.push([kin("grandmother"), kin("grandfather")]); if (BL.alive) BL.alive.db().pairs.forEach((x) => { if (x.s === "over") return; const a = ppl.find((p) => p.name === x.a), b = ppl.find((p) => p.name === x.b); if (a && b) out.push([a, b]); }); const m = l[0] === "me" && ppl.find((p) => (P.tie(p) || [])[1] === "main"); if (m) out.push(["me", m]); return out; };
  const enemies = (l) => (BL.alive ? BL.alive.db().feuds.map((f) => [l.find((p) => p.name === f.a), l.find((p) => p.name === f.b)]).filter((x) => x[0] && x[1]) : []);
  let io = null, sig = "", nodes = [];
  /* the people on screen are drawn two at a time, so that the page is there at once and never hangs */
  let line = [], busyLine = false; const inLine = (b) => { if (!line.includes(b)) line.push(b); if (busyLine) return; busyLine = true; const step = () => { line.splice(0, 2).forEach((x) => x.isConnected && x.draw()); if (line.length) requestAnimationFrame(step); else busyLine = false; }; requestAnimationFrame(step); };
  const watch = () => { io && io.disconnect(); if (!("IntersectionObserver" in window)) return nodes.forEach((b) => b.draw()); io = new IntersectionObserver((es) => es.forEach((e) => { const b = e.target; if (e.isIntersecting) inLine(b); b.classList.toggle("off", !e.isIntersecting); }), { root: yard, rootMargin: "0px 140px" }); nodes.forEach((b) => io.observe(b)); };
  function render(force) {
    if (root.hidden || typeof state === "undefined") return;
    const all = P.list(), shut = BL.confined(); if (filter === "school" && !state.school) filter = "all";
    const groups = groupsOf(filter, all), H = yard.clientHeight || 420, vw = yard.clientWidth || 390, flat = H < 330, shown = groups.flatMap((g) => g.l).filter((p) => p !== "me");
    const now = JSON.stringify([filter, H, vw, state.age, shut, state.blMood && state.blMood.k, state.job && state.job.t, groups.map((g) => [g.id, g.title, g.bg, g.more, g.l.map((p) => (p === "me" ? 0 : [p.key, p.name, p.tag, tieOf(p)[0], P.moodOf(p), (P.want(p) || [])[0]]))]), portraitList().length]);
    if (force !== true && now === sig && ground.firstChild) return; sig = now; ground.replaceChildren(); nodes = [];
    /* new look: one tall row you scroll sideways, with wider places */
    let big = false; try { big = sessionStorage.getItem("blNewLook") === "1"; } catch {}
    PITCH = big ? 128 : 108; const two = !big && !flat && groups.some((g) => g.l.length > 3 || g.gone), rowH = two ? (H - 40) / 2 : H - 44, fh = Math.max(84, Math.min(two ? 176 : big ? 313 : 232, rowH - 54)); root.style.setProperty("--fh", `${Math.round(fh)}px`);
    groups.forEach((g, gi) => {
      const e = BL.el("div", "bl-group"), bg = BL.landBg && ["livingroom", "street", "morning"].includes(g.bg) ? BL.landBg(g.bg === "morning" ? "livingroom" : g.bg) : g.bg, floor = FLOOR[bg] || "#6b4a3a"; e.dataset.group = g.id; if (g.id === "spoil") e.classList.add("spoil");
      const waiting = (p) => (p !== "me" && P.want(p) ? 0 : 1), list = [...g.l].sort((x, y) => (x === "me" || y === "me" ? 0 : waiting(x) - waiting(y))), pairs = pairOf(list); pairs.forEach(([a, b]) => { const i = list.indexOf(b); if (i < 0) return; list.splice(i, 1); list.splice(list.indexOf(a) + 1, 0, b); }); const foes = enemies(list); foes.forEach(([a, b]) => { if (pairs.some((q) => q.includes(a) || q.includes(b)) || list[0] === "me" && a === list[1]) return; list.splice(list.indexOf(a), 1); list.splice(list[0] === "me" ? 1 : 0, 0, a); list.splice(list.indexOf(b), 1); list.push(b); });
      const n = list.length, half = Math.ceil(n / 2), front = flat || big || n <= 3 ? n : half + (pairs.some((q) => { const i = list.indexOf(q[0]), j = list.indexOf(q[1]); return Math.max(i, j) === half && Math.min(i, j) === half - 1; }) ? 1 : 0), cols = Math.max(front, n > front ? n - front + 0.5 : 0, 1), title = g.raw ? g.title : BL.text(g.title), w = Math.max(cols * PITCH + 26, title.length * 11 + 46, gi === 0 && groups.length === 1 ? vw : 0, g.gone ? portraitList().length * 78 + 30 : 0);
      e.style.width = `${Math.round(w)}px`; const url = bg === "yard" ? "bl/yard.webp" : `bl/scene-${bg}.webp`; e.style.backgroundImage = two ? `linear-gradient(to top, ${floor} 0, ${floor} 36%, transparent 43%), url(${url})` : `url(${url})`; e.style.backgroundSize = two ? `100% 100%, auto 65%` : `auto 100%`; e.style.backgroundColor = floor; if (big) e.style.backgroundRepeat = "repeat-x"; /* one row makes places wider than their picture */
      const sign = BL.el(g.more ? "button" : "div", g.id === "spoil" ? "bl-gsign bl-sidesign" : "bl-gsign", title); e.append(sign);
      const pad = (w - cols * PITCH) / 2;
      list.forEach((p, i) => { const back = i >= front, c = back ? i - front + 0.5 : i, b = person(p === "me" ? null : p, p === "me"), extra = back ? 0 : ((cols - front) * PITCH) / 2; b.style.left = `${Math.round(pad + extra + c * PITCH)}px`; b.classList.add(back ? "row1" : "row0"); if (back) b.style.bottom = `${Math.round(rowH)}px`; if (p !== "me" && p.kind === "ex") b.classList.add("isex"); b.g = e; b.back = back; b.x = pad + extra + c * PITCH; const pr = pairs.find((q) => q.includes(p)); if (pr && Math.abs(list.indexOf(pr[0]) - list.indexOf(pr[1])) === 1 && (list.indexOf(pr[0]) >= front) === (list.indexOf(pr[1]) >= front)) { b.classList.add(list.indexOf(pr[0]) + list.indexOf(pr[1]) - i > i ? "pair-l" : "pair-r"); } if (foes.some((q) => q.includes(p))) b.classList.add("foe"); e.append(b); nodes.push(b); });
      if (g.gone) { portraits.replaceChildren(...portraitList().map((o) => { const f = BL.el("figure", "bl-portrait"), frame = BL.el("div"); try { frame.append(npcFace(o.look, o.g || o.gender || "m", o.diedAge || 70, "happy", "bl-pface")); } catch {} const died = state.birthYear + o.diedAt; f.append(frame, BL.el("figcaption", "", o.first || ""), BL.el("small", "", Number.isFinite(died - o.diedAge) ? `${died - o.diedAge} to ${died}` : "")); f.onclick = () => BL.dynasty && BL.dynasty.graves(); return f; })); e.append(portraits); }
      if (g.more) { sign.append(` +${g.more}`); sign.type = "button"; sign.onclick = () => { filter = "side"; render(); yard.scrollLeft = 0; }; }
      ground.append(e);
    });
    ground.style.width = "max-content"; nodes.forEach((b) => { if (b.g.offsetLeft + b.x < yard.scrollLeft + vw + 40) inLine(b); }); watch();
    filters.querySelectorAll("button").forEach((b) => { b.classList.toggle("on", b.dataset.f === filter); if (b.dataset.f === "school") b.hidden = !state.school; if (b.dataset.f === "work") b.hidden = !!state.school && !state.job && !(state.biz || []).length; if (b.dataset.f === "side") b.hidden = state.age < 18 || !sideGroups(all).length; });
    const count = { all: all.length, family: all.filter((p) => p.kind === "parent" || p.kind === "fam").length, love: all.filter((p) => p.kind === "lover").length, friends: all.filter((p) => p.kind === "friend").length, side: sideGroups(all).reduce((n, g) => n + g.l.filter((p) => p !== "me").length, 0), work: P.work().length, school: P.school().length };
    filters.querySelectorAll("button").forEach((b) => { b.querySelector("i")?.remove(); if (count[b.dataset.f]) b.append(BL.el("i", "", String(count[b.dataset.f]))); });
    sides.hidden = true;
    /* one line: how many, and who needs you most */
    const want = shut ? null : shown.map((p) => [p, P.want(p)]).find((x) => x[1]), n = shown.length; status.textContent = shut ? BL.text("You can't reach anyone from in here. Visits and letters are in Work.") : filter === "work" && !n ? BL.text("Nobody at work yet. Get a job or start a business.") : `${filter === "all" ? all.length : n} ${(filter === "all" ? all.length : n) === 1 ? "person" : "people"}.${want ? ` ${want[1][1]}` : ""}${filter === "family" && P.shut ? P.shut() : ""}`; status.classList.toggle("wants", !!want); status.onclick = () => want && BL.closeup.open(want[0]);
    foot.hidden = listBtn.hidden = shut; if (shut) P.menu(false); spend.hidden = state.age < 13; meet.hidden = state.age < 18; tree.hidden = false;
  }
  const soon = BL.later(render);

  BL.onChange((name) => {
    root.hidden = name !== "people";
    P.menu(false); if (!root.hidden) { filter = "all"; yard.scrollLeft = 0; render(); hello(); }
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

  /* ================= they're alive: they wave when you come in, walk over to each other, and talk ================= */
  const lineFor = (p) => { const f = BL.story && BL.story.actor && 0; void f; if (p.age < 3) return "Goo goo!"; if (p.obj.unresolvedArgument) return "We need to talk."; if (p.rel < 25) return "Hmph."; if (p.kind === "ex") return p.rel >= 50 ? "Oh. Hi, you." : "Oh, great. You."; if (p.obj.seenAt != null && state.age - p.obj.seenAt >= 2) return "Where have you been?"; const m = P.moodOf(p); if (m === "😍" && state.age >= 18) return ["There you are.", "Come here, you.", "You look good. Annoyingly good."][Math.floor(Math.random() * 3)]; return p.rel > 75 ? ["Hey, you!", "Look who it is!", "Finally! I'm hungry."][Math.floor(Math.random() * 3)] : ["Hi there.", "Oh, hello.", "Nice shirt."][Math.floor(Math.random() * 3)]; };
  const TALK = [["Did you take my umbrella?", "Which umbrella?"], ["I had the strangest dream.", "Was there a goose again?"], ["You've got something there.", "It's my face."], ["Do you think it'll rain?", "It's raining on your side."], ["I'm on a diet.", "That's my sandwich."], ["Don't look now.", "I've looked."], ["Who's going to tell them?", "Not me. You."], ["Is that MY sweater?", "It's OUR sweater."], ["I'm never late.", "It's Thursday."], ["Say something nice.", "Something nice."], ["Do you still have my drill?", "...What drill?"], ["I can't stand it when people...", "Interrupt? Me neither."], ["Guess what I heard.", "I told YOU that."], ["You haven't changed a bit.", "I've got a hip now."]], KIDS = [["Tag! You're it!", "No! YOU'RE it!"], ["I can fly.", "Show me."], ["My dad's stronger.", "My dad's a dentist."], ["Swap you a frog.", "Is it alive?"]], FOE = [["Oh. It's YOU.", "Oh. It's you, TOO."], ["Your casserole was dry.", "Your FACE is dry."], ["I'm not speaking to you.", "Good. Keep going."]], SWEET = [["You're so warm.", "You're so cold. Come here."], ["Do you remember that night?", "Which one? ...Oh. THAT one."], ["I love you.", "I know. I love you more."], ["Your hair smells nice.", "It's soup."]];
  const bubble = (b, text, ms = 2300) => { if (!b.fig || !b.isConnected) return; b.querySelector(".bl-bubble")?.remove(); const s = BL.el("span", "bl-bubble", BL.text(text)); b.fig.append(s); setTimeout(() => s.remove(), ms); };
  const inView = () => { const box = yard.getBoundingClientRect(); return nodes.filter((b) => { if (!b.fig || !b.p && b.dataset.key !== "me") return false; const r = b.getBoundingClientRect(); return r.left >= box.left - 12 && r.right <= box.right + 12; }); };
  const calm = matchMedia("(prefers-reduced-motion: reduce)"), quiet = () => root.hidden || document.hidden || BL.busy() || !menu.hidden || BL.confined();
  function hello() { setTimeout(() => { if (quiet()) return; inView().filter((b) => b.p).slice(0, 5).forEach((b, i) => setTimeout(() => { if (!b.isConnected || quiet()) return; b.fig.act(b.p.rel < 25 || b.p.obj.unresolvedArgument ? "no" : i % 3 === 1 ? "cheer" : "wave", 1500); if (i < 2) bubble(b, lineFor(b.p)); }, i * 260)); }, 420); }
  /* one of them walks over to the other, they say something, and they walk back */
  const chat = (a, b) => { if (a.busy || b.busy) return; a.busy = b.busy = 1; const foe = a.classList.contains("foe") && b.classList.contains("foe"), kid = a.p.age < 13 && b.p.age < 13, sweet = a.classList.contains("pair-l") || a.classList.contains("pair-r"), set = sweet ? SWEET : foe ? FOE : kid ? KIDS : TALK, [x, y] = set[Math.floor(Math.random() * set.length)], d = b.x - a.x, dx = sweet || Math.abs(d) <= PITCH ? 0 : d - Math.sign(d) * PITCH * 0.86, ms = Math.abs(dx) * 9; if (dx) { a.fig.act("walk", ms); a.style.transition = `translate ${ms}ms linear`; a.style.translate = `${dx}px 0`; a.style.zIndex = 5; } const go = (t, fn) => setTimeout(() => a.isConnected && b.isConnected && fn(), t); go(ms + 150, () => { bubble(a, x, 2600); a.fig.act(foe ? "no" : "nod", 1200); }); go(ms + 1500, () => { bubble(b, y, 2500); b.fig.act(foe ? "no" : kid ? "jump" : Math.random() < 0.5 ? "cheer" : "nod", 1200); }); go(ms + 4100, () => { if (dx) { a.fig.act("walk", ms); a.style.translate = "0 0"; } }); setTimeout(() => { a.busy = b.busy = 0; a.style.zIndex = ""; }, ms * 2 + 4300); };
  P.chat = chat; P.nodes = () => nodes;
  setInterval(() => { if (quiet()) return; const l = inView().filter((b) => b.p && !b.busy); if (!l.length) return; const r = Math.random(); if (r < 0.58 && l.length > 1 && !calm.matches) { const a = l[Math.floor(Math.random() * l.length)], o = l.filter((b) => b !== a && b.g === a.g && b.back === a.back && Math.abs(b.x - a.x) <= PITCH * 3 && b.p.age >= 3); if (o.length && a.p.age >= 3) { const mate = a.classList.contains("pair-l") || a.classList.contains("pair-r") ? o.find((b) => Math.abs(b.x - a.x) <= PITCH && /pair/.test(b.className)) : null; return chat(a, mate || o[Math.floor(Math.random() * o.length)]); } } const b = l[Math.floor(Math.random() * l.length)]; b.fig.act(b.p.rel < 25 ? "no" : ["wave", "nod", "cheer"][Math.floor(Math.random() * 3)], 1500); if (r > 0.75) bubble(b, lineFor(b.p)); }, 3600);
})();
