/* BiggerLife profile: tap someone's figure in the close-up to see who they are. The numbers are the game's own. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL || !BL.closeup || !BL.bonds) return;
  const S = BL.social, R = BL.romance;
  const P = (BL.profile = {});
  const roll = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const me = () => `${state.first} ${SURNAME}`;

  /* their love life: { text, taken, name }. taken is true when somebody other than you is waiting at home. */
  P.status = (p) => {
    const o = p.obj, free = (text) => ({ text, taken: false, name: "" });
    if (p.age < 18) return null;
    if (p.kind === "lover") return free(o.married ? `Married to ${me()}` : o.bride ? `Engaged to ${me()}` : `Dating ${me()}`);
    if (p.kind === "parent") {
      const step = state.family.find((f) => f.kind === "stepparent" && f.of === o.role && !f.dead), other = state.parents.find((x) => x !== o);
      if (step) return { text: `Married to ${step.first} ${step.last}`, taken: true, name: step.first };
      if (state.pm && state.pm.status === "divorced") return free("Divorced");
      if (other) return other.dead ? free("Widowed") : { text: `Married to ${other.first} ${other.last || SURNAME}`, taken: true, name: other.first };
    }
    if (p.kind === "ex" && !o.married) return free("Single");
    if (o.blSugar && o.blSugar.wed) return { text: "Married", taken: true, name: "" };
    const m = String(profileOf(o, p.age).marital || "Single");
    if (/^(Married|Engaged|Dating)/.test(m)) return { text: m, taken: true, name: (m.match(/ to (\S+)|Dating (\S+)/) || [])[1] || "" };
    return o.married || o.blTaken ? { text: "Married", taken: true, name: "" } : free(m);
  };
  P.stats = (p) => {
    const o = p.obj, f = profileOf(o, p.age);
    /* the same ranges the game rolls when it first needs them */
    o.happy ??= roll(30, 100); o.health ??= roll(40, 100); o.looks ??= roll(5, 100); o.smarts ??= roll(5, 100); o.crazy ??= roll(0, 100); o.willpower ??= roll(0, 100);
    return [["Looks", o.looks], ["Smarts", o.smarts], ["Happiness", o.happy], ["Health", o.health], ["Willpower", o.willpower], ["Generosity", f.gen], ["Religiousness", f.relig], ["Craziness", o.crazy]].map(([k, v]) => [k, Math.max(0, Math.min(100, Math.round(Number(v) || 0)))]);
  };
  P.facts = (p) => {
    const o = p.obj, f = profileOf(o, p.age), st = P.status(p), out = [];
    const job = p.post === "employee" ? `Works for you at ${p.biz.name || "your business"}` : p.kind === "work" && state.job ? `${o.role || (p.post === "boss" ? "Supervisor" : state.job.t)} at ${state.job.emp}` : f.job;
    if (st) out.push(["Relationship status", st.text]);
    if (job) out.push(["Job", job]);
    if (o.blNat && COUNTRIES[o.blNat]) out.push(["From", COUNTRIES[o.blNat][0]]);
    if (o.livesIn && COUNTRIES[o.livesIn]) out.push(["Lives in", COUNTRIES[o.livesIn][0]]);
    if (f.edu) out.push(["Education", f.edu]);
    if (p.age >= 13) out.push(["Money", usd(f.money || 0)]);
    if (state.age >= 5 && p.age >= 5) out.push(["Personality", BL.bonds.model(p).traits.map((t) => BL.text(t[0].toUpperCase() + t.slice(1))).join(", ")]);
    if (S && p.kind !== "new" && state.age >= 5) out.push(["Trusts you", `${Math.round(S.mind(p).trust)}%`]);
    if (R && S && S.romantic(p) && S.attracted(p)) out.push(["Between you", BL.text(R.stage(p) === 0 && p.kind !== "new" ? "Just Friends" : R.STAGES[R.stage(p)])]);
    return out;
  };
  const tone = (k, v) => { const good = k === "Craziness" ? 100 - v : v; return good >= 60 ? "#2f9e4a" : good >= 30 ? "#e39a22" : "#d2453c"; };

  P.open = () => {
    const p = BL.closeup.current(), card = document.querySelector("#blClose .bl-card");
    if (!p || !card) return;
    BL.closeup.ask("", [{ id: "back", label: "Back", cls: "", fn: () => BL.closeup.redraw() }]);
    const box = card.querySelector(".bl-notes, .bl-memlist"), wrap = BL.el("div", "bl-profbox");
    const list = BL.el("dl");
    P.facts(p).forEach(([k, v]) => list.append(BL.el("dt", "", BL.text(k)), BL.el("dd", "", BL.text(String(v)))));
    const bars = BL.el("div", "bl-statgrid");
    P.stats(p).forEach(([k, v]) => {
      const row = BL.el("div"), bar = BL.el("i"), fill = BL.el("u");
      row.dataset.stat = k;
      fill.style.width = `${Math.max(2, v)}%`;
      fill.style.background = tone(k, v);
      bar.append(fill);
      row.append(BL.el("b", "", BL.text(k)), BL.el("span", "", `${v}%`), bar);
      bars.append(row);
    });
    wrap.append(list, bars);
    box ? box.replaceWith(wrap) : card.querySelector(".bl-grid").before(wrap);
    card.dataset.tab = "profile";
    card.scrollTop = 0;
  };
  const root = document.getElementById("blClose");
  root.addEventListener("click", (e) => {
    if (!e.target.closest(".bl-stage .bl-fig:not(.bl-me), .bl-stage .bl-info")) return;
    root.querySelector(".bl-profbox") ? BL.closeup.redraw() : P.open();
  });
  /* a small sign that the figure can be tapped, also for keyboards */
  const open0 = BL.closeup.open;
  BL.closeup.open = (p, from) => {
    open0(p, from);
    const b = BL.el("button", "bl-info", "i");
    b.type = "button";
    b.setAttribute("aria-label", BL.text("See their stats"));
    root.querySelector(".bl-stage").append(b);
  };
})();
