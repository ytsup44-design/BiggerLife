/* BiggerLife: the small games of the star careers. Every game is (box, hard, done, o) and answers with 0..1.
   hard: 0 (easy) to 1 (a final). o: { n, bg, icon, foe, faces, words, list ... } gives it the look of the job.
   G.auto() plays the next step perfectly; only the tests use it. */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story; if (!T) return;
  const G = (BL.starGames = {}), { roll, mix, btn } = T, el = BL.el, tx = BL.text, R = Math.random, now = () => performance.now(), ok = (g) => BL.sound(g ? "a16_sndSimonCorrect.wav" : "a16_sndSimonIncorrect.wav");
  G.auto = null;
  const arena = (box, o, cls) => { const a = el("div", `sg ${cls}`); if (o.bg) a.style.backgroundImage = `linear-gradient(#0002, #0006), url(bl/scene-${BL.landBg ? BL.landBg(o.bg) : o.bg}.webp)`; box.append(a); return a; };
  const put = (a, cls, x, y, t = "") => { const e = el("div", cls, t); e.style.left = `${x}%`; e.style.top = `${y}%`; a.append(e); return e; };
  const pop = (a, x, y, t, good) => { const e = put(a, `sg-pop ${good ? "ok" : "no"}`, x, y, tx(t)); setTimeout(() => e.remove(), 850); };
  const dots = (a, n) => { const d = el("div", "sg-dots"), l = Array.from({ length: n }, () => { const i = el("i"); d.append(i); return i; }); a.append(d); let k = 0; return (g) => { if (l[k]) l[k++].className = g > 0.75 ? "ok" : g > 0.3 ? "mid" : "no"; }; };
  const loop = (a, fn) => { let last = now(); const f = () => { if (!a.isConnected) return; const t = now(); if (fn(t, Math.min(60, t - last)) === false) return; last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const face = (p, cls = "bl-mface") => npcFace(p.obj.look, p.g, p.age, "happy", cls);
  const YES = ["Yes!", "Beautiful!", "THAT's it!", "Wow!"], NO = ["Missed!", "So close!", "No!", "Ouch!"];

  /* shoot: the keeper walks up and down. Tap a corner while the ring is small */
  G.shoot = (box, hard, done, o = {}) => {
    const n = o.n || 3, a = arena(box, { bg: o.bg || "stadium" }, "goal"), net = el("div", "sg-net"), keep = el("div", "sg-keep", o.keep || "🧤"), aim = el("div", "sg-aim"), mark = dots(a, n); net.append(keep, aim); a.append(net); let i = 0, hit = 0, busy = false, t0 = now(), kx = 50; const sp = 900 - hard * 320, reach = 19 + hard * 9;
    a.append(el("p", "sg-how", tx(o.how || "Tap a corner when the ring is small")));
    loop(a, (t) => { if (i >= n) return false; if (!busy) { kx = 50 + Math.sin((t - t0) / sp) * 30; keep.style.left = `${kx}%`; const s = (Math.sin((t - t0) / 380) + 1) / 2; aim.style.setProperty("--s", 0.5 + s); aim.dataset.s = s; } });
    const go = (x, y) => { if (busy || i >= n) return; busy = true; const s = Number(aim.dataset.s || 0), w = s * (13 + hard * 9), bx = x + (R() - 0.5) * 2 * w, by = y + (R() - 0.5) * w, dive = kx + Math.sign(bx - kx) * Math.min(Math.abs(bx - kx), reach * 0.55), wide = bx < 3 || bx > 97 || by < 4, saved = !wide && Math.abs(bx - dive) < reach * (0.55 + by / 210), good = !wide && !saved, ball = put(net, "sg-ball", 50, 125, o.icon || "⚽"); keep.classList.add("dive"); keep.style.left = `${dive}%`; requestAnimationFrame(() => { ball.style.left = `${bx}%`; ball.style.top = `${by}%`; ball.classList.add("fly"); });
      setTimeout(() => { if (good) hit++; mark(good ? 1 : 0); ok(good); net.classList.toggle("hit", good); pop(a, 50, 40, good ? roll(YES) : wide ? "Wide!" : "Saved!", good); }, 330); setTimeout(() => { ball.remove(); keep.classList.remove("dive"); net.classList.remove("hit"); i++; busy = false; t0 = now() - R() * 900; if (i >= n) done(hit / n); }, 1050); };
    net.onpointerdown = (e) => { const r = net.getBoundingClientRect(); go(((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100); };
    G.auto = () => { if (Number(aim.dataset.s) < 0.25) go(kx > 50 ? 9 : 91, 22); };
  };
  /* save: he runs up. Where does it go? */
  G.save = (box, hard, done, o = {}) => {
    const n = o.n || 5, a = arena(box, { bg: o.bg || "stadium" }, "goal"), net = el("div", "sg-net six"), mark = dots(a, n); a.append(net, el("p", "sg-how", tx("Watch his eyes. Then tap where it's going"))); let i = 0, s = 0, want = -1, live = false, to = 0;
    const cells = Array.from({ length: 6 }, (_, k) => { const b = btn("", "", () => pick(k), `save-${k}`); net.append(b); return b; });
    const next = () => { if (!a.isConnected) return; if (i >= n) return done(s / n); want = Math.floor(R() * 6); live = false; const look = put(net, "sg-look", 50, 112, o.icon || "⚽"); setTimeout(() => { if (!a.isConnected) return; live = true; cells[want].classList.add("tell"); look.style.left = `${17 + (want % 3) * 33}%`; look.style.top = `${want < 3 ? 25 : 74}%`; look.classList.add("fly"); to = setTimeout(() => pick(-1, look), 900 - hard * 330); }, 500 + R() * 900); next.look = look; };
    const pick = (k) => { if (!live) return; live = false; clearTimeout(to); const good = k === want; if (good) s++; ok(good); mark(good ? 1 : 0); cells.forEach((c) => c.classList.remove("tell")); if (k >= 0) cells[k].classList.add(good ? "ok" : "no"); pop(a, 50, 40, good ? roll(["SAVED!", "What a hand!", "Fingertips!"]) : "Goal...", good); setTimeout(() => { cells.forEach((c) => c.classList.remove("ok", "no")); next.look.remove(); i++; next(); }, 750); };
    G.auto = () => live && pick(want); next();
  };
  /* run: three lanes. Get past everybody */
  G.run = (box, hard, done, o = {}) => {
    const n = o.n || 11, a = arena(box, { bg: "" }, `lanes ${o.ground || "grass"}`), me = el("div", "sg-me", /🏃|⛹️/.test(o.icon || "🏃") ? "" : o.icon), foes = [], mark = el("b", "sg-num", ""); if (!me.textContent) me.append(npcFace(state.look, PG(), state.age, "happy", "bl-mface sg-head")); a.append(me, mark, el("p", "sg-how", tx(o.how || "Tap left or right. Don't get caught"))); let lane = 1, made = 0, past = 0, bad = 0, wait = 400; const sp = 0.052 + hard * 0.034, foe = o.foe || ["🧍", "🧍‍♂️", "🧍‍♀️"];
    const move = (d) => { lane = Math.max(0, Math.min(2, lane + d)); me.style.left = `${17 + lane * 33}%`; }; move(0);
    a.onpointerdown = (e) => { const r = a.getBoundingClientRect(); move(e.clientX - r.left < r.width / 2 ? -1 : 1); };
    loop(a, (t, d) => { wait -= d; if (made < n && wait <= 0) { wait = 780 - hard * 260 + R() * 240; made++; const two = R() < 0.25 + hard * 0.3, ls = mix([0, 1, 2]).slice(0, two ? 2 : 1); ls.forEach((l, k) => { const e = put(a, "sg-foe", 17 + l * 33, -8, roll(foe)); foes.push({ e, l, y: -8, k }); }); }
      for (const f of foes) { if (f.gone) continue; f.y += sp * d; f.e.style.top = `${f.y}%`; if (!f.hit && f.y > 70 && f.y < 86 && f.l === lane) { f.hit = 1; bad++; ok(false); f.e.classList.add("no"); a.classList.remove("shake"); void a.offsetWidth; a.classList.add("shake"); } if (f.y > 104) { f.gone = 1; f.e.remove(); if (!f.k) past++; } }
      mark.textContent = `${Math.max(0, past - bad)}/${n}`; if (past >= n) { done(Math.max(0, (n - bad * 1.6) / n)); return false; } });
    G.auto = () => { const near = foes.filter((f) => !f.gone && f.y > 20 && f.y < 88).sort((x, y) => y.y - x.y), rows = near.filter((f) => near[0] && Math.abs(f.y - near[0].y) < 6).map((f) => f.l); if (rows.includes(lane)) { const free = [0, 1, 2].filter((l) => !rows.includes(l)).sort((x, y) => Math.abs(x - lane) - Math.abs(y - lane))[0]; move(Math.sign(free - lane)); } };
  };
  /* rings: hit each spot when the ring closes. Tackles, punches, camera flashes, dance steps, chopping */
  G.rings = (box, hard, done, o = {}) => {
    const n = o.n || 9, a = arena(box, { bg: o.bg || "gym" }, "rings"), mark = el("b", "sg-num", ""), list = []; a.append(mark, el("p", "sg-how", tx(o.how || "Tap when the ring closes"))); let made = 0, over = 0, sum = 0, wait = 300; const life = 1150 - hard * 420;
    const end = (r, q) => { if (r.x) return; r.x = 1; over++; sum += q; if (q > 0) { r.e.classList.add("ok"); ok(true); } else { r.e.classList.add("no"); ok(false); } pop(a, r.l, r.t - 6, q > 0.9 ? roll(YES) : q > 0 ? "Good" : "Missed!", q > 0); setTimeout(() => r.e.remove(), 240); mark.textContent = `${over}/${n}`; };
    loop(a, (t, d) => { wait -= d; if (made < n && wait <= 0) { wait = 620 - hard * 200 + R() * 260; made++; let l, y, g = 0; do { l = 14 + R() * 72; y = 20 + R() * 56; } while (g++ < 12 && list.some((q) => !q.x && Math.hypot(q.l - l, q.t - y) < 24)); const e = put(a, "sg-ring", l, y, Array.isArray(o.icon) ? roll(o.icon) : o.icon || ""), i = el("i"); e.append(i); const r = { e, i, l, t: y, s: t }; e.onpointerdown = (v) => { v.stopPropagation(); const off = Math.abs((now() - r.s) / life - 1); end(r, off < 0.13 ? 1 : off < 0.27 ? 0.7 : off < 0.42 ? 0.35 : 0); }; list.push(r); }
      for (const r of list) { if (r.x) continue; const k = (t - r.s) / life; r.i.style.transform = `scale(${Math.max(1, 2.7 - k * 1.7)})`; r.e.classList.toggle("now", Math.abs(k - 1) < 0.13); if (k > 1.42) end(r, 0); }
      if (over >= n) { setTimeout(() => done(sum / n), 350); return false; } });
    G.auto = () => { const r = list.find((q) => !q.x && (now() - q.s) / life > 0.9); if (r) r.e.onpointerdown({ stopPropagation() {} }); };
  };
  /* pass: they run, he runs with them. Pass to whoever is free */
  G.pass = (box, hard, done, o = {}) => {
    const n = o.n || 4, a = arena(box, { bg: "" }, `field ${o.ground || "grass"}`), mark = dots(a, n), men = (o.faces || []).slice(0, 3).map((p, i) => { const e = el("button", "sg-man"); e.type = "button"; e.append(face(p), el("span", "", p.obj.first)); a.append(e); return { e, y: 18 + i * 23, v: 0.5 + R() * 0.6, f: R() * 6 }; }); while (men.length < 3) { const e = el("button", "sg-man", "🏃"); e.type = "button"; a.append(e); men.push({ e, y: 18 + men.length * 23, v: 0.5 + R() * 0.6, f: R() * 6 }); } const foes = men.slice(0, 2 + (hard > 0.55 ? 1 : 0)).map(() => ({ e: put(a, "sg-foe", 50, 50, "🚫"), at: 0 })); a.append(el("p", "sg-how", tx(o.how || "Tap somebody who's free")));
    let i = 0, s = 0, busy = false; const block = (m) => foes.some((f) => Math.abs(f.x - m.x) < 15 && Math.abs(f.y - m.y) < 13); let t1 = 0;
    loop(a, (t) => { if (i >= n) return false; if (busy) return; if (t > t1) { t1 = t + 900 - hard * 300; const free = Math.floor(R() * 3), l = [0, 1, 2].filter((k) => k !== free); foes.forEach((f, k) => (f.at = l[k % 2])); if (foes[2]) foes[2].at = l[0]; } men.forEach((m) => { m.x = 50 + Math.sin(t / (900 / m.v) + m.f) * 32; m.e.style.left = `${m.x}%`; m.e.style.top = `${m.y}%`; }); foes.forEach((f) => { const m = men[f.at], q = 0.11 + hard * 0.05; f.x = (f.x ?? 50) + (m.x - (f.x ?? 50)) * q; f.y = (f.y ?? 50) + (m.y - (f.y ?? 50)) * q; f.e.style.left = `${f.x}%`; f.e.style.top = `${f.y}%`; }); });
    const go = (m) => { if (busy || i >= n) return; busy = true; const good = !block(m), b = put(a, "sg-ball", 50, 96, o.icon || "⚽"); requestAnimationFrame(() => { b.classList.add("fly"); b.style.left = `${m.x}%`; b.style.top = `${m.y}%`; }); setTimeout(() => { if (good) s++; ok(good); mark(good ? 1 : 0); pop(a, m.x, m.y - 10, good ? roll(YES) : "Caught!", good); }, 320); setTimeout(() => { b.remove(); i++; busy = false; if (i >= n) done(s / n); }, 850); };
    men.forEach((m) => (m.e.onpointerdown = () => go(m))); G.auto = () => { const m = men.find((q) => q.x && !block(q)); if (m) go(m); };
  };
  /* hoop: let go at the right moment. Every throw is from somewhere else */
  G.hoop = (box, hard, done, o = {}) => {
    const n = o.n || 5, a = arena(box, { bg: o.bg || "gym" }, "hoop"), ring = put(a, "sg-hoop", 78, 26, "🏀"), g = el("div", "sg-gauge"), z = el("i"), p = el("b"), mark = dots(a, n), man = put(a, "sg-shooter", 20, 74, o.man || "⛹️"); ring.textContent = ""; g.append(z, p); a.append(g, el("p", "sg-how", tx(o.how || "Let go in the green"))); let i = 0, s = 0, at = 0, mid = 60, w = 20, busy = false, t0 = now();
    const set = () => { mid = 34 + R() * 52; w = 24 - hard * 11; z.style.bottom = `${mid - w / 2}%`; z.style.height = `${w}%`; man.style.left = `${10 + R() * 34}%`; t0 = now(); }; set();
    loop(a, (t) => { if (i >= n) return false; if (busy) return; const k = ((t - t0) / (1050 - hard * 330)) % 2; at = (k < 1 ? k : 2 - k) * 100; p.style.bottom = `${at}%`; });
    const go = () => { if (busy || i >= n) return; busy = true; const off = Math.abs(at - mid), good = off <= w / 2, b = put(a, "sg-ball", parseFloat(man.style.left), 60, o.icon || "🏀"); b.animate([{ left: man.style.left, top: "60%" }, { left: "52%", top: "2%", offset: 0.55 }, { left: good ? "78%" : `${66 + R() * 26}%`, top: good ? "27%" : "20%" }, { left: good ? "78%" : `${50 + R() * 44}%`, top: "78%" }], { duration: 900, easing: "linear", fill: "forwards" }); setTimeout(() => { if (good) s++; ok(good); mark(good ? 1 : off < w ? 0.5 : 0); pop(a, 70, 40, good ? roll(["Swish!", "Nothing but net!", ...YES]) : "Off the rim!", good); }, 720); setTimeout(() => { b.remove(); i++; busy = false; if (i >= n) done(s / n); else set(); }, 1150); };
    a.append(btn(o.verb || "Let go!", "bl-go sg-btn", go, "hoop")); G.auto = () => { if (Math.abs(at - mid) < w / 2 - 3) go(); };
  };
  /* rally: the ball comes. Left, middle or right, at the right time */
  G.rally = (box, hard, done, o = {}) => {
    const n = o.n || 9, a = arena(box, { bg: "" }, `court ${o.ground || "clay"}`), row = el("div", "sg-three"), num = el("b", "sg-num", "0"), foe = put(a, "sg-shooter", 50, 9, o.foe || "🎾"); a.append(num, el("p", "sg-how", tx(o.how || "Tap the side when the ball gets to you"))); box.append(row); let i = 0, s = 0, b = null, want = 0, t0 = 0, live = false; const len = () => 1180 - hard * 380 - i * 22;
    ["◀", "▲", "▶"].forEach((x, k) => { const q = btn(x, "", null, `ra-${k}`); q.onpointerdown = (e) => { e.preventDefault(); hit(k); }; row.append(q); });
    const next = () => { if (!a.isConnected) return; if (i >= n) return done(s / n); want = Math.floor(R() * 3); foe.style.left = `${25 + R() * 50}%`; b = put(a, "sg-ball", parseFloat(foe.style.left), 12, o.icon || "🎾"); t0 = now(); live = true; };
    const hit = (k) => { if (!live) return; const f = (now() - t0) / len(), off = Math.abs(f - 1), good = k === want && off < 0.24; res(good ? (off < 0.12 ? 1 : 0.75) : 0); };
    const res = (q) => { live = false; s += q; ok(q > 0); num.textContent = `${i + 1}/${n}`; pop(a, 20 + want * 30, 66, q > 0.9 ? roll(YES) : q ? "Back!" : "Out!", q > 0); const e = b; if (q) { e.style.transition = "all .32s linear"; e.style.left = `${20 + R() * 60}%`; e.style.top = "4%"; } else e.classList.add("gone"); setTimeout(() => { e.remove(); i++; next(); }, 360); };
    loop(a, (t) => { if (i >= n) return false; if (!live) return; const f = (t - t0) / len(), x0 = parseFloat(foe.style.left); b.style.left = `${x0 + (20 + want * 30 - x0) * f}%`; b.style.top = `${12 + 66 * f}%`; b.style.setProperty("--z", 0.7 + f * 0.8); b.classList.toggle("now", Math.abs(f - 1) < 0.12); if (f > 1.27) res(0); });
    G.auto = () => { if (live && (now() - t0) / len() > 0.93) hit(want); }; next();
  };
  /* fight: read him. Then answer */
  const TELL = { high: ["His right hand goes up", "duck"], left: ["His left shoulder drops", "right"], right: ["He shifts his weight to the right", "left"], open: ["His guard's down", "hit"], low: ["He looks at your legs", "jump"] }, ANSW = [["duck", "Duck", "⬇️"], ["left", "Step left", "⬅️"], ["right", "Step right", "➡️"], ["jump", "Jump back", "↩️"], ["hit", "HIT!", "👊"]];
  G.fight = (box, hard, done, o = {}) => {
    const n = o.n || 8, a = arena(box, { bg: o.bg || "gym" }, "fight"), say = el("p", "sg-say", ""), time = el("div", "sg-time"), fill = el("i"), row = el("div", "sg-five"), mark = dots(a, n), him = o.him ? T.actor(o.him, "gym", "angry") : el("div", "sg-big", "🥊"); time.append(fill); him.classList.add("sg-him"); a.append(him, say, time); box.append(row); let i = 0, s = 0, k = "", live = false, t0 = 0; const len = 2050 - hard * 850;
    ANSW.forEach(([id, l, ic]) => { const b = btn("", "", () => pick(id), `fi-${id}`); b.append(el("b", "", ic), el("span", "", tx(l))); row.append(b); });
    const next = () => { if (!a.isConnected) return; if (i >= n) return done(s / n); k = roll(["high", "left", "right", "open", "open", "low"]); him.dataset.tell = k; say.textContent = tx((o.tell && o.tell[k]) || TELL[k][0]); t0 = now(); live = true; };
    const pick = (id) => { if (!live) return; live = false; const good = id === TELL[k][1]; if (good) s++; ok(good); mark(good ? 1 : 0); him.dataset.tell = good && k === "open" ? "hurt" : good ? "miss" : "land"; if (!good) { a.classList.remove("shake"); void a.offsetWidth; a.classList.add("shake"); } pop(a, 50, 34, good ? (k === "open" ? roll(["BAM!", "Right on the chin!", "He felt that!"]) : roll(["Air!", "He missed!", "Too slow!"])) : roll(["Ouch!", "That one landed.", "Stars. Real ones."]), good); setTimeout(() => { i++; next(); }, 620); };
    loop(a, (t) => { if (i >= n) return false; if (live) { const f = 1 - (t - t0) / len; fill.style.transform = `scaleX(${Math.max(0, f)})`; if (f <= 0) pick(""); } }); G.auto = () => live && pick(TELL[k][1]); next();
  };
  /* lines: read it, then say it. In the right order */
  G.lines = (box, hard, done, o = {}) => {
    const list = mix(o.words || ["I never said that I'd stay."]).slice(0, o.n || 2), a = el("div", "sg-lines"), p = el("p", "sg-line", ""), row = el("div", "sg-words"), info = el("p", "bl-hint", ""); a.append(p, row, info); box.append(a); let i = 0, sum = 0;
    const next = () => { if (!a.isConnected) return; if (i >= list.length) return done(sum / list.length); const line = tx(list[i]), w = line.split(" "); let at = 0, bad = 0; row.replaceChildren(); p.classList.remove("hide"); p.textContent = `"${line}"`; info.textContent = tx("Remember your line"); const ms = Math.max(1300, 1100 + w.length * (330 - hard * 130));
      G.auto = null; setTimeout(() => { if (!a.isConnected) return; p.textContent = "..."; info.textContent = tx("Action! Tap the words"); mix(w.map((x, k) => [x, k])).forEach(([x]) => { const b = btn(x, "", () => { if (b.disabled) return; if (x === w[at]) { at++; b.disabled = true; p.textContent = `"${w.slice(0, at).join(" ")}${at < w.length ? " ..." : ""}"`; if (at >= w.length) { ok(true); sum += Math.max(0, 1 - bad * 0.22); i++; setTimeout(next, 700); } } else { bad++; ok(false); b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); info.textContent = tx(roll(["\"Line!\" whispers somebody.", "The director closes his eyes.", "Your partner coughs. Helpfully."])); } }); b.textContent = x; row.append(b); }); G.auto = () => { const b = [...row.children].find((z) => !z.disabled && z.textContent === w[at]); if (b) b.click(); }; }, ms); };
    next();
  };
  /* feeling: which one, and how much of it */
  const FEEL = [["angry", "😠", "Angry"], ["scared", "😨", "Scared"], ["love", "😍", "In love"], ["sad", "😢", "Sad"], ["proud", "😏", "Proud"], ["funny", "😂", "Funny"]];
  G.feel = (box, hard, done, o = {}) => {
    const list = mix(o.list || []).slice(0, o.n || 2), a = el("div", "sg-feel"), p = el("p", "sg-line", ""), note = el("p", "bl-hint big", ""), row = el("div", "sg-moods"), sl = el("div", "sg-slide"), inp = document.createElement("input"), go = btn("Action!", "bl-go", () => play(), "action"); inp.type = "range"; inp.min = 0; inp.max = 100; inp.value = 50; inp.setAttribute("aria-label", tx("How strong")); sl.append(el("small", "", tx("A whisper")), inp, el("small", "", tx("The whole street hears it"))); a.append(note, p, row, sl, go); box.append(a); let i = 0, sum = 0, f = "", busy = false;
    FEEL.forEach(([k, ic, l]) => { const b = btn("", "", () => { f = k; [...row.children].forEach((x) => x.classList.toggle("on", x === b)); }, `feel-${k}`); b.append(el("b", "", ic), el("span", "", tx(l))); row.append(b); });
    const next = () => { if (!a.isConnected) return; if (i >= list.length) return done(sum / list.length); f = ""; busy = false; [...row.children].forEach((x) => x.classList.remove("on")); inp.value = 50; note.textContent = tx(list[i][0]); p.textContent = `"${tx(list[i][1])}"`; };
    const play = () => { if (busy || !f) return; busy = true; const [, , want, much] = list[i], off = Math.abs(inp.value - much) / 100, q = (f === want ? 0.6 : 0.1) + Math.max(0, 0.4 - off * (0.9 + hard * 0.6)); sum += q; ok(q > 0.6); note.textContent = tx(q > 0.85 ? roll(["\"CUT! ...Nobody move. That was it.\"", "The sound man's crying. He never cries.", "\"Print it! PRINT IT!\""]) : f !== want ? roll(["\"Interesting,\" says the director. That's a bad word here.", "\"No, no. Read the page again. Who ARE you?\""]) : inp.value > much ? "\"Smaller! The camera's right THERE!\"" : "\"Bigger! My grandmother can't hear you, and she's in this film!\""); setTimeout(() => { i++; next(); }, 1300); };
    G.auto = () => { if (busy || !list[i]) return; row.children[FEEL.findIndex((x) => x[0] === list[i][2])].click(); inp.value = list[i][3]; play(); }; next();
  };
  /* pans: everything's ready at a different time */
  G.pans = (box, hard, done, o = {}) => {
    const n = o.n || 9, a = arena(box, { bg: o.bg || "kitchen" }, "pans"), num = el("b", "sg-num", ""), food = o.icon || ["🥩", "🍳", "🐟", "🥞", "🍔", "🍤"]; a.append(num, el("p", "sg-how", tx(o.how || "Take it off when it's golden"))); let made = 0, over = 0, sum = 0; const P = Array.from({ length: 4 }, (_, k) => { const b = btn("", "sg-pan", () => take(k), `pan-${k}`), f = el("b"), r = el("i"); b.append(r, f); a.append(b); return { b, f, on: false, t0: 0, len: 1 }; });
    const fill = (p) => { if (made >= n) { p.on = false; p.f.textContent = ""; p.b.className = "sg-pan off"; return; } made++; p.on = true; p.t0 = now() + R() * 500; p.len = (3000 - hard * 1100) * (0.65 + R() * 0.8); p.f.textContent = roll(food); };
    const take = (k) => { const p = P[k]; if (!p.on) return; const f = (now() - p.t0) / p.len, q = f > 0.72 && f < 1 ? 1 : f > 0.55 && f < 1.12 ? 0.5 : 0; fin(p, q, f < 0.55 ? "Raw!" : "Burned!"); };
    const fin = (p, q, bad) => { p.on = false; over++; sum += q; ok(q > 0.4); num.textContent = `${over}/${n}`; const r = p.b.getBoundingClientRect(), z = a.getBoundingClientRect(); pop(a, ((r.left + r.width / 2 - z.left) / z.width) * 100, ((r.top - z.top) / z.height) * 100 + 8, q === 1 ? "Perfect!" : q ? "Just about" : bad, q > 0); setTimeout(() => fill(p), 260); };
    P.forEach((p, k) => setTimeout(() => fill(p), k * 380)); loop(a, (t) => { P.forEach((p) => { if (!p.on) return; const f = Math.max(0, (t - p.t0) / p.len); p.b.className = `sg-pan ${f < 0.55 ? "raw" : f < 0.72 ? "near" : f < 1 ? "gold" : "burn"}`; p.b.style.setProperty("--f", Math.min(1, f)); if (f > 1.3) fin(p, 0, "Fire!"); }); if (over >= n) { setTimeout(() => done(sum / n), 400); return false; } });
    G.auto = () => P.forEach((p, k) => { const f = (now() - p.t0) / p.len; if (p.on && f > 0.76 && f < 1) take(k); });
  };
  /* order: watch, then do the same. Tactics, steps, plates, passwords */
  G.order = (box, hard, done, o = {}) => {
    const icons = (o.icon || ["🟥", "🟦", "🟨", "🟩", "🟪", "🟧"]).slice(0, 6), n = o.n || 3, a = el("div", "sg-order"), show = el("div", "sg-show"), row = el("div", "sg-moods"), info = el("p", "bl-hint big", ""), mark = dots(a, n); a.append(info, show, row); box.append(a); let i = 0, s = 0, seq = [], at = 0, live = false;
    icons.forEach((x, k) => { const b = btn("", "", () => pick(k), `or-${k}`); b.append(el("b", "", x), ...(o.label ? [el("span", "", tx(o.label[k]))] : [])); row.append(b); });
    const next = () => { if (!a.isConnected) return; if (i >= n) return done(s / n); const len = 3 + i + (hard > 0.6 ? 1 : 0); seq = Array.from({ length: len }, () => Math.floor(R() * icons.length)); at = 0; live = false; show.replaceChildren(); info.textContent = tx(o.how || "Watch"); seq.forEach((k, j) => setTimeout(() => { if (!a.isConnected) return; const e = el("b", "in", icons[k]); show.replaceChildren(e); }, 500 + j * (640 - hard * 190))); setTimeout(() => { if (!a.isConnected) return; show.replaceChildren(); info.textContent = tx(o.now || "Now you"); live = true; }, 700 + len * (640 - hard * 190)); };
    const pick = (k) => { if (!live) return; if (k !== seq[at]) { live = false; mark(at / seq.length > 0.5 ? 0.5 : 0); s += at / seq.length / 2; ok(false); info.textContent = tx("That wasn't it."); i++; return void setTimeout(next, 800); } show.append(el("b", "", icons[k])); at++; if (at >= seq.length) { live = false; s++; mark(1); ok(true); info.textContent = tx(roll(YES)); i++; setTimeout(next, 750); } };
    G.auto = () => live && pick(seq[at]); next();
  };
  /* tap: the right ones, quickly. And not the others */
  G.tap = (box, hard, done, o = {}) => {
    const n = o.n || 14, a = arena(box, { bg: o.bg || "arcade" }, "taps"), num = el("b", "sg-num", ""), bad = o.bad || ["👾", "🤖", "👹"], good = o.good || ["🐱", "👵"], list = []; a.append(num, el("p", "sg-how", tx(o.how || "Only the monsters"))); let made = 0, over = 0, hits = 0, oops = 0, wait = 300; const life = 1350 - hard * 520;
    loop(a, (t, d) => { wait -= d; if (made < n && wait <= 0) { made++; wait = 480 - hard * 170 + R() * 260; const g = R() < 0.27, e = put(a, "sg-tap", 10 + R() * 80, 16 + R() * 64, roll(g ? good : bad)), r = { e, g, s: t }; e.onpointerdown = () => { if (r.x) return; r.x = 1; over++; if (g) { oops++; ok(false); e.classList.add("no"); } else { hits++; ok(true); e.classList.add("ok"); } num.textContent = `${hits}`; setTimeout(() => e.remove(), 200); }; list.push(r); } list.forEach((r) => { if (!r.x && t - r.s > life) { r.x = 1; over++; if (r.g) hits++; r.e.remove(); } }); if (over >= n) { setTimeout(() => done(Math.max(0, Math.min(1, (hits - oops * 1.5) / n))), 300); return false; } });
    G.auto = () => { const r = list.find((q) => !q.x && !q.g); if (r) r.e.onpointerdown(); };
  };
  /* hold: stay in the middle */
  G.hold = (box, hard, done, o = {}) => {
    const secs = (o.secs || 11) * 1000, a = arena(box, { bg: o.bg || "gym" }, "hold"), bar = el("div", "sg-beam"), z = el("i"), m = el("b", "", o.icon || "🏋️"), row = el("div", "sg-three two"), fill = el("div", "sg-time"), f = el("i"); fill.append(f); const w = 40 - hard * 16; z.style.cssText = `left:${50 - w / 2}%;width:${w}%`; bar.append(z, m); a.append(bar, fill, el("p", "sg-how", tx(o.how || "Keep it in the green"))); box.append(row); let x = 50, v = 0, inside = 0, all = 0, push = 0; const t0 = now();
    ["◀", "▶"].forEach((c, k) => { const b = btn(c, "", null, `ho-${k}`); b.onpointerdown = (e) => { e.preventDefault(); v += k ? 0.021 : -0.021; }; row.append(b); });
    loop(a, (t, d) => { push += (R() - 0.5) * 0.0011 * (1 + hard); push *= 0.99; v += (push + (x - 50) * 0.0000095 * (1 + hard)) * d * 0.1; v *= 0.992; x = Math.max(2, Math.min(98, x + v * d)); if (x <= 2 || x >= 98) v = 0; m.style.left = `${x}%`; m.style.setProperty("--r", `${(x - 50) * 0.7}deg`); all += d; if (Math.abs(x - 50) < w / 2) inside += d; bar.classList.toggle("ok", Math.abs(x - 50) < w / 2); f.style.transform = `scaleX(${Math.max(0, 1 - (t - t0) / secs)})`; if (t - t0 > secs) { done(Math.min(1, inside / all)); return false; } });
    G.auto = () => { if (Math.abs(x - 50) > 7 && Math.sign(v) === Math.sign(x - 50)) row.children[x > 50 ? 0 : 1].onpointerdown({ preventDefault() {} }); };
  };
  /* cut: shout when something's wrong */
  G.cut = (box, hard, done, o = {}) => {
    const n = o.n || 4, a = arena(box, { bg: o.bg || "studio" }, "cut"), thing = el("div", "sg-big", ""), say = el("p", "sg-say", ""), mark = dots(a, n), fine = o.fine || [["🧑‍🎤", "She walks in"], ["🕯️", "A candle"], ["🐎", "The horse. On time"], ["🗡️", "He draws his sword"], ["🌧️", "Rain. Beautiful"], ["🚪", "The door closes"]], wrong = o.wrong || [["📱", "The knight's phone is ringing"], ["🥪", "The queen's eating a sandwich"], ["🎤", "The microphone's in the picture"], ["🐐", "Whose goat is that?"], ["🪜", "Somebody's on a ladder"], ["🕶️", "The Viking's got sunglasses on"]]; a.append(thing, say); let i = 0, s = 0, live = false, t0 = 0, to = 0, left = 0;
    const next = () => { if (!a.isConnected) return; if (i >= n) return done(s / n); left = 1 + Math.floor(R() * 3); step(); };
    const step = () => { if (!a.isConnected) return; if (left > 0) { left--; live = false; const f = roll(fine); show(f); to = setTimeout(step, 950 - hard * 200); } else { live = true; t0 = now(); show(roll(wrong)); to = setTimeout(() => res(0, "Too late. It's in the film now."), 1500 - hard * 550); } };
    const show = ([ic, l]) => { thing.textContent = ic; thing.classList.remove("in"); void thing.offsetWidth; thing.classList.add("in"); say.textContent = tx(l); };
    const res = (q, t) => { clearTimeout(to); live = null; s += q; mark(q); ok(q > 0); pop(a, 50, 24, t, q > 0); i++; setTimeout(next, 800); };
    a.append(btn(o.verb || "CUT!", "bl-go sg-btn", () => { if (live === null || i >= n) return; if (!live) return res(0, "Why? That was GOOD!"); const f = (now() - t0) / 1000; res(f < 0.7 ? 1 : 0.7, roll(["Good eyes!", "\"Again, please!\"", "Nobody else saw that!"])); }, "cut")); G.auto = () => live && a.querySelector(".sg-btn").click(); next();
  };
  /* sing: the big one, with music, from the old fame part */
  G.sing = (box, hard, done, o = {}) => (BL.fame && BL.fame.sing ? BL.fame.sing(done, o.n || Math.round(14 + hard * 9)) : G.rings(box, hard, done, { ...o, icon: "🎵" }));

  /* one page for all of them. name, what it's called, how hard, look, and then */
  G.play = (name, title, hard, o, done) => {
    let over = false; const end = (q) => { if (over) return; over = true; G.auto = null; done(Math.max(0, Math.min(1, q))); }; const b = T.page(tx(title), null), box = el("div", "sg-box"); if (o && o.note) b.append(el("p", "bl-hint big", tx(o.note))); b.append(box, btn("Skip (average result)", "bl-plain", () => end(0.42 + R() * 0.2), "skipgame")); G[name](box, Math.max(0, Math.min(1, hard)), end, o || {});
  };
})();
