/* school-menu.js: attaches the School add-ons (Academics, Club Leadership, Sports League, Campus Scenes) to the
   game's new School screen, which is built from cards (data-v2a) instead of plain rows. It finds the Study card,
   lets the add-on files add their rows next to it, then restyles those rows as matching cards. */
(() => {
  const prepared = new WeakSet();
  const school = () => { try { return state.school && !state.school.college ? state.school : null; } catch { return null; } };
  const ICONS = { 'Academics': '1f4d6', 'Club Leadership': '1f3ad', 'Sports League': '1f3c0', 'Campus Scenes': '1f4f8' };
  function findStudy() {
    let el = sList.querySelector('[data-v2a="study"]') || sList.querySelector('[data-s="study"]');
    if (el) return el;
    let best = null;
    sList.querySelectorAll('*').forEach(n => { const t = n.textContent || ''; if (/study/i.test(t) && t.length < 120 && (!best || t.length < best.textContent.length)) best = n; });
    return best && best.closest('button,.row,[data-v2a]') || best;
  }
  function cardify() {
    sList.querySelectorAll('[data-school-leagues],[data-school-scenes],[data-school-academics]').forEach(el => {
      if (el.dataset.flCard) return;
      const b = el.querySelector('b'), sp = el.querySelector('span');
      const title = b ? b.textContent : '', sub = sp ? sp.textContent : '';
      el.dataset.flCard = '1'; el.className = 'v2s-card wide';
      el.textContent = '';
      const img = document.createElement('img'); img.className = 'v2s-ci'; img.alt = ''; img.src = `emoji/${ICONS[title] || '1f393'}.png`; img.onerror = () => { img.style.display = 'none'; };
      const t = document.createElement('span'); t.className = 'v2s-ct';
      const bb = document.createElement('b'); bb.textContent = title; const em = document.createElement('em'); em.textContent = sub;
      t.append(bb, em); el.append(img, t);
    });
  }
  function prep() {
    if (!school()) return;
    const cur = (sTitle.textContent || '').trim();
    if (cur.includes('—')) return;
    const study = findStudy();
    if (!study || prepared.has(study)) return;
    prepared.add(study);
    study.dataset.s = 'study';
    const keep = sTitle.textContent;
    sTitle.textContent = 'SCHOOL';
    const ping = document.createElement('div'); ping.style.display = 'none';
    sList.append(ping); ping.remove();
    setTimeout(() => {
      if (sTitle.textContent === 'SCHOOL') sTitle.textContent = keep;
      cardify();
      if (!sList.querySelector('[data-school-leagues],[data-school-scenes],[data-school-academics]')) {
        const s = school(); const d = document.createElement('div'); d.className = 'row'; d.dataset.schoolDiag = '1';
        d.innerHTML = '<div class="t"><b>Add-ons did not attach</b><span></span></div>';
        d.querySelector('span').textContent = `level=${s && s.level}; title=${cur}; found=${study.tagName}.${study.className}`;
        study.before(d);
      }
    }, 40);
  }
  new MutationObserver(() => { try { prep(); } catch (e) { try { console.warn('school-menu', e); } catch {} } }).observe(sList, { childList: true, subtree: true });
  new MutationObserver(() => { try { if (/^SCHOOL\s—/.test(sTitle.textContent || '')) screen.classList.remove('v2-school'); } catch {} }).observe(sTitle, { childList: true, characterData: true, subtree: true });
})();
