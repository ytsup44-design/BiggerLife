/* relations-hall.js v4: a portrait hall. Everyone stands for a family photo.
   Tap someone and the camera zooms in. Exes wait in a side alcove.
   Hook-up runs the game's own action, but the picture stays a clothed lean-in. */
(() => {
  const css = `
.fl-hall{position:relative;min-height:520px;margin:6px 0 14px;border-radius:18px;overflow:hidden;color:#f6efe4;font-family:Georgia,serif;box-shadow:inset 0 0 0 4px rgba(255,220,160,.18)}
.fl-hall .sky{position:absolute;inset:0}
.fl-hall.e1800 .sky{background:radial-gradient(circle at 50% 0,#8a5a32,#1a100c 72%)}
.fl-hall.e1900 .sky{background:linear-gradient(#c9a27a,#5c3b28)}
.fl-hall.e1950 .sky{background:linear-gradient(#d7b48a,#6a4630)}
.fl-hall.e1990 .sky{background:linear-gradient(#1b2744,#0e1528)}
.fl-hall .lamp{position:absolute;left:50%;top:0;width:180px;height:90px;transform:translateX(-50%);background:radial-gradient(circle,#ffe7a8,transparent 70%);opacity:.7;pointer-events:none}
.fl-hall .stage{position:absolute;left:4%;right:18%;bottom:54px;height:78%;display:flex;align-items:flex-end;justify-content:center;gap:2px}
.fl-hall .alcove{position:absolute;right:0;top:0;bottom:0;width:17%;background:linear-gradient(90deg,transparent,rgba(0,0,0,.45));border-left:1px solid rgba(255,220,160,.2);padding:8px 4px;overflow:auto}
.fl-hall .alcove b{display:block;font:700 10px system-ui;letter-spacing:.12em;text-transform:uppercase;opacity:.7;margin-bottom:6px}
.fl-hall h3{position:absolute;left:12px;top:8px;margin:0;z-index:3;text-shadow:0 2px 8px #000}
.fl-hall .sub{position:absolute;left:12px;top:34px;font:12px system-ui;opacity:.8;z-index:3}
.fl-hall .btns{position:absolute;left:10px;bottom:8px;display:flex;gap:8px;z-index:3}
.fl-hall .btns button,.pr-acts button{font:600 13px system-ui;border:0;border-radius:12px;padding:8px 10px;cursor:pointer;background:#fff3c4;color:#2a1c10;box-shadow:0 3px 0 #c9a15a}
.fg{position:relative;width:92px;height:220px;transform:scale(var(--sc,.82));transform-origin:50% 100%;flex:none;filter:drop-shadow(0 8px 6px rgba(0,0,0,.35));cursor:pointer}
.fg .hd{position:absolute;left:8px;top:0;width:76px;height:76px;border-radius:38px;overflow:hidden;background:var(--sk);z-index:4}
.fg .hd>*{width:76px;height:76px;display:block}
.fg .hair{position:absolute;left:4px;top:-2px;width:84px;height:40px;border-radius:42px 42px 14px 14px;background:var(--hr);z-index:5;pointer-events:none}
.fg .nk{position:absolute;left:38px;top:70px;width:14px;height:14px;background:var(--sk);z-index:2}
.fg .tr{position:absolute;left:22px;top:80px;width:48px;height:70px;border-radius:16px;background:var(--sh);z-index:3}
.fg .am{position:absolute;top:84px;width:14px;height:58px;border-radius:7px;background:var(--sh);transform-origin:50% 6px;z-index:2}
.fg .am::after{content:'';position:absolute;left:0;bottom:-7px;width:14px;height:14px;border-radius:50%;background:var(--sk)}
.fg .am.l{left:6px}.fg .am.r{left:72px}
.fg .lg{position:absolute;top:146px;width:18px;height:60px;border-radius:7px;background:var(--pn);transform-origin:50% 4px}
.fg .lg.l{left:26px}.fg .lg.r{left:48px}
.fg .lg::after{content:'';position:absolute;left:-3px;bottom:-6px;width:24px;height:10px;border-radius:5px;background:#22180f}
.fg .nm{position:absolute;left:50%;bottom:-18px;transform:translateX(-50%);font:600 10px system-ui;background:rgba(255,248,234,.92);color:#2a1c10;border-radius:8px;padding:1px 5px;white-space:nowrap;max-width:88px;overflow:hidden}
.fg.idle .tr{animation:br 3.4s ease-in-out infinite}
.fg.idle .am.l{animation:sw 4.6s ease-in-out infinite}.fg.idle .am.r{animation:sw 4.6s ease-in-out infinite reverse}
.fg.walk{animation:bob .36s ease-in-out infinite}.fg.walk .lg.l,.fg.walk .am.r{animation:step .36s ease-in-out infinite}
.fg.walk .lg.r,.fg.walk .am.l{animation:step .36s ease-in-out infinite reverse}
.fg.happy{animation:joy .42s ease-in-out 5}.fg.happy .am.l{transform:rotate(150deg)}.fg.happy .am.r{transform:rotate(-150deg)}
.fg.sad .hd{transform:translateY(5px) rotate(8deg)}
.fg.blush .hd{box-shadow:inset -14px 14px 0 rgba(226,90,110,.3),inset 14px 14px 0 rgba(226,90,110,.3)}
.fg.hug .am.l{transform:rotate(68deg)}.fg.hug .am.r{transform:rotate(-68deg)}
.fg.wave .am.r{animation:wave .4s ease-in-out infinite}
.fg.dance{animation:dance .55s ease-in-out infinite}
.fg.lean .am.r{transform:rotate(-40deg)}.fg.lean .hd{transform:rotate(-8deg)}
.fg.dim{filter:grayscale(.5) brightness(.7);transform:scale(.55)}
@keyframes br{50%{transform:scaleY(1.03)}}@keyframes sw{50%{transform:rotate(4deg)}}
@keyframes bob{50%{transform:translateY(-5px) scale(var(--sc,1))}}@keyframes step{50%{transform:rotate(-18deg)}}
@keyframes joy{40%{transform:translateY(-14px) scale(var(--sc,1))}}
@keyframes wave{50%{transform:rotate(-130deg)}}@keyframes dance{50%{transform:translateY(-7px) rotate(2deg)}}
.pr-focus{position:fixed;inset:0;z-index:80;overflow:hidden;font-family:Georgia,serif}
.pr-focus .cam{position:absolute;inset:0;transition:transform .7s cubic-bezier(.2,.8,.2,1)}
.pr-focus .wall{position:absolute;inset:0 0 30% 0}.pr-focus .floor{position:absolute;inset:70% 0 0 0}
.pr-focus .win{position:absolute;left:8%;top:8%;width:22%;height:22%;border:8px solid #5a3a22;border-radius:8px;background:linear-gradient(#c5e7f8,#fff6d8)}
.pr-focus .actors{position:absolute;left:6%;bottom:12%;width:70%;height:340px}
.pr-focus .actors .fg{position:absolute;bottom:0;transition:left .65s ease}
.pr-focus .me{left:0}.pr-focus .them{left:34%}
.pr-focus .say{position:absolute;left:8%;bottom:360px;max-width:42%;background:#fffaf2;color:#24180f;border-radius:16px 16px 16px 4px;padding:8px 12px;font:15px/1.3 system-ui;display:none;z-index:5}
.pr-focus .lamp2{position:absolute;inset:0;background:radial-gradient(circle at 30% 70%,transparent 20%,rgba(40,18,8,.55));pointer-events:none;opacity:0;transition:opacity .6s}
.pr-focus.night .lamp2{opacity:1}
.pr-focus .top{position:absolute;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;z-index:6}
.pr-focus .top span,.pr-focus .x{background:#fff8ea;color:#24180f;border-radius:10px;padding:4px 10px;border:0;font:600 14px system-ui}
.pr-acts{position:absolute;right:8px;top:58px;bottom:10px;width:34%;overflow:auto;display:flex;flex-direction:column;gap:6px;z-index:6}
.pr-acts .lab{font:700 11px system-ui;letter-spacing:.12em;text-transform:uppercase;color:#fff8ea;opacity:.8}
.pr-acts button small{display:block;font-weight:500;opacity:.7}
.pr-acts button:disabled{opacity:.4}
`;
  const SH = ['#c0392b','#2471a3','#1e8449','#6c3483','#d68910','#117a65','#e598b0','#34495e'];
  const PN = ['#2c3e50','#5d4037','#1a5276','#4a235a'];
  const HR = ['#2b2118','#5a3820','#c4a35a','#1c1c1c','#8d5524'];
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); };
  const era = () => { const y = Number(state.year) || 2000; return y < 1900 ? 'e1800' : y < 1950 ? 'e1900' : y < 1990 ? 'e1950' : 'e1990'; };
  const ageOf = (k, o) => { try { if (k === 'friend') return friendAge(o); if (k === 'fam') return relAge(o); if (k === 'lover') return loverAge(o); if (o.ageAtBirth != null) return o.ageAtBirth + state.age; } catch {} return 30; };
  const cssOnce = () => { if (!document.getElementById('fl-hall-css')) { const s = el('style'); s.id = 'fl-hall-css'; s.textContent = css; document.head.appendChild(s); } };
  function figure(obj, kind, face, who) {
    const g = el('div', 'fg idle'); const h = hash((obj.first || obj.name || '') + kind);
    const age = who === 'me' ? state.age : ageOf(kind, obj);
    g.style.setProperty('--sk', /^#[0-9a-f]{6}$/i.test(obj.look && obj.look.skin) ? obj.look.skin : '#e0ac82');
    g.style.setProperty('--sh', SH[h % SH.length]); g.style.setProperty('--pn', PN[(h >> 2) % PN.length]); g.style.setProperty('--hr', HR[(h >> 4) % HR.length]);
    g.style.setProperty('--sc', age < 4 ? '.42' : age < 13 ? '.58' : age < 18 ? '.78' : '.9');
    const hd = el('div', 'hd'); if (face) hd.append(face);
    g.append(el('div', 'hair'), hd, el('div', 'nk'), el('div', 'tr'), el('div', 'am l'), el('div', 'am r'), el('div', 'lg l'), el('div', 'lg r'), el('span', 'nm', obj.first || obj.name || '?'));
    return g;
  }
  const myFace = () => { try { return npcFace(state.look, PG(), state.age, 'happy', 'face'); } catch { return null; } };
  const setMood = (f, m) => { f.classList.remove('idle','walk','happy','sad','blush','hug','wave','dance','lean'); f.classList.add(m); };
  const stepish = ent => /step/i.test(String((ent.obj && (ent.obj.kind || ent.obj.role)) || '') + (ent.kind || ''));
  function bothOk(ent, min) { return state.age >= min && ageOf(ent.kind, ent.obj) >= min; }
  function moments(ent) {
    const out = [['Friendly', 'A joke', 'You trade a joke.', 4, 'happy'], ['Friendly', 'High five', 'You high-five.', 3, 'happy']];
    if (stepish(ent)) return out;
    if (bothOk(ent, 13)) out.push(['Flirty', 'A sincere compliment', 'A warm compliment.', 6, 'blush'], ['Flirty', 'A playful wink', 'You wink.', 4, 'happy']);
    if (bothOk(ent, 16)) out.push(['Tender', 'Hold hands', 'You hold hands.', 8, 'blush'], ['Tender', 'A slow dance', 'You dance.', 8, 'dance'], ['Tender', 'A kiss on the cheek', 'A cheek kiss.', 7, 'blush']);
    if (bothOk(ent, 18)) out.push(['Playful', 'A real kiss', 'A kiss. Clothes stay on.', 10, 'blush'], ['Playful', 'Teasing banter', 'Flirty jokes.', 6, 'happy'], ['Playful', 'A close hug', 'A warm hug.', 7, 'hug']);
    return out;
  }
  async function focus(ent) {
    cssOnce();
    ent.row.click(); await sleep(40);
    const root = el('div', 'pr-focus');
    const pal = { e1800: ['#6a4528', '#3a2616'], e1900: ['#e6d2ae', '#8b6a42'], e1950: ['#d2b48c', '#6d4c32'], e1990: ['#243044', '#1a140f'] }[era()];
    const cam = el('div', 'cam');
    const wall = el('div', 'wall'); const floor = el('div', 'floor');
    wall.style.background = pal[0]; floor.style.background = pal[1];
    cam.append(wall, floor, el('div', 'win'));
    const actors = el('div', 'actors');
    const me = figure({ look: state.look, first: 'You' }, 'me', myFace(), 'me'); me.classList.add('me');
    const grow = f => f.style.setProperty('--sc', String((parseFloat(getComputedStyle(f).getPropertyValue('--sc')) || 0.9) * 1.35));
    grow(me); const them = ent.fig; them.classList.add('them'); grow(them);
    actors.append(me, them); cam.append(actors, el('div', 'lamp2')); root.append(cam);
    const top = el('div', 'top'); const x = el('button', 'x', 'Back'); x.type = 'button';
    top.append(el('span', '', (ent.obj.first || '') + ' ' + (ent.obj.last || '')), x); root.append(top);
    const say = el('div', 'say'); root.append(say);
    const acts = el('div', 'pr-acts'); root.append(acts);
    document.body.appendChild(root);
    cam.style.transform = 'scale(1.15) translate(-8%, -4%)';
    let busy = false, closed = false;
    const speak = t => { say.textContent = t; say.style.display = t ? 'block' : 'none'; };
    const close = () => { if (closed) return; closed = true; root.remove(); try { openRelationships(); } catch {} };
    x.onclick = close;
    const bump = (n, line, mood) => {
      ent.obj.rel = Math.max(0, Math.min(100, (ent.obj.rel || 40) + n));
      try { state.stats.Happiness = clamp(state.stats.Happiness + Math.max(1, Math.round(n / 2))); renderStats(); say('I spent time with ' + ent.obj.first + '.'); } catch {}
      setMood(them, mood); setMood(me, mood === 'sad' ? 'idle' : 'happy'); speak(line);
    };
    async function approach(mood) {
      speak('You walk over.'); setMood(me, 'walk'); me.style.left = '20%'; await sleep(680);
      setMood(me, mood === 'dance' ? 'dance' : mood === 'lean' ? 'lean' : 'hug');
      if (mood === 'dance' || mood === 'lean') setMood(them, mood);
    }
    async function playMoment(label, line, delta, mood) {
      if (busy) return; busy = true;
      await approach(mood); await sleep(640);
      bump(delta, line, mood); me.style.left = '0%'; setMood(me, 'walk'); await sleep(560); setMood(me, 'idle');
      setTimeout(() => { if (!closed) setMood(them, 'idle'); }, 2000);
      busy = false;
    }
    async function hookup(row) {
      if (busy || !bothOk(ent, 18) || stepish(ent)) return;
      busy = true;
      await approach('lean'); root.classList.add('night'); speak('The lamps go low. You stay close.');
      await sleep(900);
      row.click();
      await sleep(500);
      root.classList.remove('night');
      speak('Morning light. Clothes on. The night is over.');
      setMood(them, 'blush'); setMood(me, 'idle'); me.style.left = '0%';
      busy = false;
    }
    function render() {
      acts.replaceChildren();
      let last = '';
      moments(ent).forEach(([group, label, line, d, mood]) => {
        if (group !== last) { acts.append(el('div', 'lab', group)); last = group; }
        const b = el('button'); b.type = 'button'; b.append(document.createTextNode(label), el('small', '', line));
        b.onclick = () => playMoment(label, pick(['That was nice.', line]), d, mood);
        acts.append(b);
      });
      const hook = [...sList.querySelectorAll('[data-a="hookup"],[data-ca="hookup"]')][0];
      if (hook && bothOk(ent, 18) && !stepish(ent)) {
        acts.append(el('div', 'lab', 'Night'));
        const b = el('button'); b.type = 'button'; b.append(document.createTextNode('Spend the night'), el('small', '', 'Uses the game hook-up. The picture stays a lean-in.'));
        b.onclick = () => hookup(hook); acts.append(b);
      }
      const game = [...sList.querySelectorAll('[data-a],[data-ca]')].filter(r => !['edit', 'hookup'].includes(r.dataset.a || r.dataset.ca));
      if (game.length) acts.append(el('div', 'lab', 'Their menu'));
      game.forEach(r => {
        const b = el('button', '', (r.querySelector('b') || {}).textContent || 'Action'); b.type = 'button';
        if (r.classList.contains('dis')) b.disabled = true;
        b.onclick = async () => {
          if (busy) return; busy = true;
          const before = ent.obj.rel; await approach('hug'); r.click(); await sleep(400);
          const diff = (ent.obj.rel || 0) - (before || 0);
          bump(0, diff >= 0 ? 'They seem pleased.' : 'That landed badly.', diff >= 0 ? 'happy' : 'sad');
          if (diff) ent.obj.rel = before + diff;
          me.style.left = '0%'; await sleep(400); setMood(me, 'idle'); busy = false;
          if (!ent.list().includes(ent.obj)) close();
        };
        acts.append(b);
      });
    }
    setMood(them, 'wave'); speak('Over here.'); setTimeout(() => { if (!busy && !closed) { setMood(them, 'idle'); speak(''); } }, 1200);
    render();
  }
  function build() {
    if (sTitle.textContent !== 'RELATIONSHIPS' || sList.querySelector('.fl-hall') || window.__flClassic) { if (window.__flClassic) window.__flClassic = false; return; }
    cssOnce();
    const rows = [...sList.children];
    const standing = [], exes = []; let gather = null;
    const make = (obj, row, kind, list, side) => {
      const fig = figure(obj, kind, row.firstElementChild);
      fig.onclick = () => focus({ obj, row, fig, kind, list: () => list() });
      (side ? exes : standing).push(fig);
    };
    rows.forEach(r => {
      if (r.id === 'spendAll') { gather = r; return; }
      const d = r.dataset; let o;
      if (d.p != null && (o = state.parents[+d.p])) make(o, r, 'parent', () => state.parents);
      else if (d.fam != null && (o = state.family[+d.fam])) make(o, r, 'fam', () => state.family);
      else if (d.lover != null && (o = state.lovers[+d.lover])) make(o, r, 'lover', () => state.lovers);
      else if (d.fr != null && (o = state.friends[+d.fr])) make(o, r, 'friend', () => state.friends);
      else if (d.pet != null && (o = state.pets[+d.pet])) { const f = figure(o, 'pet', null); f.onclick = () => r.click(); standing.push(f); }
      else if (d.exes != null) { const f = figure({ first: 'Exes', look: {} }, 'ex', null); f.classList.add('dim'); f.onclick = () => r.click(); exes.push(f); }
    });
    const hall = el('div', 'fl-hall ' + era());
    hall.append(el('div', 'sky'), el('div', 'lamp'), el('h3', '', 'The Portrait Hall'), el('div', 'sub', 'Everyone in one picture. Tap a person to step closer.'));
    const stage = el('div', 'stage'); standing.forEach(f => stage.append(f)); hall.append(stage);
    const alcove = el('div', 'alcove'); alcove.append(el('b', '', 'Aside')); exes.forEach(f => alcove.append(f)); hall.append(alcove);
    const btns = el('div', 'btns');
    if (gather) { const b = el('button', '', 'Gather everyone'); b.type = 'button'; b.onclick = () => gather.click(); btns.append(b); }
    const c = el('button', '', 'Classic list'); c.type = 'button'; c.onclick = () => { window.__flClassic = true; try { openRelationships(); } catch {} }; btns.append(c);
    hall.append(btns);
    rows.forEach(r => { r.style.display = 'none'; });
    sList.prepend(hall);
  }
  new MutationObserver(() => { try { build(); } catch (e) { try { console.warn('relations-hall', e); } catch {} } }).observe(sList, { childList: true });
})();
