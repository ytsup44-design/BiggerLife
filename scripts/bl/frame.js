/* BiggerLife frame: bottom tabs (Home, People, Work, Town) and shared helpers. */
(() => {
  "use strict";
  const phone = document.querySelector(".phone");
  if (!phone || window.BL) return;
  phone.classList.add("bl");
  document.title = "BiggerLife";

  const BL = (window.BL = {});
  let cur = "home";
  const subs = [];
  BL.current = () => cur;
  BL.onChange = (fn) => subs.push(fn);
  BL.text = (s) => (window.FL_I18N && FL_I18N.t ? FL_I18N.t(s) : s);
  BL.el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  /* Runs fn once per frame, however many changes asked for it. */
  BL.later = (fn) => {
    let queued = false;
    return () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        try { fn(); } catch (e) { console.warn("[bl]", e); }
      });
    };
  };
  /* fn runs once for every birthday of the life being played, also the first one after loading a save */
  BL.yearly = (fn) => {
    let age = null, life = null;
    const look = () => {
      if (typeof state === "undefined" || !state.lifeId) return;
      const aged = life === state.lifeId && state.age === age + 1;
      age = state.age; life = state.lifeId;
      if (aged && !state.dead) fn();
    };
    const soon = BL.later(look);
    ["log", "stats"].forEach((id) => new MutationObserver(soon).observe(document.getElementById(id), { childList: true }));
    look();
  };
  /* true while a popup, menu, close-up or cutscene has the player's attention */
  BL.popup = () => !!document.querySelector(".notice-wrap, #evWrap.open, #jmWrap.open, #hlWrap.open, #toast.show, #picker, #tut, .ll-fl, #deathWrap.open");
  BL.busy = () => BL.popup() || !!document.querySelector("#screen.open, #blClose:not([hidden]), #blCinema, .bl-sheet, #blStory");
  /* locked up: outside life is out of reach */
  BL.confined = () => !!(state.prison || state.ward);
  /* a full page of its own over the game: BL.sheet(id, title) gives the body to fill */
  BL.sheet = (id, title, onClose) => {
    document.getElementById(id)?.remove();
    const root = BL.el("section", "bl-sheet"), head = BL.el("header"), x = BL.el("button", "bl-pback", "✕"), body = BL.el("div", "bl-sbody");
    root.id = id;
    x.type = "button";
    x.setAttribute("aria-label", BL.text("Close"));
    const close = () => { root.remove(); onClose && onClose(); };
    x.onclick = close;
    head.append(x, BL.el("h2", "", BL.text(title)));
    root.append(head, body);
    phone.append(root);
    return { root, head, body, close };
  };
  const sounds = {};
  BL.sound = (file) => {
    try {
      const key = `bl_${file}`;
      sounds[key] ||= SND[key] = new Audio(`sounds/${file}`);
      play(key);
    } catch {}
  };
  const oldTab = (name) => document.querySelector(`.phone .nav .tab[data-tab="${name}"]`);

  const ICONS = {
    home: '<path d="M3 11 12 3l9 8v10h-6v-6H9v6H3z"/>',
    people: '<circle cx="8" cy="8" r="3.5"/><circle cx="17" cy="9" r="3"/><path d="M1.5 20c0-8 13-8 13 0zM15 20c0-3-1-5-2-6 4-3 10-1 10 6z"/>',
    work: '<path d="M8 7V4h8v3h6v13H2V7zm2 0h4V6h-4z"/>',
    assets: '<path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15.900V19h-2v-1.100c-1.700-.3-3-1.300-3.100-3h2c.1.900.8 1.400 2.100 1.400 1.400 0 1.800-.6 1.800-1.200 0-.7-.4-1.200-2.100-1.600-2-.5-3.400-1.200-3.400-2.900 0-1.400 1.100-2.300 2.700-2.600V5h2v1.100c1.700.4 2.600 1.600 2.700 2.900h-2c-.1-.9-.6-1.400-1.700-1.400s-1.700.5-1.700 1.200c0 .6.500 1 2.100 1.400s3.400 1.100 3.400 3c0 1.500-1.100 2.400-2.800 2.700z"/>',
    town: '<path d="M2 21V9l7-4v16zm8 0V3l8 3v15zm9 0v-9l3 2v7z"/>',
  };
  const bar = BL.el("nav");
  bar.id = "blTabs";
  [["home", "Home"], ["people", "People"], ["work", "Work"], ["assets", "Assets"], ["town", "Town"]].forEach(([key, label]) => {
    const b = BL.el("button");
    b.type = "button";
    b.dataset.bl = key;
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[key]}</svg>`;
    b.append(BL.el("span", "", BL.text(label)));
    b.onclick = () => {
      BL.story && BL.story.close();
      if (key === "home" || key === "people") return BL.tab(key);
      if (key === "work" && BL.work && BL.work.enter()) return;
      if (key === "town" && BL.town && BL.town.enterTab()) return;
      const t = oldTab({ work: "Occupation", assets: "Assets", town: "Activities" }[key]);
      t && t.click();
    };
    bar.append(b);
  });
  phone.append(bar);
  bar.insertAdjacentHTML("afterbegin", '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="blGold" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff6cf"/><stop offset=".5" stop-color="#ffd257"/><stop offset="1" stop-color="#d98a1c"/></linearGradient></defs></svg>');

  const mark = (name) => bar.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.bl === name));
  /* the Work pages are a layer over another tab: they light their own button and hand it back */
  BL.markTab = (name = cur) => mark(name);
  BL.tab = (name) => {
    cur = name;
    phone.classList.toggle("bl-on-people", name === "people");
    mark(name);
    subs.forEach((fn) => fn(name));
  };
  BL.tab("home");

  /* the first old tab is School, Infant, Job or Prison depending on your life: say the same thing here */
  const workLabel = bar.querySelector("[data-bl=work] span");
  const mirror = () => {
    const was = oldTab("Occupation").querySelector("span").textContent.trim();
    workLabel.textContent = !was || was === "Occupation" ? BL.text("Work") : was;
  };
  new MutationObserver(mirror).observe(oldTab("Occupation"), { childList: true, subtree: true, characterData: true });
  mirror();

  /* the game's "Back" shortcut to the last screen lived in the old tab bar */
  const nav = document.querySelector(".phone .nav");
  const moveBack = () => { const b = nav.querySelector(".back-tab"); b && phone.append(b); };
  new MutationObserver(moveBack).observe(nav, { childList: true });
  moveBack();
})();
