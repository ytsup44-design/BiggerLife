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
