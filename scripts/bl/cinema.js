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
  const LIGHT = { neon: "club underground vip karaoke tvstudio arcade stage", low: "beach ceo park paris roof cemetery love-island", eve: "storage hotel parking studio evening restaurant gala opera cinema diner door rooftop rink stars penthouse dorm birth-old love-small love-nice love-theirs love-dorm love-motel love-suite love-mansion love-beachhouse love-cabin love-office love-bath love-tent love-car love-yacht" };
  BL.light = (el, bg) => { el.dataset.light = Object.keys(LIGHT).find((k) => LIGHT[k].split(" ").includes(bg)) || "day"; };
  async function play(scene) {
    if (scene.intro) await scene.intro();
    const root = BL.el("section");
    root.id = "blCinema";
    root.dataset.scene = scene.key;
    if (scene.pov) root.classList.add("pov");
    const world = BL.el("div", "bl-world");
    const far = img("bl-far", `bl/scene-${scene.bg}.webp`);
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
    root.append(world, top, box);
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
    const camera = (who) => {
      const a = who == null || scene.pov ? null : actors[who];
      world.style.setProperty("--cz", a ? 1.28 : 1);
      world.style.setProperty("--cx", a ? `${(50 - a.x) * 0.9}%` : "0%");
    };
    const dress = (a, i) => {
      if (!a || a.pajamas) return;
      a.pajamas = true;
      const color = PAJAMAS[(String(a.seed).length + i * 2) % PAJAMAS.length];
      const f = BL.figure({ ...a.p, seed: a.seed, outfit: BL.clothes ? { look: "sleep" } : { top: { color }, bottom: { color } } });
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
      const float = a && !meaning && line.length <= 46 && !cast.hidden && !scene.pov && !world.classList.contains("under");
      if (float) a.spot.append(BL.el("span", `bl-bubble say${a.x < 40 ? " left" : a.x > 60 ? " right" : ""}`, line));
      box.append(BL.el("p", float ? "bl-sr" : "", line), ...(meaning ? [BL.el("small", "bl-gloss", meaning)] : []), BL.el("i", "", BL.text("Tap to continue")));
      if (a && BL.audio) BL.audio.blip(a.seed, line);
    };
    const set = (b) => {
      if (b.bg) { far.src = `bl/scene-${b.bg}.webp`; BL.light(world, b.bg); }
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
      camera(b.cam === "wide" || b.duo || pose === "bed" || pose === "table" ? null : b.who);
      b.sound && BL.sound(b.sound);
      say(b.who, b.say);
      await next();
    };
    const choose = async (c, options) => {
      letGo();
      over = false;
      box.replaceChildren(BL.el("p", "", BL.text(c)));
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
      say(null, first.who == null && first.say ? first.say : "...");
      await sleep(650);
      for (const b of scene.beats) {
        if (b.reply) {
          set(b);
          camera(null);
          const o = await choose(b.ask || "What do you say?", b.reply);
          for (const t of [].concat(o.then || [])) await beat(t);
        } else if (b.silent) set(b);
        else if (b.game) {
          set(b);
          camera(null);
          if (!over) {
            box.replaceChildren(BL.el("p", "", BL.text(b.say || "")));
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
      if (scene.lastBg) { far.src = `bl/scene-${scene.lastBg}.webp`; BL.light(world, scene.lastBg); }
      if (scene.choice) {
        camera(null);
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
