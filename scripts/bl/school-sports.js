/* BiggerLife school, part 4: six sports with tryouts, positions, a season with a table, playoffs, training, a captain, a coach and scouts.
   A match is three to five short moments you play, one choice at half-time, and a result; it can also be simulated.
   Kept on the life: state.blTeam { sport, pos, skill, seasons, captain, trained, tired, hurt, stat, rates, awards, cups, season: { age, week, opps:[{ n, str, w, l, res }], w, l, stage } }. */
(() => {
  "use strict";
  const BL = window.BL, C = BL && BL.school;
  if (!C || !C.ui || !C.clubs) return;
  const U = C.ui, K = C.clubs, { page, btn, bar, spend, name, full, cl, roll, hash, chipsRow } = U;
  const T = (C.sports = {});
  const rnd = (n) => Math.floor(Math.random() * n), mix = (a) => [...a].sort(() => Math.random() - 0.5), log = (t) => say(U.esc(t));
  const mates = () => (state.school && state.school.classmates) || [], coach = () => state.school.faculty.find((t) => /PE/.test(t.role)) || state.school.faculty[0];
  const team = (T.team = () => state.blTeam || null);

  /* moments: aim (past the keeper), time (stop in the green), pass (find the free one), read (see it early), race (left, right, left) */
  const SPORTS = (T.SPORTS = {
    soccer: { n: "Soccer", ball: "⚽", ground: "grass", stat: "Goals", low: [0, 2], unit: 1, pos: { Goalkeeper: ["read", "read", "pass", "read"], Defender: ["time", "read", "pass", "time"], Midfielder: ["pass", "time", "pass", "aim"], Striker: ["pass", "aim", "time", "aim"] } },
    basketball: { n: "Basketball", ball: "🏀", ground: "wood", stat: "Points", mult: 2, low: [38, 60], unit: 5, pos: { Guard: ["pass", "aim", "time", "aim"], Forward: ["time", "aim", "read", "aim"], Center: ["read", "time", "aim", "time"] } },
    football: { n: "American Football", ball: "🏈", ground: "grass", stat: "Touchdowns", low: [6, 20], unit: 6, pos: { Quarterback: ["pass", "read", "pass", "pass"], "Running Back": ["race", "read", "time", "race"], Receiver: ["read", "time", "race", "time"], Defender: ["read", "time", "read", "time"] } },
    baseball: { n: "Baseball", ball: "⚾", ground: "sand", stat: "Hits", low: [1, 5], unit: 2, pos: { Pitcher: ["aim", "read", "aim", "aim"], Batter: ["time", "read", "time", "race"], Fielder: ["read", "race", "pass", "read"] } },
    swimming: { n: "Swimming", ball: "🏊", ground: "water", stat: "Medals", solo: 1, pos: { Sprinter: ["read", "race", "time"], "Long Distance": ["race", "time", "race"], "Relay Swimmer": ["time", "race", "pass"] } },
    track: { n: "Track", ball: "🏃", ground: "track", stat: "Medals", solo: 1, pos: { Sprinter: ["read", "race", "race"], Jumper: ["race", "time", "time"], "Long Distance": ["race", "time", "race"] } },
  });
  const TELL = { aim: "Shoot past the green keeper", time: "Stop it in the green", pass: "Tap the one who's free", read: "Watch. Then go the same way", race: "Left, right, left, right!" };

  /* ---- the five little plays. Each gives true or false. ---- */
  const PLAY = (T.PLAY = {
    aim: (box, w, done) => {
      const goal = BL.el("div", "bl-goal"), keep = BL.el("i"), dot = BL.el("b", "", "+"); goal.append(keep, dot); const t0 = performance.now(), keepAt = 18 + rnd(64), size = 46 - w * 0.55; keep.style.cssText = `left:${keepAt - size / 2}%;width:${size}%`; let on = true;
      const at = () => { const p = ((performance.now() - t0) / 1250) % 2; return p < 1 ? p * 100 : (2 - p) * 100; }, run = () => { if (!on || !goal.isConnected) return; dot.style.left = `${at()}%`; requestAnimationFrame(run); };
      box.append(goal, btn("Shoot!", "bl-go", () => { if (!on) return; on = false; const x = at(); done(Math.abs(x - keepAt) > size / 2 && x > 3 && x < 97); }, "do")); box.ok = () => { const x = at(); return Math.abs(x - keepAt) > size / 2 + 5 && x > 7 && x < 93; }; requestAnimationFrame(run);
    },
    time: (box, w, done) => {
      const track = BL.el("div", "bl-gtrack"), zone = BL.el("i"), man = BL.el("b", "", box.ball), mid = 28 + rnd(44), t0 = performance.now(); zone.style.cssText = `left:${mid - w / 2}%;width:${w}%`; track.append(zone, man); let on = true;
      const at = () => { const p = ((performance.now() - t0) / 1050) % 2; return p < 1 ? p * 100 : (2 - p) * 100; }, run = () => { if (!on || !track.isConnected) return; man.style.left = `${at()}%`; requestAnimationFrame(run); };
      box.append(track, btn("Now!", "bl-go", () => { if (!on) return; on = false; done(Math.abs(at() - mid) <= w / 2); }, "do")); box.ok = () => Math.abs(at() - mid) < w / 2 - 3; requestAnimationFrame(run);
    },
    pass: (box, w, done) => {
      const row = BL.el("div", "bl-free"), folk = mix(mates()).slice(0, 3), n = Math.max(folk.length, 1); let free = rnd(n), on = true, turns = 0;
      const cards = folk.map((o, i) => { const b = btn("", "", () => { if (!on) return; on = false; clearInterval(t); done(i === free); }, `pass-${i}`); b.append(npcFace(o.look, o.g, personAge(o), moodOf(70), "bl-mface"), BL.el("span", "", o.first), BL.el("i", "", "🚫")); row.append(b); return b; });
      const paint = () => { box.free = free; cards.forEach((b, i) => b.classList.toggle("free", i === free)); }, t = setInterval(() => { if (!on || !row.isConnected) return clearInterval(t); if (++turns >= 5) { on = false; clearInterval(t); return done(false); } free = (free + 1 + rnd(Math.max(1, n - 1))) % n; paint(); }, 560 + w * 14);
      if (!folk.length) { on = false; clearInterval(t); return setTimeout(() => done(true), 50); }
      box.append(row); paint();
    },
    read: (box, w, done) => {
      const sign = BL.el("div", "bl-sign", "•"), way = rnd(3), row = BL.el("div", "bl-gopts three"); let on = false, over = false; box.append(sign, row);
      ["←", "↑", "→"].forEach((a, i) => row.append(btn(a, "", () => { if (!on || over) return; over = true; done(i === way); }, `read-${i}`)));
      setTimeout(() => { if (!sign.isConnected) return; sign.textContent = "←↑→"[way]; box.way = way; on = true; setTimeout(() => (sign.textContent = box.ball), 170 + w * 9); setTimeout(() => { if (!over) { over = true; done(false); } }, 1500 + w * 25); }, 600 + rnd(900));
    },
    race: (box, w, done) => {
      const lane = BL.el("div", "bl-racetrack"), me = BL.el("b", "", box.ball), them = BL.el("i", "", box.ball), row = BL.el("div", "bl-gopts"); lane.append(them, me); let p = 0, q = 0, next = 0, over = false; const step = 100 / 17, speed = 2.45 - w * 0.022;
      const end = (x) => { if (over) return; over = true; clearInterval(t); done(x); }, t = setInterval(() => { if (!lane.isConnected) return clearInterval(t); q += speed; them.style.left = `${Math.min(90, q * 0.9)}%`; if (q >= 100) end(false); }, 100);
      const tap = (i) => { if (over) return; if (i === next) { p += step; next = 1 - next; } else p = Math.max(0, p - step * 0.6); me.style.left = `${Math.min(90, p * 0.9)}%`; row.children[0].classList.toggle("on", next === 0); row.children[1].classList.toggle("on", next === 1); if (p >= 100) end(true); };
      ["L", "R"].forEach((a, i) => { const b = btn(a, i ? "" : "on", null, `race-${i}`); b.onpointerdown = (e) => { e.preventDefault(); tap(i); }; b.onclick = (e) => { if (!e.detail) tap(i); }; row.append(b); }); box.append(lane, row); box.next = () => next;
    },
  });
  const width = (t) => Math.max(11, Math.min(34, (13 + t.skill / 5.2) * (t.tired ? 0.65 : 1)));
  /* one moment on the pitch */
  const moment = (t, kind, i, n, then) => {
    const s = SPORTS[t.sport], body = page(`${BL.text(s.n)} ${i + 1}/${n}`, null); U.hideBack();
    const field = BL.el("div", `bl-pitch ${s.ground}`), box = BL.el("div", "bl-play"); box.ball = s.ball; box.dataset.kind = kind;
    field.append(BL.el("b", "bl-gsay", BL.text((kind === "aim" && { basketball: "Shoot past the green defender", football: "Throw past the green defender", baseball: "Throw past the green bat" }[t.sport]) || TELL[kind])), box); body.append(field); let fired = false;
    PLAY[kind](box, width(t), (ok) => { if (fired) return; fired = true; BL.sound(ok ? "a16_sndSimonCorrect.wav" : "a16_sndSimonIncorrect.wav"); const r = BL.el("div", `bl-call ${ok ? "ok" : "no"}`, BL.text(ok ? roll(["Yes!", "Brilliant!", "What a play!", "Perfect!"]) : roll(["Missed!", "So close!", "Blocked!", "Not this time."]))); field.append(r); setTimeout(() => body.isConnected && then(ok), 750); });
  };

  /* ---- season ---- */
  const names = () => { const lv = state.school.level, pool = [...new Set([...(window.SCHOOL_NAMES_FOR ? SCHOOL_NAMES_FOR(state.country, lv) : []), ...["Northgate", "Riverbank", "Oakfield", "Stonebridge", "Hillview", "Eastmoor", "Lakeside", "Fairway", "Kingsley"].map((x) => `${x} School`)])].filter((x) => x !== state.school.name && x !== K.rival()); return pool; };
  const season = (T.season = (t) => { const real = names(), pick = mix(real.slice(0, -9)).concat(real.slice(-9)).slice(0, 7); pick.splice(4, 0, K.rival()); t.season = { age: state.age, week: 0, w: 0, l: 0, stage: "season", school: state.school.name, opps: pick.map((n, i) => ({ n, str: i === 4 ? 62 : 34 + rnd(38), w: 0, l: 0, res: "" })) }; t.trained = 0; t.tired = false; t.rates = []; t.stat = 0; });
  const table = (T.table = (t) => [{ n: t.season.school, w: t.season.w, l: t.season.l, me: 1 }, ...t.season.opps].sort((a, b) => b.w - a.w || a.l - b.l || (a.me ? -1 : 1)));
  const others = (t, played) => { const rest = mix(t.season.opps.filter((o) => o !== played)); for (let i = 0; i + 1 < rest.length; i += 2) { const [a, b] = [rest[i], rest[i + 1]], win = Math.random() < 0.5 + (a.str - b.str) / 90; (win ? a : b).w++; (win ? b : a).l++; } };
  const opponent = (t) => { const s = t.season; if (s.stage === "season") return s.opps[s.week]; if (!s.next) { const top = table(t).filter((x) => !x.me); s.next = (s.stage === "semi" ? top[0] : top[1] || top[0]).n; } return s.opps.find((o) => o.n === s.next); };
  /* q: how well you played, 0..1. bonus comes from the half-time choice */
  T.score = (t, o, q, bonus = 0) => {
    const s = SPORTS[t.sport], big = t.season.stage === "season" ? 0 : 6, edge = (44 + t.skill * 0.34 + (t.captain ? 4 : 0) - o.str - big) / 16 + (q - 0.5) * 3.4 + bonus + (Math.random() * 2 - 1), win = edge > 0, gap = Math.max(1, Math.round(Math.abs(edge) * s.unit || 1));
    if (s.solo) { const base = t.sport === "track" ? 13.9 - t.skill / 28 : 31 - t.skill / 14, mine = base - q * 0.5, d = Math.max(0.08, Math.abs(edge) * 0.21); return { win, mine: mine.toFixed(2), them: (win ? mine + d : mine - d).toFixed(2) }; }
    const low = s.low[0] + rnd(s.low[1] - s.low[0] + 1); return { win, mine: win ? low + gap : low, them: win ? low : low + gap };
  };
  const finish = (t, o, r, q, hits, played) => {
    const s = t.season, sp = SPORTS[t.sport], rate = Math.max(1, Math.min(10, Math.round((3.6 + q * 4.4 + (r.win ? 1.4 : 0) + t.skill / 60) * 10) / 10)), chips = [], was = s.stage; t.rates.push(rate); t.stat += hits * (sp.mult || 1);
    o.res = `${r.win ? "W" : "L"} ${r.mine}–${r.them}`;
    if (was === "season") { r.win ? (s.w++, o.l++) : (s.l++, o.w++); others(t, o); s.week++; if (s.week >= s.opps.length) { s.place = table(t).findIndex((x) => x.me) + 1; s.stage = s.place <= 4 ? "semi" : "done"; if (s.stage === "done") log(`My ${sp.n.toLowerCase()} team finished ${s.place}th in the school league.`); } }
    else if (was === "semi") { s.next = null; s.stage = r.win ? "final" : "done"; if (!r.win) log(`We lost the semi-final to ${o.n}.`); }
    else { s.stage = "done"; if (r.win) { t.cups = (t.cups || 0) + 1; t.awards.push(`Champions, age ${state.age}`); (state.blYearbook ||= []).push({ age: state.age, who: "", text: `${BL.text("We won the final")} ${r.mine}–${r.them}.` }); chips.push(["Trophy", 1]); log(`We won the ${sp.n.toLowerCase()} final against ${o.n}, ${r.mine} to ${r.them}!`); } else log(`We lost the ${sp.n.toLowerCase()} final against ${o.n}.`); }
    const rivalry = o.n === K.rival(); if (rivalry) { t.rival = t.rival || [0, 0]; t.rival[r.win ? 0 : 1]++; }
    const n = was === "final" && r.win ? 15 : r.win ? (rivalry ? 6 : 3) : -1; chips.push(...C.apply(`pop${n > 0 ? "+" : "-"}${Math.abs(n)} hap${r.win ? "+4" : "-2"}`, null)); C.skill("team", played ? 2 : 1);
    return { rate, chips };
  };
  T.simulate = (t) => { const o = opponent(t), n = SPORTS[t.sport].pos[t.pos].length; let hits = 0; for (let i = 0; i < n; i++) if (Math.random() < 0.28 + t.skill / 190 - (t.tired ? 0.12 : 0)) hits++; const r = T.score(t, o, hits / n); finish(t, o, r, hits / n, hits, false); return r; };
  const resultPage = (t, o, r, rate, chips) => { const body = page(BL.text(r.win ? "Victory!" : "Defeat"), null); U.hideBack(); const w = BL.el("div", "bl-versus"); w.append(BL.el("b", r.win ? "win" : "", String(r.mine)), BL.el("i", "", "–"), BL.el("b", r.win ? "" : "win", String(r.them)), BL.el("small", "", state.school.name), BL.el("small", ""), BL.el("small", "", o.n)); body.append(w, BL.el("p", "bl-hint big", `${BL.text("Your rating")}: ${rate}`), chipsRow(chips), btn("Go on", "bl-go", T.home, "next")); };
  T.match = () => {
    const t = team(), o = opponent(t), sp = SPORTS[t.sport], plan = sp.pos[t.pos], n = plan.length + (t.season.stage === "final" ? 1 : 0); let i = 0, hits = 0, bonus = 0;
    const next = () => {
      if (i >= n) { const q = hits / n, r = T.score(t, o, q, bonus), f = finish(t, o, r, q, hits, true); return resultPage(t, o, r, f.rate, f.chips); }
      if (i === 2 && !next.half) { next.half = true; const c = coach(), body = page(BL.text(sp.solo ? "Before the last round" : "Half-time"), null); U.hideBack(); const m = roll(mates()); U.stage(body, "lockers", [c]); body.append(BL.el("p", "bl-hint big", `${full(c)}: "${BL.text({ strict: "Nobody sits down until I hear a plan.", funny: "Good news: it can only get better. Or worse.", tired: "...Just win. Please.", inspiring: "Look at each other. That's why.", unfair: "This is somebody's fault. I'm looking at you." }[C.char(c)])}"`)); const box = BL.el("div", "bl-schoolacts"), add = (label, sub, id, fn) => { const b = btn(label, "", () => { fn(); next(); }, id); b.append(BL.el("small", "", BL.text(sub))); box.append(b); };
        add("All in", "More to win, more to lose", "half-0", () => (bonus = hits >= 1 ? 0.7 : -0.5)); add("Slow it down", "Safe. Protects a lead", "half-1", () => (bonus = 0.25)); if (m) add(`${BL.text("Play it through")} ${m.first}`, "They'll never forget it", "half-2", () => { m.rel = cl(m.rel + 10); C.skill("team", 3); bonus = m.rel >= 50 ? 0.45 : 0; }); body.append(box); return; }
      moment(t, plan[i % plan.length], i, n, (ok) => { ok && hits++; i++; next(); });
    };
    next();
  };

  /* ---- joining, training, the team page ---- */
  T.choose = () => { const body = page(BL.text("Sports"), () => C.room("gym")), g = BL.el("div", "bl-clubgrid"); Object.entries(SPORTS).forEach(([k, s]) => { const b = btn(`${s.ball} ${BL.text(s.n)}`, `bl-sport ${s.ground}`, () => T.position(k), `sport-${k}`); g.append(b); }); body.append(BL.el("p", "bl-hint", BL.text("Pick a sport, then your position. Then show what you can do.")), g); };
  T.position = (k) => { const s = SPORTS[k], body = page(BL.text(s.n), T.choose), box = BL.el("div", "bl-schoolacts"); Object.entries(s.pos).forEach(([p, plan], i) => { const b = btn(p, "", () => T.tryout(k, p), `pos-${i}`); b.append(BL.el("small", "", [...new Set(plan)].map((x) => BL.text({ aim: "aiming", time: "timing", pass: "passing", read: "quick eyes", race: "speed" }[x])).join(", "))); b.disabled = C.days().left <= 0; box.append(b); }); body.append(BL.el("p", "bl-hint", BL.text("The tryout takes one free moment.")), box); };
  T.tryout = (k, p) => {
    spend(); const t = { sport: k, pos: p, skill: Math.round(cl(26 + athleticism() / 5 + state.stats.Health / 12)), seasons: 0, captain: false, awards: [], cups: 0, stat: 0, rates: [], trained: 0 }, plan = SPORTS[k].pos[p].slice(0, 3); let i = 0, hits = 0;
    const next = () => { if (i < plan.length) return moment(t, plan[i], i, plan.length, (ok) => { ok && hits++; i++; next(); }); const need = { E: 0, M: 1, H: 2 }[C.level()], ok = hits >= need || Math.random() < athleticism() / 260, body = page(BL.text("Tryout"), null); U.hideBack(); U.stage(body, "gym", [coach()]); if (ok) { t.skill += hits * 3; state.blTeam = t; season(t); log(`I made the ${SPORTS[k].n.toLowerCase()} team as ${/^[AEIOU]/.test(p) ? "an" : "a"} ${p.toLowerCase()}.`); } else log(`I tried out for the ${SPORTS[k].n.toLowerCase()} team, but I didn't make it.`); body.append(BL.el("p", "bl-hint big", BL.text(ok ? (hits === 3 ? "\"Where have you BEEN?\" You're on the team." : "\"There's work to do. But yes.\" You're on the team.") : "\"Not this year. Come back and make me regret it.\"")), chipsRow(C.apply(ok ? "hap+6 pop+4" : "hap-4", null)), btn("Go on", "bl-go", () => (ok ? T.home() : C.room("gym")), "next")); }; next();
  };
  T.train = () => {
    const t = team(); spend(); t.trained++; const hurt = t.tired && Math.random() < 0.38, plan = mix([...new Set(SPORTS[t.sport].pos[t.pos]), "race", "time"]).slice(0, 3); let i = 0, hits = 0; if (t.trained >= 2) t.tired = true;
    if (hurt) { t.hurt = state.age; t.skill = cl(t.skill - 3); log("I got hurt in training. My season is over."); return C.play({ title: "Training", bg: "gym", who: coach(), text: "A crack. The floor's very close. {n} is running.", choices: [["Try to stand up", "H.3", "It holds. You're out until next year, but it holds.", "hea-6 tru+2", "It doesn't.", "hea-13"], ["Stay down and shout", "", "The right call. The doctor says so twice.", "hea-7 staff+4"], ["\"I'm fine\"", "", "You're not. Everybody knows it. {n} carries you.", "hea-11 staff+6"]] }, T.home); }
    const next = () => { if (i < 3) return moment(t, plan[i], i, 3, (ok) => { ok && hits++; i++; next(); }); const up = Math.max(1, Math.round((2 + hits * 1.8) * (t.skill > 75 ? 0.6 : 1))); t.skill = cl(t.skill + up); state.athl = cl(athleticism() + 1); state.stats.Health = clamp(state.stats.Health + 1); C.skill("team", 1); renderStats(); const body = page(BL.text("Training"), null); U.hideBack(); U.stage(body, "gym", [coach()]); body.append(BL.el("p", "bl-hint big", BL.text(t.tired ? "Your legs are heavy. One more of these could end badly." : hits >= 2 ? "\"Better. Again tomorrow.\"" : "\"We'll call that a warm-up.\"")), chipsRow([["Skill", up], ["Health", 1], ...(t.tired ? [["Tired", -1]] : [])]), btn("Go on", "bl-go", T.home, "next")); }; next();
  };
  const TROUBLE = (T.TROUBLE = [
    ["{n} says you never pass. In front of everyone. Everyone's looking at their shoes.", [["\"You're right\"", "", "It's so quiet. Then {n} throws you the ball.", "rel+13 team+7 tru+4"], ["\"You never get FREE\"", "F.4", "Laughter. Even {n}. It helps.", "rel+7 team+4", "Now it's about more than the ball.", "rel-9 team-2"], ["Pass to {n} all of next week", "", "Eleven passes. {n} counts them.", "rel+10 team+6"]]],
    ["Someone took money from the locker room. {n} didn't, but {n} is poor, and everyone's looking at {n}.", [["\"Search my bag first\"", "", "Then somebody else says it. Then all of them. It was behind the bench.", "rel+17 team+9 tru+9"], ["Look for it", "S.4", "Behind the bench. In the wrong shoe.", "rel+10 team+5 hap+3", "You find a sandwich from last year.", "team+1"], ["Say nothing", "", "{n} doesn't come to training for two weeks.", "rel-13 hap-3"]]],
    ["The night before the game. {n} wants you all to go out. \"One hour!\"", [["Go for one hour", "C.4", "It was one hour! Nobody can believe it. Best mood all year.", "team+6 hap+6 pop+3", "It was five hours.", "hap+3 hea-3 staff-6"], ["\"After we win\"", "", "They groan. They sleep. They thank you.", "leading+7 team+4"], ["Tell the coach", "", "They're all in bed at nine. They know who it was.", "staff+9 rel-10 team-3"]]],
    ["The coach wants to bench {n}, the slowest one. {n} hasn't missed a training in three years.", [["Speak for {n}", "T.45", "\"...One half.\" {n} plays it like it's a final.", "rel+18 leading+7 tru+6", "\"Would you like to sit next to them?\"", "rel+12 staff-4 leading+3"], ["Train with {n} before school", "", "Six in the morning, in the dark. {n} gets faster. So do you.", "rel+15 PE+4 team+6"], ["It's the coach's decision", "", "{n} carries the water. Smiling. That's the worst part.", "rel-7 staff+4"]]],
  ]);
  T.home = () => {
    if (!C.on()) return C.close();
    old(); const t = team(); if (!t) return T.choose();
    const s = t.season, sp = SPORTS[t.sport], d = C.days(), body = page(`${sp.ball} ${BL.text(sp.n)}`, () => C.room("gym")), hurt = t.hurt === state.age;
    const head = BL.el("div", `bl-teamtop ${sp.ground}`), me = BL.figure({ look: state.look, g: PG(), age: state.age, seed: state.lifeId, setting: "gym" }), info = BL.el("div"); info.append(BL.el("b", "", BL.text(t.pos)), BL.el("small", "", [t.captain ? BL.text("Captain") : "", `${s.w}–${s.l}`, t.cups ? `🏆 × ${t.cups}` : "", t.tired ? BL.text("Tired") : ""].filter(Boolean).join(" · ")), bar("Skill", t.skill), bar("Rating", t.rates.length ? (t.rates.reduce((a, b) => a + b, 0) / t.rates.length) * 10 : 0)); head.append(me, info); body.append(head);
    const box = BL.el("div", "bl-schoolacts"), add = (label, id, fn, off, free) => { const b = btn(label, free ? "free" : "", fn, id); if (!free) b.append(BL.el("i", "", "●")); b.disabled = !!off; box.append(b); return b; };
    if (hurt) box.append(BL.el("p", "bl-hint big", BL.text("You're hurt. The team plays on without you this year.")));
    else if (s.stage === "done") box.append(BL.el("p", "bl-hint big", s.place && s.place > 4 ? `${BL.text("Season over. You finished")} ${s.place}.` : BL.text(t.awards.some((a) => a.endsWith(` ${state.age}`)) ? "Champions! Nobody has slept much." : "Season over. A new one starts next year.")));
    else { const o = opponent(t), label = s.stage === "season" ? `${BL.text("Game")} ${s.week + 1}/8` : BL.text(s.stage === "semi" ? "Semi-final" : "THE FINAL"); body.append(btn(`${label}: ${o.n}`, `bl-go${o.n === K.rival() ? " rival" : ""}`, T.match, "match")); if (o.n === K.rival()) body.append(BL.el("p", "bl-again", `${BL.text("Your rivals.")} ${t.rival ? `${t.rival[0]}–${t.rival[1]}` : ""}`)); add("Simulate this game", "sim", () => { const r = T.simulate(t), rt = t.rates.at(-1); resultPage(t, o, r, rt, []); }, false, true); if (s.stage === "season" && s.week < 7) add(s.week < 4 ? "Skip to the rivals" : "Skip to the last game", "skipto", () => { const to = s.week < 4 ? 4 : 7; while (s.week < to) T.simulate(t); T.home(); }, false, true); }
    if (!hurt) { const b = add("Train", "train", T.train, d.left <= 0); if (t.tired) b.append(BL.el("small", "", BL.text("You're tired. You could get hurt"))); }
    if (!t.captain && t.seasons >= 1 && t.skill >= 55 && t.vote !== state.age) add("The team picks a captain today", "captain", () => { t.vote = state.age; const other = roll(mates()); C.play({ title: "Captain", bg: "lockers", who: other, text: "Two names on the board: yours and {n}'s. The coach holds the chalk.", choices: [["\"I'll be first in and last out\"", "H.5", "They bang on the lockers. It's yours.", "leading+9 pop+5", "\"So will I,\" says {n}. They pick {n}.", "leading+3 hap-3"], ["Say what each of them is good at", "S.45", "You know all of it. By heart. It's not even close.", "leading+10 team+6", "You forget one. It's the one who decides.", "leading+3"], ["\"It should be {n}\"", "", "{n} takes it. And asks you first, every single time.", "rel+16 team+8 tru+6"]], pick: (i, r) => { if (r.ok && i < 2) { t.captain = true; r.chips.unshift(["Captain", 1]); log(`I became captain of the ${sp.n.toLowerCase()} team.`); } } }, T.home); }, false, true);
    if (t.problem !== state.age && s.week >= 2 && !hurt) add("There's trouble in the locker room", "trouble", () => { t.problem = state.age; const k = (t.at = ((t.at ?? -1) + 1) % TROUBLE.length); C.play({ title: "Locker Room", bg: "lockers", who: roll(mates()), text: TROUBLE[k][0], choices: TROUBLE[k][1] }, T.home); }, false, true);
    if (C.level() === "H" && !t.scout && t.skill >= 58 && t.rates.length >= 3) add("A stranger with a notebook is watching", "scout", () => { t.scout = state.age; C.play({ title: "The Scout", bg: "field", who: coach(), text: "\"She came for you,\" says {n}. \"A university wants you. So does a club. What do you want?\"", choices: [["The university", "", "Four years, all paid. They'll keep a shirt ready.", "hap+8 sma+1"], ["The club. Straight after school", "", "\"See you when you're eighteen,\" she says, and writes down your number.", "hap+9 pop+6"], ["\"I just like playing\"", "", "She smiles and closes the notebook. \"Those are the good ones.\"", "hap+6 tru+5"]], pick: (i, r) => { if (i === 0) { state.scholarship = true; r.chips.push(["Scholarship", 1]); log("I won a sports scholarship for university!"); } if (i === 1) { state.blPro = t.sport; r.chips.push(["Pro offer at 18", 1]); log(`A professional ${sp.n.toLowerCase()} club wants me when I'm eighteen.`); } } }, T.home); }, false, true);
    add("Table and results", "table", T.standings, false, true);
    add("Leave the team", "leaveteam", () => iosConfirm(BL.text("Leave the team?"), BL.text("Your season ends here."), () => { state.blTeam = null; log(`I left the ${sp.n.toLowerCase()} team.`); T.choose(); }), false, true);
    body.append(box);
  };
  T.standings = () => { const t = team(), body = page(BL.text("The League"), T.home), tb = BL.el("div", "bl-league"); table(t).forEach((x, i) => { const r = BL.el("p", x.me ? "me" : i === 4 ? "cut" : ""); r.append(BL.el("b", "", String(i + 1)), BL.el("span", "", x.n), BL.el("i", "", `${x.w}–${x.l}`)); tb.append(r); }); body.append(tb, BL.el("p", "bl-hint", BL.text("The first four go to the playoffs."))); const g = BL.el("div", "bl-league"); t.season.opps.forEach((o, i) => { const r = BL.el("p"); r.append(BL.el("b", "", String(i + 1)), BL.el("span", "", o.n), BL.el("i", o.res[0] === "W" ? "w" : o.res ? "l" : "", o.res || (i === t.season.week ? BL.text("Next") : ""))); g.append(r); }); body.append(BL.el("h3", "", BL.text("Your games")), g); if (t.awards.length || t.stat) body.append(BL.el("p", "bl-hint", `${BL.text(SPORTS[t.sport].stat)}: ${t.stat}${t.awards.length ? ` · ${t.awards.join(", ")}` : ""}`)); };

  /* the older league's progress, once */
  const old = (T.migrate = () => { const o = state.leagues; if (!o || !o.sport) return; if (!team() && SPORTS[o.sport]) { const ps = Object.keys(SPORTS[o.sport].pos); state.blTeam = { sport: o.sport, pos: ps.find((p) => String(o.pos).toLowerCase().includes(p.toLowerCase())) || ps.at(-1), skill: Math.round(o.skill || 45), seasons: o.seasons || 0, captain: !!o.captain, awards: [], cups: (o.awards || []).filter((x) => x === "Champion").length, stat: 0, rates: [], trained: 0 }; season(state.blTeam); } state.leagues = null; });
  C.acts.push((k, add) => { if (k === "gym") { old(); add(team() ? `${SPORTS[team().sport].ball} ${BL.text("Your team")}` : "Join a sports team", "team", T.home, true); } });
  C.offices.push((add) => { old(); if (team()) add("My sports team", SPORTS[team().sport].n, "team", T.home); });
  C.tops.push((body) => { const t = team(); if (t && t.season.stage !== "done" && t.season.stage !== "season" && t.hurt !== state.age) body.append(btn(t.season.stage === "final" ? "THE FINAL is today" : "The semi-final is today", "bl-go", T.home, "playoff")); });
  /* a birthday ends the season: what you didn't play is simulated */
  T.year = () => {
    const t = team(); if (!t) return;
    if (!C.on()) { state.blSport = { sport: t.sport, skill: t.skill, cups: t.cups, captain: t.captain }; state.blTeam = null; return; }
    while (t.season.stage !== "done" && t.hurt !== state.age - 1) T.simulate(t);
    const avg = t.rates.length ? t.rates.reduce((a, b) => a + b, 0) / t.rates.length : 0; if (avg >= 7.5) { t.awards.push(`${BL.text("Player of the year")}, ${BL.text("age")} ${state.age - 1}`); log("I was named player of the year in the school league!"); C.apply("pop+6 hap+4", null); }
    t.seasons++; state.athl = cl(athleticism() + 4); season(t);
  };
  BL.yearly(T.year);
})();
