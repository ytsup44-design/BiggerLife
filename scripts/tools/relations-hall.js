/* relations-hall.js: "Your People". The Relationships screen as a living room: faces of family, love,
   friends, pets and exes with idle animations, plus a graveyard strip for the latest losses.
   It reuses the game's own Relationships rows, so tapping a face opens the normal screen for that person. */
(() => {
  const css = `.fl-hall{font-family:'Segoe Print','Bradley Hand','Marker Felt','Comic Sans MS',cursive;color:#2c2417;padding:10px 8px 18px;border-radius:14px;margin:4px 0 10px;position:relative;overflow:hidden}
.fl-hall.e1800{background:radial-gradient(circle at 50% 0,#6a4b2d,#2e1f12 70%);color:#f1e2c4}
.fl-hall.e1900{background:repeating-linear-gradient(90deg,#e8d5b5 0 22px,#dcc7a3 22px 24px),#e8d5b5}
.fl-hall.e1950{background:linear-gradient(#c9a074,#a77b52 60%,#6b4a30)}
.fl-hall.e1990{background:linear-gradient(#bfe0dc,#9ccbc5 55%,#7aa8a2)}
.fl-hall h3{margin:0 0 2px;font-size:20px}.fl-hall .sub{font-size:13px;opacity:.8;margin-bottom:6px}
.fl-hall .zone{margin:10px 0 4px;font-size:13px;letter-spacing:.06em;text-transform:uppercase;opacity:.85}
.fl-hall .shelf{display:flex;flex-wrap:wrap;gap:10px 8px;padding-bottom:8px;border-bottom:5px solid rgba(60,36,16,.35)}
.fl-hall .ft{all:unset;box-sizing:border-box;width:84px;display:flex;flex-direction:column;align-items:center;cursor:pointer;animation:flsway 4.2s ease-in-out infinite;animation-delay:var(--d,0s);transform-origin:50% 100%;-webkit-tap-highlight-color:transparent}
.fl-hall .ft .ff{width:76px;height:76px;display:flex;align-items:center;justify-content:center;filter:drop-shadow(0 8px 6px rgba(0,0,0,.35))}
.fl-hall .ft .ff>*{max-width:100%;max-height:100%;width:76px;height:76px;object-fit:contain}
.fl-hall .ft b{font-size:12px;line-height:14px;text-align:center;margin-top:3px;background:#fff8e6;color:#3a2a14;border-radius:3px;padding:1px 5px;max-width:84px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fl-hall .ft small{font-size:10px;opacity:.85;max-width:84px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fl-hall .ft i{display:block;width:60px;height:5px;background:rgba(0,0,0,.28);border-radius:3px;margin-top:3px;overflow:hidden}
.fl-hall .ft i u{display:block;height:100%;background:#4caf50;text-decoration:none}
.fl-hall .ft.sad{animation-name:fldroop}.fl-hall .ft.sad .ff{filter:grayscale(.5) drop-shadow(0 8px 6px rgba(0,0,0,.35))}
.fl-hall .ft.angry{animation-name:flshake;animation-duration:2.6s}
.fl-hall .ft.happy .ff{animation:flhappy 3.4s ease-in-out infinite;animation-delay:var(--d,0s)}
.fl-hall .ft.love .ff::after{content:'♥';position:absolute;transform:translate(34px,-34px);color:#e0566b;font-size:20px;animation:flheart 1.6s ease-in-out infinite}
.fl-hall .ft.love .ff{position:relative}
.fl-hall .ft.past{opacity:.75;filter:grayscale(.65)}
.fl-hall .ft.hop{animation:flhop .3s ease-out}
.fl-hall .side{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end}
.fl-hall .grave{all:unset;box-sizing:border-box;width:78px;text-align:center;cursor:pointer;font-size:11px;color:#e8e2d6}
.fl-hall .grave .st{height:64px;margin:0 auto 3px;width:54px;background:linear-gradient(#9aa0a6,#6c7278);border-radius:27px 27px 3px 3px;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 0 rgba(0,0,0,.35)}
.fl-hall .yard{background:linear-gradient(#2a3b2a,#1a261a);border-radius:10px;padding:8px 8px 6px;margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;color:#e8e2d6}
.fl-hall .yard>span{width:100%;font-size:12px;opacity:.8;text-transform:uppercase;letter-spacing:.06em}
.fl-hall .btns{display:flex;gap:8px;margin-top:10px}.fl-hall .btns button{font:inherit;font-size:14px;color:#2c2417;background:#fff3b8;border:2px solid #2c2417;border-radius:4px 14px 6px 12px;box-shadow:3px 3px 0 #2c2417;padding:7px 12px;cursor:pointer}
@keyframes flsway{0%,100%{transform:rotate(-1.6deg)}50%{transform:rotate(1.6deg) translateY(-2px)}}
@keyframes fldroop{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(3px) rotate(-2.5deg)}}
@keyframes flshake{0%,92%,100%{transform:translateX(0)}94%{transform:translateX(-3px)}96%{transform:translateX(3px)}98%{transform:translateX(-2px)}}
@keyframes flhappy{0%,100%{transform:scale(1,1)}50%{transform:scale(1.03,.98)}}
@keyframes flheart{0%,100%{transform:translate(34px,-34px) scale(1)}50%{transform:translate(34px,-38px) scale(1.25)}}
@keyframes flhop{50%{transform:translateY(-14px) scale(1.08)}}`;
  const eraCls = () => { const y = Number(state.year) || 2000; return y < 1900 ? 'e1800' : y < 1950 ? 'e1900' : y < 1990 ? 'e1950' : 'e1990'; };
  const moodOf = r => (r < 25 ? 'sad' : r < 40 ? 'angry' : 'happy');
  const nm = o => `${o.first || o.name || '?'}`;
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  function tile(obj, row, kind, mood) {
    const t = el('button', `ft ${mood || moodOf(obj.rel ?? 60)}${kind === 'lover' ? ' love' : ''}${kind === 'past' ? ' past' : ''}`); t.type = 'button';
    t.style.setProperty('--d', `${(-Math.random() * 4).toFixed(2)}s`);
    const f = el('div', 'ff'); const face = row.firstElementChild; if (face) f.append(face);
    t.append(f, el('b', '', nm(obj)));
    const em = row.querySelector('em'); const sub = em ? em.textContent.replace(/[()]/g, '') : '';
    if (sub) t.append(el('small', '', sub));
    if (obj.rel != null) { const bar = el('i'); const u = el('u'); u.style.width = Math.max(0, Math.min(100, obj.rel)) + '%'; bar.append(u); t.append(bar); }
    t.onclick = () => { try { play('choice'); } catch {} t.classList.add('hop'); setTimeout(() => row.click(), 170); };
    return t;
  }
  function shelf(title, tiles, host) { if (!tiles.length) return; host.append(el('div', 'zone', title)); const s = el('div', 'shelf'); tiles.forEach(x => s.append(x)); host.append(s); }

  function build() {
    if (sTitle.textContent !== 'RELATIONSHIPS' || sList.querySelector('.fl-hall')) return;
    if (window.__flClassic) { window.__flClassic = false; return; }
    if (!document.getElementById('fl-hall-css')) { const s = el('style'); s.id = 'fl-hall-css'; s.textContent = css; document.head.appendChild(s); }
    const rows = [...sList.children]; const G = { fam: [], love: [], friends: [], pets: [], past: [] }; let gather = null;
    rows.forEach(r => {
      if (r.id === 'spendAll') { gather = r; return; }
      const d = r.dataset; let o;
      if (d.p != null && (o = state.parents[+d.p])) G.fam.push(tile(o, r, 'fam'));
      else if (d.fam != null && (o = state.family[+d.fam])) G.fam.push(tile(o, r, 'fam'));
      else if (d.lover != null && (o = state.lovers[+d.lover])) G.love.push(tile(o, r, 'lover'));
      else if (d.fr != null && (o = state.friends[+d.fr])) G.friends.push(tile(o, r, 'friend'));
      else if (d.pet != null && (o = state.pets[+d.pet])) G.pets.push(tile(o, r, 'pet', 'happy'));
      else if (d.exes != null) G.past.push(tile({ first: 'Exes', rel: null }, r, 'past', 'sad'));
    });
    const hall = el('div', `fl-hall ${eraCls()}`);
    hall.append(el('h3', '', 'Your People'));
    const people = G.fam.length + G.love.length + G.friends.length + G.pets.length;
    hall.append(el('div', 'sub', `${people} in your life. Tap anyone to talk, hang out or do something.`));
    shelf('Love', G.love, hall); shelf('Family', G.fam, hall); shelf('Friends', G.friends, hall); shelf('Pets', G.pets, hall); shelf('The past', G.past, hall);
    const gone = [...(state.parents || []), ...(state.family || [])].map((x, i) => [x, i]).filter(([x]) => x.dead)
      .sort((a, b) => (Number(b[0].dead) || 0) - (Number(a[0].dead) || 0) || b[1] - a[1]).slice(0, 3).map(a => a[0]);
    if (gone.length) {
      const yard = el('div', 'yard'); yard.append(el('span', '', 'In memory'));
      gone.forEach(x => {
        const g = el('button', 'grave'); g.type = 'button';
        const st = el('div', 'st', '✝'); const sn = typeof SURNAME !== 'undefined' ? SURNAME : '';
        g.append(st, el('div', '', `${x.first || '?'} ${x.last || sn}`.trim()), el('div', '', x.role || (typeof relTitle === 'function' ? (() => { try { return relTitle(x); } catch { return ''; } })() : '')));
        g.onclick = () => {
          if (x.flowersAt === state.age) { try { notice('Already visited', 'You already left flowers this year.', null, true); } catch {} return; }
          x.flowersAt = state.age; try { state.stats.Happiness = clamp(state.stats.Happiness + 2); renderStats(); say(`I left flowers at ${x.first}'s grave.`); notice('Flowers', `You left flowers for ${x.first}. It brings a little peace.`, null, true); } catch {}
        };
        yard.append(g);
      });
      hall.append(yard);
    }
    const btns = el('div', 'btns');
    if (gather) { const b = el('button', '', 'Gather everyone'); b.type = 'button'; b.onclick = () => gather.click(); btns.append(b); }
    const c = el('button', '', 'Classic list'); c.type = 'button'; c.onclick = () => { window.__flClassic = true; try { openRelationships(); } catch {} }; btns.append(c);
    hall.append(btns);
    rows.forEach(r => { r.style.display = 'none'; });
    sList.prepend(hall); sList.scrollTop = 0;
  }
  new MutationObserver(() => { try { build(); } catch (e) { try { console.warn('relations-hall', e); } catch {} } }).observe(sList, { childList: true });
})();
