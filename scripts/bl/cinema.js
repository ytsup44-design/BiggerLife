/* BiggerLife cutscenes: layered backgrounds, a camera, characters who walk, talk and emote, and choices.
   BL.cinema.play({ key, title, bg, near, sound, cast:[{look,g,age,name,outfit,x}], beats:[{who,say,act,mood,cam,sound}],
                    choice:{ ask, options:[{ label, say, act, mood, run }] } }) resolves when the scene ends. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  /* "words ⟨meaning⟩" -> the words, and the small line under them */
  window.BL.gloss = (s) => { const l = []; const t = String(s ?? "").replace(/\s*⟨([^⟩]*)⟩/g, (x, m) => (l.push(m), "")).trim(); return [t, l.join(" ")]; };
  const phone = document.querySelector(".phone");
  const OFF = "biggerlife-scenes-off";
  const enabled = () => { try { return localStorage.getItem(OFF) !== "1"; } catch { return true; } };
  const setEnabled = (on) => { try { on ? localStorage.removeItem(OFF) : localStorage.setItem(OFF, "1"); } catch {} };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  const img = (cls, src) => { const i = BL.el("img", cls); i.alt = ""; if (src) i.src = src; return i; };
  const PAJAMAS = ["#7f9fd1", "#c98bb0", "#7fb59a", "#b79bd6", "#d6a86f"];

  /* A beat: { who, say, act, mood, face, cam, bg, near, pose, duo, hide, fade, hearts, sound, music, air, run }
     under: true hides them under a moving blanket (pose bed) until under: false.
     swap: [place, person or null] lets someone walk in or leave. silent: nothing is shown, only its changes and run happen. game: async ({root, world, actors, stop}) plays a small game; it is skipped when fast-forwarding.
     Beats may be added to the list while it plays, so an evening can grow from the choices made in it.
     or a question in the middle: { ask, reply: [{ label, tone, run, then: beat or beats }] }.
     pose: stand, table, sofa, bed, walk. It stays until another beat changes it; so do bg, music and air. */
  /* people take on the light of the place they stand in: "eve" is a warm lamp-lit night, "neon" a club, "low" a low sun */
  const LIGHT = { neon: "ln-japan ln-korea ln-fest club club-back parlor underground vip karaoke tvstudio arcade stage", low: "beach ceo park paris roof cemetery love-island", eve: "ln-desert ln-souk storage hotel parking studio evening restaurant gala opera cinema diner door rooftop rink stars penthouse dorm birth-old love-small love-nice love-theirs love-dorm love-motel love-suite love-mansion love-beachhouse love-cabin love-office love-bath love-tent love-car love-yacht" };
  BL.light = (el, bg) => { el.dataset.light = Object.keys(LIGHT).find((k) => LIGHT[k].split(" ").includes(bg)) || "day"; };
  async function play(scene) {
    if (scene.intro) await scene.intro();
    const root = BL.el("section");
    root.id = "blCinema";
    root.dataset.scene = scene.key;
    if (scene.pov) root.classList.add("pov"); root.classList.add("film");
    const world = BL.el("div", "bl-world");
    const land = (b) => (BL.landBg ? BL.landBg(b) : b), far = img("bl-far", `bl/scene-${land(scene.bg)}.webp`);
    const near = img("bl-near", `bl/near-${scene.near || "out"}.webp`);
    const cast = BL.el("div", "bl-cast");
    const behind = img("bl-behind"), front = img("bl-front");
    world.append(far, behind, cast, front, near);
    BL.light(world, scene.bg);
    const top = BL.el("div", "bl-ctop");
    const skip = BL.el("button", "bl-skip", "▶▶");
    skip.type = "button";
    skip.setAttribute("aria-label", BL.text("Fast forward"));
    top.append(BL.el("b", "", BL.text(scene.title)), skip);
    const box = BL.el("div", "bl-talk");
    if (scene.pov) world.append(BL.el("span", "bl-lid up"), BL.el("span", "bl-lid down"));
    const shade = BL.el("div", "film-shade"), name = BL.el("p", "film-name", BL.text(scene.title || "")); root.append(world, shade, BL.el("i", "fbar a"), BL.el("i", "fbar b"), name, top, box);
    phone.append(root);

    /* a tap goes on; holding anywhere runs the scene fast; the button jumps to the next choice */
    let over = false, advance = null, hold = 0, run = 0, held = false;
    const tap = () => { const f = advance; advance = null; f && f(); };
    const next = () => new Promise((r) => (advance = r));
    const letGo = () => { clearTimeout(hold); clearInterval(run); root.classList.remove("fast"); };
    skip.onclick = (e) => { e.stopPropagation(); over = true; tap(); };
    root.addEventListener("pointerdown", () => { held = false; hold = setTimeout(() => { held = true; root.classList.add("fast"); run = setInterval(tap, 140); }, 380); });
    ["pointerup", "pointercancel", "pointerleave"].forEach((e) => root.addEventListener(e, letGo));
    root.oncontextmenu = (e) => e.preventDefault();
    root.onclick = () => { if (held) { held = false; return; } tap(); };

    const enter = (p, i) => {
      const f = BL.figure({ setting: BL.clothes ? BL.clothes.forScene(scene.bg) : "", ...p, seed: p.seed || p.name || i });
      const spot = BL.el("div", "bl-actor");
      const x = p.x != null ? p.x : scene.cast.length === 1 ? 50 : 28 + (44 / Math.max(1, scene.cast.length - 1)) * i;
      spot.style.left = `${x}%`;
      spot.append(f);
      cast.append(spot);
      if (p.enter !== false && p.age >= 1) {
        f.act("walk", 980);
        spot.animate([{ transform: `translateX(${x < 50 ? "-60vw" : "60vw"})` }, { transform: "none" }], { duration: 1100, easing: "cubic-bezier(.3,.55,.45,1)" });
      }
      return { f, x, name: p.name, p, spot, seed: p.seed || p.name || i };
    };
    const actors = scene.cast.map(enter);
    /* ---- the camera, like in a film: every line is a new shot. It cuts to it, and then it never quite stands still ---- */
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches, MISS = { last: "", n: 0 };
    const headOf = (a) => { const f = a.f, W = world.offsetWidth || 1, H = world.offsetHeight || 1, up = (Number(a.p.age) || 0) < 8 ? 0.74 : 0.85; return { x: a.x, y: ((a.spot.offsetTop + a.spot.offsetHeight - f.offsetHeight * up) / H) * 100, W, H }; };
    /* put the point (x, y) of the picture at (sx, sy) of the screen, z times as big */
    const put = (x, y, z, sx, sy) => {
      /* never look past the edge of the bed */
      if (pose === "bed") sx = Math.max(Math.min(sx, x * z), 100 - (100 - x) * z);
      const W = world.offsetWidth, H = world.offsetHeight, tx = ((sx - 50 - (x - 50) * z) * W) / 100, ty = ((sy - 50 - (y - 50) * z) * H) / 100, fz = 1.14 + (z - 1) * 0.5, lx = ((fz - 1) / 2) * W * 0.96, ly = ((fz - 1) / 2) * H * 0.96, lim = (v, m) => Math.max(-m, Math.min(m, v));
      const s = world.style; s.setProperty("--wh", `${H}px`); s.setProperty("--z", z); s.setProperty("--tx", `${tx}px`); s.setProperty("--ty", `${ty}px`); s.setProperty("--fz", fz); s.setProperty("--fx", `${lim(tx * 0.5, lx)}px`); s.setProperty("--fy", `${lim(ty * 0.5, ly)}px`);
    };
    const shoot = (from, to, secs = 6) => { world.classList.add("cut"); put(...from); void world.offsetWidth; world.classList.remove("cut"); world.style.setProperty("--dur", `${secs}s`); if (!calm) put(...to); };
    const mid = () => { const l = actors.filter(Boolean).map(headOf); return l.length ? { x: l.reduce((n, h) => n + h.x, 0) / l.length, y: Math.min(...l.map((h) => h.y)) } : { x: 50, y: 45 }; };
    const focus = (who, kind) => actors.forEach((a, i) => a && (a.spot.classList.toggle("soft", who != null && i !== who && kind !== "ots" && kind !== "wide"), a.spot.classList.toggle("ots", kind === "ots" && who != null && i !== who), a.spot.style.setProperty("--off", `${who != null && actors[who] && a.x < actors[who].x ? -26 : 26}%`)));
    const camera = (who, b = {}) => {
      const a = who == null || scene.pov ? null : actors[who], bed = pose === "bed" || pose === "sofa" || pose === "table", m = mid(), k = MISS.n++; root.dataset.shot = "";
      if (scene.pov || cast.hidden) { focus(null); return shoot([50, 50, 1.02, 50, 50], [50, 48, 1.16, 50, 50], 7); }
      if (world.classList.contains("under")) { focus(null); return shoot([50, 60, 1.02, 50, 60], [50, 62, 1.14, 50, 62], 7); }
      if (b.duo) { focus(null); MISS.last = "duo"; root.dataset.shot = "duo"; return shoot([m.x, m.y, 1.45, 50, 36], [m.x, m.y, 1.75, 50, 35], 6); }
      if (b.choice) { focus(null); const o = actors[actors.length - 1], h = o && headOf(o); root.dataset.shot = "ask"; return h && !bed && actors.length > 1 && k % 2 ? shoot([h.x, h.y, 1.5, 50, 26], [h.x, h.y, 1.62, 50, 25], 9) : shoot([m.x, m.y, 1.12, 50, bed ? 34 : 27], [m.x, m.y, 1.2, 50, bed ? 33 : 26], 9); }
      if (!a) { focus(null); const way = ["wide", "pan", "two"].filter((x) => x !== MISS.last)[k % 2]; MISS.last = way; root.dataset.shot = way; if (way === "pan") return shoot([47, 50, 1.1, 50, 50], [53, 50, 1.1, 50, 50], 7); if (way === "two") return shoot([m.x, m.y, 1.22, 50, 38], [m.x, m.y, 1.34, 50, 37], 7); return shoot([50, 50, 1.2, 50, 50], [50, 50, 1.02, 50, 50], 7); }
      const h = headOf(a), loud = /[A-Z]{4,}|!["']?$/.test(String(b.say || "")) && !bed, kinds = bed ? ["bedclose", "bedtwo"] : actors.length > 1 ? ["close", "ots", "medium"] : ["close", "medium"], kind = loud && MISS.last !== "jolt" ? "jolt" : kinds.filter((x) => x !== MISS.last)[k % Math.max(1, kinds.filter((x) => x !== MISS.last).length)], side = h.x < 45 ? -1 : h.x > 55 ? 1 : 0;
      MISS.last = kind; root.dataset.shot = kind; focus(who, kind);
      world.classList.remove("jolt"); if (kind === "jolt") { void world.offsetWidth; world.classList.add("jolt"); return shoot([h.x, h.y, 2.2, 50, 35], [h.x, h.y, 2.3, 50, 35], 5); }
      if (kind === "close") return shoot([h.x, h.y, 1.95, 50 + side * 3, 35], [h.x, h.y, 2.15, 50 + side * 2, 34], 6);
      if (kind === "ots") return shoot([h.x, h.y, 1.5, 50 + side * 13, 34], [h.x, h.y, 1.6, 50 + side * 12, 34], 7);
      if (kind === "bedclose") return shoot([h.x, h.y, 1.42, 50 + side * 4, 34], [h.x, h.y, 1.54, 50 + side * 3, 33], 7);
      if (kind === "bedtwo") return shoot([m.x, m.y, 1.15, 50, 36], [m.x, m.y, 1.25, 50, 35], 7);
      return shoot([h.x, h.y, 1.4, 50 + side * 6, 35], [h.x, h.y, 1.52, 50 + side * 5, 34], 7);
    };
    const dress = (a, i) => {
      if (!a || a.pajamas) return;
      a.pajamas = true;
      const color = PAJAMAS[(String(a.seed).length + i * 2) % PAJAMAS.length];
      const f = BL.figure({ ...a.p, seed: a.seed, outfit: a.p.bedOutfit ? a.p.bedOutfit : BL.clothes ? { look: "sleep" } : { top: { color }, bottom: { color } } });
      a.f.replaceWith(f);
      a.f = f;
    };
    let pose = "stand";
    const setPose = (p) => {
      pose = p;
      world.dataset.pose = p;
      const art = { table: ["", "bl/front-table.webp"], sofa: ["bl/behind-sofa.webp", ""], bed: ["bl/behind-bed.webp", "bl/front-bed.webp"] }[p] || ["", ""];
      behind.hidden = !art[0]; front.hidden = !art[1];
      if (art[0]) behind.src = art[0];
      if (art[1]) front.src = art[1];
      if (p === "bed") actors.forEach(dress);
    };
    setPose(scene.pose || "stand");
    const say = (who, text) => {
      box.replaceChildren();
      cast.querySelectorAll(".bl-bubble").forEach((b) => b.remove());
      const [line, meaning] = BL.gloss(BL.text(text));
      const a = who != null && actors[who];
      if (a) box.append(BL.el("b", "", a.name));
      /* short lines float over the speaker; the bar keeps them for screen readers */
      const float = false; box.className = `bl-talk ${a ? "plate" : "line"}`; box.style.animation = "none"; void box.offsetWidth; box.style.animation = "";
      if (float) a.spot.append(BL.el("span", `bl-bubble say${a.x < 40 ? " left" : a.x > 60 ? " right" : ""}`, line));
      box.append(BL.el("p", float ? "bl-sr" : "", line), ...(meaning ? [BL.el("small", "bl-gloss", meaning)] : []), BL.el("i", "", BL.text("Tap to continue")));
      if (a && BL.audio) BL.audio.blip(a.seed, line);
    };
    const set = (b) => {
      if (b.bg) { const to = `bl/scene-${land(b.bg)}.webp`; if (!far.src.endsWith(to)) { root.classList.remove("dip"); void root.offsetWidth; root.classList.add("dip"); } far.src = to; BL.light(world, b.bg); }
      /* everybody changes clothes: one outfit for each person */
      if (b.wear) actors.forEach((a, i) => { if (!a || !b.wear[i]) return; a.p = { ...a.p, outfit: b.wear[i] }; const f = BL.figure({ ...a.p, seed: a.seed }); a.f.replaceWith(f); a.f = f; });
      if (b.near) near.src = `bl/near-${b.near}.webp`;
      if (b.pose && b.pose !== pose) setPose(b.pose);
      if (b.swap) {
        const [i, p] = b.swap;
        if (actors[i]) actors[i].spot.remove();
        actors[i] = p ? enter(p, i) : null;
      }
      /* under: they are under the blanket until a beat says otherwise */
      if (b.under != null || (b.pose && b.pose !== "bed")) world.classList.toggle("under", !!b.under);
      cast.hidden = !!b.hide;
      behind.style.visibility = front.style.visibility = b.hide ? "hidden" : "";
      cast.dataset.duo = b.duo || "";
      root.classList.toggle("dark", !!b.fade);
      if (BL.audio) { b.music && BL.audio.music(b.music); b.air && BL.audio.air(b.air); }
      if (b.pose === "walk") actors.forEach((a) => a && a.f.act("walk", 0));
      try { b.run && b.run(); } catch (e) { console.warn("[bl] beat", e); }
    };
    const beat = async (b) => {
      set(b);
      const a = actors[b.on != null ? b.on : b.who];
      if (a) {
        b.mood && a.f.setMood(b.mood);
        a.f.setFace(b.face || "");
        if (pose !== "walk") a.f.act(pose === "bed" ? (b.act === "cheer" || b.act === "jump" ? "nod" : b.act || "nod") : b.act || "talk", 1800);
      }
      if (b.hearts) BL.hearts(world, b.hearts);
      camera(b.cam === "wide" ? null : b.who, b);
      b.sound && BL.sound(b.sound);
      say(b.who, b.say);
      await next();
    };
    const choose = async (c, options) => {
      letGo();
      over = false;
      box.replaceChildren(BL.el("p", "", BL.text(c))); box.className = "bl-talk ask"; camera(null, { choice: 1 });
      const wrap = BL.el("div", "bl-choices");
      box.append(wrap);
      skip.hidden = true;
      const o = await new Promise((r) => options.forEach((opt) => {
        const [lab, mean] = BL.gloss(BL.text(opt.label)), b = BL.el("button", "", lab); if (mean) b.append(BL.el("small", "bl-gloss", mean));
        b.type = "button";
        if (opt.tone) b.dataset.tone = opt.tone;
        b.onclick = (e) => { e.stopPropagation(); r(opt); };
        wrap.append(b);
      }));
      skip.hidden = false;
      try { o.run && o.run(); } catch (e) { console.warn("[bl] choice", e); }
      return o;
    };
    scene.sound && BL.sound(scene.sound);
    if (BL.audio) { scene.music && BL.audio.music(scene.music); scene.air && BL.audio.air(scene.air); }
    try {
      const first = scene.beats[0];
      say(null, "..."); box.classList.add("shh"); if (first.who == null && first.say && !scene.title) say(null, first.say);
      camera(null); if (!calm) shoot([50, 50, 1.3, 50, 50], [50, 50, 1.04, 50, 50], 5);
      await Promise.race([sleep(scene.title && !calm ? 1900 : 650), next()]); advance = null; name.classList.add("gone");
      for (const b of scene.beats) {
        if (b.reply) {
          set(b);
          const o = await choose(b.ask || "What do you say?", b.reply);
          for (const t of [].concat(o.then || [])) { if (!t) continue; if (t.silent) set(t); else await beat(t); }
        } else if (b.silent) set(b);
        else if (b.game) {
          set(b);
          camera(null);
          if (!over) {
            box.className = "bl-talk game"; box.replaceChildren(BL.el("p", "", BL.text(b.say || "")));
            letGo();
            await b.game({ root, world, actors, stop: (f) => (advance = f) });
            advance = null;
          }
        } else if (over) set(b);
        else await beat(b);
      }
      root.classList.remove("dark");
      cast.hidden = false;
      behind.style.visibility = front.style.visibility = "";
      cast.dataset.duo = "";
      if (scene.lastBg) { far.src = `bl/scene-${land(scene.lastBg)}.webp`; BL.light(world, scene.lastBg); }
      if (scene.choice) {
        const o = await choose(scene.choice.ask, scene.choice.options);
        skip.hidden = true;
        if (o.say) await beat({ who: o.who != null ? o.who : actors.length - 1, say: o.say, act: o.act || "cheer", mood: o.mood || "happy" });
      }
    } finally {
      letGo();
      BL.audio && BL.audio.stop();
      root.classList.add("out");
      await sleep(250);
      root.remove();
    }
  }

  /* one at a time, and only when no popup is waiting for an answer */
  const queue = [];
  let running = false;
  async function pump() {
    if (running) return;
    running = true;
    while (queue.length) {
      while (BL.popup() || document.querySelector("#screen.open, #blClose:not([hidden]), .bl-sheet, #blPhone")) await sleep(300);
      const s = queue.shift();
      if (!s || state.dead || state.lifeId !== s.life) continue;
      try { await play(s); } catch (e) { console.warn("[bl] scene", e); document.getElementById("blCinema")?.remove(); }
    }
    running = false;
  }
  BL.cinema = {
    play,
    enabled,
    setEnabled,
    queue(scene) {
      if (!enabled() || queue.length >= 2) return;
      queue.push({ ...scene, life: state.lifeId });
      pump();
    },
    waiting: () => queue.map((s) => s.key),
  };

  /* Main Menu switch */
  new MutationObserver(() => {
    if (sTitle.textContent !== "MAIN MENU" || sList.querySelector("#blSceneRow")) return;
    const row = BL.el("div", "row");
    row.id = "blSceneRow";
    const t = BL.el("div", "t");
    const sub = BL.el("span", "", "");
    const paint = () => (sub.textContent = BL.text(enabled() ? "On. Tap to turn off." : "Off. Tap to turn on."));
    t.append(BL.el("b", "", BL.text("Cutscenes")), sub);
    row.append(BL.el("i", "bl-film", "▶"), t);
    row.onclick = () => { setEnabled(!enabled()); paint(); };
    paint();
    sList.prepend(row);
  }).observe(sList, { childList: true });
})();
