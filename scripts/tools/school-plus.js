/* school-plus.js : new school systems, built as a standalone layer (does not edit the old school screen).
   Subject marks + report card, Study Harder per subject, clubs with leader roles, school "moments" scenes.
   Old state.school.grades stays the average of the subject marks, so scholarships and old events keep working.
   Off switch: ?sp=0 in the URL. */
(function () {
  "use strict";
  try {
    var q = /[?&]sp=([01])/.exec(location.search);
    if (q) localStorage.setItem("fl-sp", q[1]);
    if (localStorage.getItem("fl-sp") === "0") return;
  } catch (e) {}

  var ST = function () { try { return state; } catch (e) { return null; } };
  var clampN = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var ri = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); };
  var say2 = function (t) { try { say(t); } catch (e) {} };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };

  var ELEM = ["Reading", "Math", "Science", "Art", "PE"];
  var MID = ELEM.concat(["History", "Languages", "Computers"]);
  var HIGH = ["English", "Math", "Science", "History", "Languages", "PE", "Art", "Computers"];
  var ELECTIVES = ["Physics", "Business", "Drama", "Music", "Economics", "Psychology"];
  var CLUBS = {
    elem: ["Science Club", "Art Club", "Choir", "Chess Club", "Spelling Bee Team"],
    mid: ["Robotics", "Debate", "Student Council", "Band", "Yearbook", "School Play", "Track Team"],
    high: ["Model UN", "Drama Club", "Newspaper", "Coding Club", "Volunteer Club", "Prom Committee", "Student Council", "Debate"],
  };
  var ROLES = ["Member", "Officer", "Club Leader"];
  var PLANS = { relaxed: [-2, 0.6], balanced: [0, 1], intense: [3, 1.5] };

  function stageOf(age) { return age <= 11 ? "elem" : age <= 14 ? "mid" : "high"; }
  function inSchool(s) { return s && s.school && !s.school.college && !s.dead; }
  function sp(s) {
    var o = (s.schoolPlus = s.schoolPlus || {});
    o.marks = o.marks || {}; o.plan = o.plan || "balanced"; o.focus = o.focus || null;
    o.clubs = o.clubs || {}; o.moments = o.moments || []; o.lastAge = o.lastAge == null ? s.age : o.lastAge;
    return o;
  }
  function subjectsFor(s) {
    var st = stageOf(s.age), o = sp(s);
    if (st === "elem") return ELEM;
    if (st === "mid") return MID;
    o.electives = o.electives || [ELECTIVES[ri(0, ELECTIVES.length - 1)], ELECTIVES[ri(0, ELECTIVES.length - 1)]].filter(function (x, i, a) { return a.indexOf(x) === i; });
    return HIGH.concat(o.electives);
  }
  function ensureMarks(s) {
    var o = sp(s), base = (s.school && s.school.grades) || 70;
    subjectsFor(s).forEach(function (n) {
      if (o.marks[n] == null) o.marks[n] = clampN(base + ri(-8, 8), 20, 100);
    });
    if (o.synced == null) o.synced = base;
  }
  function avg(s) {
    var o = sp(s), ks = subjectsFor(s), t = 0;
    ks.forEach(function (n) { t += o.marks[n] || 0; });
    return ks.length ? Math.round(t / ks.length) : 0;
  }
  function letter(m) { return m >= 93 ? "A" : m >= 90 ? "A-" : m >= 87 ? "B+" : m >= 83 ? "B" : m >= 80 ? "B-" : m >= 77 ? "C+" : m >= 73 ? "C" : m >= 70 ? "C-" : m >= 60 ? "D" : "F"; }
  function gpa(m) { return m >= 93 ? 4 : m >= 90 ? 3.7 : m >= 87 ? 3.3 : m >= 83 ? 3 : m >= 80 ? 2.7 : m >= 77 ? 2.3 : m >= 73 ? 2 : m >= 70 ? 1.7 : m >= 60 ? 1 : 0; }

  /* ---------- yearly tick (runs when the game's age goes up) ---------- */
  function yearly(s) {
    ensureMarks(s);
    var o = sp(s), sc = s.school, smarts = (s.stats && s.stats.Smarts) || 50;
    var delta = (sc.grades || 0) - (o.synced || 0);
    var plan = PLANS[o.plan] || PLANS.balanced, names = subjectsFor(s);
    names.forEach(function (n) {
      var m = o.marks[n] + delta + (smarts - 50) / 25 + plan[0] + ri(-3, 3);
      if (o.focus) m += n === o.focus ? 4 * plan[1] : -1;
      o.prev = o.prev || {};
      o.prev[n] = o.marks[n];
      o.marks[n] = clampN(Math.round(m), 5, 100);
    });
    if (s.stats) {
      var st = plan[0] > 0 ? 3 : plan[0] < 0 ? -2 : 0;
      if (s.stats.Happiness != null) s.stats.Happiness = clampN(s.stats.Happiness - st, 0, 100);
    }
    var cm = Object.keys(o.clubs).filter(function (k) { return o.clubs[k].active; });
    cm.forEach(function (k) {
      var c = o.clubs[k]; c.years++;
      try { academics().clubYears += 1; } catch (e) {}
      if (c.role === "Member" && c.years >= 1 && Math.random() < 0.35) { c.role = "Officer"; say2("I was made an officer of " + k + "."); }
      else if (c.role === "Officer" && c.years >= 2 && Math.random() < 0.3 + smarts / 400) { c.role = "Club Leader"; say2("I became the leader of " + k + "!"); }
    });
    sc.grades = avg(s); o.synced = sc.grades;
    if (cm.length > 2) { sc.stress = clampN((sc.stress || 30) + 6, 0, 100); }
    say2("My school marks this year averaged " + sc.grades + "% (" + letter(sc.grades) + ").");
  }
  var lastAge = null;
  setInterval(function () {
    var s = ST(); if (!s) return;
    if (lastAge == null) { lastAge = s.age; return; }
    if (s.age > lastAge && inSchool(s)) { try { yearly(s); } catch (e) {} }
    lastAge = s.age;
    btn.style.display = inSchool(s) ? "flex" : "none";
  }, 700);

  /* ---------- UI ---------- */
  var css = document.createElement("style");
  css.textContent =
    "#spBtn{position:fixed;left:12px;bottom:92px;z-index:99998;width:46px;height:46px;border-radius:16px;border:1px solid rgba(255,255,255,.35);background:linear-gradient(135deg,rgba(99,102,241,.75),rgba(20,184,166,.7));backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);color:#fff;font-size:22px;display:none;align-items:center;justify-content:center;box-shadow:0 8px 24px rgba(30,20,90,.4);cursor:pointer}" +
    "#spOv{position:fixed;inset:0;z-index:99999;background:rgba(14,10,40,.55);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:none;align-items:center;justify-content:center;padding:12px}" +
    "#spCard{width:min(440px,100%);max-height:88vh;overflow:auto;border-radius:26px;background:linear-gradient(160deg,rgba(40,36,100,.92),rgba(14,60,70,.9));border:1px solid rgba(255,255,255,.28);color:#f4f3ff;padding:16px;font:14px/1.4 system-ui,sans-serif;box-shadow:0 20px 60px rgba(0,0,0,.5)}" +
    "#spCard h2{margin:0 0 8px;font-size:18px}#spCard .tabs{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}" +
    "#spCard button{font:inherit;color:#f4f3ff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.25);border-radius:12px;padding:7px 11px;cursor:pointer}" +
    "#spCard button.on{background:rgba(255,138,101,.55)}#spCard .row{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;margin:5px 0;border-radius:14px;background:rgba(255,255,255,.1);gap:8px}" +
    "#spCard .bar{height:6px;border-radius:4px;background:rgba(255,255,255,.18);margin-top:4px;overflow:hidden}#spCard .bar i{display:block;height:100%;background:linear-gradient(90deg,#14b8a6,#fbbf24)}" +
    "#spCard .sc{height:150px;border-radius:18px;display:flex;align-items:flex-end;justify-content:center;gap:14px;padding:10px;font-size:48px;margin:8px 0;position:relative;overflow:hidden}" +
    "#spCard .sc span.t{position:absolute;top:8px;left:12px;font-size:12px;opacity:.85}" +
    "#spCard .sm{font-size:12px;opacity:.8}";
  document.head.appendChild(css);
  var btn = document.createElement("div"); btn.id = "spBtn"; btn.textContent = "🎓"; btn.title = "School+";
  var ov = document.createElement("div"); ov.id = "spOv";
  var card = document.createElement("div"); card.id = "spCard"; ov.appendChild(card);
  document.body.appendChild(btn); document.body.appendChild(ov);
  var tab = "report";
  btn.onclick = function () { ov.style.display = "flex"; draw(); };
  ov.addEventListener("click", function (e) { if (e.target === ov) ov.style.display = "none"; });

  function head() {
    var T = [["report", "Report"], ["study", "Study"], ["clubs", "Clubs"], ["moments", "Moments"]];
    return '<h2>School+</h2><div class="tabs">' + T.map(function (t) { return '<button data-t="' + t[0] + '" class="' + (tab === t[0] ? "on" : "") + '">' + t[1] + "</button>"; }).join("") + '<button data-t="x">✕</button></div>';
  }
  function draw() {
    var s = ST(); if (!s || !inSchool(s)) { card.innerHTML = head() + "<p>You are not in school right now.</p>"; wire(); return; }
    ensureMarks(s);
    var o = sp(s), h = head();
    if (tab === "report") {
      var a = avg(s);
      h += '<div class="row"><b>' + esc(s.school.name || "School") + '</b><span>GPA ' + gpa(a).toFixed(1) + " · " + a + "% " + letter(a) + "</span></div>";
      subjectsFor(s).forEach(function (n) {
        var m = o.marks[n], p = o.prev && o.prev[n], ar = p == null ? "" : m > p ? " ▲" : m < p ? " ▼" : " ▬";
        h += '<div class="row" style="display:block"><div style="display:flex;justify-content:space-between"><span>' + esc(n) + (o.focus === n ? " ⭐" : "") + "</span><b>" + m + "% " + letter(m) + ar + '</b></div><div class="bar"><i style="width:' + m + '%"></i></div></div>';
      });
    } else if (tab === "study") {
      h += '<p class="sm">Pick a study plan, and one subject to study harder. It improves that subject at the end of the year, but costs happiness and a little energy.</p><div class="tabs">';
      Object.keys(PLANS).forEach(function (k) { h += '<button data-plan="' + k + '" class="' + (o.plan === k ? "on" : "") + '">' + k + "</button>"; });
      h += "</div>";
      subjectsFor(s).forEach(function (n) { h += '<div class="row"><span>' + esc(n) + '</span><button data-focus="' + esc(n) + '" class="' + (o.focus === n ? "on" : "") + '">' + (o.focus === n ? "Studying harder ⭐" : "Study harder") + "</button></div>"; });
      if (o.focus) h += '<div class="row"><span>Clear focus</span><button data-focus="">Clear</button></div>';
    } else if (tab === "clubs") {
      var list = CLUBS[stageOf(s.age)];
      list.forEach(function (n) {
        var c = o.clubs[n];
        if (c && c.active) {
          h += '<div class="row" style="display:block"><div style="display:flex;justify-content:space-between"><b>' + esc(n) + "</b><span>" + c.role + " · " + c.years + " yr</span></div>";
          if (c.role === "Club Leader") h += '<div class="tabs" style="margin-top:6px"><button data-act="meeting:' + esc(n) + '">Run meeting</button><button data-act="event:' + esc(n) + '">Plan event</button><button data-act="recruit:' + esc(n) + '">Recruit</button></div>';
          h += '<div class="tabs" style="margin-top:6px"><button data-act="leave:' + esc(n) + '">Leave</button></div></div>';
        } else h += '<div class="row"><span>' + esc(n) + '</span><button data-act="join:' + esc(n) + '">Try out</button></div>';
      });
      h += '<p class="sm">Roles: ' + ROLES.join(" → ") + ". Stay in a club for a few years to be promoted.</p>";
    } else {
      var st = stageOf(s.age), scenes = st === "elem" ? ["Class party", "Sleepover with friends", "Field trip"] : st === "mid" ? ["School dance", "Class party", "Sleepover with friends", "Hanging out"] : ["School dance", "Prom", "Party", "Sleepover with friends", "Study date"];
      h += '<p class="sm">Make a keepsake picture of your character with a friend or partner.</p><div class="tabs">' + scenes.map(function (n) { return '<button data-scene="' + esc(n) + '">' + esc(n) + "</button>"; }).join("") + '</div><div id="spScene"></div>';
      if (o.moments.length) h += '<div class="sm">Saved: ' + o.moments.slice(-5).map(function (m) { return esc(m.scene) + " with " + esc(m.who) + " (age " + m.age + ")"; }).join(", ") + "</div>";
    }
    card.innerHTML = h; wire();
  }
  var BG = { "School dance": "linear-gradient(160deg,#312e81,#be185d)", "Prom": "linear-gradient(160deg,#1e1b4b,#d97706)", "Party": "linear-gradient(160deg,#0f766e,#f59e0b)", "Class party": "linear-gradient(160deg,#0ea5e9,#f97316)", "Sleepover with friends": "linear-gradient(160deg,#1e293b,#6366f1)", "Hanging out": "linear-gradient(160deg,#0891b2,#a78bfa)", "Field trip": "linear-gradient(160deg,#16a34a,#38bdf8)", "Study date": "linear-gradient(160deg,#92400e,#14b8a6)" };
  var DEC = { "School dance": "✨🎶💫", "Prom": "🌟🎵👑", "Party": "🎈🎉🎊", "Class party": "🎈🍰🎉", "Sleepover with friends": "🌙🍿🛏️", "Hanging out": "☀️🎧🍦", "Field trip": "🚌🌳🦒", "Study date": "📚✏️☕" };
  function avatarClone() {
    var el = document.querySelector("#avatar, #myAvatar, .avatar, #me, canvas#avatarCanvas");
    return el ? el.cloneNode(true) : null;
  }
  function scene(name) {
    var s = ST(), o = sp(s), who = window.prompt("Who is in the picture with you?", "My best friend");
    if (who == null) return;
    var box = document.getElementById("spScene");
    box.innerHTML = '<div class="sc" style="background:' + BG[name] + '"><span class="t">' + esc(name) + " · age " + s.age + '</span><div id="spMe" style="font-size:12px;text-align:center"></div><div style="position:absolute;top:14px;right:14px;font-size:22px">' + DEC[name] + '</div><div style="text-align:center;font-size:12px"><div style="font-size:54px">🙂</div>' + esc(who) + "</div></div>";
    var me = avatarClone(), slot = document.getElementById("spMe");
    if (me) { me.style.maxHeight = "110px"; me.style.width = "auto"; me.removeAttribute("id"); slot.appendChild(me); slot.appendChild(document.createTextNode("Me")); }
    else slot.innerHTML = '<div style="font-size:54px">😊</div>Me';
    o.moments.push({ scene: name, who: who, age: s.age });
    say2("I went to " + name.toLowerCase() + " with " + who + ".");
    try { if (s.stats && s.stats.Happiness != null) s.stats.Happiness = clampN(s.stats.Happiness + ri(2, 6), 0, 100); renderStats(); } catch (e) {}
  }
  function act(a) {
    var s = ST(), o = sp(s), p = a.split(":"), n = p.slice(1).join(":"), c = o.clubs[n], sc = s.school, smarts = (s.stats && s.stats.Smarts) || 50;
    if (p[0] === "join") {
      if (Math.random() < 0.55 + smarts / 300) { o.clubs[n] = { active: true, role: "Member", years: 0 }; say2("I joined " + n + "."); }
      else say2("I didn't make it into " + n + ".");
    } else if (p[0] === "leave") { if (c) c.active = false; say2("I left " + n + "."); }
    else if (c && c.role === "Club Leader") {
      var up = p[0] === "event" ? 5 : p[0] === "recruit" ? 3 : 2;
      sc.popularity = clampN((sc.popularity || 30) + up, 0, 100);
      sc.stress = clampN((sc.stress || 30) + 2, 0, 100);
      say2(p[0] === "meeting" ? "I ran a meeting for " + n + "." : p[0] === "event" ? "I planned an event for " + n + "." : "I recruited new members for " + n + ".");
    }
    try { renderStats(); } catch (e) {}
    draw();
  }
  function wire() {
    card.querySelectorAll("[data-t]").forEach(function (b) { b.onclick = function () { if (b.dataset.t === "x") { ov.style.display = "none"; return; } tab = b.dataset.t; draw(); }; });
    card.querySelectorAll("[data-plan]").forEach(function (b) { b.onclick = function () { sp(ST()).plan = b.dataset.plan; draw(); }; });
    card.querySelectorAll("[data-focus]").forEach(function (b) { b.onclick = function () { sp(ST()).focus = b.dataset.focus || null; draw(); }; });
    card.querySelectorAll("[data-act]").forEach(function (b) { b.onclick = function () { act(b.dataset.act); }; });
    card.querySelectorAll("[data-scene]").forEach(function (b) { b.onclick = function () { scene(b.dataset.scene); }; });
  }
  window.SchoolPlus = { yearly: function () { var s = ST(); if (s) yearly(s); }, open: function () { btn.click(); } };
})();
