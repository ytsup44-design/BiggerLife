/* BiggerLife cutscenes: layered backgrounds, a camera, characters who walk, talk and emote, and choices.
   BL.cinema.play({ key, title, bg, near, sound, cast:[{look,g,age,name,outfit,x}], beats:[{who,say,act,mood,cam,sound}],
                    choice:{ ask, options:[{ label, say, act, mood, run }] } }) resolves when the scene ends. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  const phone = document.querySelector(".phone");
  const OFF = "biggerlife-scenes-off";
  const enabled = () => { try { return localStorage.getItem(OFF) !== "1"; } catch { return true; } };
  const setEnabled = (on) => { try { on ? localStorage.removeItem(OFF) : localStorage.setItem(OFF, "1"); } catch {} };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  async function play(scene) {
    const root = BL.el("section");
    root.id = "blCinema";
    root.dataset.scene = scene.key;
    const world = BL.el("div", "bl-world");
    const far = BL.el("img", "bl-far");
    const near = BL.el("img", "bl-near");
    far.alt = near.alt = "";
    far.src = `bl/scene-${scene.bg}.svg`;
    near.src = `bl/near-${scene.near || "out"}.svg`;
    const cast = BL.el("div", "bl-cast");
    world.append(far, cast, near);
    const top = BL.el("div", "bl-ctop");
    const skip = BL.el("button", "", BL.text("Skip"));
    skip.type = "button";
    skip.className = "bl-skip";
    top.append(BL.el("b", "", BL.text(scene.title)), skip);
    const box = BL.el("div", "bl-talk");
    root.append(world, top, box);
    phone.append(root);

    let over = false, advance = null;
    const tap = () => { const f = advance; advance = null; f && f(); };
    const next = () => new Promise((r) => (advance = r));
    skip.onclick = (e) => { e.stopPropagation(); over = true; tap(); };
    root.onclick = tap;

    const actors = scene.cast.map((p, i) => {
      const f = BL.figure({ ...p, seed: p.seed || p.name || i });
      const spot = BL.el("div", "bl-actor");
      const x = p.x != null ? p.x : scene.cast.length === 1 ? 50 : 28 + (44 / (scene.cast.length - 1)) * i;
      spot.style.left = `${x}%`;
      spot.append(f);
      cast.append(spot);
      if (p.enter !== false && p.age >= 1) {
        f.act("walk", 900);
        spot.animate([{ transform: `translateX(${x < 50 ? "-60vw" : "60vw"})` }, { transform: "none" }], { duration: 900, easing: "ease-out" });
      }
      return { f, x, name: p.name };
    });
    const camera = (who) => {
      const a = who == null ? null : actors[who];
      world.style.setProperty("--cz", a ? 1.28 : 1);
      world.style.setProperty("--cx", a ? `${(50 - a.x) * 0.9}%` : "0%");
    };
    const say = (who, text) => {
      box.replaceChildren();
      if (who != null && actors[who]) box.append(BL.el("b", "", actors[who].name));
      box.append(BL.el("p", "", BL.text(text)), BL.el("i", "", BL.text("Tap to continue")));
    };
    const beat = async (b) => {
      const a = actors[b.on != null ? b.on : b.who];
      if (a) {
        b.mood && a.f.setMood(b.mood);
        a.f.act(b.act || "talk", 1800);
      }
      if (b.bg) far.src = `bl/scene-${b.bg}.svg`;
      cast.hidden = !!b.hide;
      cast.dataset.duo = b.duo || "";
      root.classList.toggle("dark", !!b.fade);
      if (b.hearts) BL.hearts(world, b.hearts);
      camera(b.cam === "wide" || b.duo ? null : b.who);
      b.sound && BL.sound(b.sound);
      say(b.who, b.say);
      await next();
    };
    scene.sound && BL.sound(scene.sound);
    say(null, scene.beats[0].who == null ? scene.beats[0].say : "...");
    await sleep(650);
    for (const b of scene.beats) {
      if (over) break;
      await beat(b);
    }
    root.classList.remove("dark");
    cast.hidden = false;
    cast.dataset.duo = "";
    if (scene.lastBg) far.src = `bl/scene-${scene.lastBg}.svg`;
    if (scene.choice) {
      camera(null);
      box.replaceChildren(BL.el("p", "", BL.text(scene.choice.ask)));
      const wrap = BL.el("div", "bl-choices");
      box.append(wrap);
      over = false;
      skip.hidden = true;
      const o = await new Promise((r) => scene.choice.options.forEach((opt) => {
        const b = BL.el("button", "", BL.text(opt.label));
        b.type = "button";
        b.onclick = (e) => { e.stopPropagation(); r(opt); };
        wrap.append(b);
      }));
      try { o.run && o.run(); } catch (e) { console.warn("[bl] choice", e); }
      if (o.say) await beat({ who: o.who != null ? o.who : actors.length - 1, say: o.say, act: o.act || "cheer", mood: o.mood || "happy" });
    }
    root.classList.add("out");
    await sleep(250);
    root.remove();
  }

  /* one at a time, and only when no popup is waiting for an answer */
  const queue = [];
  let running = false;
  async function pump() {
    if (running) return;
    running = true;
    while (queue.length) {
      while (BL.popup() || document.querySelector("#screen.open, #blClose:not([hidden])")) await sleep(300);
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
