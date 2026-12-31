/* BiggerLife Home: the player in their room. Existing controls are moved, not rebuilt, so their listeners keep working. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  const phone = document.querySelector(".phone");
  const dock = phone.querySelector(":scope > .dock");
  const logEl = document.getElementById("log");

  const room = BL.el("section");
  room.id = "blRoom";
  const art = BL.el("img", "bl-art");
  art.alt = "";
  const who = BL.el("div", "bl-player");
  const card = BL.el("button");
  card.id = "blCard";
  card.type = "button";
  card.append(BL.el("b", "", BL.text("Life History")), BL.el("span"), BL.el("i", "", "▲"));
  room.append(art, who);
  const strip = dock.querySelector(".strip");
  strip && room.append(strip);
  room.append(card);
  phone.insertBefore(room, dock);

  const actions = BL.el("div");
  actions.id = "blActions";
  for (const sel of ["#weekBtn", "#ageBtn", ".minus"]) {
    const b = dock.querySelector(sel);
    b && actions.append(b);
  }
  dock.append(actions);
  const next = actions.querySelector("#ageBtn span");
  if (next) next.textContent = BL.text("Next year");

  /* the developer tools button gets a corner of the room instead of floating over other buttons */
  const dockTools = () => {
    const fab = document.getElementById("modMenuFab");
    if (fab && fab.parentNode !== room) room.append(fab);
    return !!fab;
  };
  if (!dockTools()) {
    const wait = new MutationObserver(() => dockTools() && wait.disconnect());
    wait.observe(document.body, { childList: true });
  }

  const back = actions.querySelector(".minus small");
  if (back) back.textContent = BL.text("Back");

  /* the room has depth: it shifts with a finger or the mouse, and slowly by itself */
  const lean = (x, y) => { room.style.setProperty("--px", x.toFixed(2)); room.style.setProperty("--py", y.toFixed(2)); };
  room.addEventListener("pointermove", (e) => { const r = room.getBoundingClientRect(); lean(((e.clientX - r.left) / r.width - 0.5) * 2, ((e.clientY - r.top) / r.height - 0.5) * 2); });
  room.addEventListener("pointerleave", () => lean(0, 0));

  /* night-film Home: the four stats as rings down the side */
  const rings = BL.el("div"), stats = document.getElementById("stats");
  rings.id = "blRings";
  const RINGS = [["Happiness", "Happy", "#ffd257"], ["Health", "Health", "#ff7b8e"], ["Smarts", "Smarts", "#8fa0ff"], ["Looks", "Looks", "#5fe0ae"]].map(([key, label, colour]) => {
    const r = BL.el("div"), n = BL.el("b");
    r.style.setProperty("--c", colour);
    r.append(n, BL.el("span", "", BL.text(label)));
    rings.append(r);
    return [key, r, n];
  });
  room.append(rings);
  const ringUp = () => {
    if (typeof state === "undefined" || !state.stats) return;
    for (const [key, r, n] of RINGS) { const v = Math.round(state.stats[key] || 0); r.style.setProperty("--v", v); n.textContent = v; r.setAttribute("aria-label", `${key} ${v}%`); }
  };
  stats && new MutationObserver(ringUp).observe(stats, { childList: true, subtree: true, attributes: true, characterData: true });
  ringUp();

  let drawn = "";
  const refresh = () => {
    if (typeof state === "undefined" || !state.look) return;
    const key = BL.roomKey(state), own = (BL.landRoom && BL.landRoom(key)) || "";
    if (room.dataset.room !== key || room.dataset.land !== own) {
      room.dataset.room = key; room.dataset.land = own;
      art.src = own ? `bl/scene-${own}.webp` : `bl/room-${key}.webp`;
    }
    const outfit = BL.plainOutfit(state.wardrobe);
    const mood = state.stats.Happiness < 30 ? "sad" : "happy";
    const acc = JSON.stringify([state.look, state.mod, window.FL_JEWEL_KEY ? FL_JEWEL_KEY() : 0, state.acc, outfit, state.age, state.gender, mood, (() => { const m = BL.romance && BL.romance.atHome(); return m ? [m.name, m.age, m.rel < 30] : 0; })()]);
    if (acc !== drawn) {
      drawn = acc;
      const g = /^f/i.test(state.gender || "") ? "f" : "m";
      const fig = BL.figure({ look: state.look, g, age: state.age, outfit, seed: state.lifeId, mood });
      fig.onclick = () => {
        fig.act(mood === "sad" ? "no" : ["wave", "jump", "nod"][Math.floor(Math.random() * 3)]);
        const s = state.stats;
        const t = state.age < 3 ? "Goo!" : s.Health < 30 ? "I don't feel so good..." : mood === "sad" ? "It's been a hard year." : s.Happiness > 80 ? "Life is good!" : "What should I do next?";
        if (BL.clothes && BL.clothes.open && state.age >= 3 && !BL.confined()) return setTimeout(BL.clothes.open, 260);
        fig.querySelector(".bl-bubble")?.remove();
        const b = BL.el("span", "bl-bubble", BL.text(t));
        fig.append(b);
        setTimeout(() => b.remove(), 2200);
      };
      who.replaceChildren(fig);
      /* whoever you live with is home too */
      const mate = BL.romance && BL.romance.atHome();
      if (mate) {
        const m = BL.figure({ look: mate.obj.look, g: mate.g, age: mate.age, seed: mate.name, mood: mate.rel < 30 ? "sad" : "happy" });
        m.classList.add("bl-mate");
        m.onclick = () => { BL.tab("people"); const now = BL.people.find(mate.obj); now && BL.closeup.open(now); };
        who.append(m);
      }
    }
    const lines = logEl.querySelectorAll("p");
    card.children[1].textContent = lines.length ? lines[lines.length - 1].textContent.replace(/\s+/g, " ").trim() : "";
  };
  const soon = BL.later(refresh);
  BL.refreshFigures = () => { drawn = ""; soon(); };
  new MutationObserver(soon).observe(logEl, { childList: true, subtree: true, characterData: true });
  new MutationObserver(soon).observe(document.getElementById("stats"), { childList: true });
  new MutationObserver(soon).observe(document.getElementById("screen"), { attributes: true, attributeFilter: ["class"] });
  soon();
})();
