/* BiggerLife Life History: the story log, shown in a computer window. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  const phone = document.querySelector(".phone");
  const logEl = document.getElementById("log");
  const win = BL.el("section");
  win.id = "blHistory";
  win.hidden = true;
  const tab = BL.el("div", "bl-wtab");
  const close = BL.el("button", "bl-x", "✕");
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  tab.append(BL.el("span", "", BL.text("Life History")), close);
  const address = BL.el("div", "bl-address", "biggerlife://my-life");
  win.append(tab, address, logEl);
  phone.append(win);
  BL.history = {
    open() { win.hidden = false; logEl.scrollTop = logEl.scrollHeight; },
    close() { win.hidden = true; },
  };
  close.onclick = BL.history.close;
  document.getElementById("blCard").onclick = BL.history.open;
  BL.onChange(BL.history.close);
})();
