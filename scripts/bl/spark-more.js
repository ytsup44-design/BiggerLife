/* BiggerLife: extra scenes around hook-ups, cheating and money-lovers. It only adds: affairs.js, gold-dig.js and the rest work as before.
   Everybody here is an adult. Very flirty, filthy-mouthed, never graphic. Test link only (?newlook=1). */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, R = BL && BL.romance; if (!T || !R || sessionStorage.getItem("blNewLook") !== "1") return;
  const M = (BL.sparkMore = {}), P = Math.random;
  const single = () => !R.old() && state.age >= 21 && !T.partner();
  const partner = () => { const p = T.partner(); return p && !R.old() && !p.obj.blCousin && T.near(p) ? p : null; };
  const rich = () => !!(BL.dig && BL.dig.rich && BL.dig.rich());
  const nobody = (p) => BL.text(p.obj.first);
  /* id, how likely, gap, who (null = not now), scene(who) */
  const add = (id, w, gap, when, scene) => { M[id] = scene; T.event({ id: `mo-${id}`, w, gap, when, run: (p) => T.play(scene(p)) }); };
  const stranger = (lo, hi) => T.make({ ages: [lo, hi] });
  const keep = (p, i, yes) => { if (yes.includes(i)) T.together(p); };

  /* ---- hook-ups ---- */
  add("morning", 4, 3, () => (single() && state.age <= 55 ? stranger(Math.max(21, state.age - 6), Math.max(25, state.age + 6)) : null), (p) => ({ title: "Whose Ceiling Is That", bg: "bedroom", who: p,
    text: "Not your ceiling. Not your sock. {n} opens one eye. \"Oh, shit. You're still fit. That's really inconvenient.\"",
    choices: [["\"Breakfast, or round two?\"", "~bold.7", "\"Both, you greedy bastard.\" The toast burns and nobody gives a damn.", "spk+12 hap+10", "\"I've got a dentist,\" says {n}. On a Sunday.", "hap-3"], ["Sneak out with your shoes in your hand", "", "A floorboard goes off like a gun. \"Your pants are on the fucking lamp,\" says {n}, without moving.", "hap+4"], ["\"I actually like you. Bollocks\"", "~honest.55", "Long silence. \"Yeah,\" says {n}. \"Bollocks. Me too.\"", "spk+18 hap+12", "\"Oh no,\" says {n}, very gently. That's the worst voice there is.", "hap-7"]],
    pick: (i, r) => { if (i === 2 && r.ok) T.together(p); } }));
  add("gossip", 2.5, 8, () => (single() && state.age <= 45 ? stranger(21, Math.max(25, state.age + 4)) : null), (p) => ({ title: "By Lunchtime", bg: "cafe", who: p,
    text: "The baker winks. Your boss coughs. {n} sits down opposite. \"Your whole damn town knows. My NAN knows.\"",
    choices: [["\"Let's give them something accurate\"", "~bold.6", "{n} kisses you in the window of the café. Somebody drops a tray.", "spk+14 hap+9", "\"Absolutely not, you maniac.\" The tray still drops.", "hap+1"], ["Deny everything", "", "\"I've never seen this person,\" you say, wearing {n}'s jumper.", "hap+5 spk+4"], ["\"Was it worth it?\"", "~tease.75", "\"Ask me tonight,\" says {n}, and steals your pastry.", "spk+12", "{n} thinks about it far too long.", "hap-4"]] }));
  add("exfriend", 1.8, 12, () => (single() && (state.exes || []).some((x) => !x.dead) ? stranger(Math.max(21, state.age - 5), Math.max(25, state.age + 5)) : null), (p) => { const ex = state.exes.find((x) => !x.dead); return { title: "Small Problem", bg: "door", who: p,
    text: `"Before you take your coat off," says {n}. "You know ${ex.first}? My best mate? Yeah. Shit."`,
    choices: [["Take the coat off anyway", "", `It's brilliant, and then ${ex.first} rings during it. Neither of you answers. The guilt does.`, "spk+12 hap+4"], ["\"Ring them first\"", "~honest.55", "\"You're a better person than me, damn you.\" The yes comes back a week later, with conditions.", "spk+10 hap+8", "The phone call lasts one word, and the word isn't yes.", "hap-6"], ["Go home like an adult", "", "You're very proud of yourself, alone, eating crisps at midnight.", "hap-2 sma+2"]] }; });

  /* ---- cheating ---- */
  add("closecall", 6, 2, () => { const p = partner(); return p && BL.people.list().some((x) => x !== p && x.obj.blAf) ? p : null; }, (p) => ({ title: "Face Up", bg: "livingroom", who: p,
    text: "Your phone lights up on the sofa, face up. {n} is nearer. \"Who the hell sends a peach at midnight?\"",
    choices: [["\"Greengrocer. Very keen\"", "~tease.45", "\"Keen little shit,\" says {n}, and goes to make tea. Your heart takes an hour to stop.", "hap-2", "{n} rings the number. You have never moved so fast.", "rel-14 tru-20"], ["Kiss {n} until the screen goes dark", "~bold.6", "It works. You feel like a bastard and a genius.", "spk+10 hap-3", "\"Don't you fucking distract me.\"", "rel-10 tru-15"], ["Hand it over", "", "{n} reads for a long time. \"Get out of my sight,\" very quietly. Then: \"No. Sit. Explain.\"", "rel-30 tru-30 hap-10"]] }));
  add("clues", 1.4, 20, () => partner(), (p) => ({ title: "Not Your Lipstick", bg: "bedroom", who: p,
    text: "A receipt for two dinners. A shirt that smells of somebody else. {n} says, \"Work thing,\" without being asked.",
    choices: [["\"Who is it? Don't bullshit me\"", "", "{n} sits down hard. \"Nobody you know.\" There it is. You were right, and it's shit.", "hap-14 tru-25"], ["Flirt with their friend and let them see", "", "{n} goes purple. \"What the FUCK was that?\" \"Work thing,\" you say.", "hap+4 rel-12 spk+8"], ["Forgive it. Start again", "", "\"I don't deserve that.\" \"No,\" you say. \"You fucking don't.\" You stay.", "hap-6 rel+6 tru-10"], ["Leave", "", "You take the good pan. {n} knows what that means.", "hap-8"]],
    pick: (i) => { if (i === 3) T.breakUp(p, `I left ${nobody(p)}. I took the good pan.`); } }));

  /* ---- money-lovers ---- */
  add("fine", 4, 4, () => (rich() && single() ? stranger(21, 29) : null), (p) => ({ title: "Very, Very Nice Watch", bg: "gala", who: p,
    text: "{n} is unfairly fit and knows it. \"Is that watch real?\" says {n}, already holding your wrist. \"Because damn.\"",
    choices: [["\"Everything on me is real\"", "~bold.8", "\"Prove it,\" says {n}. You leave before the speeches. The watch survives.", "spk+18 hap+12 mon-400", "\"Ew,\" says {n}, and takes your drink with them.", "hap-3"], ["\"It's my dad's. I'm skint\"", "~tease.45", "\"Skint?\" A long look at your mouth. \"...Fuck it. Buy me chips.\"", "spk+14 hap+10", "{n} is gone before you finish the word.", "hap-2"], ["Buy the whole table champagne", "", "{n} sits in your lap for the second bottle and asks about your house for the third.", "spk+12 mon-2000"]],
    pick: (i, r) => keep(p, r.ok ? i : -1, [1]) }));
  add("mum", 3, 6, () => (rich() ? partner() : null), (p) => ({ title: "Mum Has a Folder", bg: "livingroom", who: p,
    text: "Your mum has printed things. Tabs, colours, a photo of {n} at a jeweller's. \"I'm not saying anything. I'm SHOWING you.\"",
    choices: [["Read the folder", "", "Page six: {n} sold their own guitar to buy you that stupid lamp you liked. Mum shuts the folder. \"Well, bugger.\"", "rel+10 hap+8"], ["\"Put it away, Mum\"", "", "\"Fine. When you're living in a fucking bin, don't text me.\" She leaves the folder.", "rel+6 hap-4"], ["Tell {n} about it", "~honest.6", "{n} laughs until they cry. \"I want a copy.\"", "rel+8 tru+12", "\"She had me FOLLOWED?\" It's a long night.", "rel-12"]] }));
  add("game", 2.5, 8, () => (!rich() && single() && state.money < 20000 && state.age <= 40 ? stranger(30, 55) : null), (p) => ({ title: "Play the Game", bg: "rooftop", who: p,
    text: "{n} owns the building you're standing on. You own these shoes, sort of. {n} is definitely looking.",
    choices: [["Lean in: \"Show me the view\"", "~bold.65", "\"Smooth bastard,\" says {n}, delighted. Dinner's on them. So is the taxi home. So are you.", "spk+14 mon+600", "\"The stairs are that way, love.\"", "hap-4"], ["Invent a tragic aunt", "~tease.4", "{n} writes a cheque, then asks which hospital. You say \"the big one\".", "mon+1500 spk+4", "\"That's the plot of last night's telly, you little shit.\"", "hap-6"], ["Tell the truth: you're broke and you like them", "~honest.55", "\"First person all year who's said it.\" It stops being a game somewhere around midnight.", "spk+18 hap+12", "\"How refreshing,\" says {n}, and leaves.", "hap-3"]],
    pick: (i, r) => keep(p, r.ok ? i : -1, [2]) }));
})();
