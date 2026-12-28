/* BiggerLife flirting: set the tone (tender, flirty, bold, too much), choose what you do, three rounds of back and forth. You read their face and choose; their character, how close you are,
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
    hair: ["Play With Their Hair", "Looks", "sweet", ["You tuck a strand of hair behind their ear.", "You twist a lock of their hair around your finger.", "You run your fingers slowly through their hair."], "hair", 1],
    massage: ["Shoulder Massage", "Smarts", "honest", ["You rub their shoulders. Something clicks. They sigh.", "You work out a knot the size of a walnut."], "hug", 1],
    whisper: ["Whisper Something", "Looks", "bold", ["You lean in and whisper something only for them.", "You whisper a secret. It's mostly about their perfume."], "hug", 1],
    hand: ["Brush Their Hand", "Looks", "honest", ["Your fingers touch. Neither of you moves away.", "You trace a tiny circle on the back of their hand."], "hands", 1],
    head: ["Rest on Their Shoulder", "Smarts", "honest", ["You lean your head on their shoulder and stay.", "You rest your head on their shoulder. They sit very still."], "hug", 1],
    feet: ["Nudge Their Foot", "Looks", "tease", ["You nudge their foot under the table. They nudge back.", "Under the table, a very small war begins."], "play", 1],
    cuddle: ["Cuddle Up", "Smarts", "sweet", ["You pull them in under your arm. They fit.", "You wrap both arms around them and don't let go.", "You cuddle up until you can't tell whose elbow is whose."], "cuddle", 1],
    forehead: ["Kiss Their Forehead", "Smarts", "sweet", ["You kiss their forehead and stay there a second.", "A small kiss, right between the eyebrows."], "kiss", 1],
    cheek: ["Touch Their Cheek", "Looks", "honest", ["You hold their cheek in your hand. They lean into it.", "Your thumb brushes their cheek. It goes very quiet."], "hair", 1],
    eyes: ["Look Into Their Eyes", "Looks", "honest", ["You look at them and forget to look away.", "You count the colors in their eyes. There are three."], "nod"],
    tickle: ["Tickle Them", "Smarts", "tease", ["You find the one spot. They shriek.", "A tickle fight. You're losing. You started it."], "play", 1],
    steal: ["Steal Their Hat", "Smarts", "tease", ["You put their hat on your own head. It suits you.", "You steal something of theirs and hold it just out of reach."], "play"],
    lip: ["Bite Your Lip", "Looks", "tease", ["You bite your lip and look at theirs.", "You look at their mouth. They notice."], "shy"],
    wall: ["Push Them Against the Wall", "Looks", "bold", ["You back them against the wall, one hand beside their head. Then you wait.", "Their back meets the wall. You stop, close enough to feel them breathe."], "wall", 1],
    waist: ["Pull Them Close by the Waist", "Looks", "bold", ["You hook a finger in their belt and pull them one step closer.", "Your hands find their waist. The space between you is gone."], "hug", 1],
    neck: ["Kiss Their Neck", "Looks", "bold", ["You kiss their neck, slowly. They forget what they were saying.", "One kiss, just below the ear."], "kiss", 1],
    lap: ["Sit in Their Lap", "Looks", "bold", ["You sit down in their lap as if it's your chair.", "There are six free seats. You choose their lap."], "cuddle", 1],
    dip: ["Dip Them Like in a Film", "Smarts", "bold", ["You spin them once and dip them. Somebody claps.", "You lean them all the way back. Their hair touches the floor."], "dance", 1],
    serenade: ["Sing to Them, Loudly", "Smarts", "much", ["You sing. With gestures. There's a key change.", "You hit a note only dogs understand, on one knee."], "jump"],
    poem: ["Recite a Terrible Poem", "Smarts", "much", ["\"Your eyes are like soup. Warm. Brown. There's bits in.\"", "\"Roses are red. I forgot how it goes. Please like me.\""], "talk"],
    shirt: ["Rip Your Shirt Open", "Looks", "much", ["You rip your shirt open. The buttons go everywhere. One hits a lamp.", "You try to rip your shirt open. It's very well made. You're stuck."], "jump"],
    faint: ["Faint From Their Beauty", "Smarts", "much", ["You put a hand on your brow and collapse on the sofa.", "You faint dramatically. You open one eye to check they saw."], "lean"],
    wedding: ["Plan Your Wedding Out Loud", "Smarts", "much", ["\"Two hundred guests. Doves. You arrive by horse. I arrive by bigger horse.\"", "\"I've named our children. All five. One is called Steve.\""], "talk"],
    carry: ["Sweep Them Off Their Feet", "Looks", "much", ["You lift them into your arms and carry them exactly four steps.", "You sweep them off their feet. Your back makes a sound."], "cuddle", 1],
    rose: ["Dance With a Rose in Your Teeth", "Looks", "much", ["It's a real rose. It has real thorns. You carry on.", "You tango alone, rose in your teeth, never breaking eye contact."], "jump"],
  });
  /* first the tone, then what you do */
  const T = (F.TONES = {
    tender: ["Tender", "Soft and sweet", "compliment hair cuddle hand head massage forehead cheek eyes jacket collar"],
    flirty: ["Flirty", "Playful, a bit cheeky", "tease wink feet tickle steal lip pickup"],
    bold: ["Bold", "Sure of yourself", "wall waist neck whisper lap dip"],
    much: ["Too Much", "Way over the top", "serenade poem shirt faint wedding carry rose"],
  });
  const SAY = {
    stop: ["Hey. Slow down a little.", "Whoa. A bit of space, please.", "Not so close. Talk to me first."],
    much: ["Everyone is looking at us. EVERYONE.", "I can't breathe. Do it again. No, don't. Do.", "You're ridiculous. Stay exactly like this.", "I have never been so embarrassed or so happy.", "Get up! Get UP! ...Okay, one more.", "I'm telling our grandchildren. And a doctor."],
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
    return Math.max(0.06, Math.min(0.96, 0.32 + (w[2] === "much" ? (R.model(p).style === "casual" ? 0.2 : 0.04) : R.fits(p, w[2]) * 0.16) + (rel - 50) / 170 + (stat - 50) / 220 + (R.model(p).spark - 30) / 300 + score * 0.04 - S.mind(p).resentment / 140 - (p.kind === "work" ? (w[2] === "much" ? 0.2 : 0.1) : 0) - (T.bold[2].split(" ").includes(way) && p.kind !== "lover" && !p.obj.intimate ? 0.08 : 0)));
  };
  /* one exchange */
  F.play = (p, way, score = 0) => {
    const c = F.chance(p, way, score), x = Math.random(), m = R.model(p);
    const k = x < c ? "good" : x < c + (1 - c) * 0.35 ? "fine" : Math.random() < 0.6 ? "laugh" : "silence";
    /* a touch they don't want is a no, and it stays a no */
    if (W[way][5] && k === "silence") return { k, stop: true, you: R.pick(`flirt.way.${way}`, W[way][3]), them: R.pick("flirt.stop", SAY.stop), points: -1 };
    if (W[way][2] === "much" && k !== "silence") return { k, you: R.pick(`flirt.way.${way}`, W[way][3]), them: R.pick("flirt.much", SAY.much), points: { good: 2, fine: 1, laugh: 1 }[k] };
    const own = k === "good" && BL.voices ? BL.voices.flirt(p) : "", them = own || (k === "good" || k === "fine") ? own || R.pick(`flirt.${k}.${m.conf}`, SAY[k][m.conf]) : R.pick(`flirt.${k}`, SAY[k]);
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
    let score = 0, round = 0, tone = "", stop = false;
    const used = [];
    const say2 = (you, next) => { const note = document.querySelector("#blClose .bl-notes, #blClose .bl-memlist"); note && note.replaceChildren(BL.el("p", "bl-you", R.fill(you, p)), BL.el("p", "", BL.text(next))); };
    const moves = (t) => T[t][2].split(" ").filter((k) => F.ways(p).includes(k) && !used.includes(k) && !(stop && W[k][5]));
    const show = () => {
      tone = "";
      BL.closeup.ask(round ? "Your move. What's the mood?" : "How do you flirt?", [
        ...Object.keys(T).filter((t) => moves(t).length).map((t) => ({ id: `tone-${t}`, label: `${BL.text(T[t][0])}: ${BL.text(T[t][1])}`, cls: `pink tone-${t}`, fn: () => pickMove(t) })),
        { id: "back", label: round ? "Leave it there" : "Back", cls: "", fn: () => (round ? end() : BL.closeup.redraw()) }]);
    };
    const pickMove = (t) => {
      tone = t;
      BL.closeup.ask(`${T[t][0]}. What do you do?`, [...moves(t).map((k) => ({ id: `flirt-${k}`, label: W[k][0], cls: `pink tone-${t}`, half: true, fn: () => turn(k) })), { id: "tone", label: "Change the mood", cls: "", fn: show }]);
    };
    const turn = (k) => {
      const r = F.play(p, k, score), m = R.model(p);
      score += r.points;
      round++;
      used.push(k);
      if (r.stop) stop = true;
      const act = W[k][4], duo = r.k === "good" && ["hands", "hug", "play", "cuddle", "wall", "hair", "kiss", "dance"].includes(act) ? act : "";
      BL.closeup.reply({ ok: r.points > 0, line: r.them, duo, act: r.k === "good" ? (m.conf === "shy" ? "shy" : "cheer") : r.k === "silence" ? "no" : "nod", face: r.k === "good" ? (m.conf === "shy" ? "blush" : "laugh") : r.k === "laugh" ? "laugh" : "", mood: r.k === "silence" ? "" : "happy" });
      if (round >= 3) { BL.closeup.ask("", []); say2(r.you, ""); return void setTimeout(() => BL.closeup.current() && BL.closeup.current().obj === p.obj && end(), 2200); }
      moves(tone).length && !r.stop ? pickMove(tone) : show();
      say2(r.you, r.stop ? "They need some space. No touching for now." : round === 2 ? "One more. Make it count." : "Your move.");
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
