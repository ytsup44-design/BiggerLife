/* BiggerLife club games: eight small games. Same rules as school-games.js: BL.schoolGames[name](host, level, onSkip) resolves to 0..1. */
(() => {
  "use strict";
  const BL = window.BL, G = BL && BL.schoolGames;
  if (!G || !G.kit) return;
  const { frame, game, btn, rnd, roll, mix } = G.kit;

  /* ---- debate: read what kind of point they made, then pick what beats it ---- */
  const TALK = [
    ["\"Homework should be banned. It makes everybody sad.\"", "Studies show an hour helps most students.", "Sadness is just homework for the heart.", "My dog agrees with me."],
    ["\"Ninety percent of students want longer breaks. I asked them.\"", "You asked ten people. In the lunch line.", "Breaks are nice, though.", "Ninety is a big number."],
    ["\"Phones ruined my grandmother's birthday. So ban phones.\"", "One bad party isn't a reason for a rule for everyone.", "I love your grandmother.", "Birthdays should be banned."],
    ["\"Either we ban cars or the planet ends. Simple.\"", "There are a hundred steps between those two.", "I like bicycles.", "Planets are strong."],
    ["\"You can't trust my opponent. Look at those socks.\"", "My socks aren't the topic. The buses are.", "At least mine match!", "These were a gift."],
    ["\"We've always worn uniforms. So we always should.\"", "We've always done it isn't the same as it's good.", "Uniforms are itchy.", "Always is a long time."],
    ["\"If we allow gum, next they'll want pizza in class.\"", "Allowing one small thing doesn't mean allowing everything.", "Pizza would be amazing.", "Gum is older than pizza."],
    ["\"Everybody knows cats are smarter than dogs.\"", "Who's everybody? Show me one test.", "My cat ate a sock.", "Dogs are kinder."],
    ["\"A famous actor says school starts too early.\"", "He's an actor, not a sleep doctor. What do they say?", "I loved his last film.", "He's very handsome."],
    ["\"The library's empty at noon, so nobody reads.\"", "Everyone's at lunch at noon. Check at four.", "Books are heavy.", "I read once."],
  ];
  G.Debate = game((host, level, done) => {
    const n = 4, g = frame(host, "Debate", "Find the hole in what they said.", n, level === "E" ? 0 : 60, done), order = mix(TALK).slice(0, n);
    const next = () => { if (g.over) return; if (g.at >= n) return g.finish(); const [say, good, ...bad] = order[g.at], row = BL.el("div", "bl-gopts one"); mix([good, ...bad]).forEach((t) => { const b = btn(BL.text(t), () => { row.querySelectorAll("button").forEach((x) => (x.disabled = true)); b.classList.add(t === good ? "ok" : "no"); g.mark(t === good); setTimeout(next, 650); }); row.append(b); }); g.area.replaceChildren(BL.el("b", "bl-gsay", BL.text(say)), row); g.area.dataset.answer = BL.text(good); };
    next(); return g;
  });

  /* ---- drama: read the line, then put it back together ---- */
  const LINES = { E: ["The dragon only wanted some cake", "Who left the moon switched on", "I am the king of this sandbox"], M: ["You kept the letter all these years", "Nobody leaves this ship before the storm", "I buried the crown under the old tree"], H: ["Forgive me I was brave one day too late", "The house remembers everyone who ever lied here", "If you open that door the summer is over"] };
  G.Lines = game((host, level, done) => {
    const n = 3, g = frame(host, "Learn Your Lines", "Read it. Remember it. Say it.", n, 0, done), order = mix(LINES[level]);
    const next = () => {
      if (g.over) return; if (g.at >= n) return g.finish();
      const words = BL.text(order[g.at]).split(" "), show = BL.el("b", "bl-gsay", words.join(" ")), row = BL.el("div", "bl-gwords"); let i = 0, miss = 0;
      g.area.replaceChildren(show, row); g.area.dataset.answer = words.join(" ");
      setTimeout(() => { if (g.over) return; show.textContent = "..."; mix(words).forEach((w) => { const b = btn(w, () => { if (b.disabled) return; if (w === words[i]) { b.disabled = true; i++; show.textContent = words.slice(0, i).join(" "); if (i === words.length) { g.mark(miss < 2); setTimeout(next, 600); } } else { miss++; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); } }); row.append(b); }); }, 1400 + words.length * 260);
    };
    next(); return g;
  });

  /* ---- band and dance: notes slide down, tap the right lane on the line ---- */
  G.Rhythm = game((host, level, done) => {
    const n = { E: 10, M: 14, H: 18 }[level], g = frame(host, "On the Beat", "Tap the lane when a note reaches the line.", 1, 0, done), gap = { E: 760, M: 620, H: 520 }[level], fall = 1500;
    const box = BL.el("div", "bl-lanes"), lanes = [0, 1, 2].map((k) => { const l = BL.el("button"); l.type = "button"; l.setAttribute("aria-label", String(k + 1)); l.append(BL.el("i")); l.onpointerdown = (e) => { e.preventDefault(); hit(k); }; box.append(l); return l; }), word = BL.el("b", "bl-gmid", " ");
    const t0 = performance.now() + 900, notes = Array.from({ length: n }, (_, i) => ({ k: rnd(3), at: t0 + fall + i * gap, el: null, hit: 0 }));
    const hit = (k) => { if (g.over) return; const now = performance.now(), m = notes.filter((x) => x.k === k && !x.hit && !x.gone).sort((a, b) => Math.abs(a.at - now) - Math.abs(b.at - now))[0]; if (!m || Math.abs(m.at - now) > 260) { word.textContent = " "; return; } const off = Math.abs(m.at - now); m.hit = off < 110 ? 1 : 0.6; m.el && m.el.remove(); word.textContent = BL.text(off < 110 ? "Perfect!" : "Good"); lanes[k].classList.add("lit"); setTimeout(() => lanes[k].classList.remove("lit"), 130); BL.sound(`a16_sndSimonButton${k + 1}.wav`); };
    G.kit.notes = notes; G.kit.hit = hit;
    const run = (now) => {
      if (g.over || !box.isConnected) return;
      notes.forEach((m) => { const p = 1 - (m.at - now) / fall; if (p < 0 || m.hit || m.gone) return; if (!m.el) { m.el = BL.el("u"); lanes[m.k].append(m.el); } m.el.style.top = `${p * 82}%`; if (now > m.at + 260) { m.gone = true; m.el.remove(); word.textContent = BL.text("Miss"); } });
      if (now > notes[n - 1].at + 500) return g.finish(Math.min(1, notes.reduce((t, m) => t + m.hit, 0) / n));
      requestAnimationFrame(run);
    };
    g.area.append(word, box); requestAnimationFrame(run); return g;
  });

  /* ---- robotics: give the robot its steps, then press go ---- */
  G.Robot = game((host, level, done) => {
    const n = 3, size = 4, g = frame(host, "Robot School", "Plan the steps to the battery. Then press Go.", n, 0, done), STEP = { "↑": -size, "↓": size, "←": -1, "→": 1 };
    const ok = (at, s) => { const r = at + STEP[s]; return r < 0 || r >= size * size || (s === "←" && at % size === 0) || (s === "→" && at % size === size - 1) ? -1 : r; };
    const path = (from, to, walls) => { const q = [[from, ""]], seen = new Set([from]); while (q.length) { const [at, p] = q.shift(); if (at === to) return p; for (const s in STEP) { const x = ok(at, s); if (x >= 0 && !walls.includes(x) && !seen.has(x)) { seen.add(x); q.push([x, p + s]); } } } return null; };
    const next = () => {
      if (g.over) return; if (g.at >= n) return g.finish();
      let from, to, walls, best; do { from = 12 + rnd(4); to = rnd(8); walls = mix([...Array(16).keys()].filter((x) => x !== from && x !== to)).slice(0, { E: 2, M: 4, H: 5 }[level]); best = path(from, to, walls); } while (!best || best.length < 3);
      const grid = BL.el("div", "bl-gridgame"), cells = [...Array(16).keys()].map((k) => { const c = BL.el("i", walls.includes(k) ? "wall" : "", k === from ? "🤖" : k === to ? "🔋" : ""); grid.append(c); return c; }), plan = BL.el("div", "bl-gplan"), keys = BL.el("div", "bl-gkeys"); let steps = "", busy = false;
      const paint = () => (plan.textContent = steps ? steps.split("").join(" ") : "· · ·");
      Object.keys(STEP).forEach((s) => { const b = btn(s, () => { if (busy || steps.length >= best.length + 3) return; steps += s; paint(); }); b.dataset.step = s; keys.append(b); });
      keys.append(btn("⌫", () => { if (!busy) { steps = steps.slice(0, -1); paint(); } }));
      const go = btn(BL.text("Go"), () => { if (busy || !steps) return; busy = true; let at = from, i = 0; const move = () => { if (g.over) return; if (i >= steps.length) { const win = at === to; g.mark(win); return setTimeout(next, 700); } const x = ok(at, steps[i++]); cells[at].textContent = at === to ? "🔋" : ""; if (x < 0 || walls.includes(x)) { cells[at].textContent = "💥"; g.mark(false); return setTimeout(next, 800); } at = x; cells[at].textContent = "🤖"; setTimeout(move, 230); }; move(); }, "bl-go");
      paint(); g.area.replaceChildren(grid, plan, keys, go); g.area.dataset.answer = best;
    };
    next(); return g;
  });

  /* ---- art and astronomy: look, then copy the picture ---- */
  G.Copy = game((host, level, done) => {
    const n = 3, side = level === "E" ? 4 : 5, g = frame(host, "Copy the Picture", "Look closely. Then color the same squares.", n, 0, done);
    const next = () => {
      if (g.over) return; if (g.at >= n) return g.finish();
      const count = { E: 4, M: 6, H: 8 }[level] + g.at, half = Math.ceil(side / 2), set = new Set();
      while (set.size < count) { const r = rnd(side), c = rnd(half); set.add(r * side + c); if (set.size < count) set.add(r * side + side - 1 - c); }
      const grid = BL.el("div", "bl-gridgame copy"); grid.style.setProperty("--n", side); let open = false, good = 0, bad = 0;
      const cells = [...Array(side * side).keys()].map((k) => { const b = btn("", () => { if (!open || b.disabled) return; b.disabled = true; if (set.has(k)) { b.className = "on"; good++; } else { b.className = "bad"; bad++; } if (good === set.size || bad >= 3) { open = false; g.mark(good === set.size && bad < 3); cells.forEach((x, i) => set.has(i) && x.classList.add("on")); setTimeout(next, 900); } }, set.has(k) ? "on" : ""); b.setAttribute("aria-label", String(k + 1)); grid.append(b); return b; });
      g.area.replaceChildren(grid); g.area.dataset.answer = [...set].join(",");
      setTimeout(() => { if (g.over) return; cells.forEach((b) => (b.className = "")); open = true; g.area.dataset.open = g.at; }, 1300 + count * 130);
    };
    next(); return g;
  });

  /* ---- chess: lead the knight to the crown ---- */
  G.Knight = game((host, level, done) => {
    const n = 3, side = 5, g = frame(host, "The Knight's Path", "Two squares one way, one to the side. Reach the crown.", n, 0, done);
    const jumps = (k) => { const r = Math.floor(k / side), c = k % side; return [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]].map(([a, b]) => [r + a, c + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < side && b < side).map(([a, b]) => a * side + b); };
    const far = (from) => { const d = { [from]: 0 }, q = [from]; while (q.length) { const x = q.shift(); jumps(x).forEach((y) => { if (!(y in d)) { d[y] = d[x] + 1; q.push(y); } }); } return d; };
    const next = () => {
      if (g.over) return; if (g.at >= n) return g.finish();
      const want = { E: 1, M: 2, H: 2 }[level] + (g.at === 2 ? 1 : 0); let at, to; do { at = rnd(25); const d = far(at); to = roll(Object.keys(d).map(Number).filter((k) => d[k] === want)); } while (to == null);
      const grid = BL.el("div", "bl-gridgame chess"); grid.style.setProperty("--n", side); let left = want, stop = false; const info = BL.el("b", "bl-gmid", "");
      const cells = [...Array(25).keys()].map((k) => { const b = btn("", () => { if (stop || !jumps(at).includes(k)) return; at = k; left--; paint(); if (at === to || left === 0) { stop = true; g.mark(at === to); setTimeout(next, 700); } }); b.setAttribute("aria-label", String(k + 1)); b.dataset.k = k; grid.append(b); return b; });
      const paint = () => { info.textContent = `${left} ${BL.text(left === 1 ? "move left" : "moves left")}`; cells.forEach((b, k) => { b.textContent = k === at ? "♞" : k === to ? "👑" : ""; b.classList.toggle("can", !stop && jumps(at).includes(k)); }); const d = far(to); g.area.dataset.answer = jumps(at).find((x) => d[x] === d[at] - 1) ?? ""; };
      g.area.replaceChildren(info, grid); paint();
    };
    next(); return g;
  });

  /* ---- outdoors and cooking: choose four things that fit ---- */
  const PACK = [["A night in the mountains. It might snow.", ["Warm sleeping bag", "Map", "Matches", "Wool hat"], ["Beach ball", "Flip-flops", "Hair dryer", "Goldfish"]], ["Two days in the desert.", ["Lots of water", "Sun hat", "Compass", "Sunscreen"], ["Snow boots", "Umbrella", "Fishing rod", "Ice skates"]], ["A river trip in a small boat.", ["Life jacket", "Dry bag", "Rope", "Paddle"], ["Books in a paper bag", "High heels", "Vacuum cleaner", "Piano"]], ["Somebody twisted an ankle on the trail.", ["Bandage", "Cold pack", "Phone", "A strong stick"], ["Skateboard", "Trumpet", "Chewing gum", "Kite"]], ["Pancakes for twelve hungry people.", ["Flour", "Eggs", "Milk", "A big pan"], ["Mustard", "Spinach", "Fish sauce", "A cheese grater"]], ["Tomato soup, from nothing.", ["Tomatoes", "Onion", "Salt", "Garlic"], ["Chocolate", "Cereal", "Lemonade", "Marshmallows"]]];
  G.Pack = game((host, level, done) => {
    const n = 2, g = frame(host, "What Do You Bring?", "Pick the four things that help.", n, 0, done), order = mix(PACK).slice(0, n); let total = 0;
    const next = () => {
      if (g.over) return; if (g.at >= n) return g.finish(total / (n * 4));
      const [t, good, bad] = order[g.at], row = BL.el("div", "bl-gopts"), picked = new Set();
      mix([...good, ...bad]).forEach((x) => { const b = btn(BL.text(x), () => { if (picked.size >= 4) return; if (picked.has(b)) return; picked.add(b); b.classList.add(good.includes(x) ? "ok" : "no"); if (good.includes(x)) total++; if (picked.size === 4) { g.mark([...picked].every((y) => y.classList.contains("ok"))); setTimeout(next, 900); } }); b.dataset.good = good.includes(x) ? 1 : ""; row.append(b); });
      g.area.replaceChildren(BL.el("b", "bl-gsay", BL.text(t)), row);
    };
    next(); return g;
  });

  /* ---- building and helping: the right order of steps ---- */
  const JOBS = [["Bake bread", "Mix flour and water", "Knead the dough", "Let it rise", "Bake it", "Let it cool"], ["Build a wall", "Dig a flat base", "Lay the first row", "Spread the mortar", "Check that it's level", "Clean the edges"], ["Plant a tree", "Dig a wide hole", "Loosen the roots", "Set it in straight", "Fill in the soil", "Water it well"], ["Paint a door", "Take off the handle", "Sand it smooth", "Wipe off the dust", "First coat", "Second coat"], ["Run a meeting", "Write the list of topics", "Invite everyone", "Say why you're here", "Decide who does what", "Send the notes"]];
  G.Steps = game((host, level, done) => {
    const n = 2, g = frame(host, "First Things First", "Tap the steps in the right order.", n, 0, done), order = mix(JOBS).slice(0, n);
    const next = () => { if (g.over) return; if (g.at >= n) return g.finish(); const [t, ...steps] = order[g.at], row = BL.el("div", "bl-gopts one"); let i = 0, miss = 0; mix(steps).forEach((x) => { const b = btn(BL.text(x), () => { if (b.disabled) return; if (x === steps[i]) { i++; b.disabled = true; b.classList.add("ok"); b.textContent = `${i}. ${BL.text(x)}`; if (i === steps.length) { g.mark(miss < 2); setTimeout(next, 800); } } else { miss++; b.classList.remove("shake"); void b.offsetWidth; b.classList.add("shake"); } }); b.dataset.step = steps.indexOf(x); row.append(b); }); g.area.replaceChildren(BL.el("b", "bl-gmid", BL.text(t)), row); };
    next(); return g;
  });
})();
