/* BiggerLife health: a doctor's room with a face in it, warning signs before the serious things, treatment that costs, a ward you can
   walk around, somebody looking after you, love in a hospital (adults) and stories for people who work there. Built on the existing
   illnesses, prices and doctors. Test link only (?newlook=1). */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, V = BL && BL.love;
  let on = false; try { on = sessionStorage.getItem("blNewLook") === "1"; } catch {}
  if (!on || !T || !V || !BL.townRows || typeof ills !== "function") return;
  const { roll } = T, P = Math.random;
  const live = () => typeof state !== "undefined" && !!state.lifeId && !state.dead && !BL.confined();
  const adult = () => live() && state.age >= 18;
  const word = (i) => (typeof illWord === "function" ? illWord(i.name) : i.name);
  const get = (o) => BL.people.find(o) || T.person(o);
  const other = () => (PG() === "f" ? "m" : "f");
  const put = (t, p) => String(t).split("{n}").join(p ? p.obj.first : "They");
  const scene = (p, s, done = T.close, wear) => T.play({ title: s[0], bg: s[1], who: p || undefined, wear, text: put(s[2], p), choices: s[3].map((c) => c.map((x, i) => (i === 1 || i === 3 || i === 5 ? x : x && put(x, p)))) }, done);
  const event = (id, w, gap, find, run) => T.event({ id: `hl-${id}`, w, gap, modern: 1, when: () => (live() ? find() || null : null), run });

  /* ================= the people at the hospital: the same faces every time ================= */
  const STAFF = { doc: ["Doctor", 34, 60], nurse: ["Night nurse", 24, 40], surgeon: ["Surgeon", 32, 48], physio: ["Physio", 23, 38], bed: ["In the next bed", 20, 40], old: ["Ward regular", 74, 90] };
  const staff = (k) => {
    const d = (state.blWard ||= {}), [job, lo, hi] = STAFF[k];
    if (d[k]) return get(d[k]);
    const young = k !== "doc" && k !== "old", age = young && state.age >= 18 ? Math.max(20, Math.min(hi, state.age)) : Math.round(lo + P() * (hi - lo));
    const p = T.make({ g: young ? other() : P() < 0.5 ? "m" : "f", ages: [Math.max(20, age - 4), Math.max(24, age + 4)] }); p.obj.job = job; d[k] = p.obj; return p;
  };

  /* ================= the doctor's room ================= */
  const cure = (ill, chance) => {
    if (P() < chance) { const l = ills(), i = l.indexOf(ill); if (i >= 0) l.splice(i, 1); return true; }
    ill.attempts = (ill.attempts || 0) + 1; return false;
  };
  const room = (doctor, ill) => {
    const d = staff("doc"), full = treatmentPrice(ill), cheap = Math.round(full * 0.4), odds = (MED[ill.name]?.cure ?? 0.6);
    const b = T.page("The Doctor's Room", T.close); T.stage(b, "hospital", [d], "smart");
    b.append(BL.el("p", "bl-hint big", `"It's ${word(ill)}," says ${d.obj.first}, and turns the screen round so you can see. "You've got choices. None of them is magic."`));
    const go = (price, ch, text) => () => {
      if (price && !canPay(price)) return T.finish("The Desk", "The woman at the desk says a number. You don't have it. She's very sorry, and doesn't move the form.", [], T.close);
      if (price) payMedical(price, ill);
      const ok = cure(ill, ch); if (ok) state.stats.Health = Math.min(100, state.stats.Health + 6); renderStats();
      T.finish(ok ? "It Worked" : "Not Yet", ok ? text : `"That didn't shift it," says ${d.obj.first}. "Come back. We try the next thing. Don't disappear on me."`, []);
    };
    BL.estate.acts(b, [["The proper treatment", go(full, Math.min(0.95, odds + 0.1), "Weeks of it, boring and awful, and then one morning you realise you're fine."), "hl-full", usd(full)],
      ["The cheaper one", go(cheap, odds * 0.55, "You got lucky. The cheap one did it."), "hl-cheap", `${usd(cheap)}, works less often`],
      ["Rest and hope", go(0, odds * 0.2, "Bed, water, stubbornness. Somehow it went."), "hl-wait", "Free. Usually not enough"]]);
  };
  const visit0 = window.visitDoctor;
  if (visit0) window.visitDoctor = (doctor) => {
    const ill = ills().find((i) => i.known && !i.gene);
    if (!ill) return visit0(doctor);
    screen.classList.remove("open"); room(doctor, ill);
  };

  /* ================= signs first ================= */
  const serious0 = window.seriousIllnessEvent;
  if (serious0) window.seriousIllnessEvent = () => {
    if (state.blSign || state.age < 18) return serious0();
    state.blSign = { at: state.age };
  };
  const SIGN = ["You're tired in a way that sleep isn't fixing.", "There's an ache that's moved in and started getting post.", "You're out of breath on stairs you used to run up.", "You've lost weight you didn't try to lose."];
  event("sign", 40, 1, () => state.blSign && !state.blSign.seen, () => { state.blSign.seen = 1; const d = staff("doc");
    scene(null, ["Something's Off", "bedroom", roll(SIGN), [["Book the doctor this week", "", `${d.obj.first} listens properly. It's early. Early is the whole point.`, "hlcaught+1 hea+3 mon-120"], ["\"It's nothing\"", "", "You say that twice more over the year.", "hap+1"]]]); });
  T.fx.hlcaught = () => { if (P() < 0.8) state.blSign = null; return null; };
  BL.yearly(() => { const s = state.blSign; if (s && s.seen && state.age > s.at + 1) { state.blSign = null; serious0(); } });

  /* ================= who looks after you ================= */
  const sick = () => ills().find((i) => i.known);
  const carer = () => { const l = BL.people.list().filter((p) => !p.obj.dead && p.age >= 14 && (p.kind === "lover" || p.kind === "parent" || p.kind === "friend")); return l.find((p) => p.kind === "lover") || (l.length ? roll(l) : null); };
  event("care", 12, 2, () => { const i = sick(), p = carer(); return i && p ? { i, p } : null; }, ({ i, p }) => scene(p, ["Looked After", "bedroom", `{n} has turned up with soup, a thermometer and strong views about ${word(i)}.`, [["Let them fuss", "", "You're tucked in so tight you can't reach the remote. It's lovely.", "hea+6 hap+10 rel+8"], ["\"I'm fine. Go home\"", "~honest.35", "{n} leaves the soup and goes, respecting it.", "hap+2", "{n} stays anyway, offended, for three days.", "hea+4 rel+2"], ["Be honest: you're scared", "", "{n} holds your hand and doesn't say anything stupid.", "tru+12 hap+8 rel+6"]]]));

  /* ================= the ward ================= */
  const love = (p, start) => { const n = (p.obj.blHeat = (p.obj.blHeat || 0) + 1); return n >= 3 ? () => { T.keepFriend(p); T.together(p); renderStats(); BL.closeup.open(get(p.obj)); } : start; };
  const WARD = {
    nurse: ["Night nurse", "3 a.m.", "\"Can't sleep, or won't?\" says {n}, and sits on the end of the bed, which is completely against the rules.", [["\"Your fault. You keep walking past\"", "~tease.6", "\"Your pulse is a fucking disgrace,\" whispers {n}, not letting go of your wrist.", "spk+14 hap+10", "\"Sleep, trouble.\"", "hap+3"], ["Tell them what's frightening you", "", "{n} stays until it's light.", "tru+14 hap+8 spk+6"], ["Trade secret biscuits", "", "Crumbs in the bed. A criminal partnership.", "spk+8 hap+10"]]],
    surgeon: ["Surgeon", "Rounds", "{n} arrives with six students and no manners. \"Interesting case,\" says {n}, meaning your thigh.", [["\"Eyes up here, doctor\"", "~bold.55", "Six students look at the floor. {n} goes scarlet, and comes back alone at lunch.", "spk+16 hap+10", "\"I've seen better,\" says {n}. Ouch.", "hap-4"], ["\"Do you ever sleep?\"", "~honest.7", "The arrogance drops for a second. \"Not since Tuesday.\"", "spk+10 tru+10", "\"Do you ever stop talking?\"", "hap+2"]]],
    physio: ["Physio", "Ten More", "\"Ten more,\" says {n}, with both hands on your hips to 'keep you straight'.", [["Do all ten, looking at them", "~tease.65", "\"Christ. Stop looking at me like that or we'll both fall over.\"", "spk+14 hea+6", "You fall on number four, on top of {n}. Professional silence.", "hea+2 hap+6"], ["Complain bitterly", "", "\"Whinge all you like, gorgeous, you're still doing them.\"", "hea+6 spk+6"]]],
    bed: ["In the next bed", "The Curtain", "{n} pulls back the curtain, in the same terrible gown. \"I can hear you being bored.\"", [["Play cards for jelly", "", "{n} cheats beautifully.", "hap+12 spk+8"], ["\"Show me your scar\"", "~tease.6", "You compare. It goes further than scars should.", "spk+14 hap+10", "It's in a place {n} won't be showing anyone.", "hap+8"]]],
  };
  const meet = (k) => () => { const p = staff(k), w = WARD[k]; scene(p, [w[1], "hospital", w[2], w[3]], love(p, () => L.ward())); };
  const OTHER = {
    old: () => scene(staff("old"), ["The Card Shark", "hospital", "{n}, eighty-something, deals you in without asking. There's an ace up that dressing gown.", [["Call them on it", "~bold.5", "\"Finally, one with eyes,\" says {n}, and teaches you the trick.", "sma+2 hap+10", "No ace. {n} is mortally offended and very pleased.", "mon-20 hap+6"], ["Lose graciously", "", "{n} tells you about a whole life between hands.", "mon-20 hap+10 sma+1"]]], () => L.ward()),
    visit: () => { const p = BL.people.list().filter((x) => !x.obj.dead && x.kind !== "new" && x.age >= 10); const v = p.length ? roll(p) : null; if (!v) return T.finish("Visiting Hours", "Visiting hours come and go. You watch the door more than you meant to.", [], () => L.ward()); scene(v, ["Visiting Hours", "hospital", v.kind === "ex" ? "It's {n}. With grapes. \"I heard. Don't make it weird.\"" : "{n} arrives with grapes and eats most of them.", [["Be glad to see them", "", "An hour of normal life, delivered.", "hap+12 rel+8"], ["Milk it", "~tease.7", "You get your back rubbed and your pillows done.", "hap+14", "\"You've got a cold, not a war wound.\"", "hap+4"]]], () => L.ward()); },
    escape: () => scene(null, ["The Great Chip Escape", "hospital", "The chip shop is ninety metres away. You're in a gown that doesn't close.", [["Go", "~bold.55", "Hot chips, cold bum, total victory.", "hap+18 hea-2", "Matron. In the lift. She says nothing for a very long time.", "hap-4"], ["Send the old one in the next bay", "", "Done in eight minutes, for a fee of half your chips.", "mon-10 hap+10"]]], () => L.ward()),
  };
  const L = (BL.ward = {});
  L.ward = () => {
    const b = T.page("The Ward", T.close), i = sick(); T.stage(b, "hospital", [staff("nurse"), staff("old")], "sleep");
    b.append(BL.el("p", "bl-hint big", i ? `Bed 14. You're in for ${word(i)}.` : "Back on the ward, visiting. It smells the same."));
    BL.estate.acts(b, [...(adult() ? ["nurse", "surgeon", "physio", "bed"].map((k) => { const p = staff(k); return [`${p.obj.first}, ${STAFF[k][0].toLowerCase()}`, meet(k), `hl-${k}`, (p.obj.blHeat || 0) ? "You've got history" : ""]; }) : []),
      ["Play cards with the old one", OTHER.old, "hl-old"], ["Visiting hours", OTHER.visit, "hl-visit"], ["Escape for chips", OTHER.escape, "hl-escape"]]);
  };
  const medic = () => !!state.job && /nurse|doctor|surgeon|physician|physio|paramedic|midwife/i.test(state.job.t || "");
  BL.townRows.push(["ward", "love", "health/medical-doctor.png", "Hospital", "The ward, the staff, visiting hours", () => live() && state.age >= 14 && (!!sick() || medic() || !!state.blWard), () => { screen.classList.remove("open"); L.ward(); }]);
  /* out of hospital: somebody you flirted with rings */
  event("after", 14, 2, () => { if (!adult() || sick()) return null; const k = ["nurse", "surgeon", "physio", "bed"].find((x) => (state.blWard?.[x]?.blHeat || 0) >= 1 && !state.blWard[x].blCoffee); return k || null; }, (k) => { const p = staff(k); p.obj.blCoffee = 1; scene(p, ["Coffee, No Gowns", "cafe", "{n} has your number and, now that you're nobody's patient, an afternoon off. \"You look different with your arse covered.\"", [["\"Want to check?\"", "~bold.65", "The coffee doesn't get finished.", "hlheat+2 spk+20 hap+10", "\"Slow down, patient.\"", "hlheat+1 hap+4"], ["Talk for three hours", "", "No monitors, no curtain. Still easy.", "hlheat+1 tru+10 spk+10"]]], () => { if (p.obj.blHeat >= 2) { T.keepFriend(p); const now = get(p.obj); if (V.can(now)) { BL.closeup.open(now); return BL.closeup.ask("\"My place is five minutes away.\"", [{ id: "hl-go", label: "Shut the door", cls: "pink", fn: () => V.open(now, true, true) }, { id: "hl-later", label: "Another day", fn: () => BL.closeup.redraw() }]); } } T.close(); }); });
  T.fx.hlheat = (n, p) => { if (p) p.obj.blHeat = (p.obj.blHeat || 0) + n; return null; };

  /* ================= working there ================= */
  const work = (id, w, find, make) => event(id, w, 2, () => (adult() && medic() ? find() : null), make);
  work("cupboard", 8, () => true, () => { const p = staff("physio"); scene(p, ["The Linen Cupboard", "hospital", "End of a double shift. {n} pulls you in among the clean sheets. \"Five minutes. I can't look at you across another fucking bedpan.\"", [["Make it count", "", "You come out with a pillowcase in your hair and a very straight face.", "spk+18 hap+14 hlheat+1"], ["\"Not here\"", "", "\"Tonight then,\" says {n}, and means it.", "spk+10 hlheat+1"]]]); });
  work("patient", 7, () => true, () => { const p = staff("bed"); scene(p, ["\"You Looked After Me\"", "street", "{n} was your patient last spring. Now {n} is upright, dressed and blocking the pavement. \"Am I allowed to fancy you yet?\"", [["\"You're discharged. Fire away\"", "~tease.65", "Dinner, and no mention of bowels until dessert.", "spk+16 hap+12 hlheat+1", "{n} mentions bowels immediately.", "hap+6"], ["\"Better not\"", "", "Very proper. You think about it for a week.", "sma+1"]]]); });
  work("friend", 6, () => true, () => { const p = staff("surgeon"); scene(p, ["The Corridor", "hospital", "{n} has been in the corridor for seven hours waiting on a friend's operation, and you're the only one who's explained anything.", [["Sit down and stay", "", "\"Thank you,\" says {n}, and leans on your shoulder. Later you swap numbers.", "tru+12 spk+10 hlheat+1"], ["Fetch terrible coffee", "~sweet.8", "It's the worst coffee {n} has ever been grateful for.", "spk+8 hlheat+1", "You spill it on them.", "hap+2"]]]); });
  work("night", 9, () => true, () => scene(staff("old"), ["The Long Night", "hospital", "{n} can't sleep and doesn't want to be alone, and you've got fourteen other patients.", [["Ten minutes you don't have", "", "{n} is asleep in eight. It was the best thing you did all week.", "hap+14 sma+1"], ["Promise to come back, and do", "~honest.75", "You keep it. {n} notices that you kept it.", "hap+10 mon+100", "You forget. In the morning {n} says it's fine.", "hap-8"]]]));
})();
