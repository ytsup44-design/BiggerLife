/* BiggerLife flirting: three rounds of back and forth. You read their face and choose; their character, how close you are,
   your Looks and your Smarts decide how it lands. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social, R = BL && BL.romance;
  if (!S || !R) return;
  const F = (BL.flirt = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  /* way: [button, which stat helps, which tone it has, lines] */
  const W = (F.WAYS = {
    compliment: ["Compliment", "Smarts", "sweet", ["Your laugh should come with a warning.", "You make that coat look expensive.", "You're the only person I listen to properly.", "I like how your nose moves when you're annoyed.", "You walked in and I forgot my own story.", "Nobody explains things the way you do.", "You have very kind eyes. It's a problem for me.", "That color was invented for you.", "You're clever. It's extremely distracting.", "I like who I am when you're around."]],
    tease: ["Tease", "Smarts", "tease", ["You again? I was having such a calm day.", "You're blushing. I'm writing the date down.", "Admit it. You practiced that hair flip.", "You're terrible at pretending not to look.", "I'd say you're trouble, but you'd enjoy it.", "Is that your serious face? It's adorable.", "You owe me a dance. I keep records.", "Careful, people will think you like me.", "You just laughed at my worst joke. I win.", "Are you following me, or am I just lucky?"]],
    pickup: ["Pick-up Line", "Looks", "bold", ["I lost my way. Can I go home with your smile?", "Are you a library? I can't stop checking you out.", "If we were vegetables, we'd be a cute pear. Wait.", "Do you believe in love at first sight, or should I walk by again?", "I'd offer you a drink, but I'm already dizzy.", "I'm no photographer, but I can picture us.", "You must be tired. You've been in my head all day.", "My friends bet I couldn't talk to you. Want half?", "I was going to be mysterious. Then you smiled.", "I had a line ready. It left when you arrived."]],
    wink: ["Wink", "Looks", "bold", ["You wink. It nearly works.", "You wink and hold it half a second too long."], "wave"],
    collar: ["Fix Their Collar", "Looks", "sweet", ["You straighten their collar and don't step back.", "You brush a bit of lint off their shoulder. There was no lint."], "lean"],
    jacket: ["Lend Your Jacket", "Smarts", "sweet", ["You put your jacket around their shoulders.", "You hand over your jacket and pretend you aren't cold."], "nod"],
    hair: ["Play With Their Hair", "Looks", "sweet", ["You tuck a strand of hair behind their ear.", "You twist a lock of their hair around your finger.", "You run your fingers slowly through their hair."], "hands", 1],
    massage: ["Shoulder Massage", "Smarts", "honest", ["You rub their shoulders. Something clicks. They sigh.", "You work out a knot the size of a walnut."], "hug", 1],
    whisper: ["Whisper Something", "Looks", "bold", ["You lean in and whisper something only for them.", "You whisper a secret. It's mostly about their perfume."], "hug", 1],
    hand: ["Brush Their Hand", "Looks", "honest", ["Your fingers touch. Neither of you moves away.", "You trace a tiny circle on the back of their hand."], "hands", 1],
    head: ["Rest on Their Shoulder", "Smarts", "honest", ["You lean your head on their shoulder and stay.", "You rest your head on their shoulder. They sit very still."], "hug", 1],
    feet: ["Nudge Their Foot", "Looks", "tease", ["You nudge their foot under the table. They nudge back.", "Under the table, a very small war begins."], "play", 1],
  });
  const SAY = {
    good: { shy: ["Oh. Um. Hi. Wow.", "Stop it. No, don't stop.", "I'm not blushing. It's warm in here.", "You can't just say things like that!", "I had an answer. It ran away.", "My ears are red, aren't they?", "I'm going to think about that all week.", "Say it again? For no reason."], confident: ["Oh, is that how we're playing it?", "Careful. I flirt back.", "Is that your best? I'm still standing.", "Keep going. I'm keeping score.", "Cute. My turn next.", "You're lucky you're funny.", "Bold. I like bold.", "Step closer and say that."] },
    fine: { shy: ["Heh. Okay.", "That was sweet. I think.", "You're silly."], confident: ["Mm. Not bad.", "I've heard worse.", "Points for trying."] },
    laugh: ["Ha! Sorry. Sorry! Do it again?", "Oh no. Did you practice that?", "I'm laughing with you. Mostly.", "That was awful. I loved it."],
    silence: ["...", "...So. How about that weather.", "...Okay then."],
  };
  F.can = (p) => S.romantic(p) && S.attracted(p) && !BL.confined() && !(p.obj.jail && p.obj.jail.until > state.age);
  const close = (p) => p.kind === "lover" || R.stage(p) >= 1 || (p.kind !== "work" && p.obj.rel >= 45);
  F.ways = (p) => Object.keys(W).filter((k) => !W[k][5] || (close(p) && (p.kind !== "work" || p.obj.intimate)));
  F.chance = (p, way, score) => {
    const w = W[way], rel = Number(p.obj.rel) || 0, stat = state.stats[w[1]] || 50;
    return Math.max(0.06, Math.min(0.96, 0.32 + R.fits(p, w[2]) * 0.16 + (rel - 50) / 170 + (stat - 50) / 220 + (R.model(p).spark - 30) / 300 + score * 0.04 - S.mind(p).resentment / 140 - (p.kind === "work" ? 0.1 : 0)));
  };
  /* one exchange */
  F.play = (p, way, score = 0) => {
    const c = F.chance(p, way, score), x = Math.random(), m = R.model(p);
    const k = x < c ? "good" : x < c + (1 - c) * 0.35 ? "fine" : Math.random() < 0.6 ? "laugh" : "silence";
    const them = k === "good" || k === "fine" ? R.pick(`flirt.${k}.${m.conf}`, SAY[k][m.conf]) : R.pick(`flirt.${k}`, SAY[k]);
    return { k, you: R.pick(`flirt.way.${way}`, W[way][3]), them, points: { good: 2, fine: 1, laugh: 0, silence: -1 }[k] };
  };
  F.finish = (p, score) => {
    const o = p.obj, m = R.model(p), used = o.blFlirt && o.blFlirt.age === state.age ? o.blFlirt.n : 0;
    o.blFlirt = { age: state.age, n: used + 1 };
    const rich = used < 3;
    if (score >= 4) { if (rich) { o.rel = cl(o.rel + 5 - used); R.add(p, 9 - used * 2); fx({ Happiness: 3 }, ""); } BL.remember(p, "You couldn't stop flirting"); if (!used) say(`I flirted with ${esc(p.name)}.`); }
    else if (score >= 2) { if (rich) { o.rel = cl(o.rel + 2); R.add(p, 3); } }
    else if (score < 0) { o.rel = cl(o.rel - 2); R.add(p, -2); }
    renderStats();
    /* someone notices */
    const jealous = score >= 4 && p.kind !== "lover" ? S.betrayed(p) : null;
    if (jealous) {
      const who = { kind: "lover", obj: jealous, name: `${jealous.first} ${jealous.last}`, age: loverAge(jealous) };
      if (Math.random() < 0.08 + S.mind(who).jealousy / 400) {
        jealous.rel = cl(jealous.rel - 6);
        S.mind(who).resentment = cl(S.mind(who).resentment + 8);
        BL.remember(who, `They saw you flirt with ${p.name}`);
        queuePopup(() => notice(BL.text("Jealous"), esc(`${jealous.first} saw you with ${p.obj.first}. "You two looked cozy."`), null, true));
      }
    }
    if (p.kind === "work" && !o.blOpenAtWork) S.gossip(p, 0.12);
    const hot = score >= 5;
    if (hot && ["friend", "work", "new", "ex"].includes(p.kind) && !state.lovers.length && o.rel >= 55 && Math.random() < 0.45) return "askout";
    if (hot && close(p) && Math.random() < 0.4) return "kiss";
    return score >= 4 ? "great" : score >= 2 ? "nice" : score >= 0 ? "meh" : "bad";
  };
  const END = { great: ["I should go. I don't want to. But I should.", "Same time tomorrow?", "You're dangerous, you know that?"], nice: ["You're fun.", "This was nice. We should do it again."], meh: ["Well. That happened.", "You're sweet. A bit odd, but sweet."], bad: ["I think I'll go stand over there.", "Let's try being normal for a while."] };

  F.open = (p) => {
    let score = 0, round = 0, offered = [];
    const show = () => {
      const ways = F.ways(p), pool = ways.filter((k) => !offered.includes(k));
      const set = [];
      /* the first round shows everything; later rounds a changing handful */
      if (!round) set.push(...ways);
      else while (set.length < 4 && pool.length) set.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
      BL.closeup.ask(round ? "Your move." : "How do you flirt?", [...set.map((k) => ({ id: `flirt-${k}`, label: W[k][0], cls: "pink", half: true, fn: () => turn(k) })), { id: "back", label: round ? "Leave it there" : "Back", cls: "", fn: () => (round ? end() : BL.closeup.redraw()) }]);
    };
    const turn = (k) => {
      const r = F.play(p, k, score), m = R.model(p);
      score += r.points;
      round++;
      offered = [...offered, k].slice(-5);
      const act = W[k][4], duo = r.k === "good" && ["hands", "hug", "play"].includes(act) ? act : "";
      BL.closeup.reply({ ok: r.points > 0, line: r.them, duo, act: r.k === "good" ? (m.conf === "shy" ? "shy" : "cheer") : r.k === "silence" ? "no" : "nod", face: r.k === "good" ? (m.conf === "shy" ? "blush" : "laugh") : r.k === "laugh" ? "laugh" : "", mood: r.k === "silence" ? "" : "happy" });
      if (round >= 3) return void setTimeout(() => BL.closeup.current() && BL.closeup.current().obj === p.obj && end(), 1500);
      show();
      const note = document.querySelector("#blClose .bl-notes, #blClose .bl-memlist");
      note && note.replaceChildren(BL.el("p", "bl-you", R.fill(r.you, p)), BL.el("p", "", BL.text(round === 2 ? "One more. Make it count." : "Your move.")));
    };
    const end = () => {
      const now = BL.people.find(p.obj) || p, how = F.finish(now, score);
      if (how === "kiss") { R.model(now).kissed = true; S.cheat(now); BL.remember(now, "A sudden kiss"); R.add(now, 8); now.obj.rel = cl(now.obj.rel + 4); return BL.closeup.reply({ ok: true, line: "...I couldn't wait any longer.", duo: "kiss", face: "blush", mood: "happy" }); }
      if (how === "askout") {
        BL.closeup.reply({ ok: true, line: "Okay, I'll just say it. Go out with me?", act: "shy", face: "blush", mood: "happy" });
        return BL.closeup.ask(`${now.obj.first} asks you out!`, [
          { id: "yes", label: "Yes!", cls: "pink", fn: () => { const o = now.obj; o.ageOffset ??= now.age - state.age; const i = state.friends.indexOf(o); if (i >= 0) state.friends.splice(i, 1); const e = state.exes.indexOf(o); if (e >= 0) { state.exes.splice(e, 1); delete o.exAt; o.married = o.bride = false; } o.rel = Math.max(65, o.rel); o.since = state.age; addLover(o); say(`${esc(now.name)} asked me out, and I said yes!`); const l = BL.people.list().find((x) => x.obj === o); if (l) BL.closeup.open(l); else BL.closeup.close(); } },
          { id: "no", label: "I like us as we are", cls: "", fn: () => { now.obj.rel = cl(now.obj.rel - 3); BL.closeup.reply({ ok: true, line: "Okay. Glad I asked, though.", act: "nod" }); } }]);
      }
      BL.closeup.reply({ ok: score >= 2, line: R.pick(`flirt.end.${how}`, END[how]), act: score >= 4 ? "wave" : "nod", face: score >= 4 ? "blush" : "", mood: score < 0 ? "" : "happy" });
    };
    show();
  };
  BL.closeup.extend((p, tab) => (tab === "love" && F.can(p) ? [{ id: "flirt", label: "Flirt", cls: "pink", fn: () => F.open(p) }] : []));
})();
