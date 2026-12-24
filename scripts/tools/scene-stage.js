/* scene-stage.js: Visual scenes. See the people you are with (your real avatar and theirs) in a tilting
   3D stage: hangouts and dates, interviews, team/club/family photos, plus a saved album.
   Opens from School -> Campus Scenes. Loaded by core-exports.js with a timestamp. */
(() => {
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const level = () => (state.school && !state.school.college ? state.school.level : null);
  const mood = d => { try { state.stats.Happiness = clamp(state.stats.Happiness + d); renderStats(); } catch {} };
  const smarts = d => { try { state.stats.Smarts = clamp(state.stats.Smarts + d); renderStats(); } catch {} };
  const pop = d => { if (state.school) state.school.popularity = cl((state.school.popularity || 30) + d, 0, 100); };
  const note = t => { try { say(t); } catch {} };

  /* ---------- faces ---------- */
  const isCanvas = c => typeof HTMLCanvasElement !== 'undefined' && c instanceof HTMLCanvasElement;
  const hash = s => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return Math.abs(h); };
  function silhouette(name, seed) {
    const c = document.createElement('canvas'); c.width = c.height = 250;
    const g = c.getContext('2d'); const tones = ['#f1c9a5', '#e0ac82', '#c68642', '#8d5524', '#ffdbac'];
    g.fillStyle = tones[seed % tones.length]; g.beginPath(); g.ellipse(125, 125, 62, 76, 0, 0, 7); g.fill();
    g.fillStyle = ['#3b2a1e', '#1c1c1c', '#7a4a21', '#b5651d', '#d9b36c'][(seed >> 3) % 5];
    g.beginPath(); g.ellipse(125, 78, 66, 44, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#222'; g.beginPath(); g.arc(103, 120, 5, 0, 7); g.arc(147, 120, 5, 0, 7); g.fill();
    g.strokeStyle = '#7a2d2d'; g.lineWidth = 4; g.beginPath(); g.arc(125, 150, 16, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
    return c;
  }
  const genderKey = p => { const v = String((p && (p.gender || p.sex)) || ''); return /^f/i.test(v) ? 'f' : 'm'; };
  async function faceFor(p) {
    const life = typeof stage === 'function' ? stage(state.age) : 3;
    try {
      if (p.me) {
        const c = await composeFace(life, 0, state.look, genderKey(state), state.acc);
        if (isCanvas(c)) return c;
      } else if (p.person) {
        const o = p.person;
        if (typeof npcFace === 'function') {
          const c = await npcFace(o);
          if (isCanvas(c)) return c;
          if (typeof c === 'string') { const im = new Image(); im.src = c; await im.decode(); const cv = document.createElement('canvas'); cv.width = cv.height = 250; cv.getContext('2d').drawImage(im, 0, 0, 250, 250); return cv; }
        }
        if (o.look && typeof composeFace === 'function') {
          const c = await composeFace(life, 0, o.look, genderKey(o), null);
          if (isCanvas(c)) return c;
        }
      }
    } catch {}
    return silhouette(p.name, hash(p.name));
  }
  const engineCheck = () => ['composeFace', 'npcFace', 'randomLook', 'renderAvatar'].map(n => { let ok = false; try { ok = typeof eval(n) === 'function'; } catch {} return `${n} ${ok ? 'found' : 'missing'}`; }).join(', ');

  /* ---------- classmates and family ---------- */
  const mates = () => {
    const l = (state.school && state.school.classmates) || [];
    return l.length ? l.map(c => ({ name: `${c.first} ${c.last}`, person: c })) : [{ name: 'A classmate', person: {} }];
  };
  const famList = () => {
    for (const k of ['family', 'relatives', 'relationships']) {
      const v = state[k]; if (Array.isArray(v) && v.length) return v.slice(0, 5).map(r => ({ name: r.first ? `${r.first} ${r.last || ''}`.trim() : (r.name || r.role || 'Family'), person: r, role: r.role }));
    }
    return [{ name: 'Mom', person: {} }, { name: 'Dad', person: {} }, { name: 'Sibling', person: {} }];
  };

  /* ---------- styling ---------- */
  const css = `#fl-stage{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;background:#17120e;color:#f6ecd9;font-family:'Segoe Print','Bradley Hand','Marker Felt','Comic Sans MS',cursive;touch-action:manipulation}
#fl-stage .vp{flex:1;perspective:900px;position:relative;overflow:hidden}
#fl-stage .world{position:absolute;inset:0;transform-style:preserve-3d;transition:transform .12s linear}
#fl-stage .wall{position:absolute;inset:0 0 38% 0;transform:translateZ(-160px) scale(1.4)}
#fl-stage .floor{position:absolute;left:-20%;right:-20%;bottom:-10%;height:55%;transform-origin:bottom;transform:rotateX(68deg) translateZ(-20px)}
#fl-stage .props{position:absolute;inset:0;transform:translateZ(-80px);pointer-events:none}
#fl-stage .people{position:absolute;left:0;right:0;bottom:22%;display:flex;justify-content:center;gap:2vw;transform:translateZ(60px)}
#fl-stage .p{display:flex;flex-direction:column;align-items:center;animation:flb 3.6s ease-in-out infinite}
#fl-stage .p:nth-child(2n){animation-delay:-1.8s}
#fl-stage .p canvas{width:min(34vw,200px);height:auto;filter:drop-shadow(0 18px 14px rgba(0,0,0,.55))}
#fl-stage .p b{margin-top:2px;font-size:13px;background:#fff8e6;color:#3a2a14;padding:2px 9px;border-radius:3px;transform:rotate(-2deg);box-shadow:0 2px 0 rgba(0,0,0,.35)}
@keyframes flb{50%{transform:translateY(-6px)}}
#fl-stage .paper{background:#fffaf0;color:#2c2417;background-image:repeating-linear-gradient(transparent 0 25px,#9db8d6 25px 26px);border-left:34px solid #e8b0b0;margin:0;padding:12px 14px 10px;box-shadow:0 -6px 18px rgba(0,0,0,.45);max-height:52%;overflow:auto}
#fl-stage .paper p{margin:0 0 8px;font-size:17px;line-height:26px}
#fl-stage .paper button{display:block;width:100%;text-align:left;margin:6px 0;padding:8px 12px;font:inherit;font-size:16px;color:#2c2417;background:#fff3b8;border:2px solid #2c2417;border-radius:4px 14px 6px 12px;box-shadow:3px 3px 0 #2c2417;cursor:pointer}
#fl-stage .paper button:active{transform:translate(2px,2px);box-shadow:1px 1px 0 #2c2417}
#fl-stage .top{position:absolute;top:8px;left:10px;right:10px;display:flex;justify-content:space-between;align-items:center;z-index:5}
#fl-stage .top span{background:#fff8e6;color:#3a2a14;padding:3px 10px;border-radius:3px;font-size:14px}
#fl-stage .top button{font:inherit;background:#fff8e6;border:2px solid #2c2417;border-radius:50%;width:34px;height:34px}
#fl-stage .meter{height:8px;background:rgba(0,0,0,.4);border-radius:4px;margin:4px 0 8px;overflow:hidden}
#fl-stage .meter i{display:block;height:100%;background:#e0566b;width:0;transition:width .4s}`;
  const BACK = {
    gym: ['linear-gradient(#5a3b24,#3c2716)', 'repeating-linear-gradient(90deg,#c58b4b 0 38px,#b57d40 38px 40px)'],
    cafe: ['linear-gradient(#6d4a36,#3d2a20)', 'repeating-conic-gradient(#e9dfcb 0 25%,#7a5a45 0 50%) 0 0/60px 60px'],
    park: ['linear-gradient(#8fc8e8,#d6efc5)', 'linear-gradient(#5f9d49,#3e7a34)'],
    office: ['linear-gradient(#cfd6de,#a9b4c1)', 'repeating-linear-gradient(90deg,#6b5640 0 60px,#5d4a37 60px 62px)'],
    home: ['linear-gradient(#d9b98a,#b88f5c)', 'repeating-linear-gradient(90deg,#8b5e3c 0 50px,#7d5233 50px 52px)'],
    arcade: ['linear-gradient(#1d1038,#3b1f6b)', 'repeating-linear-gradient(90deg,#241046 0 40px,#2d1559 40px 42px)'],
    school: ['linear-gradient(#e6d9b8,#cdbb91)', 'repeating-linear-gradient(90deg,#9a8660 0 46px,#8c7a56 46px 48px)'],
  };
  const PROPS = {
    gym: '<div style="position:absolute;left:8%;top:14%;width:18%;height:34%;border:4px solid #ddd;border-radius:6px"></div><div style="position:absolute;right:10%;top:20%;width:14%;height:26%;background:repeating-linear-gradient(#a44 0 10px,#833 10px 20px)"></div>',
    cafe: '<div style="position:absolute;left:10%;top:12%;width:26%;height:32%;background:linear-gradient(#bfe3f5,#e8f6ff);border:6px solid #3a2a20"></div><div style="position:absolute;right:12%;top:18%;width:10%;height:20%;background:#caa066;border-radius:50% 50% 8px 8px"></div>',
    park: '<div style="position:absolute;left:6%;top:6%;width:16%;height:12%;background:#fff;border-radius:50%;opacity:.8"></div><div style="position:absolute;right:12%;top:22%;width:16%;height:36%;background:#2e6b2e;border-radius:50%"></div>',
    office: '<div style="position:absolute;left:12%;top:16%;width:30%;height:30%;background:#eef2f6;border:5px solid #556"></div><div style="position:absolute;right:10%;top:30%;width:22%;height:14%;background:#5a4630;border-radius:4px"></div>',
    home: '<div style="position:absolute;left:12%;top:14%;width:20%;height:26%;background:#fdf4d0;border:5px solid #5a3b24"></div><div style="position:absolute;right:12%;top:18%;width:22%;height:30%;background:#7a5b3c;border-radius:6px"></div>',
    arcade: '<div style="position:absolute;left:10%;top:16%;width:16%;height:40%;background:#d63;box-shadow:0 0 18px #f84"></div><div style="position:absolute;right:12%;top:12%;width:16%;height:44%;background:#39f;box-shadow:0 0 18px #6cf"></div>',
    school: '<div style="position:absolute;left:8%;top:10%;width:34%;height:30%;background:#2f4a3a;border:6px solid #8b5e3c"></div><div style="position:absolute;right:10%;top:16%;width:14%;height:26%;background:#fdf4d0;border:4px solid #8b5e3c"></div>',
  };
  const eraFilter = () => { const y = Number(state.year); return y && y < 1900 ? 'sepia(.7) contrast(.95)' : y && y < 1970 ? 'sepia(.35)' : 'none'; };

  /* ---------- stage engine ---------- */
  async function openStage(kind, title, who) {
    document.getElementById('fl-stage')?.remove();
    if (!document.getElementById('fl-stage-css')) { const s = document.createElement('style'); s.id = 'fl-stage-css'; s.textContent = css; document.head.appendChild(s); }
    const faces = await Promise.all(who.map(async w => ({ name: w.name, c: await faceFor(w) })));
    const bg = BACK[kind] || BACK.school;
    const root = document.createElement('div'); root.id = 'fl-stage';
    root.innerHTML = `<div class="top"><span></span><button type="button" aria-label="Close">✕</button></div><div class="vp"><div class="world"><div class="wall" style="background:${bg[0]}"></div><div class="props">${PROPS[kind] || ''}</div><div class="floor" style="background:${bg[1]}"></div><div class="people"></div></div></div><div class="paper"></div>`;
    root.querySelector('.top span').textContent = title;
    root.querySelector('.vp').style.filter = eraFilter();
    const ppl = root.querySelector('.people');
    faces.forEach(f => { const d = document.createElement('div'); d.className = 'p'; const cv = document.createElement('canvas'); cv.width = f.c.width; cv.height = f.c.height; cv.getContext('2d').drawImage(f.c, 0, 0); const b = document.createElement('b'); b.textContent = f.name; d.append(cv, b); ppl.append(d); });
    document.body.appendChild(root);
    const world = root.querySelector('.world'), paper = root.querySelector('.paper');
    const tilt = (x, y) => { world.style.transform = `rotateY(${cl(x, -1, 1) * 9}deg) rotateX(${cl(-y, -1, 1) * 5}deg)`; };
    const mv = e => { const t = e.touches ? e.touches[0] : e; tilt((t.clientX / innerWidth - 0.5) * 2, (t.clientY / innerHeight - 0.5) * 2); };
    const ori = e => { if (e.gamma != null) tilt(e.gamma / 30, (e.beta - 45) / 40); };
    addEventListener('pointermove', mv); addEventListener('deviceorientation', ori);
    const api = {
      faces, root, closed: false,
      close() { if (api.closed) return; api.closed = true; removeEventListener('pointermove', mv); removeEventListener('deviceorientation', ori); root.remove(); if (api.onClose) api.onClose(); },
      meter(v) { let m = paper.querySelector('.meter'); if (!m) { m = document.createElement('div'); m.className = 'meter'; m.innerHTML = '<i></i>'; paper.prepend(m); } m.firstChild.style.width = cl(v, 0, 100) + '%'; },
      say(text) { paper.querySelectorAll('p,button').forEach(n => n.remove()); const p = document.createElement('p'); p.textContent = text; paper.append(p); },
      ask(text, labels) { return new Promise(res => { api.say(text); labels.forEach((l, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = l; b.onclick = () => res(i); paper.append(b); }); }); },
    };
    root.querySelector('.top button').onclick = () => api.close();
    return api;
  }

  /* ---------- album ---------- */
  const ALBUM = 'fl_album_v1';
  const album = () => { try { return JSON.parse(localStorage.getItem(ALBUM)) || []; } catch { return []; } };
  function snapshot(kind, title, faces) {
    const W = 640, H = 400, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const bg = (BACK[kind] || BACK.school)[0].match(/#[0-9a-f]{6}/gi) || ['#cdbb91', '#e6d9b8'];
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, bg[0]); gr.addColorStop(1, bg[1] || bg[0]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const n = faces.length, sz = Math.min(190, (W - 40) / n), x0 = (W - sz * n) / 2;
    faces.forEach((f, i) => g.drawImage(f.c, x0 + i * sz, H - sz - 70, sz, sz));
    g.fillStyle = '#fffaf0'; g.fillRect(0, H - 56, W, 56); g.fillStyle = '#2c2417'; g.font = "20px 'Segoe Print','Bradley Hand',cursive"; g.fillText(title.slice(0, 46), 14, H - 30);
    g.font = "14px 'Segoe Print','Bradley Hand',cursive"; g.fillText(`Age ${state.age}${state.year ? ' · ' + state.year : ''}`, 14, H - 10);
    return c.toDataURL('image/jpeg', 0.6);
  }
  function saveSnap(kind, title, faces) {
    try { const a = album(); a.unshift({ t: title, age: state.age, img: snapshot(kind, title, faces) }); localStorage.setItem(ALBUM, JSON.stringify(a.slice(0, 12))); return true; } catch { return false; }
  }

  /* ---------- scenes ---------- */
  async function photoScene(kind, title, others, flavor) {
    const s = await openStage(kind, title, [{ me: true, name: 'You' }, ...others]);
    const pose = await s.ask(flavor, ['Big smile', 'Funny faces', 'Serious pose']);
    mood([3, 4, 1][pose]); if (pose === 1) pop(1);
    const ok = saveSnap(kind, title, s.faces);
    note(`We took a photo: ${title}.`);
    await s.ask(ok ? 'Click! It was saved to your album.' : 'Click! (The album is full, so it was not saved.)', ['Done']);
    s.close();
  }
  async function hangScene() {
    const age = state.age, date = age >= 16;
    const o = pick(mates());
    const kind = date ? pick(['cafe', 'park']) : pick(['arcade', 'park', 'school']);
    const s = await openStage(kind, date ? `Date with ${o.name}` : `Hanging out with ${o.name}`, [{ me: true, name: 'You' }, o]);
    state.bonds ||= {}; const b = (state.bonds[o.name] ||= { chem: 25 });
    s.meter(b.chem);
    const steps = date ? [
      ['You arrive and see them waiting. What do you say first?', [['Pay a sincere compliment', 8, 3], ['Make a joke', 5, 6], ['Say something awkward', -4, 5]]],
      ['The conversation drifts to what you both love.', [['Ask about their dreams', 9, 2], ['Talk about yourself', 1, 4], ['Check your phone', -8, 3]]],
      ['The evening ends. Time to say goodnight.', [['Say you had a great time', 8, 4], ['Suggest another day', 6, 3], ['Leave quickly', -5, 3]]],
    ] : [
      ['What do you want to do together?', [['Play a game and cheer each other on', 8, 4], ['Just talk and share snacks', 6, 3], ['Show off', -3, 5]]],
      ['They share something that matters to them.', [['Listen closely', 9, 2], ['Change the subject', -5, 3], ['Share a secret of your own', 7, 3]]],
      ['Time to head home.', [['Make plans for next week', 7, 3], ['Say bye and go', 1, 2], ['Promise to text later', 5, 2]]],
    ];
    for (const [q, opts] of steps) {
      const i = await s.ask(q, opts.map(x => x[0])); const [, d, m] = opts[i];
      b.chem = cl(b.chem + d, 0, 100); s.meter(b.chem); mood(d > 0 ? m : -m);
    }
    const verdict = b.chem >= 70 ? (date ? 'It went wonderfully. You both want to do it again.' : 'You are becoming real friends.') : b.chem >= 40 ? 'It was nice, and there is room to grow.' : 'It was a bit awkward. Maybe next time.';
    note(`${date ? 'I went on a date with' : 'I hung out with'} ${o.name}. ${verdict}`);
    if (b.chem >= 70) pop(2);
    await s.ask(`${verdict} (Chemistry ${b.chem}/100)`, ['Done']); s.close();
  }
  async function interviewScene() {
    const boss = { name: 'Interviewer', person: { gender: 'f' } };
    const lv = level();
    const club = Object.entries((state.clubsPlus && state.clubsPlus.clubs) || {}).find(([, c]) => c.active);
    const topic = club ? `${club[0]} leadership` : lv ? 'student council' : 'job';
    const s = await openStage('office', `Interview: ${topic}`, [{ me: true, name: 'You' }, boss]);
    const Q = [
      ['Why do you want this role?', [['I want to help others succeed.', 3], ['I like the status.', 1], ['I need it for my record.', 2]]],
      ['Tell me about a time you failed.', [['I learned and tried again.', 3], ['That has never happened.', 0], ['I blamed someone else.', 0]]],
      ['How do you handle a conflict?', [['Listen to both sides first.', 3], ['Pick the stronger side.', 1], ['Avoid it.', 1]]],
    ];
    let score = 0;
    for (const [q, o] of Q) { const i = await s.ask(q, o.map(x => x[0])); score += o[i][1]; s.meter(score / 9 * 100); }
    const smart = (state.stats && state.stats.Smarts) || 50;
    const pass = score + smart / 40 >= 6;
    if (pass) { pop(4); mood(5); smarts(1); note(`I aced my ${topic} interview.`); } else { mood(-3); note(`My ${topic} interview did not go well.`); }
    await s.ask(pass ? 'You impressed them. A strong interview.' : 'They were not convinced this time.', ['Done']); s.close();
  }

  /* ---------- menu ---------- */
  function row(title, detail, action) {
    const el = document.createElement(action ? 'button' : 'div'); el.className = 'row';
    if (action) { el.type = 'button'; el.style.cssText = 'width:100%;text-align:left;color:inherit;font:inherit'; el.onclick = action; }
    const t = document.createElement('div'); t.className = 't'; const b = document.createElement('b'); b.textContent = title;
    const s = document.createElement('span'); s.textContent = detail || ''; t.append(b, s); el.append(t); return el;
  }
  function page(title, nodes, back) { sTitle.textContent = title; sSub.style.display = 'none'; sBack.innerHTML = BACK_ICON; sBack.onclick = back || openSchool; sList.replaceChildren(...nodes); sList.scrollTop = 0; }
  const run = fn => () => { fn().catch(e => { try { notice('Scene error: ' + e.message); } catch {} }); };
  function scenesPage() {
    const lv = level(); const club = Object.entries((state.clubsPlus && state.clubsPlus.clubs) || {}).find(([, c]) => c.active);
    const age = state.age;
    const nodes = [row('Campus scenes', 'See the people you are with, up close.')];
    nodes.push(row(age >= 16 ? 'Go on a date' : 'Hang out with a classmate', 'Talk, choose well and build chemistry', run(hangScene)));
    nodes.push(row('Interview', 'Practice for a leadership role or job', run(interviewScene)));
    if (state.leagues && state.leagues.sport) nodes.push(row('Team photo', 'You and your teammates', run(() => photoScene('gym', `${state.leagues.pos} — team photo`, mates().slice(0, 4), 'The whole team lines up.'))));
    if (club) nodes.push(row('Club photo', club[0], run(() => photoScene('school', `${club[0]} — club photo`, mates().slice(0, 3), 'The club gathers for a picture.'))));
    nodes.push(row('Family photo', 'Everyone together', run(() => photoScene('home', 'Family photo', famList(), 'The family squeezes onto the couch.'))));
    nodes.push(row('Album', `${album().length} saved photos`, albumPage));
    nodes.push(row('Avatar engine', engineCheck()));
    page('SCHOOL — SCENES', nodes);
  }
  function albumPage() {
    const a = album(); const nodes = [row('Album', a.length ? 'Your saved photos' : 'No photos yet.')];
    a.forEach(p => { const r = row(p.t, `Age ${p.age}`); const im = document.createElement('img'); im.src = p.img; im.style.cssText = 'width:100%;border-radius:6px;margin-top:6px'; r.append(im); nodes.push(r); });
    page('SCHOOL — ALBUM', nodes, scenesPage);
  }
  new MutationObserver(() => {
    if (sTitle.textContent !== 'SCHOOL' || !level() || sList.querySelector('[data-school-scenes]')) return;
    const anchor = sList.querySelector('[data-s="study"]'); if (!anchor) return;
    const r = row('Campus Scenes', 'Dates, interviews, photos and your album', scenesPage); r.dataset.schoolScenes = '1'; anchor.before(r);
  }).observe(sList, { childList: true });
  window.FL_SCENES = { open: openStage, faceFor, snapshot };
})();
