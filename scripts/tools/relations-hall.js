/* relations-hall.js: "Your People". Relationships as a room full of full-body characters.
   Tap a person to zoom in: you and them stand face to face, the game's own actions for that person appear as
   buttons on the right, your character walks up to them, and they react (happy, sad or annoyed) to the result.
   All actions are the game's own, so every rule and safeguard stays in place. */
(() => {
  const css = `.fl-hall{font-family:'Segoe Print','Bradley Hand','Marker Felt','Comic Sans MS',cursive;color:#2c2417;padding:10px 6px 16px;border-radius:14px;margin:4px 0 10px;position:relative;overflow:hidden}
.fl-hall.e1800{background:radial-gradient(circle at 50% 0,#6a4b2d,#2e1f12 75%);color:#f1e2c4}
.fl-hall.e1900{background:repeating-linear-gradient(90deg,#e8d5b5 0 22px,#dcc7a3 22px 24px),#e8d5b5}
.fl-hall.e1950{background:linear-gradient(#c9a074,#a77b52 60%,#6b4a30)}
.fl-hall.e1990{background:linear-gradient(#bfe0dc,#9ccbc5 55%,#7aa8a2)}
.fl-hall h3{margin:0 0 2px;font-size:20px}.fl-hall .sub{font-size:13px;opacity:.85;margin-bottom:4px}
.fl-hall .zone{margin:8px 0 0;font-size:12px;letter-spacing:.07em;text-transform:uppercase;opacity:.9}
.fl-hall .shelf{display:flex;flex-wrap:wrap;gap:0 2px;align-items:flex-end;padding:4px 0 0;border-bottom:8px solid rgba(60,36,16,.4);background:linear-gradient(transparent 80%,rgba(0,0,0,.12))}
.fl-hall .slot{all:unset;box-sizing:border-box;width:98px;height:232px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;cursor:pointer;position:relative;-webkit-tap-highlight-color:transparent}
.fl-hall .slot .nm{font-size:12px;line-height:14px;background:#fff8e6;color:#3a2a14;border-radius:3px;padding:1px 6px;max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;margin-top:2px;z-index:5}
.fl-hall .slot .rb{display:block;width:56px;height:5px;background:rgba(0,0,0,.3);border-radius:3px;margin-top:2px;overflow:hidden}
.fl-hall .slot .rb u{display:block;height:100%;background:#4caf50;text-decoration:none}
.fl-hall .slot.past{opacity:.7;filter:grayscale(.7)}
.fl-hall .slot .pet{width:70px;height:70px;object-fit:contain;animation:flhop2 2.4s ease-in-out infinite;margin-bottom:60px}
.fl-hall .slot .heart{position:absolute;top:0;right:8px;color:#e0566b;font-size:22px;animation:flheart2 1.5s ease-in-out infinite;z-index:6}
.fl-hall .yard{background:linear-gradient(#2a3b2a,#1a261a);border-radius:10px;padding:8px 8px 6px;margin-top:10px;display:flex;gap:10px;flex-wrap:wrap;color:#e8e2d6}
.fl-hall .yard>span{width:100%;font-size:12px;opacity:.8;text-transform:uppercase;letter-spacing:.06em}
.fl-hall .grave{all:unset;box-sizing:border-box;width:78px;text-align:center;cursor:pointer;font-size:11px;color:#e8e2d6}
.fl-hall .grave .st{height:64px;margin:0 auto 3px;width:54px;background:linear-gradient(#9aa0a6,#6c7278);border-radius:27px 27px 3px 3px;display:flex;align-items:center;justify-content:center;font-size:20px;box-shadow:0 4px 0 rgba(0,0,0,.35)}
.fl-hall .btns{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}
.fl-hall .btns button,.pr-acts button.cl{font:inherit;font-size:14px;color:#2c2417;background:#fff3b8;border:2px solid #2c2417;border-radius:4px 14px 6px 12px;box-shadow:3px 3px 0 #2c2417;padding:7px 12px;cursor:pointer}
/* full-body figure */
.fg{position:relative;width:100px;height:230px;transform:scale(var(--sc,1));transform-origin:50% 100%;flex:none}
.fg .hd{position:absolute;left:8px;top:0;width:84px;height:84px;z-index:3;transform-origin:50% 90%}
.fg .hd>*{width:84px;height:84px;display:block}
.fg .nk{position:absolute;left:44px;top:76px;width:12px;height:14px;background:var(--sk);z-index:1}
.fg .tr{position:absolute;left:26px;top:84px;width:48px;height:76px;border-radius:14px 14px 8px 8px;background:var(--sh);z-index:2;box-shadow:inset 0 -10px 0 rgba(0,0,0,.08)}
.fg .am{position:absolute;top:88px;width:14px;height:62px;border-radius:7px;background:var(--sh);transform-origin:50% 8px;z-index:2}
.fg .am.l{left:11px}.fg .am.r{left:75px}
.fg .am::after{content:'';position:absolute;bottom:-7px;left:1px;width:12px;height:12px;border-radius:50%;background:var(--sk)}
.fg .lg{position:absolute;top:156px;width:20px;height:66px;border-radius:6px 6px 3px 3px;background:var(--pn);transform-origin:50% 4px;z-index:1}
.fg .lg.l{left:28px}.fg .lg.r{left:52px}
.fg .lg::after{content:'';position:absolute;bottom:-6px;left:-3px;width:26px;height:10px;border-radius:6px;background:#2b2118}
.fg::after{content:'';position:absolute;left:14px;right:14px;bottom:-4px;height:10px;border-radius:50%;background:rgba(0,0,0,.28);z-index:0}
.fg.idle .tr{animation:fbreath 3.4s ease-in-out infinite}
.fg.idle .am.l{animation:fsw1 4s ease-in-out infinite}.fg.idle .am.r{animation:fsw2 4s ease-in-out infinite}
.fg.walk{animation:fbob .42s ease-in-out infinite}
.fg.walk .lg.l{animation:fstep .42s ease-in-out infinite}.fg.walk .lg.r{animation:fstep .42s ease-in-out infinite reverse}
.fg.walk .am.l{animation:fstep .42s ease-in-out infinite reverse}.fg.walk .am.r{animation:fstep .42s ease-in-out infinite}
.fg.happy{animation:fjoy .5s ease-in-out 4}.fg.happy .am.l{transform:rotate(155deg)}.fg.happy .am.r{transform:rotate(-155deg)}
.fg.sad .hd{transform:rotate(13deg) translateY(7px)}.fg.sad .tr{transform:scaleY(.95);transform-origin:50% 100%}.fg.sad .am.l{transform:rotate(8deg)}.fg.sad .am.r{transform:rotate(-8deg)}
.fg.angry{animation:fshake .12s linear 8}.fg.angry .am.l{transform:rotate(-24deg)}.fg.angry .am.r{transform:rotate(24deg)}
.fg.wave .am.r{animation:fwave .5s ease-in-out infinite}
.fg.talk .hd{animation:ftalk .35s ease-in-out infinite}
@keyframes fbreath{50%{transform:scaleY(1.025)}}@keyframes fsw1{50%{transform:rotate(4deg)}}@keyframes fsw2{50%{transform:rotate(-4deg)}}
@keyframes fbob{50%{transform:translateY(-5px) scale(var(--sc,1))}}@keyframes fstep{0%,100%{transform:rotate(26deg)}50%{transform:rotate(-26deg)}}
@keyframes fjoy{50%{transform:translateY(-16px) scale(var(--sc,1))}}@keyframes fshake{25%{margin-left:-4px}75%{margin-left:4px}}
@keyframes fwave{0%,100%{transform:rotate(-150deg)}50%{transform:rotate(-125deg)}}@keyframes ftalk{50%{transform:translateY(-3px)}}
@keyframes flheart2{0%,100%{transform:scale(1)}50%{transform:scale(1.3)}}@keyframes flhop2{50%{transform:translateY(-8px)}}
/* zoomed scene */
.pr-focus{position:fixed;inset:0;font-family:'Segoe Print','Bradley Hand','Marker Felt','Comic Sans MS',cursive;color:#2c2417;overflow:hidden}
.pr-focus .bg{position:absolute;inset:0}.pr-focus .bg .wall{position:absolute;inset:0 0 34% 0}.pr-focus .bg .floor{position:absolute;inset:66% 0 0 0}
.pr-focus .win{position:absolute;left:10%;top:10%;width:30%;height:26%;border:7px solid #5b3a22;background:linear-gradient(#bfe3f5,#f1fbff);border-radius:6px}
.pr-focus .lamp{position:absolute;right:46%;top:6%;width:26px;height:26px;border-radius:50%;background:#ffe9a8;box-shadow:0 0 50px 22px rgba(255,220,130,.5)}
.pr-focus .top{position:absolute;top:8px;left:10px;right:10px;display:flex;justify-content:space-between;align-items:center;z-index:9}
.pr-focus .top span{background:#fff8e6;padding:3px 10px;border-radius:3px;font-size:14px}
.pr-focus .top .x{font:inherit;background:#fff8e6;border:2px solid #2c2417;border-radius:50%;width:36px;height:36px;cursor:pointer}
.pr-focus .actors{position:absolute;left:0;bottom:7%;width:58%;height:330px}
.pr-focus .actors .fg{position:absolute;bottom:0}
.pr-focus .me{left:2%;transition:left .85s ease-in-out}.pr-focus .them{left:34%}
.pr-focus .say{position:absolute;left:3%;right:44%;bottom:calc(7% + 350px);min-height:34px;background:#fffaf0;border:2px solid #2c2417;border-radius:14px;padding:6px 10px;font-size:14px;z-index:8;display:none}
.pr-acts{position:absolute;right:6px;top:52px;bottom:10px;width:40%;overflow:auto;display:flex;flex-direction:column;gap:7px;z-index:9;padding-right:2px}
.pr-acts button.ac{display:flex;align-items:center;gap:8px;text-align:left;font:inherit;font-size:13px;line-height:15px;color:#2c2417;background:#fff3b8;border:2px solid #2c2417;border-radius:6px 14px 8px 12px;box-shadow:3px 3px 0 #2c2417;padding:6px 8px;cursor:pointer}
.pr-acts button.ac img{width:30px;height:30px;object-fit:contain;flex:none}
.pr-acts button.ac small{display:block;font-size:11px;opacity:.75}
.pr-acts button.ac[disabled]{opacity:.45;box-shadow:none}
.pr-focus .fade{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none;transition:opacity .7s;z-index:20}`;
  const SKIN = '#e0ac82';
  const SHIRT = ['#c0392b', '#2e86c1', '#27ae60', '#8e44ad', '#d68910', '#16a085', '#e67e9a', '#566573', '#b9770e'];
  const PANTS = ['#34495e', '#5d4037', '#2c3e50', '#6c3483', '#1f4e3d', '#7b241c'];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const eraCls = () => { const y = Number(state.year) || 2000; return y < 1900 ? 'e1800' : y < 1950 ? 'e1900' : y < 1990 ? 'e1950' : 'e1990'; };
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h); };
  const hex = c => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : SKIN);
  const ageOf = (kind, o) => { try { if (kind === 'friend') return friendAge(o); if (kind === 'fam') return relAge(o); if (kind === 'lover') return loverAge(o); if (o.ageAtBirth != null) return o.ageAtBirth + state.age; } catch {} return 30; };
  const injectCss = () => { if (!document.getElementById('fl-hall-css')) { const s = el('style'); s.id = 'fl-hall-css'; s.textContent = css; document.head.appendChild(s); } };

  function figure(obj, kind, faceEl, who) {
    const g = el('div', 'fg idle'); const h = hash((obj.first || '') + (obj.last || '') + kind);
    const age = who === 'me' ? state.age : ageOf(kind, obj);
    g.style.setProperty('--sk', hex(obj.look && obj.look.skin));
    g.style.setProperty('--sh', SHIRT[h % SHIRT.length]); g.style.setProperty('--pn', PANTS[(h >> 3) % PANTS.length]);
    g.style.setProperty('--sc', age < 4 ? 0.5 : age < 13 ? 0.66 : age < 18 ? 0.88 : 1);
    const hd = el('div', 'hd'); if (faceEl) hd.append(faceEl);
    ['hd', 'nk', 'tr', 'am l', 'am r', 'lg l', 'lg r'].forEach(c => { if (c === 'hd') g.append(hd); else g.append(el('div', c)); });
    return g;
  }
  function myFace() { try { return npcFace(state.look, PG(), state.age, 'happy', 'face'); } catch { return null; } }
  function myFigure() { const f = figure({ look: state.look, first: 'me' }, 'me', myFace(), 'me'); return f; }

  /* ---------- zoomed scene ---------- */
  async function focus(ent) {
    injectCss();
    ent.row.click(); await sleep(60);
    const z = (parseInt(getComputedStyle(screen).zIndex, 10) || 40) + 1;
    const root = el('div', `pr-focus`); root.style.zIndex = String(z);
    const bg = el('div', 'bg'); const hallCls = eraCls();
    const wall = el('div', 'wall'), floor = el('div', 'floor');
    const pal = { e1800: ['#6a4b2d', '#3a2616'], e1900: ['#e0cba6', '#8b6b44'], e1950: ['#c9a074', '#6b4a30'], e1990: ['#bfe0dc', '#7aa8a2'] }[hallCls];
    wall.style.background = pal[0]; floor.style.background = `repeating-linear-gradient(90deg,${pal[1]} 0 40px,rgba(0,0,0,.18) 40px 42px)`;
    bg.append(wall, floor, el('div', 'win'), el('div', 'lamp')); root.append(bg);
    const top = el('div', 'top'); const nameTag = el('span', '', `${ent.obj.first || ''} ${ent.obj.last || ''}`.trim() + (ent.sub ? ` · ${ent.sub}` : ''));
    const x = el('button', 'x', '✕'); x.type = 'button'; top.append(nameTag, x); root.append(top);
    const actors = el('div', 'actors'); const me = myFigure(); me.classList.add('me'); const grow = f => f.style.setProperty('--sc', String((parseFloat(f.style.getPropertyValue('--sc')) || 1) * 1.3)); grow(me);
    const them = ent.fig; them.classList.add('them'); grow(them); actors.append(me, them); root.append(actors);
    const say = el('div', 'say'); root.append(say);
    const acts = el('div', 'pr-acts'); root.append(acts); const fade = el('div', 'fade'); root.append(fade);
    document.body.appendChild(root);
    let busy = false, closed = false;
    const setMood = (f, m) => { f.classList.remove('idle', 'walk', 'happy', 'sad', 'angry', 'wave', 'talk'); f.classList.add(m); };
    const speak = t => { say.textContent = t; say.style.display = t ? 'block' : 'none'; };
    const close = () => { if (closed) return; closed = true; root.remove(); try { openRelationships(); } catch {} };
    x.onclick = close;
    const readActs = () => [...sList.querySelectorAll('[data-a],[data-ca]')].filter(r => !['edit'].includes(r.dataset.a || r.dataset.ca)).map(r => ({
      key: r.dataset.a || r.dataset.ca, attr: r.dataset.a != null ? 'data-a' : 'data-ca', title: (r.querySelector('b') || {}).textContent || '?', detail: (r.querySelector('span') || {}).textContent || '', icon: (r.querySelector('img') || {}).src || '', off: r.classList.contains('dis'),
    }));
    const stillHere = () => ent.list().includes(ent.obj);
    function render() {
      acts.replaceChildren();
      const list = readActs();
      list.forEach(a => {
        const b = el('button', 'ac'); b.type = 'button'; if (a.off) b.disabled = true;
        if (a.icon) { const im = el('img'); im.src = a.icon; b.append(im); }
        const t = el('div'); t.append(document.createTextNode(a.title)); if (a.detail) t.append(el('small', '', a.detail)); b.append(t);
        b.onclick = () => act(a); acts.append(b);
      });
      const c = el('button', 'cl', 'Back to the room'); c.type = 'button'; c.onclick = close; acts.append(c);
    }
    async function act(a) {
      if (busy || closed) return; busy = true;
      try { play('choice'); } catch {}
      let row = sList.querySelector(`[${a.attr}="${a.key}"]`);
      if (!row) { ent.row.click(); await sleep(120); row = sList.querySelector(`[${a.attr}="${a.key}"]`); }
      if (!row || row.classList.contains('dis')) { busy = false; return; }
      speak(`${a.title}...`); setMood(me, 'walk'); me.style.left = '24%'; await sleep(900); setMood(me, 'talk'); setMood(them, 'talk');
      const night = a.key === 'hookup'; if (night) { fade.style.opacity = '1'; await sleep(750); }
      const before = ent.obj.rel; row.click();
      let seen = false;
      for (let i = 0; i < 16 && !seen && !closed; i++) { await sleep(500); const d = (ent.obj.rel ?? 0) - (before ?? 0); if (d !== 0 || !stillHere()) { seen = true; react(d); } }
      if (!seen) { setMood(them, 'idle'); speak(''); }
      if (night) { await sleep(600); fade.style.opacity = '0'; }
      setMood(me, 'walk'); me.style.left = '2%'; await sleep(900); setMood(me, 'idle');
      busy = false;
      if (!closed) { if (!stillHere()) { close(); return; } ent.row.click(); await sleep(80); render(); }
    }
    function react(d) {
      if (d > 0) { setMood(them, 'happy'); speak(pickLine(GOOD)); setMood(me, 'happy'); }
      else if (d < -5) { setMood(them, 'angry'); speak(pickLine(MAD)); }
      else if (d < 0) { setMood(them, 'sad'); speak(pickLine(SAD)); }
      setTimeout(() => { if (!closed) { setMood(them, 'idle'); setMood(me, 'idle'); } }, 2600);
    }
    const GOOD = ['Aww, thank you!', 'That made my day!', 'You really are the best.', 'I needed that.'];
    const SAD = ['Oh... okay.', 'That hurt a little.', "I wish you hadn't said that.", 'Hmm.'];
    const MAD = ['Seriously?!', "Don't talk to me.", 'That was out of line!'];
    const pickLine = a => a[Math.floor(Math.random() * a.length)];
    setMood(them, 'wave'); speak('Hi!'); setTimeout(() => { if (!closed && !busy) { setMood(them, 'idle'); speak(''); } }, 1800);
    render();
  }

  /* ---------- hall ---------- */
  function build() {
    if (sTitle.textContent !== 'RELATIONSHIPS' || sList.querySelector('.fl-hall')) return;
    if (window.__flClassic) { window.__flClassic = false; return; }
    injectCss();
    const rows = [...sList.children]; const G = { fam: [], love: [], friends: [], pets: [], past: [] }; let gather = null;
    const slot = (obj, row, kind, list, extra) => {
      const s = el('button', 'slot' + (extra || '')); s.type = 'button';
      const face = row.firstElementChild; const fig = figure(obj, kind, face);
      if (kind === 'lover') s.append(el('span', 'heart', '♥'));
      s.append(fig, el('span', 'nm', obj.first || '?'));
      if (obj.rel != null) { const rb = el('span', 'rb'); const u = el('u'); u.style.width = Math.max(0, Math.min(100, obj.rel)) + '%'; rb.append(u); s.append(rb); }
      const em = row.querySelector('em'); const sub = em ? em.textContent.replace(/[()]/g, '') : '';
      s.onclick = () => focus({ obj, row, fig, sub, list: () => list() });
      return s;
    };
    rows.forEach(r => {
      if (r.id === 'spendAll') { gather = r; return; }
      const d = r.dataset; let o;
      if (d.p != null && (o = state.parents[+d.p])) G.fam.push(slot(o, r, 'parent', () => state.parents));
      else if (d.fam != null && (o = state.family[+d.fam])) G.fam.push(slot(o, r, 'fam', () => state.family));
      else if (d.lover != null && (o = state.lovers[+d.lover])) G.love.push(slot(o, r, 'lover', () => state.lovers));
      else if (d.fr != null && (o = state.friends[+d.fr])) G.friends.push(slot(o, r, 'friend', () => state.friends));
      else if (d.pet != null && (o = state.pets[+d.pet])) { const s = el('button', 'slot'); s.type = 'button'; const im = r.querySelector('img'); if (im) { im.classList.add('pet'); s.append(im); } s.append(el('span', 'nm', o.name || 'Pet')); s.onclick = () => r.click(); G.pets.push(s); }
      else if (d.exes != null) { const s = el('button', 'slot past'); s.type = 'button'; const im = r.querySelector('img'); if (im) { im.classList.add('pet'); s.append(im); } s.append(el('span', 'nm', 'Exes')); s.onclick = () => r.click(); G.past.push(s); }
    });
    const hall = el('div', `fl-hall ${eraCls()}`);
    hall.append(el('h3', '', 'Your People'));
    const n = G.fam.length + G.love.length + G.friends.length + G.pets.length;
    hall.append(el('div', 'sub', `${n} in your life. Tap someone to step up and talk.`));
    const shelf = (t, a) => { if (!a.length) return; hall.append(el('div', 'zone', t)); const s = el('div', 'shelf'); a.forEach(x => s.append(x)); hall.append(s); };
    shelf('Love', G.love); shelf('Family', G.fam); shelf('Friends', G.friends); shelf('Pets', G.pets); shelf('The past', G.past);
    const gone = [...(state.parents || []), ...(state.family || [])].map((x, i) => [x, i]).filter(([x]) => x.dead)
      .sort((a, b) => (Number(b[0].dead) || 0) - (Number(a[0].dead) || 0) || b[1] - a[1]).slice(0, 3).map(a => a[0]);
    if (gone.length) {
      const yard = el('div', 'yard'); yard.append(el('span', '', 'In memory'));
      gone.forEach(x => {
        const g = el('button', 'grave'); g.type = 'button'; const sn = typeof SURNAME !== 'undefined' ? SURNAME : '';
        g.append(el('div', 'st', '✝'), el('div', '', `${x.first || '?'} ${x.last || sn}`.trim()), el('div', '', x.role || (() => { try { return relTitle(x); } catch { return ''; } })()));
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
