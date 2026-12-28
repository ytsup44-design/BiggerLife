/* BiggerLife Town: the long Activities list, sorted into parts of town. Rows are moved, never rebuilt. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  const PARTS = [
    ["fun", "Fun", "movies nightlife gamble horse fight hunting zoo pets writebook fame_acts social pray"],
    ["love", "Love & Family", "love adoption fertility"],
    ["self", "Self", "accessories salon surgery mindbody identity licenses"],
    ["health", "Health", "doctor therapy rehab"],
    ["money", "Money", "shopping loan lottery sweepstakes currency lawsuit will"],
    ["travel", "Travel", "vacation visitcountry emigrate timemachine"],
    ["crime", "Crime", "crime"],
  ];
  const partOf = {};
  PARTS.forEach(([k, , ids]) => ids.split(" ").forEach((id) => (partOf[id] = k)));
  let show = "all", busy = false;

  const arrange = () => {
    if (busy || sTitle.textContent !== "ACTIVITIES") return;
    const rows = [...sList.querySelectorAll(":scope > .row[data-act]")];
    if (!rows.length || !rows.some((r) => !r.dataset.part)) return;
    busy = true;
    if (!sList.querySelector(".bl-townbar")) show = "all";
    sList.querySelectorAll(".bl-townbar, .bl-part").forEach((e) => e.remove());
    /* rows that only exist in BiggerLife: [id, part, icon, name, text, when, what it does] */
    (BL.townRows || []).filter((x) => x[5]() && !rows.some((r) => r.dataset.act === x[0])).forEach(([id, , icon, name, sub, , go]) => {
      const r = BL.el("div", "row"), i = BL.el("img"), t = BL.el("div", "t");
      r.dataset.act = id;
      i.src = icon; i.alt = "";
      t.append(BL.el("b", "", BL.text(name)), BL.el("span", "", BL.text(sub)));
      r.append(i, t);
      r.onclick = (e) => { e.stopPropagation(); go(); };
      rows.push(r);
    });
    /* an old row goes when its bigger BiggerLife version is there */
    Object.entries(BL.townSwap || {}).forEach(([was, now]) => { const i = rows.findIndex((r) => (r.dataset.act || r.id) === was || r.id === was); if (i >= 0 && rows.some((r) => now.includes(r.dataset.act))) rows.splice(i, 1)[0].remove(); });
    const own = Object.fromEntries((BL.townRows || []).map((x) => [x[0], x[1]]));
    const end = document.getElementById("actSurrender");
    const put = (e) => (end ? end.before(e) : sList.append(e));
    rows.forEach((r) => (r.dataset.part = own[r.dataset.act] || partOf[r.dataset.act] || "more"));
    const groups = [...PARTS, ["more", "More"]].filter(([k]) => rows.some((r) => r.dataset.part === k));
    /* the game's "All" heading is empty now, unless an add-on put its own rows under it */
    const all = [...sList.querySelectorAll(":scope > .sec")].find((e) => e.textContent.trim() === "All");
    groups.forEach(([k, label]) => {
      const h = BL.el("div", "sec bl-part", BL.text(label));
      h.dataset.part = k;
      put(h);
      rows.filter((r) => r.dataset.part === k).forEach(put);
    });
    if (all && !(all.nextElementSibling && all.nextElementSibling.matches(".row:not([data-act])"))) all.remove();
    const bar = BL.el("div", "bl-townbar");
    const paint = () => {
      bar.querySelectorAll("button").forEach((b) => b.classList.toggle("on", b.dataset.show === show));
      [...sList.children].forEach((e) => { if (e !== bar) e.style.display = show === "all" || e.dataset.part === show ? "" : "none"; });
    };
    [["all", "All"], ...groups].forEach(([k, label]) => {
      const b = BL.el("button", "", BL.text(label));
      b.type = "button";
      b.dataset.show = k;
      b.onclick = () => { show = k; paint(); sList.scrollTop = 0; };
      bar.append(b);
    });
    sList.prepend(bar);
    paint();
    busy = false;
  };
  new MutationObserver(arrange).observe(sList, { childList: true });
})();
