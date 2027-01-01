/* BiggerLife: married matches on Flutter, more gold digger and sugar trouble, and hunting a rich one yourself.
   Built on the dating app, the gold digger and sugar stories, and the usual Make Love (the door shuts). Grown-ups only. Test link only (?newlook=1). */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, V = BL && BL.love, D = BL && BL.app, G = BL && BL.dig, S = BL && BL.sugar;
  let on = false; try { on = sessionStorage.getItem("blNewLook") === "1"; } catch {}
  if (!on || !T || !V || !D || !BL.closeup) return;
  const { roll } = T, P = Math.random;
  const grown = () => typeof state !== "undefined" && !!state.lifeId && !state.dead && state.age >= 18 && !BL.confined();
  const list = (f) => (grown() ? BL.people.list().filter((p) => !p.obj.dead && p.age >= 18 && p.kind !== "ex" && f(p)) : []);
  const get = (o) => BL.people.find(o) || T.person(o);
  const offer = (p, line) => BL.closeup.ask(line, [
    ...(V.can(p) ? [{ id: "mx-go", label: "Shut the door", cls: "pink", fn: () => V.open(p, true, true) }] : []),
    { id: "mx-later", label: "Later", cls: "", fn: () => BL.closeup.redraw() }]);
  const scene = (p, s, done) => T.play({ title: s[0], bg: s[1], who: p, text: s[2].split("{n}").join(p.obj.first).split("{s}").join(p.g === "f" ? "husband" : "wife"), choices: s[3].map((c) => c.map((x, i) => (i === 1 || i === 3 || i === 5 ? x : String(x || "").split("{n}").join(p.obj.first).split("{s}").join(p.g === "f" ? "husband" : "wife")))) }, done || T.close);
  const event = (id, w, gap, find, run) => T.event({ id: `mx-${id}`, w, gap, modern: 1, when: () => find() || null, run });
  const one = (f) => () => { const l = list(f); return l.length ? roll(l) : null; };

  /* ================= married, and on Flutter ================= */
  const WED = {
    lonely: ["Married. My {s} talks to the television more than to me.", "Married. I'd like one evening where somebody looks at me."],
    older: ["Married, older, and very sure what I like. Keep up.", "Married. I don't do nervous. I do Thursdays."],
    young: ["Married to money. Money's in Geneva until Sunday.", "Married young. Huge house. Very empty bed. Interested?"],
    revenge: ["My {s} cheated first. I want to be really good at this.", "Married, furious, and free tonight."],
  };
  const make0 = D.make; D.make = () => {
    const p = make0(), o = p.obj, a = o.blApp;
    if (a.sugar || (a.kind !== "married" && P() > 0.15)) return p;
    const k = roll(Object.keys(WED));
    a.kind = "married"; a.goal = "fun"; o.blTaken = true; o.blMarr = { k };
    a.bio = roll(WED[k]).split("{s}").join(p.g === "f" ? "husband" : "wife");
    return p;
  };
  const wed = (p) => !!p.obj.blMarr && !p.obj.blMarr.over && p.obj.lovedAt != null;
  event("home", 9, 1, one(wed), (p) => scene(p, ["A Key in the Lock", "love-theirs", "You're at {n}'s. Neither of you is dressed for visitors. A key turns in the door. \"That's my {s},\" says {n}. \"Shit. Shit, shit.\"", [
    ["Under the bed", "~bold.6", "You lie in the dust for forty minutes, holding one shoe. {n} is a brilliant liar. That should probably worry you.", "spk+12 hap+6", "You sneeze. \"Who the fuck is that?\" You leave through the kitchen, mostly clothed.", "hap-6 res+6"],
    ["Out of the window", "~tease.65", "You land in a rose bush and limp home grinning. {n} texts: \"You absolute idiot. Come back Tuesday.\"", "spk+14 hap+8 hea-3", "The window sticks. {n}'s {s} holds it open for you, very politely. It's the worst moment of your life.", "hap-12"],
    ["Stand there and say you came about the boiler", "~honest.4", "{n}'s {s} asks you to look at the boiler. You look at it for an hour. You fix nothing. You're believed.", "spk+9 hap+9", "\"In your underwear?\" It's a fair question.", "hap-10 res+8"]]]));
  event("found", 5, 4, one(wed), (p) => scene(p, ["The {s}", "cafe", "Somebody sits down opposite you and puts {n}'s earring on the table. It's the {s}. \"I'm not going to shout,\" says the {s}. \"Yet.\"", [
    ["Tell the truth", "~honest.55", "The {s} listens to all of it, finishes your coffee, and leaves. {n} rings in the evening. \"It's out. I can breathe.\"", "tru+10 spk+8", "Your coffee goes over your shirt. You deserved it.", "hap-10 looks-1"],
    ["\"I have never seen that earring in my life\"", "~bold.45", "The {s} stares, and wants very badly to believe you, and does.", "hap+4", "\"It's got your bite marks on it.\" Why would you bite an earring?", "hap-9 res+6"],
    ["End it, there, in front of the {s}", "", "You say it's over and mean it. Mostly. {n} sends one message: \"Coward.\" Then another: \"I miss you, you coward.\"", "res+10 hap-4"]]]));
  event("leave", 4, 6, one((p) => wed(p) && p.obj.rel >= 65), (p) => scene(p, ["One Suitcase", "evening", "{n} is on your doorstep with one suitcase and no ring. \"I told my {s}. I didn't say your name. Say something, before I feel fucking stupid.\"", [
    ["Take the suitcase inside", "", "{n} cries, laughs, and asks where the towels are. You're not a secret any more.", "spk+20 hap+12 mlmine+1"],
    ["\"Not like this. Not yet\"", "~honest.5", "\"Okay,\" says {n}, and means it. {n} takes a flat two streets away. It's closer than you'd think.", "spk+6 tru+8", "{n} picks up the suitcase. \"Right. I was a Tuesday to you.\"", "res+18 spk-12"],
    ["\"Go home to your {s}\"", "", "{n} looks at you for a long time and walks to the taxi without crying. You watch the whole way.", "res+25 hap-8 mlend+1"]]]));
  T.fx.mlmine = (n, p) => { if (p) { p.obj.blMarr.over = 1; p.obj.blTaken = false; if (!state.lovers.length) T.together(p); } return null; };
  T.fx.mlend = (n, p) => { if (p) p.obj.blMarr.over = 1; return null; };
  BL.closeup.extend((p, tab) => (tab === "love" && p.obj.blMarr && !p.obj.blMarr.over && V.can(p) ? [{ id: "mx-text", label: "\"Is your place empty?\"", cls: "pink", fn: () => (P() < 0.7 ? offer(p, roll(["\"Empty till six. Run.\"", "\"Door's open. I'm not wearing much. Hurry the fuck up.\""])) : BL.closeup.reply({ ok: false, line: "Not today. We've got visitors. Miss you.", act: "nod" })) }] : []));

  /* ================= gold diggers: a gift gets a proper thank you ================= */
  if (G) {
    const THANKS = ["\"For ME? Lock the door. Now.\"", "\"Oh, fuck. Come here and let me say thank you properly.\"", "\"You filthy, generous thing. Bedroom.\""];
    BL.closeup.extend((p, tab) => (tab === "give" && G.is(p) && grown() && p.kind !== "ex" ? [{ id: "mx-spoil", label: "Surprise Them With Something Expensive", cls: "pink", fn: () => {
      const price = Math.max(localPrice(300), Math.round(Math.max(0, state.money) * 0.04));
      if (price > state.money) return BL.closeup.reply({ ok: false, line: "With what, sweetheart? Your good looks?", act: "no" });
      state.money -= price; const g = p.obj.blGd; g.spent = (g.spent || 0) + price; p.obj.rel = Math.min(100, p.obj.rel + 7); renderStats(); offer(p, roll(THANKS));
    } }] : []));
    const dig = (p) => G.is(p) && !p.obj.blGd.true;
    const K = BL.DIG.KIND;
    K.bratty = { n: "The brat", heart: 16, title: "I Want That One", bg: "vip", text: "{n} takes your wrist and reads your watch. \"That's gorgeous. You're gorgeous. I'm thirsty, and I only drink the expensive one.\" The pout is world class.",
      ch: [["Order the expensive one", "", "{n} sits in your lap to drink it. \"See? You're a natural.\"", "spk+16 hap+8"], ["\"You'll drink water\"", "~tease.6", "{n} is outraged, then thrilled. Nobody's said no since school.", "spk+18 gdheart+8", "{n} drinks your water, then orders champagne on your tab.", "mon-200"], ["\"Buy your own, princess\"", "~bold.5", "\"Fuck, I like you,\" says {n}, and pays. It visibly hurts.", "gdheart+10 spk+10", "{n} is already reading somebody else's watch.", "hap-4"]] };
    K.charmer = { n: "The smooth one", heart: 20, title: "Oh No, Your Drink", bg: "booth", text: "{n} walks past and your drink goes over. \"Clumsy of me. Let me make it up to you, Your Majesty.\" It was the best-aimed elbow you've ever seen.",
      ch: [["Let them make it up to you", "", "{n} dabs your shirt, very slowly, lower than the stain goes.", "spk+18 hap+9"], ["\"You practised that\"", "~tease.7", "\"Twice on the way over,\" says {n}, delighted. \"Did you like the elbow?\"", "spk+12 gdsee+1 gdheart+6", "\"Practised what?\" says {n}, wounded and beautiful. You apologise.", "spk+8"], ["Spill theirs back", "~bold.6", "You're both soaked and howling. Neither of you planned that.", "spk+16 hap+14 gdheart+9", "It goes on a stranger. You both run.", "hap+6"]] };
    K.gym = { n: "The body", heart: 18, title: "Straight Offer", bg: "vip", text: "{n}, all shoulders and no job, leans on your table. \"I'm very expensive and I'm very good. Interested?\"",
      ch: [["\"Prove the second part\"", "~bold.65", "{n} kisses you until you forget the first part.", "spk+22 hap+10", "\"Deposit first, gorgeous.\"", "spk+8 gdsee+1"], ["\"How expensive?\"", "", "{n} shows you a spreadsheet. There are tabs. You're weirdly impressed.", "spk+10 sma+1"], ["\"What do you do all day?\"", "~honest.6", "\"Legs, mostly,\" says {n}, and then talks about their gran for an hour.", "gdheart+10 spk+9", "\"This,\" says {n}, and flexes.", "hap+5"]] };
    K.innocent = { n: "The shy act", heart: 12, title: "A Message Out of Nowhere", bg: "evening", text: "A text from a number you don't know. \"Oh my gosh, wrong person!! ...You seem nice though. Is that your yacht in your picture?\" It's {n}.",
      ch: [["\"Come and see it\"", "", "{n} arrives in white, blushing on schedule, and knows exactly where the champagne fridge is.", "spk+16 hap+9"], ["\"It's rented\"", "~tease.7", "\"Oh.\" Long pause. \"...Is the car rented?\"", "gdsee+1 spk+10 hap+8", "\"Money doesn't matter to me!!\" That's two exclamation marks of lie.", "spk+10"], ["Text like you're broke", "~honest.45", "{n} stays anyway, puzzled with themselves.", "gdheart+12 spk+10", "Seen. Never answered.", "hap-3"]] };
    event("cousin", 6, 8, one(dig), (p) => scene(p, ["My Cousin Marco", "restaurant", "{n} has brought a cousin called Marco. Marco has his hand on {n}'s arse. \"We're a very close family,\" says {n}.", [
      ["\"Out. Both of you\"", "", "{n} takes the bread basket on the way. Marco takes a fork. You feel enormous.", "hap+10 mlout+1"],
      ["\"New rules. No Marco\"", "~bold.6", "\"Fine,\" says {n}, and looks at you with something like respect. Marco leaves. Dinner becomes very interesting.", "spk+16 hap+8", "\"Marco's in the rules,\" says {n}. Marco orders lobster.", "mon-600 hap-8"],
      ["Order champagne and watch them sweat", "~tease.7", "Three hours of family stories that don't match. Best night out in years.", "hap+16 spk+6", "Their story's perfect. You start to wonder if Marco IS the cousin.", "mon-400"]]]));
    event("puppy", 6, 6, one(dig), (p) => scene(p, ["A Very Sick Dog", "love-nice", "\"It's Biscuit,\" sobs {n}. \"The operation's so expensive.\" You have never heard of Biscuit. {n} doesn't own a lead.", [
      ["Pay for Biscuit", "", "{n} is so grateful that the two of you don't leave the flat until Sunday. Biscuit is not mentioned again.", "mon-1500 spk+18 hap+12 rel+8"],
      ["\"Show me Biscuit\"", "~tease.7", "{n} shows you a photo of a loaf of bread, then bursts out laughing. \"Worth a try, you gorgeous bastard.\"", "spk+12 hap+10", "{n} produces a real, furious dog from the neighbour. You pay.", "mon-900"],
      ["\"Cry somewhere else\"", "", "The tears stop like a tap. \"Cheap,\" says {n}, and flirts with the delivery driver to prove a point.", "res+10 hap-3"]]]));
    event("rivals", 7, 4, () => { const l = list(dig); return l.length >= 2 ? l : null; }, (l) => { const a = l[0], b = l[1]; scene(a, ["Same Dress, Same Table", "gala", `{n} and ${b.obj.first} have both turned up, dressed to kill, and they've found out about each other. \"That's MY wallet,\" says {n}.`, [
      ["Let them fight it out", "", `A drink flies. Then a shoe. Then, horribly, they start comparing what you bought them.`, "hap+12 mon-300"],
      [`Take {n}'s side`, "", `${b.obj.first} calls you something unrepeatable. {n} takes you home to celebrate winning.`, "spk+16 hap+8"],
      ["\"There's enough of me for both\"", "~bold.3", "They look at each other, then at you, and both walk out arm in arm. They're friends now. You're paying for it.", "mon-2000 hap+4", "They both throw the champagne. Good aim.", "hap-9"]]]); });
    const sync = () => { if (typeof state === "undefined" || !state.lifeId) return; BL.people.list().filter(G.is).forEach((p) => { const b = (state.blBook ||= {}), g = p.obj.blGd; b[p.name] = { k: g.k, spent: g.spent || 0, age: b[p.name]?.age ?? g.a ?? state.age, end: p.kind === "ex" ? "Over. Still has your jumper." : g.true ? "Turned out to love you." : p.kind === "lover" ? "Yours. For now." : "Waiting by the phone." }; }); };
    BL.yearly(sync);
    const book = () => { sync(); const b = T.page("The Little Black Book", T.close), here = new Set(BL.people.list().map((p) => p.name)); if (!Object.keys(state.blBook || {}).length) b.append(BL.el("p", "bl-hint big", "Empty. Give it time, and money.")); Object.entries(state.blBook || {}).forEach(([name, x]) => { const c = BL.el("p", "bl-hint big"); c.textContent = `${name}, ${(K[x.k] || {}).n || "a charmer"}. Since you were ${x.age}. Cost you ${usd(x.spent)}. ${here.has(name) ? x.end : "Gone, with something of yours."}`; b.append(c); }); };
    const tab = () => { const b = document.querySelector("#blPeople .bl-acts"); if (b && !b.querySelector("[data-act=book]")) { const x = BL.el("button", "", BL.text("The Little Black Book")); x.type = "button"; x.dataset.act = "book"; x.onclick = book; b.append(x); } };
    tab();
    T.fx.mlout = (n, p) => { sync(); if (p) { const i = state.friends.indexOf(p.obj); if (i >= 0) state.friends.splice(i, 1); else if (state.lovers.includes(p.obj)) T.breakUp(p, `I threw ${p.name} out.`); } return null; };
  }

  /* ================= sugar: babies and sugar parents make trouble ================= */
  if (S) {
    const baby = (p) => p.obj.blSugar && p.obj.blSugar.side === "me", rich = (p) => p.obj.blSugar && p.obj.blSugar.side !== "me";
    event("raise", 7, 3, one(baby), (p) => scene(p, ["A Little Presentation", "love-nice", "{n} has made slides. Slide one: \"Why I Am Worth More.\" {n} is presenting it in very little clothing.", [
      ["Approve the raise", "", "Slide nine is a thank you, and it isn't on the screen.", "mon-2000 spk+18 hap+12 rel+8"],
      ["\"Convince me\"", "~tease.7", "{n} closes the laptop and convinces you. You pay half and feel you've won.", "mon-900 spk+16 hap+10", "\"Convince yourself,\" says {n}, gets dressed, and bills you for the slides.", "res+8"],
      ["\"Denied\"", "", "{n} sulks beautifully for a week.", "res+10 rel-6"]]]));
    event("second", 5, 6, one(baby), (p) => scene(p, ["Two Allowances", "cafe", "{n}'s phone lights up. \"Daddy number two: money sent.\" There's a number two. You might be the number two.", [
      ["\"Am I the spare?\"", "~honest.6", "\"You're the one I like,\" says {n}, and blocks the other one while you watch. It's the most romantic thing you've ever paid for.", "tru+10 spk+14 mon-1000", "\"You're the generous one,\" says {n}. That isn't the same.", "hap-8"],
      ["Double it, and he goes", "", "He goes. {n} celebrates you all night.", "mon-3000 spk+18 rel+8"],
      ["End the arrangement", "", "You take your card back. It feels good for almost an hour.", "mlstop+1 hap-3"]]]));
    event("post", 5, 5, one(baby), (p) => scene(p, ["Posted", "livingroom", "{n} has posted a photo of your watch, your car and your sleeping face. \"Daddy/Mummy goals.\" Your family has seen it.", [
      ["\"Take it down. Now\"", "~bold.65", "Down it comes. {n} makes it up to you in a way nobody will be photographing.", "spk+12 rel+4", "It stays up. Your aunt has commented.", "hap-10 res+6"],
      ["Comment a heart", "~tease.6", "The internet loses its mind. {n} is so thrilled you barely sleep.", "spk+16 hap+10", "Your mother rings. For two hours.", "hap-12"]]]));
    event("kids", 6, 5, one(rich), (p) => scene(p, ["The Children", "restaurant", "{n}'s grown children have arrived. One of them is your age. \"So you're the new one,\" they say. \"We give you till spring.\"", [
      ["\"I'll send you a spring card\"", "~tease.6", "{n} snorts wine. The children hate you with real respect.", "spk+12 hap+10", "{n} doesn't laugh. You've gone too far.", "res+10 rel-6"],
      ["Be sweet until they crack", "~honest.55", "By dessert the youngest is asking you for dating advice.", "tru+8 rel+8", "They've hired a detective. He's at the next table.", "hap-8"]]]));
    event("new", 4, 6, one(rich), (p) => scene(p, ["A Newer Model", "gala", "{n} is across the room, laughing with somebody younger, shinier and wearing what should be your bracelet.", [
      ["Walk over in your best look and take {n} back", "~bold.6", "One look. {n} leaves them mid-sentence and drags you into the cloakroom.", "spk+20 hap+12", "{n} introduces you as \"a friend\".", "hap-12 res+8"],
      ["Flirt with {n}'s richest friend", "~tease.55", "{n} is at your side in nine seconds, jealous and very generous.", "mon+2500 spk+14", "{n} shrugs. The friend is broke.", "hap-6"],
      ["Leave with the bracelet money", "", "You keep the last allowance and your dignity, in that order.", "mon+1000 mlstop+1"]]]));
    T.fx.mlstop = (n, p) => { if (p) delete p.obj.blSugar; return null; };
    /* a thank you is their own idea */
    BL.closeup.extend((p, tab) => (tab === "love" && p.obj.blSugar && p.age >= 18 && V.can(p) ? [{ id: "mx-thank", label: p.obj.blSugar.side === "me" ? "\"Show me how grateful you are\"" : "Earn Your Allowance", cls: "pink", fn: () => offer(p, roll(["\"Sit back. Don't touch. I'll tell you when.\"", "\"You've paid for the best. Now take your clothes off.\"", "\"I've been thinking about this all fucking day.\""])) }] : []));

    /* hunting a rich one yourself: the sugar table does the deal */
    const HUNT = { looks: ["Walk past in something devastating", "~bold.6"], flatter: ["Laugh at the worst joke ever told", "~sweet.7"], sob: ["One perfect tear about your rent", "~honest.45"], seduce: ["Lean in and say what you'd do to them", "~tease.55"] };
    BL.hunt = () => {
      if (!grown()) return;
      const p = S.make("them"), take = () => S.table(get(p.obj));
      scene(p, ["The Richest One in the Room", "vip", "{n} is alone at the best table, bored, with a watch worth a house. You've got one move.", Object.values(HUNT).map(([l, check]) => [l, check, "{n} moves a chair out. \"Sit. You're trouble. I can afford trouble.\"", "spk+12 hap+8 mlhunt+1", "{n} hands you a coin without looking. For the cloakroom.", "hap-6"])], () => { const hit = BL.hunted; BL.hunted = 0; T.close(); if (hit) take(); });
    };
    T.fx.mlhunt = () => { BL.hunted = 1; return null; };
    const up = () => { const b = document.querySelector("#blPeople .bl-acts"); if (b && !b.querySelector("[data-act=hunt]")) { const x = BL.el("button", "", BL.text("Hunt a Rich One")); x.type = "button"; x.dataset.act = "hunt"; x.onclick = BL.hunt; b.append(x); } };
    up(); setTimeout(up, 1500);
  }
})();
