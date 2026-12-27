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
  /* true while a popup, menu, close-up or cutscene has the player's attention */
  BL.popup = () => !!document.querySelector(".notice-wrap, #evWrap.open, #jmWrap.open, #hlWrap.open, #toast.show, #picker, #tut, .ll-fl, #deathWrap.open");
  BL.busy = () => BL.popup() || !!document.querySelector("#screen.open, #blClose:not([hidden]), #blCinema");
  /* locked up: outside life is out of reach */
  BL.confined = () => !!(state.prison || state.ward);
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
    town: '<path d="M2 21V9l7-4v16zm8 0V3l8 3v15zm9 0v-9l3 2v7z"/>',
  };
  const bar = BL.el("nav");
  bar.id = "blTabs";
  [["home", "Home"], ["people", "People"], ["work", "Work"], ["town", "Town"]].forEach(([key, label]) => {
    const b = BL.el("button");
    b.type = "button";
    b.dataset.bl = key;
    b.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[key]}</svg>`;
    b.append(BL.el("span", "", BL.text(label)));
    b.onclick = () => {
      if (key === "home" || key === "people") return BL.tab(key);
      const t = oldTab(key === "work" ? "Occupation" : "Activities");
      t && t.click();
    };
    bar.append(b);
  });
  phone.append(bar);

  BL.tab = (name) => {
    cur = name;
    phone.classList.toggle("bl-on-people", name === "people");
    bar.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.bl === name));
    subs.forEach((fn) => fn(name));
  };
  BL.tab("home");

  /* the money chips are the way into Assets now */
  document.querySelector(".phone > .profile .money").addEventListener("click", (e) => {
    e.stopImmediatePropagation();
    const t = oldTab("Assets");
    t && t.click();
  }, true);

  /* the game's "Back" shortcut to the last screen lived in the old tab bar */
  const nav = document.querySelector(".phone .nav");
  const moveBack = () => { const b = nav.querySelector(".back-tab"); b && phone.append(b); };
  new MutationObserver(moveBack).observe(nav, { childList: true });
  moveBack();
})();
