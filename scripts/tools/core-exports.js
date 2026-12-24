/* Bridge core lexical globals for existing packs. */
(() => {
  'use strict';
  const get = {
    state: () => state, say: () => say, play: () => play, eraFx: () => eraFx, evWrap: () => evWrap, nextRank: () => nextRank,
    evSeen: () => evSeen, dangerEvent: () => dangerEvent, inflFx: () => inflFx, usd: () => usd, eraCash: () => eraCash,
    clamp: () => clamp, rint: () => rint, chance: () => chance, notice: () => notice, renderStats: () => renderStats, log: () => log,
  };
  const done = [];
  for (const k of Object.keys(get)) {
    if (window[k] !== undefined) continue;
    try { const v = get[k](); if (v !== undefined) { window[k] = v; done.push(k); } } catch {}
  }
  window.FL_CORE_EXPORTS = done;
})();

/* Liquid Glass; paths are relative to the game's base URL. */
(() => {
  try {
    const l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = '../style/liquid-glass.css?v=2';
    document.head.appendChild(l);
    const s = document.createElement('script');
    s.src = '../scripts/tools/liquid-glass.js?v=2';
    document.body.appendChild(s);
  } catch {}
})();

/* Native school academics. The existing game owns enrollment and aging. */
(() => {
  const subjects = {
    'Elementary School': ['Reading', 'Math', 'Science', 'Art', 'PE'],
    'Middle School': ['English', 'Math', 'Science', 'History', 'Languages', 'Computers', 'Art', 'PE'],
    'High School': ['English', 'Math', 'Biology', 'Chemistry', 'History', 'Languages', 'Computers', 'PE'],
  };
  const limit = n => Math.max(0, Math.min(100, n));
  function row(title, detail, action) {
    const el = document.createElement(action ? 'button' : 'div');
    el.className = 'row';
    if (action) {
      el.type = 'button';
      el.style.cssText = 'width:100%;text-align:left;color:inherit;font:inherit';
      el.onclick = action;
    }
    const txt = document.createElement('div'); txt.className = 't';
    const label = document.createElement('b'); label.textContent = title;
    const sub = document.createElement('span'); sub.textContent = detail;
    txt.append(label, sub); el.append(txt);
    return el;
  }
  function academicsPage(study) {
    const school = state.school;
    const names = subjects[school?.level];
    if (!names || school.college) return openSchool();
    const base = Number.isFinite(school.grades) ? school.grades : 70;
    const saved = school.subjectReport;
    const marks = names.map(name => limit((saved?.marks?.[name] ?? base) + (base - (saved?.overall ?? base))));
    sTitle.textContent = study ? 'SCHOOL — STUDY HARDER' : 'SCHOOL — ACADEMICS';
    sSub.style.display = 'none';
    sBack.innerHTML = BACK_ICON;
    sBack.onclick = openSchool;
    sList.replaceChildren(row('Overall grade', `${base}%`));
    if (study) sList.append(row('General study', school.studied ? 'Already studied this year' : 'Use the original study action', school.studied ? null : () => schoolAction('study')));
    names.forEach((name, i) => {
      const available = study && !school.studied;
      sList.append(row(name, `${marks[i]}%${study && school.studied ? ' · Already studied this year' : ''}`, available ? () => {
        if (state.school !== school || school.studied) return openSchool();
        marks[i] = limit(marks[i] + rint(6, 12));
        school.studied = 1;
        school.grades = Math.round(marks.reduce((sum, mark) => sum + mark, 0) / marks.length);
        school.subjectReport = { marks: Object.fromEntries(names.map((n, k) => [n, marks[k]])), overall: school.grades };
        state.stats.Smarts = clamp(state.stats.Smarts + rint(1, 3));
        say(`I studied harder for ${name}.`);
        renderStats();
        academicsPage(true);
      } : null));
    });
    sList.scrollTop = 0;
  }
  new MutationObserver(() => {
    if (sTitle.textContent !== 'SCHOOL' || !subjects[state.school?.level] || state.school?.college) return;
    const study = sList.querySelector('[data-s="study"]');
    if (!study || sList.querySelector('[data-school-academics]')) return;
    const report = row('Academics', 'View your marks by subject', () => academicsPage(false));
    report.dataset.schoolAcademics = '1';
    study.before(report);
    study.onclick = () => academicsPage(true);
  }).observe(sList, { childList: true });
})();

/* School life events: extra classroom, club, dance and sports events in the game's own event format.
   Appended to the existing school-event list, so they show up as normal school popups. */
(() => {
  const E = [6, 10], M = [11, 13], H = [14, 17], ALL = [6, 17], MH = [11, 17], EM = [6, 13];
  const ev = (who, a, i, t, d, c) => ({ who, a, i, t, d, c });
  const NEW = [
    ev('cm', ALL, '1f4dd', 'Pop Quiz', 'The teacher announces a surprise quiz and hands out the papers.', [
      ['Try your best', { g: 3, s: 1 }, 'I did my best on the pop quiz.', 0.6, { g: -2, h: -2 }, 'I blanked on the pop quiz.'],
      ['Peek at {name}\'s paper', { g: 4 }, 'I peeked at {full}\'s paper during a pop quiz.', 0.5, { g: -6, t: 1 }, 'The teacher caught me peeking at {full}\'s quiz.'],
      ['Leave it blank', { g: -4, h: -2 }, 'I handed in a blank pop quiz.'],
    ]),
    ev('cm', ALL, '1f4c8', 'Raise Your Hand', 'The teacher asks a hard question and the room goes quiet.', [
      ['Raise your hand', { g: 3, p: 2, s: 1 }, 'I raised my hand and answered a hard question in class.', 0.6, { h: -3, p: -2 }, 'I raised my hand and got the answer wrong in front of everyone.'],
      ['Whisper it to {name}', { r: 6 }, 'I whispered the answer to {full}.'],
      ['Stay quiet', { h: -1 }, 'I kept quiet when the teacher asked a hard question.'],
    ]),
    ev('cm', ALL, '1f4da', 'Class Presentation', 'You have to present a project in front of the whole class.', [
      ['Prepare carefully', { g: 5, s: 2, h: -1 }, 'I prepared carefully and gave a strong class presentation.', 0.75, { g: -1, h: -3 }, 'I prepared, but got nervous during my presentation.'],
      ['Wing it', { g: 2, h: 1 }, 'I winged my class presentation.', 0.4, { g: -5, p: -3 }, 'I winged my class presentation and it went badly.'],
      ['Ask {name} to present with you', { g: 3, r: 8 }, 'I presented with {full} and we did well.'],
    ]),
    ev('cm', ALL, '1f91d', 'Ask for Help', 'You are stuck on the homework and {name} seems to understand it.', [
      ['Ask {name} for help', { g: 4, r: 6 }, 'I asked {full} for help with my homework.'],
      ['Ask the teacher after class', { g: 5, s: 1 }, 'I stayed after class to ask the teacher for help.'],
      ['Give up', { g: -3, h: -2 }, 'I gave up on my homework.'],
    ]),
    ev('cm', ALL, '1f4da', 'Extra Credit', 'The teacher offers extra credit for a bonus project.', [
      ['Do the project', { g: 6, s: 2, h: -2 }, 'I did the extra credit project.'],
      ['Skip it', { h: 2 }, 'I skipped the extra credit project.'],
      ['Do it with {name}', { g: 4, r: 8 }, 'I did the extra credit project with {full}.'],
    ]),
    ev('cm', ALL, '1f4dd', 'Report Card Day', 'Report cards come out today and {name} wants to compare.', [
      ['Compare marks', { r: 4, h: 1 }, 'I compared report cards with {full}.'],
      ['Hide yours', { h: -2 }, 'I hid my report card from {full}.'],
      ['Promise to study harder', { g: 3, s: 1 }, 'I promised myself I would study harder after report card day.'],
    ]),
    ev('cm', EM, '1f3a8', 'Science Fair', 'The school science fair is coming and {name} wants to team up with you.', [
      ['Team up', { g: 5, s: 2, r: 8, p: 2 }, 'I teamed up with {full} for the science fair.', 0.6, { g: 2, r: 4 }, 'We teamed up for the science fair but the volcano failed.'],
      ['Do it alone', { g: 5, s: 2, h: -1 }, 'I built my science fair project alone.', 0.5, { g: 1, p: -2 }, 'My science fair project fell apart.'],
      ['Skip the fair', { h: 1, g: -2 }, 'I skipped the science fair.'],
    ]),
    ev('cm', EM, '1f3b5', 'Choir Tryout', 'The school choir is holding tryouts and {name} wants you to come.', [
      ['Audition', { h: 4, p: 3, r: 6 }, 'I auditioned for the school choir with {full}.', 0.6, { h: -3, p: -2 }, 'I auditioned for choir and my voice cracked.'],
      ['Come to cheer {him} on', { r: 8 }, 'I cheered on {full} at the choir tryout.'],
      ['Skip it', {}, 'I skipped the choir tryout.'],
    ]),
    ev('cm', MH, '1f4e3', 'Club Fair', 'It is club fair day. {name} is handing out flyers for a club.', [
      ['Sign up for a club', { h: 4, p: 3, r: 5 }, 'I signed up for a club at the school fair.'],
      ['Start your own club idea', { h: 4, p: 4, s: 1 }, 'I pitched my own club idea at the fair.', 0.5, { h: -2, p: -2 }, 'I pitched a club idea and nobody joined.'],
      ['Skip the fair', {}, 'I skipped the club fair.'],
    ]),
    ev('cm', MH, '1f4c8', 'Club Election', 'Your club is voting for a new leader and {name} suggests you run.', [
      ['Run for leader', { h: 4, p: 5, r: 5 }, 'I ran for club leader and won!', 0.5, { h: -4, p: -3 }, 'I ran for club leader and lost the vote.'],
      ['Back {name}', { r: 10 }, 'I backed {full} for club leader.'],
      ['Stay out of it', {}, 'I stayed out of the club election.'],
    ]),
    ev('cm', MH, '1f91d', 'Club Meeting Drama', 'Two club members are arguing during your meeting and {name} looks at you.', [
      ['Mediate', { r: 8, p: 3, s: 1 }, 'I calmed down an argument at my club meeting.', 0.65, { r: -4, h: -3 }, 'I tried to mediate a club argument and made it worse.'],
      ['Pick a side', { r: -6, p: 1 }, 'I took sides in a club argument.'],
      ['Adjourn the meeting', { h: -1 }, 'I ended the club meeting early.'],
    ]),
    ev('cm', MH, '1f4e3', 'Club Fundraiser', 'Your club needs money and {name} suggests a bake sale.', [
      ['Organise the bake sale', { m: 25, p: 4, r: 6, h: 2 }, 'I organised a bake sale for the club.', 0.7, { h: -2, m: -10 }, 'Our bake sale barely sold anything.'],
      ['Wash cars instead', { m: 30, h: 2, p: 2 }, 'I helped my club run a car wash.'],
      ['Let someone else handle it', {}, 'I let someone else run the club fundraiser.'],
    ]),
    ev('cm', MH, '1f3c3', 'Team Tryouts', '{name} says the school team is holding tryouts this week.', [
      ['Try out', { h: 4, he: 2, p: 4 }, 'I tried out for the school team and made it!', 0.5, { h: -4, p: -2 }, 'I tried out for the school team and got cut.'],
      ['Train with {name} first', { h: 3, he: 3, r: 8 }, 'I trained with {full} before team tryouts.'],
      ['Skip tryouts', { h: -1 }, 'I skipped the team tryouts.'],
    ]),
    ev('cm', MH, '1f3c8', 'Big Game', 'It is the final minute of the big game and the coach looks at you.', [
      ['Take the shot', { h: 8, p: 8, r: 4 }, 'I took the winning shot in the big game!', 0.4, { h: -5, p: -3 }, 'I took the last shot in the big game and missed.'],
      ['Pass to {name}', { h: 4, r: 10, p: 3 }, 'I passed to {full} in the final minute of the big game.'],
      ['Play it safe', { h: 1 }, 'I played it safe in the final minute.'],
    ]),
    ev('cm', MH, '1f3c3', 'Training Day', 'The coach runs a hard practice and {name} is struggling to keep up.', [
      ['Push through', { he: 3, p: 2, h: -1 }, 'I pushed through a hard practice.'],
      ['Help {name}', { r: 8, h: 2 }, 'I helped {full} keep up at practice.'],
      ['Fake an injury', { h: 1, p: -3 }, 'I faked an injury to skip practice.', 0.5, { t: 1, p: -4 }, 'I faked an injury and the coach noticed.'],
    ]),
    ev('cm', EM, '1f3c3', 'Sports Day', 'It is sports day and {name} wants you on their relay team.', [
      ['Join the relay', { h: 5, he: 2, p: 3, r: 6 }, 'I ran in the relay at sports day with {full}.', 0.5, { h: -2, he: 1 }, 'We dropped the baton at sports day.'],
      ['Cheer from the side', { h: 2, r: 3 }, 'I cheered from the side at sports day.'],
      ['Skip it', {}, 'I skipped sports day.'],
    ]),
    ev('cm', MH, '1f498', 'School Dance', 'The school dance is on Friday and {name} asks if you are going.', [
      ['Go together as friends', { h: 6, r: 10, p: 3 }, 'I went to the school dance with {full}.'],
      ['Go with your friend group', { h: 5, r: 4, p: 3 }, 'I went to the school dance with my friends.'],
      ['Stay home', { h: -3 }, 'I stayed home on dance night.'],
    ]),
    ev('cm', H, '1f498', 'Prom Night', 'Prom is coming up and {name} asks you to go with them.', [
      ['Say yes', { h: 8, r: 14, p: 5 }, 'I went to prom with {full}.', 0.7, { h: -3, r: -4 }, 'I said yes to {full}, but prom night was awkward.'],
      ['Say you will go as friends', { h: 5, r: 8, p: 3 }, 'I went to prom with {full} as friends.'],
      ['Politely decline', { r: -4, h: -1 }, 'I politely turned down {full}\'s prom invitation.'],
    ]),
    ev('cm', MH, '1f498', 'Asked to Dance', 'A slow song starts and {name} walks over to you.', [
      ['Dance together', { h: 6, r: 12, p: 3 }, 'I danced with {full} at the school dance.', 0.7, { h: -3, p: -2 }, 'I danced with {full} and stepped on their feet.'],
      ['Ask for a fast song instead', { h: 3, r: 4 }, 'I danced to a faster song with {full}.'],
      ['Say no thanks', { r: -4 }, 'I turned down a dance with {full}.'],
    ]),
    ev('cm', MH, '1f917', 'Sleepover', '{name} invites you and a few friends for a sleepover with movies and snacks.', [
      ['Go to the sleepover', { h: 7, r: 12, p: 2 }, 'I went to a sleepover at {full}\'s house with friends.'],
      ['Host it at your place', { h: 6, r: 10, p: 3 }, 'I hosted a sleepover for my friends.', 0.7, { h: -2, r: -3 }, 'I hosted a sleepover and the pizza arrived late.'],
      ['Skip it', { h: -2, r: -5 }, 'I skipped {full}\'s sleepover.'],
    ]),
    ev('cm', EM, '1f382', 'Class Party', 'The class is having a party and {name} wants to sit with you.', [
      ['Sit with {name}', { h: 5, r: 8 }, 'I sat with {full} at the class party.'],
      ['Play party games', { h: 6, p: 3 }, 'I played party games at the class party.'],
      ['Help set up', { r: 5, g: 1 }, 'I helped set up the class party.'],
    ]),
    ev('cm', ALL, '1f4a5', 'Field Trip', 'The class is off on a field trip and the teacher assigns you a buddy: {name}.', [
      ['Stay together', { h: 4, r: 8 }, 'I stayed with {full} on the field trip.'],
      ['Wander off', { h: 3, t: 1 }, 'I wandered off on the field trip.', 0.5, { t: 2, r: -3 }, 'I got lost on the field trip and the teacher was furious.'],
      ['Take notes', { g: 3, s: 1 }, 'I took notes on the field trip.'],
    ]),
    ev('cm', MH, '1f4f1', 'Group Chat', '{name} added you to the class group chat and it blows up with gossip.', [
      ['Join in', { h: 3, p: 3, r: 4 }, 'I joined the class group chat.', 0.6, { r: -6, p: -3 }, 'I said the wrong thing in the class group chat.'],
      ['Mute it', { h: 1 }, 'I muted the class group chat.'],
      ['Shut down the gossip', { r: -2, p: 2 }, 'I told the group chat to stop spreading gossip.'],
    ]),
    ev('cm', H, '1f4da', 'College Fair', 'A college fair is held in the gym and {name} wants to browse with you.', [
      ['Collect brochures', { s: 2, g: 2, h: 2 }, 'I went to the college fair and collected brochures.'],
      ['Talk to a recruiter', { s: 2, g: 3, p: 1 }, 'I talked to a college recruiter at the college fair.', 0.6, { h: -2 }, 'I froze when a college recruiter asked me a question.'],
      ['Skip it', {}, 'I skipped the college fair.'],
    ]),
  ];
  const list = window.SCHOOL_EVENTS;
  if (!Array.isArray(list) || list.__schoolLife) return;
  const have = new Set(list.map(e => e && e.t));
  NEW.forEach(e => { if (!have.has(e.t)) list.push(e); });
  list.__schoolLife = true;
})();
