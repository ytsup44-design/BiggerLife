/* BiggerLife town map: every activity lives in a real place. The old list stays underneath and does the work,
   so nothing an add-on puts there can get lost: rows are read live, and tapping one here taps the real one there. */
(() => {
  "use strict";
  const BL = window.BL, D = window.BL_TOWN, T = BL && BL.story;
  if (!BL || !D || !T) return;
  const M = (BL.town = {}), phone = document.querySelector(".phone"), P = D.PLACES;
  const old = () => typeof isOldEra === "function" && isOldEra(), hash = (s) => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7), roll = (l) => l[Math.floor(Math.random() * l.length)];
  const TRIPS = 8;
  const db = () => { const d = (state.blTown ||= { v: 1, age: null, left: TRIPS, seen: {} }); if (d.age !== state.age) Object.assign(d, { age: state.age, left: TRIPS, event: undefined, met: [], graves: [] }); return d; };
  M.data = db;
  M.name = (id) => BL.text((old() && D.OLD[id]) || P[id].n);
  /* ---- which town ---- */
  const SAND = "ae sa qa kw bh om ye iq ir jo eg ly dz tn ma sd td ne ml mr dj er so sy il ps af pk tm uz na bw", SNOW = "is no se fi ru ca gl ee lv lt mn kz kg";
  const inList = (l) => l.split(" ").includes(String(state.country || "").toLowerCase());
  M.clime = () => (old() ? "old" : inList(SAND) ? "sand" : inList(SNOW) ? "snow" : "green");
  M.night = () => { const h = new Date().getHours(); return h < 6 || h >= 19; };
  M.picture = () => `town-${M.clime()}-${M.night() ? "night" : "day"}`;
  const BG_OLD = { church: "church", grave: "cemetery", park: "park", harbor: "harbor", strange: "strange", alley: "alley", home: "livingroom", cinema: "opera", airport: "station", hall: "hallway" };
  M.bg = (id) => (old() ? BG_OLD[id] || "street" : P[id].bg);

  /* ---- the old list, read live ---- */
  const keyOf = (r) => r.dataset.act || (r.dataset.era && `era:${r.dataset.era}`) || r.id || (r.querySelector("b") || r).textContent.trim();
  const placeOf = (r) => { const k = keyOf(r); if (k === "actRoyal") return "estate"; if (D.ACTS[k]) return D.ACTS[k]; const t = (r.querySelector("b") || r).textContent, hit = D.TITLES.find(([re]) => re.test(t)); return hit ? hit[1] : "hall"; };
  const live = () => [...sList.querySelectorAll(".row")].filter((r) => keyOf(r));
  M.reading = false;
  const quiet = (fn) => { M.reading = true; phone.classList.add("bl-townpeek"); const wasOpen = screen.classList.contains("open"); try { return fn(); } finally { if (!wasOpen) screen.classList.remove("open"); phone.classList.remove("bl-townpeek"); setTimeout(() => (M.reading = false), 0); } };
  /* no cars, films or followers in the 1800s */
  const MODERN = ["actDirector", "actCarRental", "actLuxSocial"];
  let rows = [];
  const read = () => { rows = live().map((r) => ({ key: keyOf(r), place: placeOf(r), icon: (r.querySelector("img") || {}).src || "", title: (r.querySelector("b") || r).textContent.trim(), sub: (r.querySelector("span") || {}).textContent || "", off: r.classList.contains("dis") || (keyOf(r) === "actDirector" && state.age < 16) })).filter((r, i, a) => !(old() && MODERN.includes(r.key)) && !((BL.townSwap || {})[r.key] || []).some((k) => a.some((x) => x.key === k))).filter((r, i, a) => a.findIndex((x) => x.key === r.key) === i); return rows; };
  M.rows = () => rows;
  /* some add-ons put their rows in a moment later, so it looks twice */
  M.scan = (then) => { if (screen.classList.contains("open") || BL.popup()) return then && then(); quiet(() => { openActivities(); }); setTimeout(() => { if (sTitle.textContent === "ACTIVITIES") read(); then && then(); }, 0); setTimeout(() => { if (sTitle.textContent !== "ACTIVITIES" || screen.classList.contains("open")) return; const n = rows.length; if (read().length !== n) then && then(); }, 350); };
  /* do what that row does */
  M.go = (key) => {
    phone.classList.add("bl-townpeek"); M.reading = true; openActivities();
    let tries = 0;
    const tap = () => {
      const r = key === "surrender" ? document.getElementById("actSurrender") : live().find((x) => keyOf(x) === key);
      if (!r && tries++ < 12) return setTimeout(tap, 50);
      if (r) r.click();
      const settle = () => { if (sTitle.textContent === "ACTIVITIES") screen.classList.remove("open"); phone.classList.remove("bl-townpeek"); M.reading = false; };
      setTimeout(settle, 0);
    };
    setTimeout(tap, 0);
  };
  /* a "back" that used to end in the long list ends on the map now */
  let list = false;
  new MutationObserver(() => {
    if (M.reading || list || !root || sTitle.textContent !== "ACTIVITIES" || !sList.querySelector(".row")) return;
    screen.classList.remove("open"); read(); here ? M.enter(here) : M.draw();
  }).observe(sList, { childList: true });

  /* ---- who is where: everybody you know is somewhere, and it changes every year ---- */
  const SPOTS = [[0, 5, "home park zoo"], [6, 12, "park school zoo cinema harbor park"], [13, 17, "park school cinema cafe mall gym"], [18, 34, "cafe gym cinema mall work club park harbor"], [35, 64, "cafe mall work park gym church bank salon harbor"], [65, 200, "park church cafe harbor home hall"]];
  M.where = (p) => { const [, , l] = SPOTS.find(([a, b]) => p.age >= a && p.age <= b) || SPOTS[3], s = l.split(" "); return s[hash(`${p.name}${state.age}`) % s.length]; };
  M.around = (id) => (BL.confined() ? [] : BL.people.list().filter((p) => p.kind !== "ex" && T.near(p) && !(p.obj.jail && p.obj.jail.until > state.age) && M.where(p) === id));
  const face = (p) => { const f = BL.el("span", "bl-tface"); try { f.append(npcFace(p.obj.look, p.g, p.age, "happy", "bl-pface")); } catch {} return f; };

  /* ---- what is on this year ---- */
  const EV_AGE = { storm: 12, marathon: 14, premiere: 8, auction: 14, yellow: 6, snowball: 6 }, EV_OLD = ["fair", "market", "storm", "lostdog", "snowball"];
  M.event = () => {
    const d = db();
    if (d.event === undefined) { const ok = D.EVENTS.filter(([id]) => state.age >= (EV_AGE[id] || 5) && (!old() || EV_OLD.includes(id)) && !(id === "snowball" && M.clime() === "sand") && state.age - (d.seen[`ev.${id}`] ?? -99) > 12); d.event = ok.length && Math.random() < 0.6 ? roll(ok)[0] : null; }
    return d.event ? D.EVENTS.find((e) => e[0] === d.event) : null;
  };
  /* these make sense with horses in the street */
  const OLD_OK = "box duck kite chalk lost letter candle gull old gardener noname kitten statue clock cat coins grandpa table".split(" ");
  const choices = (id) => D.MOMENTS[id].filter(([k, age, who]) => state.age >= age && (!old() || OLD_OK.includes(k)) && (!who || M.friend(id)) && state.age - (db().seen[`${id}.${k}`] ?? -99) > 9);
  M.friend = (id) => { const f = (l) => l.filter((p) => p.age >= 5 && p.kind !== "new"); return f(M.around(id))[0] || f(BL.people.list().filter((p) => ["friend", "lover", "parent", "fam"].includes(p.kind) && T.near(p)))[0] || null; };
  M.canLook = (id) => state.age >= 4 && db().left > 0 && choices(id).length > 0;
  M.look = (id) => {
    if (!M.canLook(id)) return M.enter(id);
    const d = db(), [k, , who, text, list2] = roll(choices(id)); d.left--; d.seen[`${id}.${k}`] = state.age;
    (T.skin = "town"), T.play({ title: M.name(id), bg: M.bg(id), wear: old() ? "" : P[id].wear, who: who ? M.friend(id) : null, text, choices: list2 }, () => { T.close(); M.enter(id); });
  };
  M.visitEvent = () => { const e = M.event(); if (!e) return; const d = db(), [id, place, title, text, list2] = e; d.event = null; d.seen[`ev.${id}`] = state.age; (T.skin = "town"), T.play({ title, bg: M.bg(place), text, choices: list2 }, () => { T.close(); M.open(); }); };

  /* ---- people you've lost ---- */
  const LOST = [
    ["You've brought flowers. The grass is a bit long around {n}'s stone. {n} would've said something about that.", [["Tell {n} everything that happened this year", "", "It takes a while. It was quite a year.", "hap+8 stress-7"], ["Pull the weeds, and say nothing", "", "It looks nice again. You'd have been teased for the crooked bit.", "hap+7"], ["Say what you never said", "", "It's out. It's very quiet afterwards, and lighter.", "hap+11 stress-9"]]],
    ["Somebody's been here before you. There's a fresh candle on {n}'s grave, and a wrapped piece of candy.", [["Leave something, too", "", "A ticket from that trip. {n} would laugh so hard.", "hap+9"], ["Wait and see who it was", "C.5", "An old friend of {n}'s, with a thermos. You hear three stories you'd never heard before.", "hap+14", "Nobody comes. The candle's company enough.", "hap+6"], ["Eat the candy. {n} would have", "", "It's the terrible kind {n} always liked.", "hap+11"]]],
    ["It's {n}'s birthday today. You didn't plan to come. Your feet did.", [["Sing, very quietly", "", "A bird joins in at the wrong moment. {n} always did, too.", "hap+11"], ["Sit down with your back against the stone", "", "The sun's on it. It's warm. You stay until it isn't.", "hap+9 stress-8"], ["Promise something", "", "You'll keep it. {n} has a way of noticing.", "hap+8 sma+1"]]],
  ];
  M.lost = () => { const seen = new Set(), all = [...(state.parents || []), ...(state.family || []), ...(state.friends || []), ...(state.lovers || []), ...(state.exes || [])]; return all.filter((o) => o && o.first && o.look && (o.dead || o.diedAt != null) && !seen.has(`${o.first} ${o.last}`) && seen.add(`${o.first} ${o.last}`)); };
  M.visit = (o) => { const d = db(), n = `${o.first} ${o.last}`; if (d.graves.includes(n)) return; d.graves.push(n); const [text, list2] = LOST[hash(n + state.age) % LOST.length], say = (s) => String(s).split("{n}").join(o.first); (T.skin = "town"), T.play({ title: n, bg: "cemetery", text: say(BL.text(text)), choices: list2.map((c) => c.map((x) => (x.includes(" ") ? say(BL.text(x)) : x))) }, () => { T.close(); M.enter("grave"); }); };

  /* ---- "Needs you": who and what is waiting ---- */
  const NEEDS = (BL.needs = []), need = (f) => NEEDS.push(f);
  const safe = (f) => { try { return f(); } catch (e) { console.error("[bl] needs", e); return null; } };
  M.needs = () => (BL.confined() || state.dead ? [] : NEEDS.flatMap((f) => safe(f) || []).sort((a, b) => b.hot - a.hot).filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i));
  const say = (t, p) => T.fill(t, p), close = (p) => () => BL.closeup.open(p), near = () => BL.people.list().filter((p) => p.kind !== "ex" && T.near(p));
  need(() => state.stats.Health < 35 && { id: "health", hot: 9, icon: "act/doctor.png", text: BL.text("You're not well. See a doctor"), go: () => M.enter("hospital") });
  need(() => (state.ills || []).length > 0 && { id: "ill", hot: 8, icon: "act/doctor.png", text: `${BL.text("You've got")} ${state.ills[0].name}`, go: () => M.enter("hospital") });
  need(() => (state.addictions || []).length > 0 && state.age >= 18 && !old() && { id: "rehab", hot: 6, icon: "act/rehab.png", text: BL.text("There's help for this. You don't have to do it alone"), go: () => M.enter("hospital") });
  need(() => state.age >= 6 && state.stats.Happiness < 30 && { id: "sad", hot: 7, icon: "act/love.png", text: BL.text("You feel low. Go outside for a bit"), go: () => M.enter("park") });
  need(() => state.homeless && { id: "roof", hot: 10, icon: "emoji/1f6cf-fe0f.png", text: BL.text("You need a place to sleep"), go: () => M.enter("park") });
  need(() => { const n = BL.messages && BL.messages.unread(); return n > 0 && { id: "mail", hot: 6, icon: "act/social.png", text: `${n} ${BL.text(old() ? (n > 1 ? "letters are waiting" : "letter is waiting") : n > 1 ? "messages are waiting" : "message is waiting")}`, go: () => BL.messages.open() }; });
  need(() => BL.school.on() && BL.school.examDue() && { id: "exam", hot: 8, icon: "act/writebook.png", text: BL.text("It's exam week"), go: () => { M.close(); BL.school.open(); } });
  need(() => { if (!BL.work || !state.job || !BL.work.on()) return null; const w = state.job.blWork || {}, cl = state.job.cl || {}, go = () => { M.close(); BL.work.enter(); }, out = []; if (w.warn > 0) out.push({ id: "warn", hot: 8, icon: "occ/parttime.png", text: BL.text("Your boss has warned you. Be careful at work"), go }); if (cl.stress >= 68) out.push({ id: "burn", hot: 9, icon: "act/mindbody.png", text: BL.text("You're close to burning out. Take a break"), go: () => M.enter("park") }); if (w.project && !w.project.done) out.push({ id: "project", hot: 6, icon: "occ/parttime.png", text: BL.text("Your project at work is waiting"), go }); return out; });
  need(() => state.age >= 18 && state.age < 65 && !state.job && !state.school && !(state.royal && !state.royal.abdicated) && !T.famous() && { id: "job", hot: 3, icon: "occ/parttime.png", text: BL.text("You don't have a job"), go: () => { M.close(); BL.tab("work"); phone.querySelector("#blTabs [data-bl=work]").click(); } });
  need(() => state.age >= 18 && state.money < 0 && { id: "debt", hot: 5, icon: "act/loan.png", text: BL.text("You owe money"), go: () => M.enter("bank") });
  need(() => near().filter((p) => p.obj.blNpc && p.obj.blNpc.promise && p.obj.blNpc.promise.due <= state.age).map((p) => ({ id: `promise.${p.name}`, who: p, hot: 8, text: `${say("You promised {n} to", p)} ${p.obj.blNpc.promise.what}`, go: close(p) })));
  need(() => near().filter((p) => p.obj.unresolvedArgument && p.kind !== "new").slice(0, 2).map((p) => ({ id: `fight.${p.name}`, who: p, hot: 7, text: say("You and {n} haven't made up yet", p), go: close(p) })));
  need(() => near().filter((p) => ["friend", "lover", "parent", "fam"].includes(p.kind) && p.age >= 4 && p.obj.seenAt != null && state.age - p.obj.seenAt >= 2).sort((a, b) => a.obj.seenAt - b.obj.seenAt).slice(0, 2).map((p) => ({ id: `miss.${p.name}`, who: p, hot: 4, text: `${say("{n} hasn't seen you in", p)} ${state.age - p.obj.seenAt} ${BL.text("years")}`, go: close(p) })));
  need(() => { const p = T.partner(); return p && (p.rel ?? p.obj.rel) < 40 && { id: `cold.${p.name}`, who: p, hot: 7, text: say("It's gone cold between you and {n}", p), go: close(p) }; });
  need(() => { const p = T.partner(); return p && state.age % 10 === 0 && p.obj.since != null && state.age - p.obj.since >= 5 && p.obj.seenAt !== state.age && { id: `big.${p.name}`, who: p, hot: 5, text: `${state.age - p.obj.since} ${BL.text("years with")} ${p.obj.first}. ${BL.text("Do something nice")}`, go: close(p) }; });
  need(() => { const e = M.event(); return e && { id: "event", hot: 5, icon: "stat-emoji/star.png", text: `${BL.text(e[2])}. ${BL.text("Only this year")}`, go: M.visitEvent }; });

  /* ---- the page ---- */
  let root = null, here = null, all = false;
  const wait = () => document.querySelector("#blTabs [data-bl=town]");
  M.badge = () => { const b = wait(); if (!b || !state.lifeId) return; const n = M.needs().filter((x) => x.hot >= 6).length; let e = b.querySelector("i"); if (!n) return void (e && e.remove()); if (!e) { e = BL.el("i"); b.append(e); } e.textContent = n > 9 ? "9+" : n; };
  M.isOpen = () => !!root;
  M.close = () => { here = null; list = false; if (root) { root.remove(); root = null; phone.classList.remove("bl-townon"); } M.badge(); };
  const frame = (title, back, right) => {
    if (!root) { root = BL.el("section"); root.id = "blTown"; phone.append(root); phone.classList.add("bl-townon"); }
    const head = BL.el("header"), body = BL.el("div", "bl-townbody");
    if (back) { const b = T.btn("‹", "bl-pback", back, "back"); b.setAttribute("aria-label", BL.text("Back")); head.append(b); }
    head.append(BL.el("h2", "", title)); if (right) head.append(right);
    root.replaceChildren(head, body); root.classList.toggle("night", !here && M.night()); return body;
  };
  M.needRow = (x) => { const b = BL.el("button", "bl-need"), i = x.who ? face(x.who) : BL.el("img"); if (!x.who) { i.src = x.icon; i.alt = ""; } b.type = "button"; b.dataset.need = x.id; b.append(i, BL.el("span", "", x.text), BL.el("em", "", "›")); b.onclick = x.go; return b; };
  /* nothing to do there yet */
  M.locked = (id) => { if (/^(home|park|hospital|grave|hall)$/.test(id)) return 0; const mine = rows.filter((r) => r.place === id && !r.off), first = Math.min(...D.MOMENTS[id].map((m) => m[1])), from = P[id].age || 0; if (state.age < from && !mine.some((r) => r.key === "actRoyal")) return from; return state.age < 4 && !mine.length ? Math.max(4, from, first) : 0; };
  M.draw = () => {
    const more = T.btn("List", "bl-townlist", M.list, "list"), body = frame(state.city || (window.COUNTRIES && COUNTRIES[state.country] ? COUNTRIES[state.country][1] : BL.text("Town")), null, more), d = db();
    const needs = M.needs(), box = BL.el("div", "bl-needs"); box.append(BL.el("h3", "", `${BL.text("Needs you")}${needs.length ? ` (${needs.length})` : ""}`));
    if (!needs.length) box.append(BL.el("p", "", BL.text("Nobody's waiting for you. Enjoy it.")));
    (all ? needs : needs.slice(0, 2)).forEach((x) => box.append(M.needRow(x)));
    if (needs.length > 2) box.append(T.btn(all ? "Show less" : "Show all", "bl-more", () => { all = !all; M.draw(); }, "allneeds"));
    const map = BL.el("div", "bl-map"), pic = M.picture(), img = BL.el("img", "bl-mapimg"); img.src = `bl/${pic}.webp`; img.alt = ""; img.width = 1170; img.height = 1660; map.append(img);
    const ev = M.event();
    (D.PINS[pic] || []).forEach(([id, x, y]) => {
      if (!P[id]) return;
      const lock = M.locked(id), b = BL.el("button", `bl-pin${lock ? " off" : ""}`), people = lock ? [] : M.around(id); b.type = "button"; b.dataset.place = id; b.style.left = `${Math.max(15.5, Math.min(84, x))}%`; b.style.top = `${y}%`;
      const crew = BL.el("span", "bl-tfaces"); people.slice(0, 3).forEach((p) => crew.append(face(p))); if (people.length > 3) crew.append(BL.el("small", "", `+${people.length - 3}`)); if (people.length) b.append(crew);
      b.append(BL.el("b", "", M.name(id))); if (lock) b.append(BL.el("small", "", `${BL.text("From age")} ${lock}`));
      if (ev && ev[1] === id) { b.classList.add("event"); b.append(BL.el("small", "", BL.text(ev[2]))); }
      b.onclick = () => (lock ? map.animate([{ transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "none" }], 160) : M.enter(id));
      map.append(b);
    });
    body.append(box, map, BL.el("p", "bl-hint", d.left ? `${d.left} ${BL.text(d.left === 1 ? "outing left this year" : "outings left this year")}` : BL.text("You've been out enough this year. Everything's still open.")));
    M.badge();
  };
  const HOT = { school: () => BL.school.on() && ["Go to School", () => { M.close(); BL.school.open(); }], work: () => BL.work && ["Go to Work", () => { M.close(); wait().parentNode.querySelector("[data-bl=work]").click(); }], home: () => ["Go Home", () => { M.close(); BL.tab("home"); }], bank: () => state.age >= 12 && ["Look at Your Money and Things", () => { M.close(); wait().parentNode.querySelector("[data-bl=assets]").click(); }] };
  M.enter = (id) => {
    if (screen.classList.contains("open") && sTitle.textContent === "ACTIVITIES") screen.classList.remove("open");
    here = id; const p = P[id], body = frame(M.name(id), M.back), around = M.around(id), ev = M.event();
    T.stage(body, M.bg(id), around.slice(0, 2), old() ? "" : p.wear);
    body.append(BL.el("p", "bl-hint big", BL.text((old() && D.OLD_SAY[id]) || p.say)));
    if (ev && ev[1] === id) body.append(T.btn(ev[2], "bl-go", M.visitEvent, "event"));
    const hot = HOT[id] && HOT[id](); if (hot) body.append(T.btn(hot[0], "bl-go", hot[1], "main"));
    if (state.age >= 4) { const d = db(), can = M.canLook(id), b = T.btn("Look Around", "bl-plain", () => M.look(id), "look"); b.disabled = !can; body.append(b); if (!can) body.append(BL.el("p", "bl-hint", BL.text(d.left ? "Nothing new here right now. Try another place." : "You've been out enough this year."))); }
    if (around.length) { const l = BL.el("div", "bl-herelist"); l.append(BL.el("h3", "", BL.text("You see"))); around.forEach((q) => { const b = BL.el("button", "bl-need"); b.type = "button"; b.dataset.meet = q.name; b.append(face(q), BL.el("span", "", q.name), BL.el("em", "", "›")); b.onclick = close(q); l.append(b); }); body.append(l); }
    if (id === "grave") { const l = BL.el("div", "bl-herelist"), lost = M.lost(); l.append(BL.el("h3", "", BL.text("People you've lost"))); if (!lost.length) l.append(BL.el("p", "bl-hint", BL.text("Nobody yet. Call someone you love today."))); lost.forEach((o) => { const b = BL.el("button", "bl-need"), f = BL.el("span", "bl-tface"), gone = db().graves.includes(`${o.first} ${o.last}`); try { f.append(npcFace(o.look, o.g || o.gender || "m", o.diedAge || 70, "happy", "bl-pface")); } catch {} b.type = "button"; b.dataset.lost = o.first; b.disabled = gone; b.append(f, BL.el("span", "", `${o.first} ${o.last}`), BL.el("em", "", gone ? "✓" : "›")); b.onclick = () => M.visit(o); l.append(b); }); body.append(l); }
    const mine = rows.filter((r) => r.place === id), l = BL.el("div", "bl-herelist"); if (mine.length || id === "grave") l.append(BL.el("h3", "", BL.text("What you can do here")));
    const own = ["dynasty", "fame", ...(BL.townRows || []).map((r) => r[0])], at = (r) => { const i = own.indexOf(r.key); return i < 0 ? 99 : i; }; mine.sort((a, b) => a.off - b.off || at(a) - at(b)).forEach((r) => { const b = BL.el("button", "bl-need act"), i = BL.el("img"), t = BL.el("span"); b.type = "button"; b.dataset.go = r.key; b.disabled = r.off; i.src = r.icon; i.alt = ""; t.append(BL.el("strong", "", r.title), BL.el("small", "", r.sub)); b.append(i, t, BL.el("em", "", r.off ? "🔒" : "›")); b.onclick = () => M.go(r.key); l.append(b); });
    if (id === "grave") l.append(T.btn("Surrender...", "bl-plain", () => M.go("surrender"), "surrender"));
    body.append(l);
  };
  M.back = () => { here = null; M.draw(); };
  M.list = () => { list = true; openActivities(); sBack.onclick = () => { list = false; screen.classList.remove("open"); M.draw(); }; };
  M.open = () => { here = null; list = false; screen.classList.remove("open"); T.close(); BL.tab("town"); M.scan(() => { if (root && !here) M.draw(); }); M.draw(); };
  M.enterTab = () => { if (BL.confined() || state.dead) return false; M.open(); return true; };

  /* leaving, growing up, dying */
  BL.onChange((t) => { if (t !== "town") M.close(); });
  let sig = "";
  setInterval(() => {
    if (typeof state === "undefined" || !state.lifeId) return;
    if (root && (state.dead || BL.confined())) return M.close();
    const now = `${state.lifeId}|${state.age}|${state.country}|${state.job ? 1 : 0}|${BL.busy()}`;
    if (now === sig) return; sig = now;
    if (!root) return M.badge();
    if (BL.busy()) return;
    const y = root.lastChild.scrollTop; M.scan(() => { if (!root || BL.busy()) return; here ? M.enter(here) : M.draw(); root.lastChild.scrollTop = y; });
  }, 700);
})();
