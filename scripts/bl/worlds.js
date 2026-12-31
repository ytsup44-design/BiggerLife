/* BiggerLife worlds: a personality, a family secret, and Egypt's own way of falling in love.
   Spec: docs/superpowers/specs/2026-12-31-worlds-design.md. state.blWorld. Test link only (?newlook=1) until the user switches it on. */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story; if (!T || sessionStorage.getItem("blNewLook") !== "1") return;
  const W = (BL.worlds = {}), P = Math.random;
  const db = () => (state.blWorld ||= {});
  const egypt = () => String(state.country || "").toLowerCase() === "eg" && !BL.romance.old();

  /* ---- personality: set once, then it adds answers of its own ---- */
  const TRAITS = { Bold: "I say it before I've thought about it.", Shy: "I notice everything and say half of it.", Curious: "I open drawers that aren't mine.", Stubborn: "I've never once lost an argument. I just stop it early.", Soft: "I cry at adverts. Good ones and bad ones." };
  W.trait = () => db().trait;
  const is = (t) => () => db().trait === t;
  const only = (t, choice) => Object.assign(choice, { when: is(t) }); /* an answer only that kind of person has */
  const born = () => { const k = Object.keys(TRAITS), t = (db().trait = k[Math.floor(P() * k.length)]); T.log(`People say I'm ${t.toLowerCase()}. ${TRAITS[t]}`); };

  /* ---- Egypt: a family secret told in clues, then one decision ---- */
  const CLUES = [
    [8, "The Tin Box", "Your grandmother keeps a biscuit tin on top of the wardrobe. There are no biscuits in it. You know because you climbed.", [["Ask what's in it", "", "\"Buttons,\" she says, very fast. You've never seen her sew.", "sma+2"], ["Keep it to yourself", "", "You look at that tin every single visit. It looks back.", "hap+1"]]],
    [15, "A Second Name", "At a wedding, a very old man calls your grandfather by a different name. Your grandfather turns grey and takes him outside.", [["Follow them to the stairs", "~bold.6", "\"Alexandria,\" you hear, and \"before her.\" Then your mother finds you.", "sma+3", "Your mother catches your ear before the second step.", "hap-2"], ["Ask your mother later", "", "She chops onions for a long time. \"Old men get names wrong,\" she says, crying. It might be the onions.", "sma+1"]]],
    [24, "The Envelope", "A letter comes for your grandfather, who died last year. The stamp's from Alexandria, and the writing's careful and old.", [["Open it", "", "\"You promised you'd tell them about me.\" It's signed Nadia. You sit on the floor for a while.", "sma+3"], ["Give it to your grandmother", "", "She reads it standing up, puts it in the biscuit tin, and asks if you've eaten.", "hap+2"]]],
    [30, "Nadia", "Your grandfather had a daughter before your grandmother. Nadia is sixty now, and she's two hours away.", [["Go and see her", "~honest.7", "She has his eyebrows. She's made enough food for nine, in case you all came.", "hap+12 sma+3", "She looks at you through the chain for a long time. \"Another day,\" she says. It isn't a no.", "hap-3"], ["Bring her to Friday lunch, unannounced", "", "Silence. Then your grandmother pulls out a chair. \"I've known for forty years,\" she says. \"Sit. You're thin.\"", "hap+15"], ["Leave it where it is", "", "The tin goes back on the wardrobe. Some nights you do the sum of how old she is.", "hap-4"], only("Curious", ["Read the rest of the tin first", "", "Forty years of bus tickets to Alexandria. Your grandmother bought them. You take the next bus, with her.", "hap+10 sma+5"])]],
  ];
  const clue = () => {
    const d = db(), c = CLUES[d.clue || 0];
    if (!c || state.age < c[0] || BL.busy() || !egypt()) return;
    d.clue = (d.clue || 0) + 1;
    T.play({ title: c[1], bg: "livingroom", text: c[2], choices: c[3] });
  };
  BL.yearly(() => { if (!db().trait) born(); else clue(); });

  /* ---- Egypt: love, from a balcony to a street party. Adults only; the families say yes, and so do both of you. ---- */
  const end = (i) => () => i;
  T.arc("eg-love", {
    title: "The Balcony Across", bg: "street", gap: 1,
    valid: (a, p) => egypt() && p.age >= 18,
    steps: [
      ["{n} from the building opposite is hanging washing at one in the morning. So are you. Neither of you does washing.", [
        ["\"Your sock's escaped\"", "~tease.75", "It's on the baker's awning. {n} laughs so loudly that three windows light up.", "spk+10 hap+5", "{n} says it isn't {n}'s sock and goes in. It's definitely {n}'s sock.", "spk-3"],
        ["\"I've been waiting an hour for you\"", "~bold.55", "{n} drops the pegs. \"An HOUR? In that shitty shirt?\"", "spk+14 hap+6", "{n} shuts the balcony door. The light stays on.", "spk-2"],
        ["Lower a note in the basket", "~sweet.8", "The basket comes back up with your note and half a mango.", "spk+12 hap+5", "The doorman intercepts the basket and eats whatever was in it.", "hap-2"],
        only("Shy", ["Wave with two fingers", "", "{n} waves back with two fingers. It goes on for a week, and neither of you says one word.", "spk+11 hap+4"]),
      ], { jump: (i, r) => (r.ok ? null : "end") }],
      ["Your mother asks who you keep texting. {n}'s name is saved as \"Dentist\".", [
        ["\"It's the dentist\"", "", "\"At midnight,\" says your mother. \"Such a dedicated man.\" She lets it go, for now.", "spk+8"],
        ["Tell her the truth", "~honest.55", "She sits down on your bed. \"Which floor? Do they own or rent?\" She's already on your side.", "spk+6 hap+8", "Your phone spends the night in her apron. {n} sends the dentist a very worried emoji.", "hap-4 spk+4"],
        ["Take the phone to the roof", "", "The pigeons judge you. {n} whispers from the roof opposite, and you can see each other's screens glow.", "spk+12"],
      ]],
      ["You meet by the river. Twenty minutes in, your uncle's taxi pulls up at the kerb.", [
        ["Introduce {n} as a colleague", "~tease.6", "\"What work?\" \"Very important work,\" says {n}. Your uncle drives off doubting it.", "spk+10", "\"You don't have a job,\" says your uncle. Everyone knows by sunset.", "hap-5 spk+6"],
        ["Hide behind a corn seller", "", "The corn seller charges you for the corn AND for the hiding.", "spk+9 hap+4"],
        ["Stand your ground", "~bold.65", "\"Uncle, this is {n}.\" He looks for a long time. \"Get in, both of you, before I change my damn mind.\"", "spk+14 hap+6", "He says nothing at all, which is the worst thing he's ever said.", "hap-6"],
        only("Stubborn", ["\"I'm not getting in the taxi\"", "", "He waits with the meter running. After nine minutes he gives up and buys you both juice.", "spk+13 hap+5"]),
      ]],
      ["{n}'s family is coming on Thursday. Your mother has cleaned the ceiling.", [
        ["Say yes, with everyone watching", "", "The gold goes on your hand. Your aunt ululates so hard that the neighbours answer.", "hap+15 spk+10"],
        ["Ask to talk to {n} alone first", "", "In the kitchen: \"Is this yours, or theirs?\" \"Mine,\" says {n}. \"You?\" You nod, and carry the tea back in.", "hap+14 tru+10"],
        ["Say you're not ready", "", "A very long sip of tea. {n} nods slowly. The pastries go home uneaten.", "hap-8 spk-10"],
      ], { jump: (i) => (i === 2 ? "end" : null), pick: (i) => { if (i < 2) { const a = T.running("eg-love"); if (a) a.yes = true; } } }],
    ],
    end: (a, p) => {
      if (!a.yes || !p) return;
      T.together(p); try { if (window.MARRIAGE && MARRIAGE.wed) MARRIAGE.wed(p.obj, { venue: "Hall" }); } catch (x) { console.warn("[bl] worlds wed", x); }
      T.finish("The Whole Street", `There are lights from your balcony to ${p.obj.first}'s. A speaker the size of a fridge. Your grandmother dances sitting down, and the doorman takes credit for everything.`, [["Married", 1]]);
    },
  });
  T.event({ id: "eg-love", w: 8, gap: 12, when: () => egypt() && !T.partner() && !T.running("eg-love") && state.age >= 18 && state.age <= 40, run: () => { const p = T.make({ ages: [Math.max(18, state.age - 3), Math.max(21, state.age + 5)] }); T.step(T.begin("eg-love", p.obj)); } });
  W.TRAITS = TRAITS; W.is = is; W.CLUES = CLUES;
})();
