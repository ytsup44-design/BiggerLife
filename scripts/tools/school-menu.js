/* school-menu.js: makes sure the School add-ons (Academics, Club Leadership, Sports League, Campus Scenes)
   show up in the School menu, however the game builds that screen. It finds the menu by its "Study" row,
   not by a fixed title, then lets the add-on files attach their rows. If they still do not attach, it adds a
   row that says why. */
(() => {
  const prepared = new WeakSet();
  const school = () => { try { return state.school && !state.school.college ? state.school : null; } catch { return null; } };
  const has = sel => !!sList.querySelector(sel);
  function prep() {
    if (!school()) return;
    const t = (sTitle.textContent || '').trim();
    if (t.includes('\u2014')) return;
    if (has('[data-school-leagues]') && has('[data-school-scenes]')) return;
    const kids = [...sList.children];
    let row = kids.find(r => r.dataset && r.dataset.s === 'study');
    if (!row) row = kids.find(r => !r.classList.contains('sec') && /study/i.test(r.textContent || ''));
    if (!row) return;
    if (prepared.has(row)) return;
    prepared.add(row);
    if (!row.dataset.s) row.dataset.s = 'study';
    if (t.toUpperCase() !== 'SCHOOL') sTitle.textContent = 'SCHOOL';
    const ping = document.createElement('div'); ping.style.display = 'none';
    sList.append(ping); ping.remove();
    setTimeout(() => {
      if (has('[data-school-leagues]') || has('[data-school-scenes]') || has('[data-school-academics]')) return;
      const s = school(); const d = document.createElement('div'); d.className = 'row'; d.dataset.schoolDiag = '1';
      d.innerHTML = '<div class="t"><b>Add-ons did not attach</b><span></span></div>';
      d.querySelector('span').textContent = `level=${s && s.level}; title=${t}; leagues=${typeof window.FL_SCENES}`;
      row.before(d);
    }, 120);
  }
  new MutationObserver(() => { try { prep(); } catch (e) { try { console.warn('school-menu', e); } catch {} } }).observe(sList, { childList: true });
  try {
    if (typeof openSchool === 'function' && !openSchool.__flWrapped) {
      const orig = openSchool;
      const wrapped = function (...a) { const r = orig.apply(this, a); try { setTimeout(prep, 0); } catch {} return r; };
      wrapped.__flWrapped = true;
      openSchool = wrapped;
    }
  } catch {}
})();
