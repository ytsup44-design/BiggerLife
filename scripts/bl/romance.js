/* BiggerLife romance: seven stages from strangers to married, a spark that lives on attention and new things,
   and a taste of their own for everyone. Kept on the person as obj.blLove. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social;
  if (!S) return;
  const R = (BL.romance = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  R.old = () => typeof isOldEra === "function" && isOldEra();
  R.STAGES = ["Strangers", "Spark", "Dating", "Exclusive", "Living Together", "Engaged", "Married"];

  /* the 1200 lines: each person's voice picks the pool, and no line returns before its pool is used up */
  const LINES = () => window.BL_LOVE_LINES || {};
  const MODERN = /phone|text|playlist|\bcar\b|film|movie|\bapp\b|email|wi-?fi|elevator|\blift\b|photo|video|screen|microwave|fridge|taxi|\bbus\b|\btv\b|telly|radio|laptop|printer|alarm|battery|online|internet|record player|speaker|t-shirt|electric|office|meeting|spreadsheet|gps|sat ?nav|gym/i;
  R.pick = (key, list) => {
    let all = list || LINES()[key] || [];
    if (R.old() && !/^old\.|\.old$/.test(key)) all = all.filter((l) => !MODERN.test(typeof l === "string" ? l : l.you + l.shy + l.bold));
    if (!all.length) return "";
    const book = (state.blSaid ||= {});
    let used = (book[key] ||= []);
    let free = all.map((_, i) => i).filter((i) => !used.includes(i));
    if (!free.length) { book[key] = used = used.slice(-1); free = all.map((_, i) => i).filter((i) => !used.includes(i)); if (!free.length) free = [0]; }
    const i = free[Math.floor(Math.random() * free.length)];
    used.push(i);
    return all[i];
  };
  R.fill = (text, p) => String(text).split("{them}").join(p.obj.first).split("{n}").join(p.obj.first).split("{you}").join(state.first || "you");

  const TASTE = { place: ["home", "theirs", "suite", "cabin", "beachhouse"], touch: ["candles", "music", "flowers", "talk", "toast"], outfit: ["casual", "dressy", "cozy"], date: ["classic", "active", "luxury"] };
  R.NAMES = { home: "nights at your place", theirs: "nights at their place", suite: "nice hotels", cabin: "cabins", beachhouse: "the beach", candles: "candles", music: "their favorite song", flowers: "flowers", talk: "long talks", toast: "a good toast", casual: "you in casual clothes", dressy: "you dressed up", cozy: "you in cozy clothes", classic: "classic dates", active: "active dates", luxury: "fancy dates" };
  R.model = (p) => {
    const o = p.obj;
    if (!o.blLove) {
      const seed = BL.bonds.model(p).seed;
      const like = {};
      Object.keys(TASTE).forEach((k, i) => (like[k] = TASTE[k][(seed >>> (i * 4 + 2)) % TASTE[k].length]));
      const known = p.kind === "lover" || o.wasMarried;
      o.blLove = { v: 1, spark: known ? 45 + ((seed >>> 7) % 25) : 8, agree: null, home: false, conf: seed % 2 ? "confident" : "shy", style: (seed >>> 1) % 2 ? "romantic" : "casual", like, known: [], tried: [] };
    }
    return o.blLove;
  };
  R.stage = (p) => {
    const o = p.obj, m = R.model(p);
    if (o.married && p.kind === "lover") return 6;
    if (o.bride && p.kind === "lover") return 5;
    if (p.kind === "lover") return m.home ? 4 : m.agree === "exclusive" ? 3 : 2;
    return o.blNights || m.kissed || m.spark >= 25 ? 1 : 0;
  };
  R.add = (p, n) => { const m = R.model(p); m.spark = cl(m.spark + n); return m.spark; };
  /* something you two never did before is worth much more than the hundredth time */
  R.tried = (p, what) => {
    const m = R.model(p), first = !m.tried.includes(what);
    if (first) m.tried.push(what);
    R.add(p, first ? 8 : 2);
    return first;
  };
  R.learn = (p, what) => {
    const m = R.model(p);
    if (!Object.values(m.like).includes(what)) return false;
    if (!m.known.includes(what)) m.known.push(what);
    return true;
  };
  R.after = (p, id, ok) => {
    if (!S.romantic(p) || !(S.attracted(p))) return;
    if (id === "kiss" && ok) R.model(p).kissed = true;
    if (["argue", "silent"].includes(id)) R.add(p, ok ? 2 : -10);
    else if (["hands", "hug", "kiss", "dance", "note", "cook", "photo", "deep"].includes(id)) ok ? R.tried(p, id) : R.add(p, -2);
    else if (id === "apologize" && ok) R.add(p, 8);
  };
  /* who a tone suits: gentle words for shy or romantic people, cheek for confident or casual ones */
  R.fits = (p, tone) => {
    const m = R.model(p);
    const n = (m.conf === "shy" ? ["sweet", "honest"] : ["tease", "bold"]).includes(tone) + (m.style === "romantic" ? ["sweet", "bold"] : ["tease", "honest"]).includes(tone);
    return n;
  };
  R.reply = (p, topic, ask) => {
    const src = (LINES().replies || {})[topic];
    if (!src) return null;
    const m = R.model(p);
    return { ask: ask || "What do you say?", reply: ["sweet", "tease", "honest", "bold"].map((tone) => {
      const e = R.pick(`reply.${topic}.${tone}`, src[tone]);
      if (!e) return null;
      const n = R.fits(p, tone);
      return { label: R.fill(e.you, p), tone, run: () => {
        R.add(p, n === 2 ? 5 : n === 1 ? 2 : -1);
        p.obj.rel = cl((Number(p.obj.rel) || 0) + (n ? 1 : 0));
        if (tone === "honest") S.mind(p).trust = cl(S.mind(p).trust + 2);
      }, then: { who: 1, say: R.fill(m.conf === "shy" ? e.shy : e.bold, p), act: n ? (m.conf === "shy" ? "shy" : "cheer") : "nod", face: n === 2 ? (m.conf === "shy" ? "blush" : "laugh") : "" } };
    }).filter(Boolean) };
  };

  /* ---- who lives with you ---- */
  R.atHome = () => {
    if (BL.confined() || state.age < 18) return null;
    return BL.people.list().find((p) => p.kind === "lover" && S.romantic(p) && !(p.obj.jail && p.obj.jail.until > state.age) && !(p.obj.livesIn && p.obj.livesIn !== state.country) && R.stage(p) >= 4 && (p.obj.married || R.model(p).home)) || null;
  };

  /* ---- the talk ---- */
  const talk = (p) => {
    const m = R.model(p), o = p.obj;
    if (m.talked === state.age) return BL.closeup.reply({ ok: false, line: "We talked about this. Give it some time.", act: "nod" });
    const say2 = (ok, line, act, face) => { renderStats(); BL.closeup.reply({ ok, line, act, face, mood: ok ? "happy" : "sad" }); };
    const odds = (base) => base + (o.rel - 50) / 110 + (m.spark - 40) / 220 + (S.mind(p).trust - 50) / 260 - S.mind(p).resentment / 150;
    const asked = (base, good, bad) => () => { m.talked = state.age; Math.random() < odds(base) ? good() : (R.add(p, -3), bad()); };
    const options = [];
    if (!o.married && !o.bride && m.agree !== "exclusive") options.push({ id: "exclusive", label: "Only you and me", cls: "pink", fn: asked(m.style === "romantic" ? 0.75 : 0.5, () => { m.agree = "exclusive"; R.add(p, 10); BL.remember(p, "You promised it's only the two of you"); say(`${esc(p.name)} and I are exclusive now.`); say2(true, m.conf === "shy" ? "I was too scared to ask. Yes. Only you." : "Took you long enough. Yes.", "jump", "blush"); }, () => say2(false, "I like this. I'm not ready to name it.", "no")) });
    if (m.agree !== "open") options.push({ id: "open", label: "Keep things open", cls: "", fn: asked(m.style === "casual" ? 0.45 : 0.12, () => { m.agree = "open"; BL.remember(p, "You agreed to keep things open"); say(`${esc(p.name)} and I agreed to keep things open.`); say2(true, "Okay. But we tell each other the truth.", "nod"); }, () => { R.add(p, -8); say2(false, "I don't want to share you. That's my answer.", "no"); }) });
    if (!m.home && !o.married) options.push({ id: "movein", label: "Move in together", cls: "pink", fn: asked(R.stage(p) >= 3 ? 0.55 : 0.2, () => { m.home = true; R.add(p, 10); BL.remember(p, "You moved in together"); say(`${esc(p.name)} moved in with me.`); fx({ Happiness: 5 }, ""); say2(true, "I'm bringing my plants. All nineteen of them.", "jump", "laugh"); }, () => say2(false, "I'd miss my own front door. Not yet.", "no")) });
    options.push({ id: "back", label: "Back", cls: "", fn: () => BL.closeup.redraw() });
    BL.closeup.ask("What are we?", options);
  };
  BL.closeup.extend((p, tab) => (tab === "love" && p.kind === "lover" && S.romantic(p) ? [{ id: "us", label: "What Are We?", cls: "pink", fn: () => talk(p) }] : []));

  BL.closeup.decorate((p) => {
    if (!S.romantic(p) || !S.attracted(p) || (p.kind === "work" && R.stage(p) === 0)) return null;
    const at = R.stage(p), m = R.model(p), box = BL.el("div");
    const path = BL.el("div", "bl-path");
    path.setAttribute("aria-label", BL.text(R.STAGES[at]));
    R.STAGES.forEach((_, i) => path.append(BL.el("i", `${i <= at ? "on" : ""} ${i === at ? "now" : ""}`, "♥")));
    const spark = BL.el("div", "bl-spark");
    spark.append(BL.el("span", "", BL.text(at === 0 && p.kind !== "new" ? "Just Friends" : R.STAGES[at]) + (m.agree === "open" && at < 5 ? ` · ${BL.text("Open")}` : "")), BL.el("u"));
    spark.style.setProperty("--sp", `${Math.round(m.spark)}%`);
    spark.title = BL.text("Spark");
    box.append(path, spark);
    if (m.known.length) box.append(BL.el("p", "bl-likes", `${BL.text("Loves")} ${m.known.map((k) => BL.text(R.NAMES[k])).join(", ")}`));
    return box;
  });

  /* ---- a year without attention costs warmth ---- */
  let lastAge = null, life = null;
  const yearly = () => {
    if (!state.lifeId || state.dead) return;
    const aged = life === state.lifeId && state.age === lastAge + 1;
    lastAge = state.age; life = state.lifeId;
    if (!aged) return;
    BL.people.list().filter((p) => S.romantic(p) && p.obj.blLove).forEach((p) => {
      const seen = Math.max(p.obj.seenAt ?? -1, p.obj.lovedAt ?? -1);
      R.add(p, seen >= state.age - 1 ? -3 : p.kind === "lover" ? -14 : -6);
    });
  };
  const soon = BL.later(yearly);
  new MutationObserver(soon).observe(document.getElementById("log"), { childList: true });
  /* the stats are redrawn when a saved life loads, so its first birthday counts too */
  new MutationObserver(soon).observe(document.getElementById("stats"), { childList: true });
  yearly();
})();
