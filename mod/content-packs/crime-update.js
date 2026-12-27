/* Crime Update: shared engine, stats, consequences, events and option effects.
 * Extends Gang Bang, My Cartel and Mafia without duplicating their state.
 * Money is always formatted with the game's usd() formatter.
 */
(() => {
  "use strict";
  if (window.FL_CRIME) return;

  const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
  const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const chance = (p) => Math.random() < p;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const usd = (n) => {
    if (typeof window.usd === "function") return window.usd(n);
    let v = Number(n) || 0;
    try {
      const fx = typeof fxRate === "function" ? fxRate() : 1;
      if (fx !== 1) v = Math.round(v * fx * 100) / 100;
      const sym = typeof cur === "function" ? cur() : "$";
      return (v < 0 ? "-" : "") + sym + Math.abs(v).toLocaleString("en-US");
    } catch (e) { return "$" + v.toLocaleString("en-US"); }
  };
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const statLabel = { attention: "Police Attention", evidence: "Evidence", wanted: "Wanted Status", rep: "Street Reputation", loyalty: "Loyalty", rivalry: "Rivalry" };

  function CU() {
    if (typeof state === "undefined") return null;
    if (!state.crimeUpdate || typeof state.crimeUpdate !== "object" || Array.isArray(state.crimeUpdate)) state.crimeUpdate = {};
    const c = state.crimeUpdate;
    c.stats = Object.assign({ attention: 0, evidence: 0, wanted: 0, rep: 0, loyalty: 50, rivalry: 15 }, c.stats || {});
    for (const k of Object.keys(c.stats)) c.stats[k] = clamp(Number(c.stats[k]) || 0);
    c.contacts = Object.assign({ gang: 1, cartel: 1, mafia: 1, police: 1 }, c.contacts || {});
    c.gear = Object.assign({ gang: 0, cartel: 0, mafia: 0, police: 0 }, c.gear || {});
    c.crew = Object.assign({ gang: 0, cartel: 0, mafia: 0 }, c.crew || {});
    c.rank = Object.assign({ gang: 0, cartel: 0, mafia: 0 }, c.rank || {});
    if (!Array.isArray(c.delayed)) c.delayed = [];
    if (!Array.isArray(c.history)) c.history = [];
    if (!c.seen || typeof c.seen !== "object") c.seen = {};
    if (!Array.isArray(c.spared)) c.spared = [];
    if (!c.safe || typeof c.safe !== "object") c.safe = {};
    if (!c.used || typeof c.used !== "object") c.used = {};
    if (!c.init || typeof c.init !== "object") c.init = {};
    if (typeof c.lastTickAge !== "number") c.lastTickAge = -1;
    if (typeof c.lastEventAge !== "number") c.lastEventAge = -1;
    return c;
  }

  function armory() {
    try {
      if (window.FL_ARMS && FL_ARMS.state) {
        const a = FL_ARMS.state();
        if (a && Array.isArray(a.guns)) return a.guns.length;
      }
    } catch (e) {}
    if (typeof state !== "undefined" && state.arms && Array.isArray(state.arms.guns)) return state.arms.guns.length;
    return 0;
  }

  function isGang() {
    const g = state.gangLife;
    return !!(g && (g.member || g.own));
  }
  function isCartel() {
    const mc = state.myCartel;
    if (mc && typeof mc === "object" && (mc.founded || mc.name || mc.labs != null || mc.dealers || mc.respect != null || mc.safe)) return true;
    return !!(state.job && state.job.cartel);
  }
  function isMafia() {
    const m = state.mafia;
    return !!(m && m.active);
  }
  function activePath() {
    if (state.prison) return null;
    if (isGang()) return "gang";
    if (isCartel()) return "cartel";
    if (isMafia()) return "mafia";
    return null;
  }

  function info(path) {
    const c = CU();
    if (path === "gang") {
      const g = state.gangLife || {};
      if (g.member) {
        const rank = clamp(Number(g.rank) || 0, 0, 5);
        return {
          joined: true, path, label: g.gang && (g.gang.n || g.gang.name) ? g.gang.n || g.gang.name : "Gang Bang",
          rank, members: Array.isArray(g.crew) ? g.crew.length : 0, gear: Math.max(Array.isArray(g.guns) ? g.guns.length : 0, armory()),
          contacts: c.contacts.gang, heat: clamp(Number(g.heat) || 0), rep: clamp(Number(g.rep) || 0),
          open: () => window.FL_GANG && FL_GANG.open && FL_GANG.open(),
        };
      }
      if (g.own) {
        const o = g.own, size = Number(o.size) || 1;
        const rank = size >= 300 ? 4 : size >= 100 ? 3 : size >= 30 ? 2 : size >= 10 ? 1 : 0;
        return {
          joined: true, path, label: o.name || "Your outfit", rank, members: Math.min(12, 1 + Math.floor(size / 20)),
          gear: armory(), contacts: c.contacts.gang, heat: Number(o.heat) || 0, rep: clamp(Math.min(100, Math.round(size / 5))),
          open: () => window.FL_GANG_OWN && FL_GANG_OWN.open && FL_GANG_OWN.open(),
        };
      }
      return { joined: false, path, label: "Gang Bang", open: () => window.FL_GANG && FL_GANG.open && FL_GANG.open(), join: () => window.FL_GANG && FL_GANG.open && FL_GANG.open() };
    }
    if (path === "cartel") {
      const mc = state.myCartel;
      if (mc && typeof mc === "object" && (mc.founded || mc.name || mc.labs != null || mc.dealers || mc.respect != null || mc.safe)) {
        const respect = clamp(Number(mc.respect) || 0);
        const rank = respect >= 80 ? 4 : respect >= 60 ? 3 : respect >= 40 ? 2 : respect >= 20 ? 1 : 0;
        let guns = 0;
        if (Array.isArray(mc.guns)) guns = mc.guns.length;
        else if (mc.guns && typeof mc.guns === "object") guns = Object.values(mc.guns).reduce((s, v) => s + (Number(v) || 0), 0);
        return {
          joined: true, path, label: mc.name || "My Cartel", rank,
          members: Array.isArray(mc.crew) ? mc.crew.length : Array.isArray(mc.dealers) ? mc.dealers.length : 0,
          gear: Math.max(guns, armory()), contacts: c.contacts.cartel, heat: clamp(Number(mc.heat) || 0), rep: respect,
          open: () => window.FL_MYCARTEL && FL_MYCARTEL.open && FL_MYCARTEL.open(),
        };
      }
      if (state.job && state.job.cartel) {
        return { joined: true, path, label: "Cartel", rank: 0, members: 1, gear: armory(), contacts: c.contacts.cartel, heat: 0, rep: 0, open: () => window.FL_MYCARTEL && FL_MYCARTEL.open && FL_MYCARTEL.open() };
      }
      return { joined: false, path, label: "My Cartel", open: () => window.FL_MYCARTEL && FL_MYCARTEL.found && FL_MYCARTEL.found(), join: () => window.FL_MYCARTEL && (FL_MYCARTEL.open ? FL_MYCARTEL.found ? FL_MYCARTEL.open() : FL_MYCARTEL.open() : null) };
    }
    if (path === "mafia") {
      const m = state.mafia;
      if (m && m.active) {
        return {
          joined: true, path, label: m.fam || "Mafia", rank: clamp(Number(m.rank) || 0, 0, 4),
          members: Array.isArray(m.members) ? m.members.filter((x) => x && !x.dead).length : 0, gear: armory(),
          contacts: c.contacts.mafia, heat: clamp(Number(m.heat) || 0), rep: clamp(Number(m.standing) || 0),
          open: () => window.MAFIA && MAFIA.openMafia && MAFIA.openMafia(),
        };
      }
      return { joined: false, path, label: "Mafia", open: () => window.MAFIA && MAFIA.openMafia && MAFIA.openMafia(), join: () => window.MAFIA && MAFIA.openMafia && MAFIA.openMafia() };
    }
    if (path === "police") return { joined: true, path, label: "Police Fixes", rank: 0, members: 1, gear: c.gear.police, contacts: c.contacts.police, heat: c.stats.attention, rep: c.stats.rep };
    return { joined: false, path };
  }

  function avail(path) {
    const c = CU(), i = info(path);
    return {
      ...i,
      members: (i.members || 0) + (c.crew[path] || 0),
      gear: (i.gear || 0) + (c.gear[path] || 0),
      contacts: (i.contacts || 0),
    };
  }

  function syncImported(path) {
    const c = CU();
    if (!path || c.init[path]) return;
    const i = info(path);
    if (i.joined) {
      c.stats.attention = Math.max(c.stats.attention, Number(i.heat) || 0);
      c.stats.rep = Math.max(c.stats.rep, Number(i.rep) || 0);
    }
    c.init[path] = true;
  }

  function syncCareer(path, d) {
    if (!path) path = activePath();
    if (!path) return;
    if (path === "gang" && state.gangLife) {
      const g = state.gangLife;
      if (g.member) {
        if (d.attention) g.heat = clamp((Number(g.heat) || 0) + d.attention, 0, 100);
        if (d.rep) g.rep = clamp((Number(g.rep) || 0) + d.rep, 0, 100);
      }
    } else if (path === "cartel" && state.myCartel) {
      const mc = state.myCartel;
      if (d.attention) mc.heat = clamp((Number(mc.heat) || 0) + d.attention, 0, 100);
      if (d.rep) mc.respect = clamp((Number(mc.respect) || 0) + d.rep, 0, 100);
    } else if (path === "mafia" && state.mafia) {
      const m = state.mafia;
      if (d.attention) m.heat = clamp((Number(m.heat) || 0) + d.attention, 0, 100);
      if (d.rep) m.standing = clamp((Number(m.standing) || 0) + d.rep, 0, 100);
      if (d.wanted) m.notoriety = clamp((Number(m.notoriety) || 0) + d.wanted, 0, 100);
    }
  }

  // Applies stat and side effects; returns short human-readable lines for the UI.
  function applyFx(fx, ctx) {
    const c = CU(), out = [];
    if (!fx || typeof fx !== "object") return out;
    const path = (ctx && ctx.path) || activePath();
    const d = { attention: 0, evidence: 0, wanted: 0, rep: 0, loyalty: 0, rivalry: 0 };
    const alias = { reputation: "rep", attention_: "attention" };
    for (const rawKey of Object.keys(fx)) {
      const key = alias[rawKey] || rawKey;
      const val = Number(fx[rawKey]);
      if (["attention", "evidence", "wanted", "rep", "loyalty", "rivalry"].includes(key)) {
        if (!Number.isFinite(val) || !val) continue;
        const before = c.stats[key];
        c.stats[key] = clamp(before + val);
        d[key] += val;
        out.push(`${statLabel[key]} ${val > 0 ? "+" : ""}${Math.round(c.stats[key] - before)}`);
      } else if (key === "money") {
        if (Number.isFinite(val) && val) {
          state.money = (Number(state.money) || 0) + Math.round(val);
          out.push(`${val > 0 ? "Gained" : "Paid"} ${usd(Math.abs(Math.round(val)))}`);
        }
      } else if (key === "health" && state.stats) {
        state.stats.Health = clamp((Number(state.stats.Health) || 0) + val);
        out.push(`Health ${val > 0 ? "+" : ""}${Math.round(val)}`);
      } else if (key === "happy" && state.stats) {
        state.stats.Happiness = clamp((Number(state.stats.Happiness) || 0) + val);
      } else if (key === "smarts" && state.stats) {
        state.stats.Smarts = clamp((Number(state.stats.Smarts) || 0) + val);
      } else if (key === "contacts" && path) {
        c.contacts[path] = Math.max(0, (c.contacts[path] || 0) + val);
        out.push(`Contacts ${val > 0 ? "+" : ""}${val}`);
      } else if (key === "gear" && path) {
        c.gear[path] = Math.max(0, (c.gear[path] || 0) + val);
        out.push(`Gear ${val > 0 ? "+" : ""}${val}`);
      } else if (key === "crew" && path) {
        c.crew[path] = Math.max(0, (c.crew[path] || 0) + val);
        out.push(`Crew ${val > 0 ? "+" : ""}${val}`);
      } else if (key === "spare") {
        const name = fx.spare === true ? ((ctx && ctx.spareName) || "A spared witness") : String(fx.spare);
        if (name && !c.spared.includes(name)) c.spared.push(name);
        out.push(`Spared ${name}`);
      }
    }
    syncCareer(path, d);
    if (window.renderStats) { try { renderStats(); } catch (e) {} }
    return out;
  }

  function fxSummary(fx) {
    const lines = [];
    if (!fx) return lines;
    const map = { attention: "Police Attention", evidence: "Evidence", wanted: "Wanted", rep: "Reputation", reputation: "Reputation", loyalty: "Loyalty", rivalry: "Rivalry", contacts: "Contacts", gear: "Gear", crew: "Crew" };
    for (const k of Object.keys(fx)) {
      const v = fx[k];
      if (k === "money") lines.push(`${v > 0 ? "+" : ""}${usd(v)}`);
      else if (map[k]) lines.push(`${map[k]} ${v > 0 ? "+" : ""}${v}`);
      else if (k === "health") lines.push(`Health ${v > 0 ? "+" : ""}${v}`);
    }
    return lines;
  }

  // ------------------------------------------------------------ delayed consequences
  const DELAYED = {
    investigation: { title: "Old job comes back", text: "A detective has been pulling the old reports and asking about a job from a while back.", fx: { attention: 6, evidence: 5 } },
    witness: { title: "A witness talks", text: "Someone who was nearby that night finally gave a statement to the police.", fx: { evidence: 6, wanted: 4 } },
    rival: { title: "A rival remembers", text: "The people you crossed have been asking where you keep your car and who you visit.", fx: { rivalry: 8, health: -4 } },
    crew: { title: "The crew talks", text: "One of the people on the job has been drinking and telling the story to the wrong ears.", fx: { loyalty: -6, evidence: 3 } },
    payout: { title: "A debt is paid", text: "Someone from that night sends money they still owed you, with no note.", fx: { money: 800, rep: 2 } },
    favor: { title: "A favor returned", text: "A person you helped that night makes a call for you and a problem goes away.", fx: { attention: -5, evidence: -3, contacts: 1 } },
  };
  function scheduleDelayed(path, years, weeks, type) {
    const c = CU();
    c.delayed.push({
      id: "d" + Date.now() + Math.random().toString(36).slice(2, 6),
      path, type, atAge: (Number(state.age) || 0) + Math.max(0, years || 0),
      ops: weeks ? Math.max(1, Math.ceil(weeks / 4)) : 0,
      title: DELAYED[type] ? DELAYED[type].title : "Something from an old job",
    });
  }
  function tickDelayed(force) {
    const c = CU(), age = Number(state.age) || 0;
    const due = [];
    c.delayed = c.delayed.filter((d) => {
      if (d.ops > 0 && !force) {
        d.ops--;
        if (d.ops > 0) return true;
      }
      if (age >= (d.atAge || 0) && (d.ops <= 0 || force)) { due.push(d); return false; }
      return true;
    });
    due.forEach((d) => {
      const def = DELAYED[d.type] || DELAYED.investigation;
      const lines = applyFx(def.fx, { path: d.path });
      if (typeof say === "function") say(`${def.title}: ${def.text}`);
      if (typeof notice === "function" && !window.FL_CRIME_SILENT) notice(def.title, `${esc(def.text)}${lines.length ? `<br><br>${lines.map(esc).join("<br>")}` : ""}`);
    });
    return due;
  }

  // ------------------------------------------------------------ shared events
  function eventPool() {
    return Array.isArray(window.FL_CRIME_EVENTS) ? window.FL_CRIME_EVENTS : [];
  }
  function eventFits(ev) {
    if (!ev || !ev.cond) return true;
    const c = CU();
    for (const k of Object.keys(ev.cond)) if ((c.stats[k] || 0) < ev.cond[k]) return false;
    return true;
  }
  function pickSharedEvent() {
    const c = CU();
    const pool = eventPool().filter((e) => !c.seen[e.id] && eventFits(e));
    if (!pool.length) return null;
    const weight = (e) => {
      const s = c.stats;
      if (e.cat === "Police") return 1 + s.attention / 35 + s.evidence / 50;
      if (e.cat === "Rivals") return 1 + s.rivalry / 25;
      if (e.cat === "Organization") return 1 + s.loyalty / 40 + s.rep / 50;
      return 1.2;
    };
    let total = 0;
    for (const e of pool) total += weight(e);
    let roll = Math.random() * total;
    for (const e of pool) { roll -= weight(e); if (roll <= 0) return e; }
    return pick(pool);
  }
  function rollOutcome(choice) {
    const outs = (choice && choice.outcomes) || [];
    if (!outs.length) return { p: 1, fx: {}, text: "" };
    let total = 0;
    for (const o of outs) total += Math.max(0, Number(o.p) || 0);
    if (!total) return outs[0];
    let roll = Math.random() * total;
    for (const o of outs) { roll -= Math.max(0, Number(o.p) || 0); if (roll <= 0) return o; }
    return outs[outs.length - 1];
  }
  /* BiggerLife: these cards are only for people who really live that way: in a gang, cartel or mafia,
     or somebody who committed a crime or got caught in the last five years. Never for children. */
  function isCriminal() {
    const c = CU(), age = Number(state.age) || 0, record = Number(state.record) || 0;
    if (record > (c.lastRecord || 0)) c.recordAge = age;
    c.lastRecord = record;
    if (age < 14) return false;
    return !!activePath() || (c.recordAge != null && age - c.recordAge < 5) || c.history.some((h) => h.type === "crime" && age - h.age < 5);
  }
  function fireSharedEvent(force) {
    const c = CU();
    if (state.dead) return false;
    if (!isCriminal()) return false;
    if (!force && c.lastEventAge === state.age) return false;
    const ev = pickSharedEvent();
    if (!ev) return false;
    c.lastEventAge = state.age;
    c.seen[ev.id] = true;
    if (typeof jCard !== "function") return false;
    jCard({
      tag: "Crime Life", iconSrc: "emoji/1f4b0.png", title: ev.title, lead: ev.text,
      choices: ev.choices.map((ch) => [ch.label, () => {
        const res = rollOutcome(ch);
        const lines = applyFx(res.fx, { path: activePath() || undefined });
        c.history.push({ age: state.age, type: "event", id: ev.id, title: ev.title });
        if (c.history.length > 80) c.history.shift();
        if (typeof notice === "function") notice(ev.title, `${esc(res.text)}${lines.length ? `<br><br>${lines.map(esc).join("<br>")}` : ""}`);
        if (lines.length && typeof say === "function") say(res.text);
      }]),
    });
    return true;
  }

  // ------------------------------------------------------------ options
  function optionsFor(path) {
    const all = (window.FL_CRIME_OPTIONS && FL_CRIME_OPTIONS.options) || [];
    return all.filter((o) => o.path === path);
  }
  function optionRepeatable(opt) {
    return !!(opt && opt.fx && (opt.fx.gear || opt.fx.crew || opt.fx.contacts));
  }
  function optionUsed(opt) {
    const c = CU();
    return !optionRepeatable(opt) && c.used[opt.id] === state.age;
  }
  function runOption(opt) {
    const c = CU();
    if (!opt) return { ok: false, msg: "Unknown option." };
    const path = opt.path;
    if (["gang", "cartel", "mafia"].includes(path)) {
      const i = info(path);
      if (!i.joined) return { ok: false, msg: `You are not part of ${i.label} yet.` };
    }
    if (optionUsed(opt)) return { ok: false, msg: "You already did that this year." };
    const cost = Number(opt.cost) || 0;
    if (cost > (Number(state.money) || 0)) return { ok: false, msg: `You need ${usd(cost)}.` };
    if (cost) state.money -= cost;
    if (!optionRepeatable(opt)) c.used[opt.id] = state.age;
    const lines = applyFx(opt.fx || {}, { path });
    if (cost) lines.unshift(`Paid ${usd(cost)}`);
    c.history.push({ age: state.age, type: "option", id: opt.id, title: opt.name });
    if (c.history.length > 80) c.history.shift();
    return { ok: true, lines };
  }

  // ------------------------------------------------------------ safe houses (extends existing My Cartel ones)
  function safeState() {
    const c = CU();
    let list = [], owned = [];
    try {
      if (window.FL_MYCARTEL) {
        list = FL_MYCARTEL.safeList || [];
        const mc = (FL_MYCARTEL.state && FL_MYCARTEL.state()) || state.myCartel || {};
        owned = Array.isArray(mc.safe) ? mc.safe : [];
      } else if (state.myCartel && Array.isArray(state.myCartel.safe)) owned = state.myCartel.safe;
    } catch (e) {}
    if (!list.length && window.FL_MYCARTEL && Array.isArray(FL_MYCARTEL.safeList)) list = FL_MYCARTEL.safeList;
    return { list, owned, upgrades: (window.FL_CRIME_OPTIONS && FL_CRIME_OPTIONS.safeUpgrades) || [] };
  }
  function safeUpgradesOf(houseId) {
    const c = CU();
    const s = c.safe[houseId];
    return s && Array.isArray(s.ups) ? s.ups : [];
  }
  function buySafeUpgrade(houseId, upId) {
    const c = CU();
    const safe = safeState();
    if (!safe.owned.includes(houseId)) return { ok: false, msg: "You do not own that safe house yet. Buy it in My Cartel." };
    const up = safe.upgrades.find((u) => u.id === upId);
    if (!up) return { ok: false, msg: "Unknown upgrade." };
    const have = safeUpgradesOf(houseId);
    if (have.includes(upId)) return { ok: false, msg: "That upgrade is already installed." };
    const price = Number(up.price) || 0;
    if (price > (Number(state.money) || 0)) return { ok: false, msg: `You need ${usd(price)}.` };
    state.money -= price;
    c.safe[houseId] = { ups: [...have, upId] };
    const lines = [];
    if (up.gear) { c.gear.cartel = (c.gear.cartel || 0) + up.gear; lines.push(`Cartel gear +${up.gear}`); }
    lines.push(`Paid ${usd(price)}`);
    if (typeof say === "function") say(`I had the ${up.name.toLowerCase()} installed at the safe house.`);
    if (window.renderStats) { try { renderStats(); } catch (e) {} }
    return { ok: true, lines };
  }
  function safeTick() {
    const c = CU();
    if (state.prison) return;
    const safe = safeState();
    if (!safe.owned.length) return;
    let hide = 0, ev = 0, att = 0;
    for (const hid of safe.owned) {
      for (const uid of safeUpgradesOf(hid)) {
        const up = safe.upgrades.find((u) => u.id === uid);
        if (!up) continue;
        hide += Number(up.hide) || 0;
        ev += Number(up.evidence) || 0;
        att += Number(up.attention) || 0;
      }
    }
    if (!hide && !ev && !att) return;
    if (hide && state.myCartel) state.myCartel.heat = clamp((Number(state.myCartel.heat) || 0) - hide, 0, 100);
    if (hide) c.stats.attention = clamp(c.stats.attention - Math.max(0, Math.round(hide / 2)));
    if (ev) c.stats.evidence = clamp(c.stats.evidence - ev);
    if (att) c.stats.attention = clamp(c.stats.attention - att);
    if (typeof say === "function" && hide) say("The safe house upgrades kept the heat down and the street quiet.");
  }

  // ------------------------------------------------------------ shared tick
  function yearlyTick(force) {
    if (typeof state === "undefined" || state.dead) return;
    const c = CU();
    if (!force && c.lastTickAge === state.age) return;
    c.lastTickAge = state.age;
    tickDelayed();
    if (!state.prison) {
      safeTick();
      if (chance(0.55)) fireSharedEvent(false);
    }
    if (window.renderStats) { try { renderStats(); } catch (e) {} }
  }

  window.FL_CRIME = {
    CU, info, avail, activePath, applyFx, fxSummary, statLabel, usd, esc, clamp, rint, chance, pick,
    syncImported, syncCareer, scheduleDelayed, tickDelayed, DELAYED,
    fireSharedEvent, isCriminal, pickSharedEvent, rollOutcome, eventPool,
    optionsFor, runOption, optionUsed, optionRepeatable,
    safeState, safeTick, safeUpgradesOf, buySafeUpgrade,
    yearlyTick, isGang, isCartel, isMafia, armory,
  };
})();
