/* BiggerLife love, part 1: a dating TV show, speed dating, a matchmaker, and enemies who might become lovers. Everyone is 18 or older. */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, S = BL && BL.social, R = BL && BL.romance, M = BL && BL.meet;
  if (!T || !BL.couple) return;
  const W = (BL.loveMeet = {}), { btn, roll, mix } = T;
  const many = (n, more) => { const a = []; for (let i = 0; a.length < n && i < 40; i++) { const p = T.make(more); if (!a.some((x) => x.name === p.name || x.obj.blWho === p.obj.blWho)) a.push(p); } return a; };
  const face = (p, cls) => npcFace(p.obj.look, p.g, p.age, moodOf(70), cls || "bl-mface");
  const free = () => T.free() && !R.old();

  /* ---------------- speed dating: five people, one minute each ---------------- */
  W.speed = () => {
    const five = many(5), into = five.map(() => 0), liked = new Set(); let i = 0; state.blSpeed = state.age; state.money -= localPrice(20); T.log("I went to a speed dating night.");
    const next = () => {
      if (i >= five.length) return pick();
      const p = five[i], w = M.who(p), cue = roll(["joke", "ask", "drink", "bold", "dance"]), body = T.page(`${BL.text("Table")} ${i + 1}/5`, null), v = T.stage(body, "cafe", [p], "smart");
      const time = BL.el("div", "bl-gtime"), fill = BL.el("i"), card = BL.el("div", "bl-schoolcard"), box = BL.el("div", "bl-schoolacts"); time.append(fill); card.append(BL.el("p", "", `"${BL.text(w.hello)}"`), BL.el("p", "bl-cue", BL.text(roll(M.CUES[cue]).split("{n}").join(p.obj.first))), box); body.append(time, card);
      let over = false; const t0 = performance.now(), end = (ok, line) => { if (over) return; over = true; clearInterval(timer); into[i] = ok ? 1 : 0; if (ok) { R.add(p, 14); p.obj.rel = T.cl(p.obj.rel + 12); T.hearts(v.el, 4); } v.people[0].act(ok ? "cheer" : "no", 1500); BL.sound("store-bell.mp3"); card.replaceChildren(BL.el("p", "", line), btn("Next table", "bl-go", () => { i++; next(); }, "next")); };
      const timer = setInterval(() => { if (!body.isConnected) return clearInterval(timer); const left = 1 - (performance.now() - t0) / 20000; fill.style.width = `${Math.max(0, left * 100)}%`; if (left <= 0) end(false, BL.text("DING. You were still thinking. They wave, kindly.")); }, 150);
      mix([cue, ...mix(["joke", "ask", "drink", "bold", "dance"].filter((x) => x !== cue)).slice(0, 2)]).forEach((k) => box.append(btn(M.WAYS[k][0], "", () => end(k === cue, k === cue ? `"${BL.text(w.hit[k])}"` : BL.text("\"Ha. Right,\" they say, and look at the clock.")), k === cue ? "way-right" : `way-${k}`)));
    };
    const pick = () => {
      const body = T.page(BL.text("Who would you like to see again?"), null), g = BL.el("div", "bl-picks people"); body.append(BL.el("p", "bl-hint", BL.text("Pick as many as you like. They're writing down names too.")));
      five.forEach((p, k) => { const b = btn("", "", () => { liked.has(k) ? liked.delete(k) : liked.add(k); b.classList.toggle("on", liked.has(k)); }, `like-${k}`); b.append(face(p), BL.el("span", "", p.obj.first), BL.el("small", "", `${p.age}, ${BL.text(p.obj.job)}`)); g.append(b); });
      body.append(g, btn("Hand in your card", "bl-go", () => { const got = [...liked].filter((k) => into[k] || Math.random() < 0.18); got.forEach((k) => { const p = five[k]; T.keepFriend(p); R.add(p, 12); BL.remember(p, "You met at speed dating"); }); const names = got.map((k) => five[k].obj.first); if (names.length) T.log(`I matched with ${names.join(" and ")} at speed dating.`); T.finish("The Envelope", names.length ? `${BL.text("It's a match with")} ${names.join(", ")}! ${BL.text("They're in People now, waiting for you to ask.")}` : BL.text("One line: \"Thank you for coming.\" The barman gives you a free cake. It's very good cake."), T.apply(names.length ? "hap+8" : "hap-2", null), T.close, names.length ? (b) => { const v = T.stage(b, "cafe", got.slice(0, 3).map((k) => five[k]), "smart"); T.hearts(v.el, 8); } : null); }, "handin"));
    };
    next();
  };

  /* ---------------- the show: win one person's heart, or choose from four ---------------- */
  const QS = [["\"What's the worst date you've ever been on?\"", [["Tell the true story", "honest"], ["\"This one, if I say something stupid\"", "tease"], ["\"I've forgotten them all since you walked in\"", "bold"], ["\"One where nobody listened. So: how are you?\"", "sweet"]]], ["\"You've got one day left on earth. What do we do?\"", [["\"Pancakes. All day. With you\"", "sweet"], ["\"Rob a bank. Then dinner\"", "bold"], ["\"I'd call my family. Then you\"", "honest"], ["\"Finish this TV show, apparently\"", "tease"]]], ["\"Why should I pick you?\"", [["\"Because I'll still be nice in ten years\"", "sweet"], ["\"Look at the other three\"", "tease"], ["\"I don't know yet. I'd like to find out\"", "honest"], ["\"Because you already have\"", "bold"]]]];
  W.show = () => T.play({ title: "LOVE LIVE", bg: "tvstudio", alone: true, wear: "smart", text: "Lights. A band. Eleven million people. \"So, darling,\" says the host. \"Are you choosing tonight, or fighting?\"", choices: [["Fight for someone's heart", "", "You get a number, a microphone and three rivals.", "hap+2"], ["Choose from four strangers", "", "You get a chair that spins.", "hap+2"]], pick: (i) => { setTimeout(() => (W.next = i), 0); state.blShow = state.age; } }, () => (W.next ? W.choose() : W.compete()));
  W.compete = () => {
    const star = T.make(), riv = many(3, { g: PG() }), out = []; let score = 0, i = 0; T.log("I went on a dating show on live TV.");
    const board = (body) => { const g = BL.el("div", "bl-rivals"); g.append(...riv.map((p, k) => { const e = BL.el("span", out.includes(k) ? "out" : ""); e.append(face(p), BL.el("b", "", p.obj.first)); return e; })); body.append(g); };
    const next = () => {
      if (i === 1) return T.game("dancing", "Round 2: the dance", (x) => { score += x >= 0.75 ? 2 : x >= 0.45 ? 1 : 0; vote(x >= 0.6 ? "The studio is on its feet." : "Somebody in row three covers their eyes."); });
      if (i >= 3) return final();
      const [q, opts] = QS[i === 0 ? 0 : 2], body = T.page(`${BL.text("Round")} ${i + 1}`, null), v = T.stage(body, "tvstudio", [star], "smart"); board(body); const card = BL.el("div", "bl-schoolcard"), box = BL.el("div", "bl-schoolacts"); card.append(BL.el("p", "", `${star.obj.first}: ${BL.text(q)}`), box);
      opts.forEach(([l, tone], k) => box.append(btn(l, "", () => { const n = R.fits(star, tone); score += n; R.add(star, n * 6); if (n) T.hearts(v.el, n * 4); v.people[0].act(n ? "cheer" : "no", 1200); vote(n === 2 ? `${star.obj.first} ${BL.text("laughs, looks down, looks up again. The audience goes OOOH.")}` : n ? BL.text("A smile. A real one. You can work with that.") : BL.text("\"Hm,\" and a very small nod. The host winces for you.")); }, `ans-${k}`))); body.append(card);
    };
    const vote = (line) => { const lost = score < [1, 2, 4][i]; i++; const left = riv.map((_, k) => k).filter((k) => !out.includes(k)); if (lost && Math.random() < 0.75) { T.log(`I was eliminated from the dating show in round ${i}.`); return T.finish("The Red Light", `${BL.text(line)} ${BL.text("Then your light goes red. The band plays something sad, and a bit too cheerful.")}`, T.apply("hap-3 performing+3", null), T.close, (b) => T.stage(b, "tvstudio", [star], "smart", "sad")); } if (left.length && i < 3) out.push(roll(left)); T.finish("The Lights", `${BL.text(line)} ${BL.text("One red light. It isn't yours.")}`, T.apply("hap+2 performing+2", null), next, (b) => { T.stage(b, "tvstudio", [star], "smart"); board(b); }); };
    const final = () => { const win = Math.random() < 0.25 + score / 9; T.play({ title: "The Final", bg: "tvstudio", wear: "smart", who: star, other: T.person(riv[[0, 1, 2].find((k) => !out.includes(k)) ?? 0].obj), text: win ? "{n} walks past {a}. Stops in front of you. \"I think I knew after the first question.\"" : "{n} looks at you for a long time. Then takes {a}'s hand. \"I'm sorry. You were wonderful.\"", choices: win ? [["\"Dinner? Without eleven million people?\"", "", "The studio explodes. There's confetti in your ears for a week.", "hap+15 rel+20 spk+18 fame+4"], ["Kiss their hand", "", "A small old lady in the front row faints happily.", "hap+14 rel+18 spk+20 fame+4"]] : [["Shake {a}'s hand and mean it", "", "You trend for two days. \"THE NICE ONE.\"", "hap+3 fame+5 tru+3"], ["Cry on live TV", "", "Eleven million people cry with you. Somebody sends soup.", "hap-3 fame+6"], ["Leave through the audience", "", "Someone in row nine slips you a phone number. It's a dentist. It's for your teeth.", "hap+4"]], pick: () => { if (win) { T.log(`I won the dating show, and ${star.name}.`); T.keepFriend(star); T.photo(star, "The night you won, live on TV", "tvstudio", "smart"); BL.remember(star, "You met on live TV"); } } }); };
    next();
  };
  W.choose = () => {
    const four = many(4), pts = four.map(() => 0), out = []; let i = 0; T.log("I had four strangers fighting over me on live TV.");
    const ANSW = { shy: ["\"I'm not good at this. I wrote it on my hand. It's smudged.\"", "\"Honestly? I nearly ran away in the corridor.\"", "\"Quiet. I get very quiet. And then I bake.\"", "\"I cry at adverts. There. Now you know.\""], confident: ["\"Easy. I'd make you laugh until your face hurts.\"", "\"You've been looking at me since I sat down. I counted.\"", "\"Bad day? I put on a red coat and win.\"", "\"I slam one door. Just one. Then I'm lovely.\""] }, said = new Set(), fresh = (l) => { const f = l.filter((x) => !said.has(x)), x = roll(f.length ? f : l); said.add(x); return x; };
    const next = () => {
      const left = four.map((_, k) => k).filter((k) => !out.includes(k)); if (left.length <= 1) return end(left[0]);
      const body = T.page(`${BL.text("Round")} ${i + 1}/3`, null); T.stage(body, "tvstudio", left.slice(0, 3).map((k) => four[k]), "smart"); body.append(BL.el("p", "bl-hint", BL.text(["You ask them all: \"What are you like on a bad day?\"", "They cook for you. One of them sets fire to a salad.", "Two left. \"Say one thing to me. The true one.\""][i]))); const box = BL.el("div", "bl-schoolacts");
      left.forEach((k) => { const p = four[k], conf = R.model(p).conf === "shy" ? "shy" : "confident", line = i === 1 ? fresh(["burned it, laughed, and ordered pizza.", "made soup. It tastes like somebody's home.", "cut it into a heart. It looks like a kidney.", "cried. Onions. Probably onions."]) : fresh(ANSW[conf]); const b = btn("", "bl-cand", () => { out.push(k); i++; next(); }, `send-${k}`); b.append(face(p), BL.el("b", "", `${p.obj.first}, ${p.age}`), BL.el("small", "", BL.text(line)), BL.el("i", "", BL.text("Send home"))); box.append(b); }); body.append(box);
    };
    const end = (k) => { const p = four[k], yes = Math.random() < 0.72; void pts; T.play({ title: "The Final", bg: "tvstudio", wear: "smart", who: p, text: yes ? "The doors open. {n} drops the flowers, picks up the flowers, drops them again. \"Yes. Whatever you're asking. Yes.\"" : "{n} takes the microphone. \"You're lovely. I came here to get my ex back. I think it worked. I'm so sorry.\"", choices: yes ? [["\"I haven't asked anything yet\"", "", "\"Then ASK,\" says {n}, and the band starts too early.", "hap+13 rel+20 spk+18 fame+4"], ["Pick up the flowers", "", "They're upside down. They're perfect.", "hap+12 rel+19 spk+18 fame+4"]] : [["\"Go. RUN,\" you say", "", "{n} runs. The studio cheers for both of you.", "hap+4 fame+6"], ["\"Can I keep the chair?\"", "", "You keep the chair. It's in your hallway. It spins.", "hap+7 fame+5"]], pick: () => { if (yes) { T.keepFriend(p); T.photo(p, "The night you chose them, live on TV", "tvstudio", "smart"); BL.remember(p, "You met on live TV"); T.log(`I chose ${p.name} on live TV.`); } } }); };
    next();
  };

  /* ---------------- the matchmaker ---------------- */
  W.matchmaker = () => {
    const fee = localPrice(350); state.blMatch = state.age; state.money -= fee; const want = {}; T.log("I paid a matchmaker.");
    const q = (title, text, opts, key, next) => T.play({ title: "The Matchmaker", bg: "evening", alone: true, text, choices: opts.map(([l, r]) => [l, "", r, ""]), pick: (i) => { want[key] = i; } }, next);
    q("", "An old woman, eleven cats, one notebook. \"Sit. What do you want? Don't say 'nice'. Everyone says nice.\"", [["Somebody steady", "\"Good. Boring is a compliment,\" she says, writing."], ["Somebody who makes me laugh", "\"Mm. You'll be poor and happy.\""], ["Somebody who sees through me", "She looks up for the first time. \"Brave,\" she says."]], "kind", () =>
      q("", "\"And what do YOU bring? Don't be modest. I hate modest.\"", [["I stay", "She underlines that twice."], ["I listen", "\"We'll see,\" she says, and talks for nine minutes. You listen."], ["I try. Even when I'm bad at it", "\"HA,\" she says, and pats your knee."]], "me", () => {
        const p = T.make({ ages: [Math.max(18, state.age - 5), state.age + 6] }); p.obj.rel = 58; R.add(p, 22); const m = R.model(p); m.style = want.kind === 0 ? "romantic" : m.style; m.conf = want.kind === 1 ? "confident" : m.conf; T.keepFriend(p); BL.remember(p, "The matchmaker introduced you");
        T.play({ title: "The Matchmaker", bg: "cafe", who: p, wear: "smart", photo: true, text: "A small table, two cups. {n} has clearly been told the same things about you. \"She says you're stubborn.\"", choices: [["\"She says you snore\"", "~tease.6", "\"She PROMISED not to tell!\"", "spk+12 rel+9 hap+6", "\"...I do snore,\" says {n}, worried.", "spk+6 rel+5"], ["\"She's right\"", "~honest.6", "\"Good,\" says {n}. \"So am I.\"", "tru+9 spk+9 hap+5", "It's a very quiet coffee. A nice one.", "rel+4"], ["Look at the window. She's out there, watching", "", "She waves. With a cat. You both wave back.", "hap+9 spk+8 rel+6"]], pick: () => T.log(`The matchmaker introduced me to ${p.name}.`) }); }));
  };

  /* enemies to lovers lives in love-tales.js */

  const rows = (BL.townRows ||= []), once = (k) => state[k] !== state.age;
  rows.push(["speeddate", "love", "act/love.png", "Speed Dating", "Five strangers, one minute each", () => free() && once("blSpeed") && state.money >= localPrice(20), () => { screen.classList.remove("open"); W.speed(); }]);
  rows.push(["loveshow", "love", "act/love.png", "Love Live", "A dating show on live TV", () => free() && state.age <= 60 && state.age - (state.blShow ?? -9) >= 3 && !T.partner(), () => { screen.classList.remove("open"); W.show(); }]);
  rows.push(["matchmaker", "love", "act/love.png", "The Matchmaker", "She has eleven cats and she's never wrong", () => T.free() && once("blMatch") && state.money >= localPrice(350), () => { screen.classList.remove("open"); W.matchmaker(); }]);
})();
