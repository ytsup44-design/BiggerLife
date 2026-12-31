/* BiggerLife military: the people and the life around the service that's already there (enlisting, ranks, deployment, war and medals
   stay as they are). Drill sergeant, bunkmates, a rival, letters home, leading the squad, coming home, veteran life, and romance between
   adults. Both eras. Test link only (?newlook=1). */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, V = BL && BL.love;
  let on = false; try { on = sessionStorage.getItem("blNewLook") === "1"; } catch {}
  if (!on || !T || !V || typeof inService !== "function") return;
  const { roll } = T, P = Math.random;
  const live = () => typeof state !== "undefined" && !!state.lifeId && !state.dead && state.age >= 18 && !BL.confined();
  const serving = () => live() && inService();
  const old = () => typeof isOldEra === "function" && isOldEra();
  const branch = () => { const c = state.job?.c || ""; return /air|space/i.test(c) ? "air" : /navy|marine|coast/i.test(c) ? "navy" : "army"; };
  const get = (o) => BL.people.find(o) || T.person(o);
  const put = (t, p) => String(t).split("{n}").join(p ? p.obj.first : "They");
  const scene = (p, s, done = T.close) => T.play({ title: s[0], bg: s[1], who: p || undefined, text: put(s[2], p), choices: s[3].map((c) => c.map((x, i) => (i === 1 || i === 3 || i === 5 ? x : x && put(x, p)))) }, done);
  const event = (id, w, gap, find, run) => T.event({ id: `mil-${id}`, w, gap, when: () => find() || null, run });

  const CAST = { sarge: ["Drill sergeant", 38, 50], mate: ["Bunkmate", 19, 30], rival: ["Your rival", 20, 32], medic: ["Medic", 22, 36], local: ["Lives near the base", 21, 34], chief: ["Your officer", 28, 42] };
  const cast = (k) => {
    const d = (state.blMil ||= {}), [job, lo, hi] = CAST[k];
    if (d[k]) return get(d[k]);
    const opp = k !== "sarge" && k !== "mate", age = Math.max(lo, Math.min(hi, k === "sarge" || k === "chief" ? lo + 4 : state.age));
    const p = T.make({ g: opp ? (PG() === "f" ? "m" : "f") : k === "mate" ? PG() : P() < 0.6 ? "m" : "f", ages: [Math.max(19, age - 2), age + 3] }); p.obj.job = job; d[k] = p.obj; return p;
  };
  const home = () => T.partner();

  /* ================= on base ================= */
  event("sarge", 8, 2, serving, () => { const p = cast("sarge"); scene(p, ["Inspection", "field", old() ? "{n} finds one dull button and speaks about it for nine minutes, close to your face." : "{n} finds one crease in your bed and speaks about it for nine minutes, close to your face.", [["\"Yes, Sergeant\"", "~honest.8", "{n} grunts. From {n}, that's a cuddle.", "hap+6 milperf+4", "\"Did I ASK?\" Push-ups.", "hea+2 hap-4"], ["Don't laugh. Whatever you do", "~bold.5", "You hold it. {n}'s own mouth twitches first.", "hap+12 milperf+4", "You snort. The whole platoon runs.", "hea+3 hap-6"], ["Ask after {n}'s cat", "~tease.35", "A long silence. \"...She's had kittens.\" You're safe for a year.", "hap+14 milperf+6", "There is no cat. There has never been a cat.", "hap-8"]]]); });
  event("mate", 9, 2, serving, () => { const p = cast("mate"); scene(p, roll([
    ["Bottom Bunk", "dorm", "Lights out. {n} hangs upside down from the top bunk. \"Are you awake? I've got a sausage and a problem.\"", [["Hear the problem, eat the sausage", "", "It's about a girl, or a boy, or a sock. You're family now.", "hap+12 rel+10"], ["\"Sleep, you lunatic\"", "", "{n} eats the sausage alone, wounded.", "hap+4"]]],
    ["Cover for Me", "evening", "{n} isn't back and roll call is in four minutes.", [["Stuff the bed with boots", "~bold.55", "It passes. {n} owes you for life.", "tru+14 rel+14 hap+8", "The boots are counted. You both scrub for a month.", "hap-6 rel+8"], ["Run and find them", "~tease.65", "Found, carried, buttoned, on parade with nine seconds spare.", "hea+3 rel+12", "Too late.", "hap-4"]]]])); });
  event("rival", 7, 2, serving, () => { const p = cast("rival"); const heat = p.obj.blHeat || 0; scene(p, heat >= 1 ? ["Behind the Stores", "evening", "You and {n} are arguing about who won, very close, and have stopped hearing the words.", [["Kiss {n}", "~bold.7", "\"About fucking time,\" says {n}, into your mouth.", "milheat+2 spk+20 hap+12", "{n} steps back. \"Not yet.\" Yet.", "milheat+1"], ["\"I won. Goodnight\"", "~tease.6", "{n} lies awake and you both know it.", "milheat+1 spk+10", "{n} won, actually.", "hap-4"]]] : ["The Obstacle Course", "field", "{n} is one rope ahead and looking round to make sure you've noticed.", [["Beat {n}", "~bold.5", "By a nose. {n} is furious and interested.", "milheat+1 hea+4 hap+10 milperf+6", "Face first into the water. {n} applauds.", "hap-4 hea+2"], ["Offer a hand up the wall", "", "{n} takes it, and hates that they took it.", "milheat+1 tru+8"]]]); });
  const BR = {
    army: ["The Long March", "ln-camp", "Thirty kilometres, full pack, one of you crying quietly and it might be you.", [["Start a filthy song", "~tease.7", "Forty voices and a verse about the colonel's aunt. The miles go.", "hap+14 milperf+4", "The colonel is behind you.", "hap-8"], ["Carry someone else's pack", "~bold.55", "Nobody forgets it.", "milperf+10 hea-2 hap+8", "You carry both for one kilometre, then lie down.", "hea-5"]]],
    navy: ["Heavy Weather", "ship", "The ship is doing something ships shouldn't. So is your dinner.", [["Stay at your post", "~bold.6", "Ten hours, drenched. The old hands shift up to give you a seat after.", "milperf+10 hap+10", "You stay at your post and decorate it.", "hap-6 hea-3"], ["Help below deck", "", "Buckets, blankets, gallows jokes. Friends for life.", "hap+8 rel+8"]]],
    air: ["Callsign", "jet", "Tonight you get your flying name. The squadron is drunk and creative.", [["Take it with grace", "~honest.6", "\"Goose Poo\" it is. You'll answer to it at your funeral.", "hap+12 milperf+4", "You argue. It gets worse.", "hap+6"], ["Buy a round and lobby", "", "Expensive. You're \"Falcon\". Worth it.", "mon-200 hap+10"]]],
  };
  event("branch", 8, 2, () => (serving() && !old() ? true : null), () => scene(null, BR[branch()]));
  event("medic", 6, 3, serving, () => { const p = cast("medic"); scene(p, ["Patched Up", "hospital", "{n} is stitching your hand and not looking as bored as usual. \"You keep turning up. Clumsy, or keen?\"", [["\"Keen\"", "~tease.65", "The stitches take much longer than stitches take.", "milheat+1 spk+14 hap+8", "\"Clumsy,\" decides {n}, and pulls the thread tight.", "hea-1"], ["Don't flinch. Show off", "~bold.4", "\"Idiot,\" says {n}, fondly.", "milheat+1 spk+8", "You faint.", "hap-4"]]]); });
  event("local", 6, 3, serving, () => { const p = cast("local"); scene(p, ["Weekend Leave", "booth", "{n}, who lives in town, has seen a thousand uniforms. \"Let me guess. You ship out soon and you're very lonely.\"", [["\"Just the second one\"", "~honest.65", "{n} moves up. The last bus goes without you.", "milheat+2 spk+18 hap+12", "\"Aren't you all.\"", "hap-2"], ["Dance badly", "", "So badly that {n} has to take over, holding on tight.", "milheat+1 spk+12 hap+10"]]]); });
  event("chief", 4, 4, serving, () => { const p = cast("chief"); scene(p, ["Door Closed", "office", "{n} outranks you and shouldn't be looking at you like that, and knows it. \"This is a terrible idea. Tell me to go and I'll go, and nothing changes for you.\"", [["\"Lock it\"", "", "Two careers on the line, and neither of you cares for one whole hour.", "milheat+2 spk+22 hap+10 milsecret+1"], ["\"Go\"", "", "\"Right,\" says {n}, and goes. Your reports stay exactly as fair as before.", "sma+1"]]]); });

  /* when it's got hot enough, the usual Make Love (the door shuts) */
  event("together", 14, 1, () => { if (!serving()) return null; return ["rival", "medic", "local", "chief", "mate"].find((k) => (state.blMil?.[k]?.blHeat || 0) >= 2 && state.blMil[k].lovedAt !== state.age) || null; }, (k) => { const p = cast(k); T.keepFriend(p); const now = get(p.obj); if (!V.can(now)) return T.close(); BL.closeup.open(now); BL.closeup.ask(`"Nobody's due back till six," says ${p.obj.first}.`, [{ id: "mil-go", label: "Shut the door", cls: "pink", fn: () => V.open(now, true, true) }, { id: "mil-later", label: "Not tonight", fn: () => BL.closeup.redraw() }]); });
  event("secret", 10, 2, () => (serving() && state.blMil?.secret ? true : null), () => scene(cast("sarge"), ["Somebody Talks", "bossoffice", "{n} shuts the file. \"I hear things. Is there anything I need to hear twice?\"", [["\"No, Sergeant\"", "~bold.6", "{n} looks at you for a long time. \"Then be quieter about nothing.\"", "hap+4", "It's out. A formal telling-off. Nobody loses a job over love.", "hap-10 milperf-6"], ["Own up", "~honest.55", "{n} moves one of you to another unit. Now it's allowed.", "tru+10 hap+6 milclear+1", "A very long afternoon of forms.", "hap-8 milclear+1"]]]));

  /* ================= lead the squad: three quick calls ================= */
  const CALLS = [
    ["Fog. The map says left, your gut says right.", ["Trust the map", "Trust your gut", "Stop and check properly"], 2],
    ["One of yours has twisted an ankle.", ["Leave them with a flare", "Take turns carrying", "Order them to walk"], 1],
    ["A farmer is shouting that the bridge is bad.", ["Cross fast", "Listen to him", "Send the heaviest first"], 1],
    ["Your youngest is frozen with nerves.", ["Shout", "Stand beside them and talk", "Ignore it"], 1],
    ["Supper is one tin between six.", ["Eat first, you're in charge", "Serve yourself last", "Let them fight for it"], 1],
    ["Orders are muddled and contradict each other.", ["Guess", "Ask to have them repeated", "Do both badly"], 1],
  ];
  const lead = (n, score) => {
    if (n === 3) { const good = score >= 2; T.apply(good ? "milperf+12 hap+12 sma+1" : "milperf-4 hap-6"); renderStats(); return T.finish(good ? "They'd Follow You" : "Long Walk Home", good ? "All back, all fed, and somebody calls you \"boss\" without sarcasm." : "All back, eventually. Nobody's speaking to you until breakfast.", []); }
    const c = state.blMil.calls[n], b = T.page("Lead the Squad", null); T.stage(b, "field", [cast("mate")]); b.append(BL.el("p", "bl-hint big", c[0]));
    BL.estate.acts(b, c[1].map((l, i) => [l, () => lead(n + 1, score + (i === c[2] ? 1 : 0)), `mil-call-${i}`]));
  };
  event("lead", 9, 2, () => (serving() && (state.milYears || 0) >= 2 ? true : null), () => { cast("mate"); state.blMil.calls = [...CALLS].sort(() => P() - 0.5).slice(0, 3); lead(0, 0); });
  T.fx.milperf = (n) => { if (state.job) state.job.perf = Math.max(0, Math.min(100, (state.job.perf ?? 50) + n)); return null; };
  T.fx.milheat = (n, p) => { if (p) p.obj.blHeat = (p.obj.blHeat || 0) + n; return null; };
  T.fx.milsecret = () => { state.blMil.secret = 1; return null; };
  T.fx.milclear = () => { state.blMil.secret = 0; return null; };

  /* ================= home, while you're away, and coming back ================= */
  event("letter", 10, 1, () => (serving() && home() ? home() : null), (w) => scene(w, [old() ? "A Letter, Six Weeks Old" : "A Call From Home", old() ? "evening" : "dorm", roll(["\"The bed's too big and the neighbour's offered to fix the roof. I said no. Twice.\"", "\"I wore your shirt to sleep. It doesn't smell of you now. Come home.\"", "\"I'm not fine. I'm saying it so you don't guess.\""]), [["Answer with everything", "", "{n} keeps it under the pillow.", "rel+10 tru+8 hap+10 milwrote+1"], ["Answer with something filthy", "~tease.6", "\"You absolute animal,\" comes back. \"Send another.\"", "spk+16 hap+10 milwrote+1", "Your officer reads it first.", "hap-8 milwrote+1"], ["Too tired. Tomorrow", "", "Tomorrow is a long way off out here.", "res+10 rel-8"]]]));
  T.fx.milwrote = () => { state.blMil ||= {}; state.blMil.wrote = state.age; return null; };
  event("leave", 8, 3, () => (serving() && home() ? home() : null), (w) => { const waited = (state.blMil?.wrote || 0) >= state.age - 2; scene(w, waited ? ["Platform Two", "nighttrain", "{n} sees you, drops everything, and runs. You're lifted, kissed and cried on in front of strangers.", [["Don't let go", "", "You don't leave the house for two days.", "spk+24 hap+20 rel+12"], ["\"You smell so good\"", "", "\"You don't,\" sobs {n}. \"Bath. Now. I'm coming in.\"", "spk+20 hap+18"]]] : ["Nobody on the Platform", "nighttrain", "{n} is at home. \"I got used to it,\" says {n}. \"That's what frightens me.\"", [["Stay up and talk till morning", "~honest.6", "It hurts, and it works.", "rel+16 tru+12 res-10", "Some of the distance stays.", "res+8"], ["Pretend nothing's changed", "", "It has.", "rel-12 res+12"]]]); });
  const vet = () => (live() && !inService() && (state.veteran || state.veteran1800) && !state.veteran?.dishonorable ? true : null);
  event("night", 10, 3, vet, () => scene(home(), ["2:40 a.m.", "bedroom", home() ? "You wake up on the floor. {n} is kneeling a careful distance away, saying your name." : "You wake up on the floor again, sweating, sure it's happening.", [["Get proper help", "", "It takes months and it's worth every one. The nights get long and boring.", "hea+10 hap+14 mon-300"], ["Ring someone who was there", "", "They pick up on the first ring. They were awake too.", "hap+10"], ["\"I'm fine\"", "", "You say it very convincingly.", "hap-10 hea-4"]]]));
  event("reunion", 7, 4, vet, () => { const p = cast("mate"); scene(p, ["Ten Years Older", "booth", "{n} has less hair, more stomach and exactly the same laugh.", [["Stay till they stack the chairs", "", "Every story gets bigger. All of them are true.", "hap+18 mon-80"], ["Raise one to those who aren't here", "", "Quiet. Then somebody starts the filthy song.", "hap+10 sma+1"]]]); });
  event("parade", 5, 5, vet, () => scene(null, ["The Parade", "street", "Your jacket is tighter than it was. A small child salutes you, very badly and very seriously.", [["Salute back", "", "You mean it more than any you gave in uniform.", "hap+14"], ["Give the child your badge", "", "The child's parent cries. You pretend it's the wind.", "hap+12"]]]));
})();
