/* school-leagues.js: Club Leadership and Sports Leagues, added to the native School screen.
   Loaded by core-exports.js with a timestamp. State: state.clubsPlus and state.leagues. */
(() => {
  const clampN = (v, a, b) => Math.max(a, Math.min(b, v));
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const level = () => (state.school && !state.school.college ? state.school.level : null);
  const mood = d => { try { state.stats.Happiness = clamp(state.stats.Happiness + d); renderStats(); } catch {} };
  const pop = d => { if (state.school) state.school.popularity = clampN((state.school.popularity || 30) + d, 0, 100); };
  const log = t => { try { say(t); } catch {} };

  function row(title, detail, action) {
    const el = document.createElement(action ? 'button' : 'div');
    el.className = 'row';
    if (action) { el.type = 'button'; el.style.cssText = 'width:100%;text-align:left;color:inherit;font:inherit'; el.onclick = action; }
    const t = document.createElement('div'); t.className = 't';
    const b = document.createElement('b'); b.textContent = title;
    const s = document.createElement('span'); s.textContent = detail || '';
    t.append(b, s); el.append(t);
    return el;
  }
  function page(title, nodes, back) {
    sTitle.textContent = title; sSub.style.display = 'none';
    sBack.innerHTML = BACK_ICON; sBack.onclick = back || openSchool;
    sList.replaceChildren(...nodes); sList.scrollTop = 0;
  }
  const names = () => (state.school && state.school.classmates ? state.school.classmates.map(c => `${c.first} ${c.last}`) : ['a classmate']);

  /* ------------------------------ clubs ------------------------------ */
  const CLUBS = {
    'Middle School': ['Robotics', 'Debate', 'Student Council', 'Band', 'Yearbook', 'School Play', 'Science Olympiad'],
    'High School': ['Model UN', 'Drama Club', 'Newspaper', 'Coding Club', 'Volunteer Club', 'Prom Committee', 'Student Council', 'Debate', 'Robotics'],
  };
  const cp = () => { const o = (state.clubsPlus ||= { clubs: {} }); o.clubs ||= {}; return o; };
  function clubsPage() {
    const lv = level(); const list = CLUBS[lv];
    if (!list) return openSchool();
    const o = cp();
    const nodes = [row('Club leadership', 'Join a club, then work your way up to club leader.')];
    list.forEach(n => {
      const c = o.clubs[n];
      nodes.push(row(n, c && c.active ? `${c.role} · ${c.years} yr · ${c.members} members` : 'Tap to try out', () => clubPage(n)));
    });
    page('SCHOOL — CLUBS', nodes);
  }
  function clubPage(n) {
    const o = cp(); let c = o.clubs[n];
    const nodes = [];
    const again = () => clubPage(n);
    if (!c || !c.active) {
      nodes.push(row(n, 'You are not in this club.'));
      nodes.push(row('Try out', 'Smarts and effort help', () => {
        if (Math.random() < 0.55 + (state.stats.Smarts || 50) / 300) {
          o.clubs[n] = { active: true, role: 'Member', years: 0, members: ri(8, 18), acted: {} };
          log(`I joined ${n}.`); mood(3);
        } else { log(`I didn't make it into ${n}.`); mood(-2); }
        again();
      }));
      return page(`CLUB — ${n.toUpperCase()}`, nodes, clubsPage);
    }
    nodes.push(row(n, `${c.role} · ${c.years} yr · ${c.members} members`));
    nodes.push(row('Club members', names().slice(0, 5).join(', ')));
    const once = (key, fn) => () => { if (c.acted[key]) return; c.acted[key] = 1; fn(); again(); };
    if (c.role === 'Member') nodes.push(row('Apply to become an officer', c.acted.apply ? 'Already applied this year' : 'Needs a year of membership', c.acted.apply || c.years < 1 ? null : once('apply', () => {
      if (Math.random() < 0.5) { c.role = 'Officer'; log(`I became an officer of ${n}.`); pop(3); mood(4); } else { log(`I wasn't chosen as an officer of ${n}.`); mood(-2); }
    })));
    if (c.role === 'Officer') nodes.push(row('Run for club leader', c.acted.run ? 'Already ran this year' : 'Needs two years in the club', c.acted.run || c.years < 2 ? null : once('run', () => {
      const p = 0.4 + ((state.school && state.school.popularity) || 30) / 250 + (state.stats.Smarts || 50) / 400;
      if (Math.random() < p) { c.role = 'Club Leader'; c.members += ri(2, 5); log(`I was elected leader of ${n}!`); pop(6); mood(6); } else { log(`I lost the vote for leader of ${n}.`); mood(-3); }
    })));
    if (c.role === 'Club Leader') {
      nodes.push(row('Run a meeting', c.acted.meet ? 'Done this year' : 'Keep the club organised', c.acted.meet ? null : once('meet', () => { pop(2); mood(1); log(`I ran a meeting for ${n}.`); })));
      nodes.push(row('Plan an event', c.acted.event ? 'Done this year' : 'Bigger risk, bigger reward', c.acted.event ? null : once('event', () => {
        if (Math.random() < 0.65) { pop(5); mood(4); c.members += ri(1, 4); log(`The event I planned for ${n} was a success!`); } else { mood(-3); log(`The event I planned for ${n} flopped.`); }
      })));
      nodes.push(row('Recruit members', c.acted.rec ? 'Done this year' : 'Grow the club', c.acted.rec ? null : once('rec', () => { c.members += ri(2, 6); pop(2); log(`I recruited new members for ${n}.`); })));
    }
    nodes.push(row('Leave the club', '', () => { c.active = false; log(`I left ${n}.`); clubsPage(); }));
    page(`CLUB — ${n.toUpperCase()}`, nodes, clubsPage);
  }
  function clubYear() {
    Object.values(cp().clubs).forEach(c => {
      if (!c.active) return;
      c.years++; c.acted = {};
      try { academics().clubYears += 1; } catch {}
    });
  }

  /* ------------------------------ sports ------------------------------ */
  const SPORTS = {
    basketball: { name: 'Basketball', pos: ['Point guard', 'Shooting guard', 'Small forward', 'Power forward', 'Center'], base: 52, unit: 4, game: 'Game' },
    soccer: { name: 'Soccer', pos: ['Goalkeeper', 'Defender', 'Midfielder', 'Winger', 'Striker'], base: 1.6, unit: 0.45, game: 'Match' },
    football: { name: 'American football', pos: ['Quarterback', 'Running back', 'Wide receiver', 'Tight end', 'Lineman', 'Linebacker', 'Defensive back', 'Kicker'], base: 21, unit: 3, game: 'Game' },
  };
  const MOMENTS = [
    ['The game is tight in the first half.', ['Play it safe', 'Take a normal chance', 'Go for the big play']],
    ['Your coach calls your number.', ['Keep it simple', 'Trust your training', 'Try something bold']],
    ['A big chance opens up.', ['Pass it on', 'Go for it', 'Take it yourself']],
    ['The other team is pushing hard.', ['Hold your position', 'Match their pace', 'Gamble for the steal']],
    ['It is the final minutes.', ['Protect the lead', 'Make the play', 'Win it now']],
  ];
  const lg = () => state.leagues;
  const WEEKS = 8;
  const oppNames = () => { let w = ['Lincoln', 'Riverside', 'Oak Grove', 'Maple Ridge', 'Cedar Hill', 'Lakeview', 'Hillcrest', 'Westwood', 'Pinecrest', 'Fairview']; try { if (Array.isArray(SCHOOL_WORDS)) w = SCHOOL_WORDS; } catch {} return w; };
  const stage = () => (state.school && state.school.level === 'Elementary School' ? 'Rec league' : state.school && state.school.level === 'Middle School' ? 'School league' : 'High school league');
  function newSeason(g) {
    const pool = oppNames().slice().sort(() => Math.random() - 0.5).slice(0, WEEKS);
    g.opps = pool.map(n => ({ name: `${n} ${pick(['Tigers', 'Eagles', 'Wolves', 'Hawks', 'Bears', 'Sharks'])}`, str: ri(38, 72), res: null }));
    g.week = 0; g.w = 0; g.l = 0; g.trained = false; g.ratings = []; g.done = false; g.final = null; g.season = state.age;
  }
  function sportsPage() {
    const g = lg();
    if (!g || !g.sport) return chooseSport();
    const sp = SPORTS[g.sport];
    const nodes = [row(`${sp.name} · ${g.pos}`, `${stage()} · Skill ${Math.round(g.skill)} · Record ${g.w}-${g.l}${g.captain ? ' · Captain' : ''}`)];
    if (g.done) {
      nodes.push(row('Season finished', g.final || `Finished ${g.w}-${g.l}. A new season starts next year.`));
    } else if (g.week < g.opps.length) {
      const o = g.opps[g.week];
      nodes.push(row(`Week ${g.week + 1} of ${g.opps.length}: vs ${o.name}`, `Opponent strength ${o.str}`));
      nodes.push(row('Train', g.trained ? 'Already trained this week' : 'Improve your skill before the match', g.trained ? null : trainPage));
      nodes.push(row(`Play the ${sp.game.toLowerCase()}`, 'Make decisions and timing plays', () => playMatch(g, o, true)));
      nodes.push(row(`Simulate the ${sp.game.toLowerCase()}`, 'Get the result quickly', () => playMatch(g, o, false)));
    } else {
      nodes.push(row('Regular season over', `${g.w}-${g.l}`));
      if (g.w >= 5 && !g.final) {
        const o = { name: 'Championship opponent', str: ri(60, 80), final: true };
        nodes.push(row('Championship final', `Opponent strength ${o.str}`, () => playMatch(g, o, true)));
        nodes.push(row('Simulate the final', '', () => playMatch(g, o, false)));
      } else if (!g.final) { g.final = `You finished ${g.w}-${g.l} and missed the playoffs.`; g.done = true; return sportsPage(); }
    }
    const avg = g.ratings.length ? (g.ratings.reduce((a, b) => a + b, 0) / g.ratings.length).toFixed(1) : '—';
    nodes.push(row('Season stats', `Average match rating ${avg} · ${g.awards.length ? 'Awards: ' + g.awards.join(', ') : 'No awards yet'}`));
    nodes.push(row('Standings', '', standings));
    nodes.push(row('Leave the team', '', () => { state.leagues = null; log('I left the team.'); openSchool(); }));
    page('SCHOOL — SPORTS', nodes);
  }
  function chooseSport() {
    const nodes = [row('Sports league', 'Pick a sport, then a position.')];
    Object.keys(SPORTS).forEach(k => nodes.push(row(SPORTS[k].name, 'Choose your position', () => choosePos(k))));
    page('SCHOOL — SPORTS', nodes);
  }
  function choosePos(k) {
    const sp = SPORTS[k]; const nodes = [row(sp.name, 'Pick your position. Tryouts follow.')];
    sp.pos.forEach(p => nodes.push(row(p, 'Try out for this position', () => tryout(k, p))));
    page(`SPORTS — ${sp.name.toUpperCase()}`, nodes, chooseSport);
  }
  function tryout(k, p) {
    const skill = 35 + (state.stats.Health || 50) / 5 + ri(0, 15);
    const ok = (state.school.level === 'Elementary School') || Math.random() < 0.45 + skill / 200;
    if (!ok) { log(`I tried out for the ${SPORTS[k].name.toLowerCase()} team and got cut.`); mood(-4); return page('SPORTS — TRYOUT', [row('You were cut', 'Try another sport or position.', chooseSport)], chooseSport); }
    state.leagues = { sport: k, pos: p, skill, awards: [], captain: false, seasons: 0 };
    newSeason(state.leagues);
    log(`I made the school ${SPORTS[k].name.toLowerCase()} team as a ${p.toLowerCase()}.`); mood(5); pop(3);
    sportsPage();
  }
  function trainPage() {
    const g = lg();
    const opt = (t, d, fn) => row(t, d, () => { g.trained = true; fn(); log(`I trained: ${t.toLowerCase()}.`); sportsPage(); });
    page('SPORTS — TRAINING', [
      opt('Skill drills', 'Raise your skill', () => { g.skill = clampN(g.skill + ri(2, 4), 0, 100); }),
      opt('Conditioning', 'Skill and health', () => { g.skill = clampN(g.skill + 1, 0, 100); state.stats.Health = clamp(state.stats.Health + 2); renderStats(); }),
      opt('Film study', 'Smarter plays', () => { g.skill = clampN(g.skill + ri(1, 3), 0, 100); state.stats.Smarts = clamp(state.stats.Smarts + 1); renderStats(); }),
      opt('Rest', 'Feel better', () => mood(3)),
    ], sportsPage);
  }
  function standings() {
    const g = lg(); const nodes = g.opps.map((o, i) => row(o.name, o.res ? o.res : i === g.week && !g.done ? 'Next opponent' : i > g.week ? 'Upcoming' : ''));
    nodes.unshift(row('Your record', `${g.w}-${g.l}`)); page('SPORTS — STANDINGS', nodes, sportsPage);
  }
  const width = (skill, risk) => clampN(14 + skill / 6 - risk * 4, 8, 30);
  function timing(w, done) {
    const box = document.createElement('div'); box.className = 'row'; box.style.cssText = 'display:block';
    const bar = document.createElement('div'); bar.style.cssText = 'position:relative;height:26px;border-radius:13px;background:rgba(0,0,0,.18);margin:8px 0;overflow:hidden';
    const zc = ri(25, 75); const zone = document.createElement('div');
    zone.style.cssText = `position:absolute;top:0;bottom:0;left:${zc - w / 2}%;width:${w}%;background:#2fa03b;opacity:.85`;
    const mk = document.createElement('div'); mk.style.cssText = 'position:absolute;top:0;bottom:0;width:6px;background:#fff;border-radius:3px;left:0';
    bar.append(zone, mk);
    const btn = document.createElement('button'); btn.type = 'button'; btn.textContent = 'Stop!'; btn.style.cssText = 'width:100%;padding:12px;font:inherit;font-weight:800;border-radius:12px';
    let p = 0, dir = 1; const iv = setInterval(() => { p += dir * 2.4; if (p >= 100) { p = 100; dir = -1; } if (p <= 0) { p = 0; dir = 1; } mk.style.left = `calc(${p}% - 3px)`; }, 16);
    btn.onclick = () => { clearInterval(iv); btn.disabled = true; done(Math.abs(p - zc) <= w / 2); };
    box.append(bar, btn); return box;
  }
  function playMatch(g, opp, interactive) {
    const sp = SPORTS[g.sport]; let i = 0, impact = 0, hits = 0;
    const finish = () => {
      const team = 45 + g.skill * 0.3 + ri(-8, 8);
      const sc = r => Math.max(0, Math.round(sp.base * (r / 60) * (0.75 + Math.random() * 0.5)));
      let mine = sc(team) + Math.round(impact * sp.unit), theirs = sc(opp.str);
      if (mine === theirs) { if (Math.random() < 0.5 + (g.skill - opp.str) / 300) mine++; else theirs++; }
      const win = mine > theirs;
      const rate = clampN(Math.round((4 + hits * 1.1 + (win ? 1.2 : -0.2) + g.skill / 40) * 10) / 10, 1, 10);
      g.ratings.push(rate);
      if (opp.final) { g.final = win ? `Champions! You won the final ${mine}-${theirs}.` : `You lost the final ${mine}-${theirs}.`; g.done = true; if (win) { g.awards.push('Champion'); pop(10); mood(10); } }
      else { opp.res = `${win ? 'W' : 'L'} ${mine}-${theirs}`; win ? g.w++ : g.l++; g.week++; g.trained = false; }
      mood(win ? 3 : -2); pop(win ? 1 : -1);
      log(`My ${sp.name.toLowerCase()} team ${win ? 'beat' : 'lost to'} ${opp.name} ${mine}-${theirs}. My rating was ${rate}.`);
      page('SPORTS — RESULT', [
        row(win ? 'Victory!' : 'Defeat', `${mine}-${theirs} vs ${opp.name}`),
        row('Your match rating', `${rate} / 10 · ${hits} key plays landed`),
        row('Continue', '', () => { if (g.week >= g.opps.length && !g.final && g.w < 5) { g.final = `You finished ${g.w}-${g.l} and missed the playoffs.`; g.done = true; } sportsPage(); }),
      ], sportsPage);
    };
    if (!interactive) { for (let k = 0; k < 5; k++) if (Math.random() < clampN(width(g.skill, 1) * 1.5 / 100 + 0.15, 0.2, 0.8)) { hits++; impact += 2; } return finish(); }
    const step = () => {
      if (i >= MOMENTS.length) return finish();
      const m = MOMENTS[i];
      const nodes = [row(`${sp.name} · moment ${i + 1} of ${MOMENTS.length}`, m[0])];
      m[1].forEach((label, risk) => nodes.push(row(label, ['Wide target, small payoff', 'Medium target', 'Narrow target, big payoff'][risk], () => {
        page('SPORTS — TIMING', [row(label, 'Tap Stop inside the green zone'), timing(width(g.skill, risk), ok => {
          if (ok) { hits++; impact += [1, 2, 3.5][risk]; }
          page('SPORTS — PLAY', [row(ok ? 'It worked!' : 'It missed.', ok ? 'Your team gains ground.' : 'The other team gets the better of it.'), row('Next', '', () => { i++; step(); })], null);
        })], null);
      })));
      page(`SPORTS — ${opp.name.toUpperCase()}`, nodes, sportsPage);
    };
    step();
  }
  function sportsYear() {
    const g = lg(); if (!g || !g.sport) return;
    if (!g.done && g.week < g.opps.length) { while (g.week < g.opps.length) { const o = g.opps[g.week]; const w = Math.random() < 0.5 + (g.skill - o.str) / 120; o.res = w ? 'W' : 'L'; w ? g.w++ : g.l++; g.week++; } }
    const avg = g.ratings.length ? g.ratings.reduce((a, b) => a + b, 0) / g.ratings.length : 0;
    if (avg >= 8) g.awards.push('MVP');
    if (!g.captain && (g.seasons || 0) >= 1 && g.skill > 60) { g.captain = true; g.awards.push('Captain'); log('I was named team captain.'); }
    g.seasons = (g.seasons || 0) + 1; newSeason(g);
  }

  /* ------------------------------ hooks ------------------------------ */
  new MutationObserver(() => {
    if (sTitle.textContent !== 'SCHOOL' || !level() || sList.querySelector('[data-school-leagues]')) return;
    const anchor = sList.querySelector('[data-s="study"]'); if (!anchor) return;
    const add = (t, d, fn) => { const r = row(t, d, fn); r.dataset.schoolLeagues = '1'; anchor.before(r); };
    if (CLUBS[level()]) add('Club Leadership', 'Join clubs and become a leader', clubsPage);
    add('Sports League', 'Tryouts, training and matches', sportsPage);
  }).observe(sList, { childList: true });
  let last = null;
  setInterval(() => {
    try {
      if (typeof state === 'undefined' || !state || state.age == null) return;
      if (last != null && state.age > last) { clubYear(); sportsYear(); }
      last = state.age;
    } catch {}
  }, 1000);
})();
