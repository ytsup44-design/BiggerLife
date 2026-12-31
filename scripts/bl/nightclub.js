/* BiggerLife: four people to meet in the nightclub, each their own way. Grown-ups only, filthy-mouthed, never graphic. Test link only (?newlook=1). */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story; if (!T || !BL.town || sessionStorage.getItem("blNewLook") !== "1") return;
  const N = (BL.nightclub = {}), P = Math.random;
  const stranger = (lo, hi) => T.make({ ages: [lo, hi] });
  const free = () => !T.partner();
  const together = (p) => { if (free()) T.together(p); else T.log(`I kept ${p.obj.first}'s number. Somewhere my partner won't look.`); };
  const page = (title, p, s) => ({ title, bg: "club", wear: "club", who: p, text: s[0], choices: s[1], pick: (i, r) => { const next = s[2] && s[2](i, r, p); return next ? { text: next[0], choices: next[1], pick: (j, q) => { if (next[2]) next[2](j, q, p); } } : null; } });
  const leave = ["Go and dance instead", "", "You dance like nobody's watching. Two people are, and they're laughing.", "hap+4"];
  N.WHO = {
    gold: ["The Gold Digger", "stat-emoji/star.png", () => stranger(21, 27), [
      "{n} clocks your shoes before your face. \"Buy me something fizzy and I might learn your name, gorgeous.\"",
      [["Buy a glass", "", "\"A glass. How fucking sweet.\" {n} drinks it in one, looking right at you.", "mon-40 spk+6"], ["Buy the bottle", "", "Now you have {n}'s full attention, both knees and your wrist.", "mon-300 spk+14"], ["\"Buy your own, you cheeky sod\"", "~tease.55", "{n} chokes laughing. \"Oh, I LIKE you. That's a pain in the arse.\"", "spk+16 hap+6", "\"Byeee,\" says {n}, already looking past you.", "hap-3"], leave],
      (i, r) => (i > 2 || !r.ok ? null : ["\"My place or yours? Say yours, mine's a shithole.\"", [["\"Mine\"", "", "A wild, loud night. Nobody gets any damn sleep.", "spk+10 hap+12"], ["\"Breakfast first. A real date\"", "~sweet.5", "{n} goes quiet. \"Nobody asks me that.\" It isn't about the money by dessert.", "spk+18 hap+10", "\"Babe. No.\" {n} finds a man with a boat.", "hap-4"], ["\"Home. Alone. With my wallet\"", "", "\"Smart bastard,\" says {n}, and means it kindly.", "hap+3 sma+2"]], (j, q, p) => {
        if (j === 0 && P() < 0.35) { const gone = Math.min(Math.max(0, state.money), Math.round(localPrice(800))); state.money -= gone; T.log(`I woke up and ${p.obj.first} was gone. So was my watch, and a wad of cash.`); renderStats(); }
        else if (j === 1 && q.ok) together(p);
      }])]],
    dancer: ["The Dancer", "stat-emoji/star.png", () => stranger(21, 32), [
      "{n} comes off the stage, glowing, and drops into the next chair. \"Ten minutes' break. Don't waste them being boring.\"",
      [["Tip well and say nothing clever", "", "\"A gentle one. Fucking rare.\" {n} puts a foot up on your chair.", "mon-60 spk+8"], ["\"What do you do when you're not up there?\"", "~honest.75", "\"Nursing course. Don't look so shocked, you prick.\" Ten minutes becomes forty.", "spk+14 tru+8", "\"That's extra,\" says {n}, only half joking.", "mon-30"], ["\"Show me something they don't get\"", "~bold.6", "{n} pulls the curtain on the corner booth. The bouncer studies the ceiling.", "mon-200 spk+16 hap+10", "\"Hands on your own knees, sunshine.\"", "hap-2"], leave],
      (i, r) => (i > 2 || !r.ok ? null : ["\"I'm done at three. I smell of glitter and I'd kill for chips.\"", [["Wait with chips", "", "{n} eats them in your coat. \"You waited. You soft idiot.\" Then you're both running for a taxi.", "spk+16 hap+12"], ["\"Come back to mine\"", "~bold.55", "\"Yes, but the shoes come off first. All night in those bastards.\"", "spk+14 hap+14", "\"I don't go home with the customers. Ask me on a Tuesday.\"", "spk+4"], ["Say goodnight properly", "", "\"Huh,\" says {n}. \"Manners.\" A number appears on your napkin.", "spk+10 hap+4"]], (j, q, p) => { if (j === 0 || (j === 1 && q.ok)) together(p); }])]],
    bar: ["Behind the Bar", "stat-emoji/star.png", () => stranger(21, 34), [
      "{n} slides you a drink you didn't order. \"You looked like you needed it. Or like trouble. Which?\"",
      [["\"Trouble\"", "~bold.7", "\"Good. I clock off at two, you menace.\"", "spk+12 hap+6", "\"Trouble pays up front,\" says {n}.", "mon-20"], ["\"Needed it. Shit week\"", "", "{n} leans on the bar and listens between orders. Every damn word.", "spk+10 hap+10"], ["Help collect the glasses", "", "You drop four. {n} is laughing too hard to shout.", "spk+9 hap+5"], leave],
      (i, r) => (i > 2 || !r.ok ? null : ["Chairs on tables, lights up, one song left. \"Well? Are you going to fucking dance with me or not?\"", [["Dance", "", "It's terrible. It turns into a kiss by the second chorus, and the lights go off.", "spk+18 hap+14"], ["Kiss {n} over the bar", "~bold.7", "Glasses everywhere. Worth every one.", "spk+20 hap+12", "\"Mind the taps!\" Too late. You're both soaked.", "hap+4"], ["Walk {n} home", "", "Forty minutes of insulting each other's taste in music. Best walk all year.", "spk+12 tru+10"]], (j, q, p) => { if (j === 2 || q.ok) together(p); }])]],
    rich: ["The Table by the Wall", "stat-emoji/star.png", () => stranger(27, 45), [
      "A waiter brings a bucket and points. {n} raises a glass. \"Sit. I've had a bastard of a day and you look expensive to argue with.\"",
      [["Sit and argue", "~tease.7", "Twenty minutes on whether soup is a meal. {n} hasn't had this much fun in years.", "spk+14 hap+8", "\"You agree with me far too much,\" sighs {n}.", "hap-2"], ["\"What did the day do to you?\"", "~sweet.8", "\"Signed a divorce. Cheers.\" {n} means to stop talking and doesn't.", "spk+10 tru+10", "\"Don't therapise me, darling.\"", "hap-2"], ["Send the bucket back", "~bold.5", "{n} actually stands up. \"Nobody sends it back. Who the hell ARE you?\"", "spk+18", "The bucket, and the offer, go to the next table.", "hap-3"], leave],
      (i, r) => (i > 2 || !r.ok ? null : ["\"My driver's outside. He's very discreet and very tired of me.\"", [["Get in the car", "", "The partition goes up. The driver turns the radio right up.", "spk+14 hap+14"], ["\"Only if we get chips first\"", "", "{n} has never ordered chips from a limousine. It becomes a whole thing.", "spk+16 hap+12"], ["\"Another night\"", "", "\"Playing hard to get. Shit, it's working.\"", "spk+12"]], (j, q, p) => { if (j === 1) together(p); }])]],
  };
  N.meet = (k) => { const [title, , who, s] = N.WHO[k]; T.play(page(title, who(), s), () => { T.close(); BL.town.enter("club"); }); };
  const enter0 = BL.town.enter;
  BL.town.enter = (id, ...a) => {
    const out = enter0(id, ...a), body = id === "club" && state.age >= 18 && !BL.romance.old() && document.querySelector("#blTown .bl-townbody");
    if (body) (body.querySelector(".bl-hint.big") || body.lastChild).after(...Object.entries(N.WHO).map(([k, w]) => T.btn(w[0], "bl-go", () => N.meet(k), `club-${k}`)));
    return out;
  };
})();
