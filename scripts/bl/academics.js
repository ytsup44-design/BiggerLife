/* BiggerLife academics: subject marks, Study Harder per subject, and what the marks are good for after high school.

   THE OVERALL GRADE RULE: state.school.grades is always the average of the six subject marks, rounded.
   - Studying raises one subject; the overall mark is then worked out again from the average.
   - Anything else in the game that changes state.school.grades (the yearly change, events, clubs, trouble) is a
     change to the whole school year: every subject moves by that same amount (see sync). sync only ever writes
     the subjects, never the overall mark, so the two can not push each other around.

   Data (all optional, old saves start without it):
     state.school.blSubjects = { v:1, marks:{Math..PE: 0-100}, studied:{Math..PE: times}, snaps:[{age, marks}] }
     state.blTranscript = { v:1, graduated, level, school, age, overall, popularity, marks, studied, snaps, offer }
       Kept when a school ends. graduated:false (expelled, dropped out, locked up) is only there so the marks can
       come back in a later school. offer: "open" until the player answers the card, then the answer.

   scripts/tools/school-life.js has an older subject page that replaces the Study Harder card's click. The clicks are
   caught here first, so there is one set of marks. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL || typeof schoolAction !== "function" || typeof newSchool !== "function") return;

  const SUBJECTS = ["Math", "Science", "English", "History", "Arts", "PE"];
  const OLD_NAMES = { Math: "Arithmetic", Science: "Natural Philosophy", English: "Reading & Writing", Arts: "Drawing & Music", PE: "Drill" };
  const ICONS = { Math: "1f4d0", Science: "1f52c", English: "1f4d6", History: "1f4dc", Arts: "1f3a8", PE: "1f3c3" };
  const old = () => isOldEra();
  const label = (s) => BL.text((old() && OLD_NAMES[s]) || s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const copy = (o) => JSON.parse(JSON.stringify(o));
  const total = (m) => SUBJECTS.reduce((n, s) => n + m[s], 0);
  const average = (m) => Math.round(total(m) / SUBJECTS.length);
  const lessons = (school) => !!school && !school.college;

  /* ---------- the marks ---------- */
  /* Moves every subject by the same amount until the average is `overall`. What does not fit
     at 0 or 100 goes to the subjects that still have room. */
  function spread(marks, overall) {
    let left = (Math.round(overall) - average(marks)) * SUBJECTS.length;
    while (left) {
      const step = Math.sign(left);
      const room = SUBJECTS.filter((s) => (step > 0 ? marks[s] < 100 : marks[s] > 0));
      if (!room.length) return;
      for (const s of room) if (left) { marks[s] += step; left -= step; }
    }
  }
  /* The school's subjects, made if missing or damaged, and brought in line with the overall mark. */
  function sync(school) {
    const overall = Number.isFinite(school.grades) ? clamp(school.grades) : 50;
    let b = school.blSubjects;
    if (!b || typeof b !== "object") {
      const kept = state.blTranscript;
      b = school.blSubjects = kept && !kept.graduated ? copy({ marks: kept.marks, studied: kept.studied, snaps: kept.snaps }) : {};
    }
    b.v = 1;
    const had = b.marks || {}, times = b.studied || {};
    const near = [-6, -3, -1, 1, 3, 6].sort(() => Math.random() - 0.5);
    b.marks = {};
    b.studied = {};
    SUBJECTS.forEach((s, i) => {
      b.marks[s] = Math.round(clamp(Number.isFinite(had[s]) ? had[s] : overall + near[i]));
      b.studied[s] = Number.isFinite(times[s]) ? times[s] : 0;
    });
    if (!Array.isArray(b.snaps)) b.snaps = [];
    spread(b.marks, overall);
    return b;
  }
  /* One line per age, however often it is asked for. */
  function snapshot(school) {
    const b = sync(school);
    if (!b.snaps.some((x) => x.age === state.age)) b.snaps.push({ age: state.age, marks: { ...b.marks } });
  }
  function keepTranscript(school, graduated) {
    const b = sync(school);
    state.blTranscript = {
      v: 1, graduated, level: school.level, school: school.name, age: state.age, overall: average(b.marks),
      popularity: school.popularity || 0, ...copy({ marks: b.marks, studied: b.studied, snaps: b.snaps }),
      ...(graduated ? { offer: "open" } : {}),
    };
  }

  /* ---------- following the game ---------- */
  let seen = null; // { life, school } last time we looked
  function watch() {
    if (typeof state === "undefined" || !state.lifeId || state.dead) return;
    const now = state.school;
    /* the school is gone without a graduation: expelled, dropped out, locked up, left for a trade */
    if (seen && seen.life === state.lifeId && seen.school !== now && !(now && now.blSubjects)) keepTranscript(seen.school, false);
    if (lessons(now)) sync(now);
    seen = lessons(now) ? { life: state.lifeId, school: now } : null;
  }

  const gameSave = saveLife;
  saveLife = function () {
    try { watch(); } catch (e) { console.warn("[bl] academics", e); }
    return gameSave.apply(this, arguments);
  };
  /* recordSchool is what the game calls when a level is finished. After high school state.school is already
     empty by then, so this is where the final marks are kept. */
  const gameRecord = recordSchool;
  recordSchool = function (school) {
    if (lessons(school)) {
      snapshot(school);
      if (school.level === "High School") {
        keepTranscript(school, true);
        seen = null;
      }
    }
    return gameRecord.apply(this, arguments);
  };
  const gameNew = newSchool;
  newSchool = function () {
    const from = lessons(state.school) ? state.school : null;
    const marks = from && copy(sync(from));
    const school = gameNew.apply(this, arguments);
    if (school && marks) {
      school.blSubjects = marks;
      /* same level = asking to change schools: this year's studying is already used */
      if (from.level === school.level) school.studied = from.studied;
    }
    return school;
  };
  let was = null;
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("#ageBtn")) was = { life: state.lifeId, age: state.age };
  }, true);
  document.getElementById("ageBtn").addEventListener("click", () => {
    if (!was || was.life !== state.lifeId || state.age <= was.age || state.dead) return;
    was = null;
    watch();
    if (lessons(state.school)) snapshot(state.school);
  });
  new MutationObserver(BL.later(watch)).observe(log, { childList: true, subtree: true });

  /* ---------- Study Harder ---------- */
  const gameAction = schoolAction;
  schoolAction = function (what) {
    if (what === "study" && lessons(state.school)) return openMarks(true);
    return gameAction.apply(this, arguments);
  };
  /* Runs the game's own study action (its yearly limit, Smarts and log line) and gives the effort to one subject.
     The game's 3-9 points are for the whole report; for a single subject they count 3 more. */
  function study(subject) {
    const school = state.school;
    if (!lessons(school) || school.studied || !SUBJECTS.includes(subject)) return;
    const b = sync(school), before = b.marks[subject], overall = school.grades;
    const gameNotice = notice;
    try {
      notice = () => {}; // its popup does not name the subject; ours below does
      gameAction("study");
    } finally {
      notice = gameNotice;
    }
    if (!school.studied) return;
    const gain = Math.max(3, Math.min(9, school.grades - overall)) + 3;
    b.marks[subject] = clamp(before + gain);
    b.studied[subject]++;
    school.grades = average(b.marks);
    say(`I spent the extra hours on ${esc(label(subject))}.`);
    renderStats();
    notice(
      "Nose in the books",
      `You put the extra hours into ${esc(label(subject))}.<br><br>${esc(label(subject))}: ${before}% → ${b.marks[subject]}%<br>Overall: ${Math.round(overall)}% → ${school.grades}%`,
      null, true,
    );
  }

  function openMarks(choosing) {
    const school = state.school;
    if (!lessons(school)) return openSchool();
    const b = sync(school), used = !!school.studied;
    /* the dash keeps scripts/tools/school-menu.js from treating this page as the school menu */
    sTitle.textContent = choosing ? "SCHOOL — STUDY HARDER" : "SCHOOL — MARKS";
    sSub.style.display = "none";
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = () => openSchool();
    const hint = !choosing ? `Overall: ${average(b.marks)}%` : used ? "You already studied harder this year." : "Pick one subject for this year.";
    sList.replaceChildren(BL.el("div", "sec", BL.text(hint)));
    SUBJECTS.forEach((s) => {
      const row = BL.el(choosing ? "button" : "div", "row");
      row.dataset[choosing ? "blSubject" : "blMark"] = s;
      if (choosing) {
        row.type = "button";
        row.disabled = used;
        row.style.cssText = `width:100%;text-align:left;color:inherit;font:inherit${used ? ";opacity:.55" : ""}`;
        row.onclick = () => { play("choice"); study(s); };
      }
      const img = BL.el("img"), t = BL.el("div", "t");
      img.src = `emoji/${ICONS[s]}.png`;
      img.alt = "";
      t.innerHTML = sBar(`${b.marks[s]}%`, b.marks[s]); // numbers only
      t.prepend(BL.el("b", "", label(s)));
      row.append(img, t);
      sList.append(row);
    });
    sList.scrollTop = 0;
    screen.classList.remove("v2-school");
    screen.classList.add("open");
  }
  document.addEventListener("click", (e) => {
    if (!e.target.closest || !lessons(state.school)) return;
    const card = e.target.closest('#sList [data-v2a="study"], #sList [data-s="study"], #sList [data-school-academics], #ev [data-sc="study"]');
    if (!card) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    play("choice");
    evWrap.classList.remove("open");
    openMarks(!card.matches("[data-school-academics]"));
  }, true);

  /* ---------- the offer after high school ---------- */
  /* Real jobs from jobs.js that need no degree. In the 1800s a trade becomes one of the game's own apprenticeships. */
  const JOBS = {
    Math: "Apprentice Electrician", Science: "Technical Support Specialist", English: "Travel Agent",
    History: "Art Handler", Arts: "Jr. Fashion Designer", PE: "Probationary Firefighter", people: "Jr. Wedding Planner",
  };
  const OLD_WORK = { Math: "Clerk", Science: "Blacksmith", English: "Printer", History: "Clerk", Arts: "Tailor", PE: "Constable", people: "Shopkeeper" };
  const an = (t) => `${/^[aeiou]/i.test(t) ? "an" : "a"} ${t}`;

  function workFor(key) {
    if (!old()) return { job: JOB_DATA.fulltime.find((j) => j.t === JOBS[key]) };
    const job = OLD_JOBS.find((j) => j.t === OLD_WORK[key]);
    const trade = job && APPRENTICESHIPS.find((a) => a.t === job.t);
    return trade ? { trade, job: { t: `Apprentice ${trade.t}`, c: "Trade", pay: 20, old: true, img: trade.ico } } : { job };
  }
  /* Good marks (or being well liked) mean a better start: 50 is what everyone else begins with. */
  function takeWork({ job, trade }, strength) {
    const before = state.job;
    if (!trade) hireJob(job, "fulltime", old() ? oldEmpFor(job) : undefined);
    else {
      const master = `${uname("m")} ${ulast(state.country)}`;
      hireJob(job, "apprentice", `${master.split(" ").pop()}'s ${trade.shop}`);
      if (state.job && state.job !== before && state.job.t === job.t)
        state.appr = { trade: trade.t, start: state.age, years: trade.years, master };
    }
    if (state.job && state.job !== before && state.job.t === job.t) state.job.perf = Math.round(Math.max(55, Math.min(75, 50 + (strength - 40) / 2.4)));
  }
  function lift(smarts) {
    state.stats.Smarts = clamp(state.stats.Smarts + smarts);
    renderStats();
  }

  function offerChoices(t, subject) {
    const college = state.school && state.school.college;
    const list = [];
    const work = (key, id, strength, text) => {
      const w = workFor(key);
      if (w.job) list.push([id, text(w.job.t), () => takeWork(w, strength)]);
    };
    work(subject, "work", t.marks[subject], (j) => (/^Apprentice/.test(j) ? `Start as ${an(j)}` : `Train as ${an(j)}`));
    if (t.marks[subject] >= 70 && !old() && !college && !state.scholarship)
      list.push(["scholarship", "Take a university scholarship", () => {
        state.scholarship = true;
        say(`My marks in ${esc(label(subject))} earned me a university scholarship.`);
        notice("Scholarship", "Your tuition is covered. Choose it when a university accepts you.", null, true);
      }]);
    else if (t.popularity >= 60 && t.overall < 65)
      work("people", "people", t.popularity, (j) => `Let a friend get you in as ${an(j)}`);
    else
      list.push(["classes", old() ? "Read with the schoolmaster" : college ? "Take an extra course" : "Take evening classes", () => {
        if (college) state.school.grades = clamp(state.school.grades + 8);
        else state.hsGrades = clamp((state.hsGrades || 0) + 10);
        lift(5);
        say(`I kept studying ${esc(label(subject))} after school.`);
        notice("Still learning", college ? "Your college grades and Smarts went up." : "Your school grade and Smarts went up. That helps if you apply to study further.", null, true);
      }]);
    list.push(["none", "No, thank you", () => say("I turned down the offer from my old school.")]);
    return list;
  }

  function showOffer() {
    const t = state.blTranscript;
    if (!t || t.offer !== "open" || state.dead) return;
    let subject = SUBJECTS.reduce((a, s) => (t.marks[s] > t.marks[a] || (t.marks[s] === t.marks[a] && t.studied[s] > t.studied[a]) ? s : a));
    /* weak on paper, strong on the field */
    if (t.overall < 50 && t.marks.PE >= 60) subject = "PE";
    const job = state.job && state.job.kind !== "parttime" ? `<br><br>Taking a job means leaving your work as ${esc(an(state.job.t))}.` : "";
    jCard({
      tag: "Education",
      iconSrc: "school/grad-cap.png",
      title: "An offer from school",
      lead: `${old() ? "Your schoolmaster remembers" : "Your teachers remember"} how you did in ${esc(label(subject))} and ${old() ? "has" : "have"} put in a word for you.${job}`,
      rows: [["Best subject", `${esc(label(subject))}, ${t.marks[subject]}%`], ["Overall", `${t.overall}%`]],
      choices: offerChoices(t, subject).map(([id, text, go]) => [text, () => {
        if (state.blTranscript !== t || t.offer !== "open") return;
        t.offer = id; // first, so nothing below can be given twice
        go();
        saveLife();
      }]),
    });
  }
  /* The graduation card and its follow-ups come first: wait until nothing has been on screen for a while.
     Checked on a timer so an unanswered offer also comes back after a reload. */
  let calm = 0;
  setInterval(() => {
    const t = typeof state !== "undefined" && state.blTranscript;
    if (!t || t.offer !== "open") return void (calm = 0);
    if (state.dead || state.prison || BL.busy() || overlayOpen() || popupQueue.length || document.getElementById("ios")) return void (calm = 0);
    if (++calm < 4) return;
    calm = -6; // give the card time to appear before trying again
    whenClear(showOffer);
  }, 500);

  BL.academics = { SUBJECTS, sync, study, open: openMarks };
})();
