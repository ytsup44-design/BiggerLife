/* BiggerLife: one bold move, love at work and at university, and what a long relationship goes through (arguments, shared plans,
   being neglected, exes, parenting, vows). Built on the story screens and the usual Make Love (the door shuts). Grown-ups only. Test link only (?newlook=1). */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, V = BL && BL.love, R = BL && BL.romance;
  let on = false; try { on = sessionStorage.getItem("blNewLook") === "1"; } catch {}
  if (!on || !T || !V || !R || !BL.closeup) return;
  const { roll, cl } = T, P = Math.random;
  const grown = () => typeof state !== "undefined" && !!state.lifeId && !state.dead && state.age >= 18 && !BL.confined();
  const list = (f) => (grown() ? BL.people.list().filter((p) => !p.obj.dead && p.age >= 18 && f(p)) : []);
  const get = (o) => BL.people.find(o) || T.person(o);
  const put = (t, p) => String(t || "").split("{n}").join(p.obj.first);
  const scene = (p, s, done) => T.play({ title: s[0], bg: s[1], who: p, text: put(s[2], p), choices: s[3].map((c) => c.map((x, i) => (i === 1 || i === 3 || i === 5 ? x : put(x, p)))) }, done || T.close);
  const event = (id, w, gap, find, run) => T.event({ id: `rel-${id}`, w, gap, modern: 1, when: () => find() || null, run });
  const one = (f) => () => { const l = list(f); return l.length ? roll(l) : null; };
  const offer = (p, line) => BL.closeup.ask(line, [
    ...(V.can(p) ? [{ id: "rel-go", label: "Shut the door", cls: "pink", fn: () => V.open(p, true, true) }] : []),
    { id: "rel-later", label: "Leave them wanting", cls: "", fn: () => BL.closeup.redraw() }]);
  const no = (line) => BL.closeup.reply({ ok: false, line, act: "no" });

  /* ================= seduce: one bold move, one whole moment ================= */
  const MOVES = {
    touch: ["A long look and a hand on the thigh", ["You hold the look until {n} forgets the sentence. \"Stop that. Don't you dare stop that.\"", "Your hand goes where it shouldn't, slowly. {n} swallows. \"Fuck. Right. Okay.\""]],
    talk: ["Whisper something filthy", ["You say it very close. {n} goes red to the hairline. \"Say the last bit again, you dirty sod.\"", "{n} drops a glass. \"You can't say that in a PUBLIC place. Say more.\""]],
    dress: ["Dress to ruin them", ["{n} opens the door, looks, and forgets how doors work. \"You wore that on purpose. You absolute bastard.\"", "\"We're not going out,\" says {n}. \"Look at you. We're not going anywhere.\""]],
    text: ["Send a message that ruins their day", ["\"I'm in a MEETING,\" {n} writes. Then: \"Don't stop.\" Then: \"Where are you.\"", "Three dots, for a long time. \"I've had to go and sit in my car. Come here. Now.\""]],
  };
  BL.closeup.extend((p, tab) => (tab === "love" && V.can(p) && grown() ? [{ id: "seduce", label: "Seduce", cls: "pink", fn: () => BL.closeup.ask(`Seduce ${p.obj.first}`, [
    ...Object.entries(MOVES).map(([k, [label, lines]]) => ({ id: `seduce-${k}`, label, fn: () => {
      const yes = P() < 0.35 + (p.obj.rel || 0) / 200 + ((state.stats.Looks || 50) - 50) / 200 + (R.model(p).spark || 0) / 300;
      if (!yes) { p.obj.rel = cl((p.obj.rel || 0) - 2); return no(roll(["Behave. ...Not today.", "Very nice. Still no.", "You've got lettuce in your teeth."])); }
      R.add(p, 9); offer(p, put(roll(lines), p));
    } })),
    { id: "back", label: "Back", fn: () => BL.closeup.redraw() }]) }] : []));

  /* ================= at work ================= */
  const job = () => !!state.job && !R.old();
  Object.assign(V.PLACES, {
    supply: ["The supply room", 0, 0.03, () => "office", () => "office", "", job, 1],
    lift: ["The lift, stopped between floors", 0, 0.02, () => "office", () => "office", "", job, 1],
  });
  const WORK = (p) => ["coworker", "boss", "employee"].includes(p.post);
  BL.closeup.extend((p, tab) => (tab === "love" && WORK(p) && V.can(p) ? [{ id: "workdirty", label: "\"Stay Late Tonight?\"", cls: "pink", fn: () => (P() < 0.45 + (p.obj.rel || 0) / 220
    ? (R.add(p, 7), offer(p, put(roll(["\"Lock the door. I've been staring at your mouth through two whole meetings.\"", "\"Stay late? I'm going to have you across that desk, spreadsheet and all.\"", "\"Supply room. Two minutes. Don't make it fucking obvious.\""]), p)))
    : no("\"Not tonight. HR's still in the building.\"")) }] : []));
  const office = () => list((p) => p.obj.blOffice && p.obj.blOffice.kind);
  event("leftwork", 30, 1, () => { const p = office().find((x) => !x.obj.blOffice.gone && (!state.job || x.post == null)); return p || null; }, (p) => { p.obj.blOffice.gone = 1; scene(p, ["Your Desk Is Empty", "evening", "You don't work together any more. {n} is waiting outside with your mug. \"So. Was it me, or was it the office?\"", [
    ["\"It was you\"", "", "{n} kisses you in the street, in daylight, for the first time. Nobody from accounts faints.", "spk+16 hap+12 rel+10"],
    ["\"Let's stay a secret. I liked the secret\"", "~tease.6", "\"You pervert,\" says {n}, delighted.", "spk+14 hap+8", "\"I'm not hiding from nobody,\" says {n}.", "res+8"],
    ["\"It was the office\"", "", "{n} keeps the mug.", "rel-15 hap-4"]]]); });

  /* ================= at university ================= */
  const uni = () => !!state.school && !!BL.uni && BL.uni.on();
  const mates = () => (uni() ? BL.people.school().filter((p) => p.kind === "mate" && p.age >= 18 && p.g !== PG()) : []);
  event("triangle", 9, 3, () => { const prof = list((p) => p.obj.blProf && !p.obj.blProf.end)[0], m = mates().filter((p) => (p.obj.blHeat || 0) >= 20)[0]; return prof && m ? { prof, m } : null; }, ({ prof, m }) => scene(m, ["Two Invitations", "cafe", `{n} wants you on Friday. So does ${prof.obj.first}. Both texts arrive while you're looking at {n}.`, [
    ["Go with {n}", "", `{n} is thrilled. ${prof.obj.first} marks your essay in very sharp red.`, "spk+14 hap+8"],
    [`Go to ${prof.obj.first}`, "", "{n} says it's fine in a voice that means it is not fucking fine.", "res+12"],
    ["Both. In one night", "~bold.4", "You run across campus twice and get away with it. You're a menace.", "hap+14 spk+10", `They're both at the same bar. ${prof.obj.first} and {n} compare texts.`, "hap-14 res+15"]]]));
  event("roommate", 8, 3, () => mates().find((p) => (p.obj.blHeat || 0) >= 25), (p) => scene(p, ["The Sock Was On The Door", "dorm", "You and {n} are very busy when your roommate walks in eating noodles. \"Don't stop on my account. Actually, fucking do.\"", [
    ["Throw a pillow", "~tease.7", "Direct hit. Noodles everywhere. {n} is crying laughing under the duvet.", "spk+12 hap+10", "You miss. The roommate sits down.", "hap-4"],
    ["Pay them to go to the library", "", "\"Twenty, and I want the noodles replaced.\" Cheap at twice the price.", "mon-20 spk+16 hap+8"]]]));
  event("break", 7, 4, () => mates().find((p) => (p.obj.blHeat || 0) >= 20), (p) => scene(p, ["Spring Break", "beach", "Eleven students, one van, one tent that leaks. {n} has saved you the dry half.", [
    ["Share the dry half", "", "It isn't dry for long. Nobody in the other tents gets any sleep, and they let you know at breakfast.", "spk+22 hap+14 rel+8"],
    ["Swim at midnight", "~bold.6", "Freezing, shrieking, clothes somewhere on the sand. Best night of the whole degree.", "spk+18 hap+16", "A crab. Don't ask where.", "hea-3 hap+4"],
    ["Stay up talking by the fire", "~honest.7", "{n} tells you something nobody else knows. You keep it.", "tru+14 rel+10", "You fall asleep mid-confession. Theirs.", "res+6"]]]));

  /* ================= a long relationship ================= */
  const partner = one((p) => p.kind === "lover");
  const FIGHTS = [
    ["The Dishes (It's Not About The Dishes)", "kitchen", "\"I do EVERYTHING,\" says {n}, holding one fork. It isn't about the fork."],
    ["Your Phone", "livingroom", "\"You smiled at it,\" says {n}. \"You haven't smiled like that at me since Tuesday.\""],
    ["Money", "kitchen", "{n} has printed the bank statement and highlighted you."],
    ["Their Mother", "restaurant", "\"She said ONE thing,\" says {n}. She said nine."],
    ["Who's Boring", "evening", "\"We never go anywhere,\" says {n}. You're in the car, going somewhere."],
  ];
  event("fight", 9, 2, partner, (p) => { const f = roll(FIGHTS); scene(p, [f[0], f[1], f[2], [
    ["\"You're right. I'm sorry\"", "~honest.7", "{n} deflates, then climbs into your lap. \"Say it again. Slower.\"", "spk+10 tru+10 rel+6", "\"You don't even know what for.\" Correct.", "res+8"],
    ["Fight back, properly", "~bold.5", "It gets loud, then very quiet, then the bedroom door slams with both of you on the same side of it.", "spk+20 hap+8", "You say the thing. You can't unsay the thing.", "res+18 rel-10"],
    ["Make them laugh", "~tease.6", "{n} tries so hard not to laugh that it comes out of their nose.", "spk+12 hap+10", "\"Is this a fucking JOKE to you?\"", "res+10"]]]); });
  const GOALS = [["our own place", 3000], ["the big trip", 1200], ["a proper savings pot", 2000]];
  event("plan", 8, 3, one((p) => p.kind === "lover" && (!p.obj.blGoal || p.obj.blGoal.n < 3)), (p) => {
    const g = (p.obj.blGoal ||= { k: Math.floor(P() * GOALS.length), n: 0 }), [what, cost] = GOALS[g.k];
    scene(p, ["The Jar", "kitchen", `{n} puts a jar on the table with "${what}" written on it. Step ${g.n + 1} of 3. "Well? Are we doing this or just talking about it?"`, [
      ["Put your share in", "", g.n >= 2 ? `That's it. ${what[0].toUpperCase()}${what.slice(1)} is real. {n} cries and pretends it's onions.` : "Clink. {n} looks at you like you've proposed.", `mon-${cost} hap+${g.n >= 2 ? 18 : 6} rel+${g.n >= 2 ? 15 : 6} relgoal+1`],
      ["\"Next month\"", "", "\"You said that,\" says {n}, \"with exactly that face, last month.\"", "res+8"]]]);
  });
  T.fx.relgoal = (n, p) => { if (p && p.obj.blGoal) p.obj.blGoal.n += n; return null; };
  event("neglect", 20, 2, one((p) => p.kind === "lover" && p.obj.seenAt != null && state.age - p.obj.seenAt >= 2), (p) => scene(p, ["Are You Still In There?", "livingroom", "{n} turns the television off. \"I'm not angry yet. I'm telling you before I am. I miss you.\"", [
    ["Clear the whole weekend", "", "Phones in a drawer. You remember why you liked each other, several times.", "spk+18 rel+12 relseen+1"],
    ["\"Work's mad. It'll calm down\"", "~honest.45", "{n} believes you, one more time.", "rel+2", "\"Okay,\" says {n}, and that's much worse than shouting.", "rel-12 res+12"]]]));
  T.fx.relseen = (n, p) => { if (p) p.obj.seenAt = state.age; return null; };
  event("exmoves", 5, 5, one((p) => p.kind === "ex" && p.age < 75), (p) => scene(p, ["They've Moved On", "evening", "A photo. {n}, beaming, with somebody new who has excellent teeth. Underneath: \"SHE/HE SAID YES\".", [
    ["Send real congratulations", "~honest.7", "\"That means more than you know,\" {n} writes. You feel oddly light.", "hap+8 rel+8", "Sent at 3 a.m. with four spelling mistakes.", "hap-6"],
    ["Zoom in on the new one for an hour", "", "Excellent teeth. Weak chin. You go to bed satisfied.", "hap+3"],
    ["\"Do they know about the noise you make?\"", "~tease.35", "{n} laughs for a full minute. \"Fuck off. God, I missed you.\"", "spk+10 hap+10", "Blocked.", "rel-20"]]]));
  event("exback", 5, 6, one((p) => p.kind === "ex" && p.obj.rel >= 35 && !p.obj.married), (p) => scene(p, ["Still Got Your Hoodie", "door", "{n} is at your door holding a hoodie you gave up for dead. \"I washed it. Once. Can I come in?\"", [
    ["Let them in", "", "The hoodie comes off again almost immediately. Some things still work perfectly.", "spk+20 hap+8 rel+10"],
    ["\"Keep it\"", "", "{n} puts it on, there, on the step, and walks away in it. Strong move.", "hap-3"],
    ["\"What happened to the other one?\"", "~honest.6", "\"They weren't you,\" says {n}, and hates saying it.", "spk+12 tru+10 rel+8", "\"Don't be smug.\"", "res+6"]]]));
  const child = () => BL.people.list().find((p) => p.obj.kind === "child" && !p.obj.dead && p.age >= 4 && p.age <= 16);
  event("parent", 8, 3, () => { const k = child(), p = partner(); return k && p ? { k, p } : null; }, ({ k, p }) => scene(p, ["Good Cop, Tired Cop", "livingroom", `${k.obj.first} has coloured in the dog. "Your child," says {n}. It was {n}'s marker.`, [
    ["Back {n} up", "", "You're a team. A terrifying, united team.", "tru+10 rel+6"],
    ["\"It's quite good, actually\"", "~tease.6", "{n} looks again. It IS quite good. You're both useless parents tonight.", "hap+12 spk+6", "\"You always do this.\"", "res+8"],
    ["Take the child out for ice cream and leave {n} the dog", "", "The child adores you. The dog is still green.", "hap+6 res+6"]]]));
  event("vows", 4, 8, one((p) => p.kind === "lover" && p.obj.married && p.obj.since != null && state.age - p.obj.since >= 8), (p) => scene(p, ["Again?", "garden", "{n} gets down on one knee, then can't get up. \"Marry me again, you pain in the arse. Properly. With cake.\"", [
    ["\"Yes. Obviously\"", "", "A small garden, loud friends, new vows that mention the snoring. The second wedding night is frankly undignified.", "mon-800 spk+25 hap+20 rel+15 relseen+1"],
    ["\"Once was plenty\"", "~tease.5", "{n} laughs. \"Fine. Just the wedding night, then.\"", "spk+18 hap+10", "{n} stays on the knee for a long, quiet moment.", "res+14"]]]));

  /* ================= dates, presents and messages ================= */
  event("date", 8, 2, partner, (p) => { const d = roll([
    ["The Fancy Place", "restaurant", "{n} booked somewhere with foam on everything. The bill arrives in a little coffin.", [["Pay it like you're rich", "", "{n} thanks you in the taxi, with both hands.", "mon-250 spk+16 rel+6"], ["Run. Both of you", "~bold.55", "You escape through the kitchen and eat chips in a doorway. Best date in years.", "spk+18 hap+14", "The waiter's faster than you.", "mon-300 hap-6"], ["Split it", "", "{n} counts the olives to be fair.", "mon-120 rel+2"]]],
    ["Rained Off", "park", "The picnic is now a swimming pool with sandwiches in it.", [["Stay and get soaked", "", "{n}'s shirt is stuck to everything. Home. Quickly.", "spk+20 hap+12"], ["\"I checked the forecast. I lied\"", "~honest.5", "{n} laughs so much a sandwich floats away.", "tru+10 hap+10", "\"You LIED about weather?\"", "res+8"]]],
    ["Cinema, Back Row", "evening", "The film's terrible. {n}'s hand isn't watching it either.", [["Stay in your seat", "", "You miss the ending, the credits and the lights coming on.", "spk+16 hap+10"], ["\"Home. Now\"", "~bold.7", "You're out before the popcorn lands.", "spk+22 hap+8", "\"I want to know who did the murder.\"", "rel+3"]]]]);
    scene(p, d); });
  event("present", 7, 3, partner, (p) => scene(p, ["For You", "livingroom", "{n} hands you a parcel wrapped in far too much tape. It's the ugliest lamp ever made. {n} is shining with pride.", [
    ["\"I love it\"", "~honest.55", "{n} believes you. The lamp goes by the bed. Forever.", "rel+10 hap+4", "\"You've got your lying face on.\"", "res+6"],
    ["\"What the fuck is that\"", "~tease.65", "{n} collapses laughing. \"It was on sale! Look at its little face!\"", "tru+10 hap+14 spk+8", "{n} takes the lamp and leaves the room with it.", "rel-8"],
    ["Give a present back, right now", "", "A kiss, then the rest of the evening. The lamp watches.", "spk+18 hap+10"]]]));
  event("msg", 9, 2, one((p) => p.kind === "lover" || !!p.obj.blAf), (p) => scene(p, ["1:14 a.m.", "bedroom", "\"You awake?\" writes {n}. Then: \"I've been thinking about your mouth for an hour and it's very inconvenient.\"", [
    ["\"Which part of my mouth\"", "", "Twenty minutes later there's a knock, and no more typing.", "spk+22 hap+10"],
    ["Send a voice note, very low", "~bold.65", "\"Jesus Christ,\" writes {n}. \"Do that again. Slower.\"", "spk+18 rel+6", "You drop the phone on your face. It records that too.", "hap+8"],
    ["\"Go to sleep, you menace\"", "", "\"Cruel.\" Then a row of little knives. Then a heart.", "rel+4"]]]));

  /* ================= an affair gets untidy ================= */
  const affair = () => { const p = list((x) => x.obj.blAf)[0], w = T.partner(); return p && w && w.obj !== p.obj ? { p, w } : null; };
  event("clue", 12, 1, affair, ({ p, w }) => { const c = roll([["A hair on your collar. It isn't your colour.", "bedroom"], ["A receipt for two desserts. You've told everyone you hate dessert.", "kitchen"], ["The car seat's been moved. A long way.", "street"], ["Your phone lights up: \"I can still smell you.\"", "livingroom"], ["You said the wrong name. In your sleep. Twice.", "bedroom"]]);
    T.play({ title: `${w.obj.first} Notices`, bg: c[1], who: w, mood: "sad", text: `${c[0]} ${w.obj.first} is very calm. "Anything you want to tell me?"`, choices: [
      ["Lie beautifully", "~bold.5", "It's such a good lie you almost believe it.", "hap+4", "You add one detail too many. There's always one detail too many.", "relsus+30 hap-8"],
      ["Distract them, thoroughly", "~tease.55", "It works. You're not proud. You're a bit proud.", "hap+8", "\"Don't you fucking dare use that on me right now.\"", "relsus+25 res+10"],
      [`End it with ${p.obj.first}`, "", `You delete the number. ${w.obj.first} never asks again.`, "relend+1 tru+5"]] }, T.close); });
  T.fx.relsus = (n, p) => { if (p) p.obj.blSus = cl((p.obj.blSus || 0) + n); return ["Suspicion", -n]; };
  T.fx.relend = () => { const a = affair(); if (a) delete a.p.obj.blAf; return null; };
})();
