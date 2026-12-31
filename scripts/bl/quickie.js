/* BiggerLife: the short version of Make Love. Two taps: talk dirty, the door closes, the aftermath. Grown-ups only, never cousins or family, never graphic.
   What they say depends on their job, what you are to each other, their nature and the place, and the same line isn't used twice running. Test link only (?newlook=1). */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, V = BL && BL.love; if (!T || !V || !BL.closeup || sessionStorage.getItem("blNewLook") !== "1") return;
  const Q = (BL.quickie = {});
  /* [job words, their line, what happens] */
  const JOB = [
    [/chef|cook|baker|barista|wait/i, "\"I've had my hands in dough all fucking day. Come here, you're the good part.\"", "There's flour in places flour has no business being."],
    [/doctor|nurse|surgeon|dentist|vet|paramedic/i, "\"Doctor's orders: trousers off, stop talking.\"", "The examination is extremely thorough and runs well over."],
    [/danc|strip|model|actor|actress|singer|music|dj/i, "\"Sit down, shut up, and watch what I can do.\"", "The chair never fully recovers."],
    [/police|officer|soldier|military|guard|fire/i, "\"Hands where I can see them. No, lower, you menace.\"", "Somebody gets arrested for eleven minutes and enjoys every one."],
    [/teacher|professor|lecturer/i, "\"You've been disgraceful all day. Stay behind.\"", "Full marks. Messy handwriting."],
    [/build|mechanic|plumb|electric|farm|driver|carpent/i, "\"I'm filthy, I stink of work and I want you right now. Problem?\"", "Handprints. So many handprints."],
    [/lawyer|boss|manag|director|ceo|bank|account|engineer|office/i, "\"Cancel your damn evening. This meeting's mandatory.\"", "Any other business is raised twice."],
    [/artist|writer|photo|design|tattoo/i, "\"Hold still. I want to remember your face right before you lose it.\"", "Nothing gets drawn. Paint gets everywhere."],
    [/student/i, "\"I should be revising. Fuck revising.\"", "The textbook is found under the bed in June."],
    [null, "\"I've been thinking about your arse since breakfast.\"", "Dinner is eventually eaten at midnight, standing up."],
    [null, "\"Get over here before I get sensible.\"", "Neither of you gets sensible."],
  ];
  const BOND = { wife: "\"Kids, bills, bins. Tonight you're mine again, you sexy bastard.\"", lover: "\"You've got that look. That 'ruin my week' look.\"", ex: "\"This is a terrible fucking idea. Lock the door.\"", other: "\"We both know why you came round. Say it.\"" };
  const PLACE = [["bedroom", "love-nice", "Drag them to bed"], ["livingroom", "livingroom", "Right here on the sofa"], ["workspace", "workspace", "Their workplace, after hours"], ["love-car", "love-car", "The back of the car"], ["bathroom", "bathroom", "The shower"]];
  const AFTER = ["\"Same time tomorrow, or are you too fragile?\"", "\"I can't feel my legs. Smug prick.\"", "\"Don't you dare look that pleased with yourself.\"", "\"Right. Toast. I've earned fucking toast.\"", "\"If anyone asks, we were doing a jigsaw.\"", "\"Well, shit. Again, later.\""];
  const fresh = (p, key, list) => { const o = p.obj, n = (o.blQk ||= {}); let i = Math.floor(Math.random() * list.length); if (i === n[key]) i = (i + 1) % list.length; n[key] = i; return list[i]; };
  const job = (p) => String(p.obj.job || (p.obj.prof && p.obj.prof.job) || "");
  const bond = (p) => (p.obj.married ? "wife" : p.kind === "lover" ? "lover" : p.kind === "ex" ? "ex" : "other");
  Q.can = (p) => state.age >= 18 && p.age >= 18 && !p.obj.blCousin && V.can(p) && (p.kind === "lover" || p.kind === "ex");
  Q.open = (p) => {
    const hit = JOB.filter(([re]) => re && re.test(job(p))), j = hit[0] || fresh(p, "j", JOB.filter(([re]) => !re));
    const used = fresh(p, "pl", PLACE.map((_, i) => i)), places = [0, 1, 2].map((k) => PLACE[(used + k) % PLACE.length]);
    const tone = ["bold.8", "tease.75", "sweet.85"];
    T.play({ title: "Quickie", bg: "livingroom", who: p, text: `${fresh(p, "o", [j[1], BOND[bond(p)]])}`,
      choices: places.map(([, bg, label], i) => [label, `~${tone[i]}`, `The door bangs shut. ${j[2]} Later: ${fresh(p, "a", AFTER)}`, "spk+12 hap+12", "\"Not tonight, you horny sod. Cuddle and telly.\" It's honestly quite nice.", "hap+2 rel+2"]),
      pick: (i, r) => { if (r.ok) { p.obj.intimate = true; p.obj.lovedAt = state.age; } } });
  };
  BL.closeup.extend((p, tab) => (tab === "love" && Q.can(p) ? [{ id: "quickie", label: "Quickie", cls: "pink", fn: () => { BL.closeup.close(); Q.open(p); } }] : []));
})();
