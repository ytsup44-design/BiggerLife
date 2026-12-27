/* BiggerLife lesson games, one per subject, 20 to 40 seconds each. Every game fills `host` and resolves to a score from 0 to 1.
   BL.schoolGames[subject](host, level, onSkip): level is E, M or H; onSkip(fn) registers what Skip does. */
(() => {
  "use strict";
  const BL = window.BL, DATA = window.BL_SCHOOL;
  if (!BL || !DATA) return;
  const rnd = (n) => Math.floor(Math.random() * n), roll = (a) => a[rnd(a.length)], mix = (a) => [...a].sort(() => Math.random() - 0.5);
  const btn = (label, fn, cls = "") => { const b = BL.el("button", cls, label); b.type = "button"; b.onclick = fn; return b; };
  /* shared frame: a title, what to do, dots for progress and a time bar */
  const frame = (host, title, how, steps, seconds, end) => {
    const box = BL.el("div", "bl-game"), dots = BL.el("div", "bl-gdots"), bar = BL.el("div", "bl-gtime"), fill = BL.el("i"), area = BL.el("div", "bl-garea");
    for (let i = 0; i < steps; i++) dots.append(BL.el("u"));
    bar.append(fill);
    box.append(BL.el("h3", "", BL.text(title)), BL.el("p", "", BL.text(how)), dots, bar, area);
    host.replaceChildren(box);
    let timer = 0, t0 = 0;
    const g = { area, at: 0, good: 0, over: false,
      start() { t0 = performance.now(); if (!seconds) { bar.hidden = true; return; } timer = setInterval(() => { const left = 1 - (performance.now() - t0) / (seconds * 1000); fill.style.width = `${Math.max(0, left * 100)}%`; if (left <= 0) g.finish(); }, 100); },
      mark(ok) { if (g.over) return; dots.children[g.at] && (dots.children[g.at].className = ok ? "ok" : "no"); g.at++; if (ok) g.good++; BL.sound(ok ? "a16_sndSimonCorrect.wav" : "a16_sndSimonIncorrect.wav"); },
      finish(score) { if (g.over) return; g.over = true; clearInterval(timer); end(score != null ? score : g.good / steps); } };
    return g;
  };
  const G = (BL.schoolGames = {});
  const game = (fn) => (host, level, onSkip) => new Promise((done) => { const g = fn(host, level, done); onSkip && onSkip(() => g.finish(0.5)); g.start(); });

  G.kit = { frame, game, btn, rnd, roll, mix };

  G.Math = game((host, level, done) => {
    const n = 8, g = frame(host, "Math Race", "Tap the right answer. Fast.", n, level === "E" ? 34 : 30, done);
    const next = () => {
      if (g.over) return;
      if (g.at >= n) return g.finish();
      let a, b, op, r;
      if (level === "E") { op = roll(["+", "−"]); a = 3 + rnd(17); b = 1 + rnd(op === "−" ? a : 15); r = op === "+" ? a + b : a - b; }
      else if (level === "M") { op = roll(["×", "+", "−"]); a = op === "×" ? 3 + rnd(10) : 20 + rnd(70); b = op === "×" ? 3 + rnd(9) : 11 + rnd(op === "−" ? a - 11 : 60); r = op === "×" ? a * b : op === "+" ? a + b : a - b; }
      else { op = roll(["×", "÷", "%"]); if (op === "÷") { r = 4 + rnd(12); b = 3 + rnd(10); a = r * b; } else if (op === "%") { a = roll([10, 20, 25, 50, 75]); b = (1 + rnd(12)) * 20; r = (a * b) / 100; } else { a = 11 + rnd(9); b = 4 + rnd(9); r = a * b; } }
      const set = new Set([r]);
      for (let k = 0; set.size < 4; k++) set.add(k < 20 ? Math.max(0, r + roll([-10, -3, -2, -1, 1, 2, 3, 10])) : r + k);
      const row = BL.el("div", "bl-gopts");
      mix([...set]).forEach((v) => row.append(btn(String(v), () => { g.mark(v === r); next(); })));
      g.area.replaceChildren(BL.el("b", "bl-gbig", op === "%" ? `${a}% of ${b}` : `${a} ${op} ${b}`), row);
      g.area.dataset.answer = r;
    };
    next();
    return g;
  });

  G.Science = game((host, level, done) => {
    const n = 4, g = frame(host, "Mix It", "Pick two liquids to make the color.", n, level === "E" ? 0 : 32, done);
    const MIX = [["Green", "#4faf57", "Blue", "Yellow"], ["Purple", "#8a4fc0", "Blue", "Red"], ["Orange", "#f08a2c", "Red", "Yellow"], ["Pink", "#f59ab5", "Red", "White"], ["Light blue", "#9fd0f5", "Blue", "White"], ["Grey", "#8d929b", "Black", "White"], ["Dark red", "#7c1f28", "Red", "Black"], ["Navy", "#1d2f5c", "Blue", "Black"]];
    const LIQ = { Blue: "#3569d8", Yellow: "#f4cf35", Red: "#d93636", White: "#f7f7f7", Black: "#26272d" }, order = mix(level === "E" ? MIX.slice(0, 5) : MIX).slice(0, n);
    const next = () => {
      if (g.over) return;
      if (g.at >= n) return g.finish();
      const [name, color, a, b] = order[g.at], picked = [], flask = BL.el("div", "bl-flask"), row = BL.el("div", "bl-gopts five");
      flask.innerHTML = `<svg viewBox="0 0 100 120"><path d="M38 6h24v34l28 62q4 12-10 12H20q-14 0-10-12l28-62z" fill="#fff" stroke="#56677d" stroke-width="5"/><path d="M25 74h50l13 30q2 6-6 6H18q-8 0-6-6z" fill="${color}"/></svg>`;
      Object.entries(LIQ).forEach(([k, c]) => { const x = btn("", () => { if (picked.includes(k) || g.over) return; picked.push(k); x.classList.add("on"); if (picked.length === 2) { const ok = picked.includes(a) && picked.includes(b); g.mark(ok); setTimeout(next, 420); } }); x.style.background = c; x.setAttribute("aria-label", BL.text(k)); x.dataset.liquid = k; row.append(x); });
      g.area.replaceChildren(flask, BL.el("b", "bl-gmid", BL.text(name)), row);
      g.area.dataset.answer = `${a},${b}`;
    };
    next();
    return g;
  });

  G.English = game((host, level, done) => {
    const n = 3, g = frame(host, "Word Builder", "Tap the letters in the right order.", n, 45, done), order = mix(DATA.words[level]).slice(0, n);
    const next = () => {
      if (g.over) return;
      if (g.at >= n) return g.finish();
      const word = order[g.at], show = BL.el("b", "bl-gbig word"), row = BL.el("div", "bl-gtiles");
      let i = 0, miss = 0;
      let letters = mix(word.split("")); while (letters.join("") === word) letters = mix(letters);
      const paint = () => (show.textContent = word.slice(0, i).toUpperCase().padEnd(word.length, "_").split("").join(" "));
      letters.forEach((c) => { const b = btn(c.toUpperCase(), () => { if (b.disabled) return; if (c === word[i]) { b.disabled = true; i++; paint(); if (i === word.length) { g.mark(miss < 3); setTimeout(next, 350); } } else { miss++; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); } }); b.dataset.letter = c; row.append(b); });
      paint();
      g.area.replaceChildren(show, row);
      g.area.dataset.answer = word;
    };
    next();
    return g;
  });

  G.History = game((host, level, done) => {
    const k = level === "E" ? 3 : 4, n = 2, g = frame(host, "Put It in Order", "Tap from the oldest to the newest.", n, 0, done);
    const next = () => {
      if (g.over) return;
      if (g.at >= n) return g.finish();
      let set; do set = mix(DATA.dates).slice(0, k); while (set.some((a) => set.some((b) => a !== b && Math.abs(a[1] - b[1]) < (level === "H" ? 5 : 60))));
      const right = [...set].sort((a, b) => a[1] - b[1]), list = BL.el("div", "bl-gopts one");
      let i = 0, ok = true;
      set.forEach((d) => { const b = btn(BL.text(d[0]), () => { if (b.disabled) return; const good = d === right[i]; ok &&= good; b.disabled = true; b.classList.add(good ? "ok" : "no"); b.textContent = `${++i}. ${BL.text(d[0])} (${d[1] < 0 ? `${-d[1]} BC` : d[1]})`; if (i === k) { g.mark(ok); setTimeout(next, 1300); } }); b.dataset.year = d[1]; list.append(b); });
      g.area.replaceChildren(list);
    };
    next();
    return g;
  });

  G.Arts = game((host, level, done) => {
    const n = { E: 4, M: 5, H: 6 }[level], g = frame(host, "Copy the Tune", "Listen, then play it back.", n, 0, done), song = [], pads = BL.el("div", "bl-gpads"), say = BL.el("b", "bl-gmid");
    let open = false, i = 0;
    const flash = (k) => { const p = pads.children[k]; p.classList.add("lit"); BL.sound(`a16_sndSimonButton${k + 1}.wav`); setTimeout(() => p.classList.remove("lit"), 260); };
    ["#e4574c", "#3f7fbf", "#f2c744", "#4faf57"].forEach((c, k) => { const b = btn("", () => { if (!open || g.over) return; flash(k); if (k !== song[i]) { open = false; g.mark(false); return setTimeout(() => g.finish(g.good / n), 500); } if (++i === song.length) { open = false; g.mark(true); setTimeout(next, 600); } }); b.style.background = c; b.setAttribute("aria-label", String(k + 1)); pads.append(b); });
    const next = () => {
      if (g.over) return;
      if (g.at >= n) return g.finish();
      if (!song.length) song.push(rnd(4), rnd(4)); else song.push(rnd(4));
      i = 0; open = false; say.textContent = BL.text("Listen..."); g.area.dataset.answer = song.join("");
      song.forEach((k, j) => setTimeout(() => !g.over && flash(k), 400 + j * 430));
      setTimeout(() => { open = true; say.textContent = BL.text("Your turn!"); }, 480 + song.length * 430);
    };
    g.area.replaceChildren(say, pads);
    next();
    return g;
  });

  G.PE = game((host, level, done) => {
    const n = 5, g = frame(host, "Perfect Timing", "Tap when the runner is in the green.", n, 0, done);
    const track = BL.el("div", "bl-gtrack"), zone = BL.el("i"), man = BL.el("b", "", "🏃"), go = btn(BL.text("Now!"), () => {
      if (wait || g.over) return;
      const p = pos(), ok = Math.abs(p - mid) <= width / 2;
      wait = true; man.style.left = `${p}%`; g.mark(ok);
      setTimeout(() => { if (g.at >= n) return g.finish(); set(); }, 520);
    }, "bl-go");
    let mid = 50, width = 22, wait = false, from = 0;
    const speed = { E: 1500, M: 1200, H: 950 }[level];
    const pos = () => { const t = ((performance.now() - from) / (speed - g.at * 70)) % 2; return t < 1 ? t * 100 : (2 - t) * 100; };
    const set = () => { mid = 25 + rnd(50); width = 24 - g.at * 2.5; zone.style.left = `${mid - width / 2}%`; zone.style.width = `${width}%`; from = performance.now(); wait = false; };
    const run = () => { if (g.over || !track.isConnected) return; if (!wait) man.style.left = `${pos()}%`; requestAnimationFrame(run); };
    track.append(zone, man);
    g.area.append(track, go);
    set(); requestAnimationFrame(run);
    return g;
  });
})();
