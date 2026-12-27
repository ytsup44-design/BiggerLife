/* BiggerLife sound: soft music, weather and talking blips, all made on the fly, plus the volume and text size settings. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  const get = (k, d) => { try { const v = localStorage.getItem(`biggerlife-${k}`); return v == null ? d : Math.max(0, Math.min(1, +v || 0)); } catch { return d; } };
  const put = (k, v) => { try { localStorage.setItem(`biggerlife-${k}`, String(v)); } catch {} };
  const vol = { music: get("music", 0.5), sound: get("sound", 0.6) };
  let size = get("text", 0.35);
  const muted = () => { try { return !!(window.SETTINGS_UI && !SETTINGS_UI.settings.sound); } catch { return false; } };
  let ac = null, music = null, air = null;
  const ctx = () => {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    try { ac ||= new C(); if (ac.state === "suspended") ac.resume().catch(() => {}); } catch { return null; }
    return ac;
  };
  const bus = (level) => { const g = ac.createGain(); g.gain.value = 0; g.connect(ac.destination); g.gain.linearRampToValueAtTime(level, ac.currentTime + 1.6); return g; };
  const fade = (n) => { if (!n) return; clearInterval(n.timer); try { n.out.gain.cancelScheduledValues(ac.currentTime); n.out.gain.setTargetAtTime(0, ac.currentTime, 0.35); } catch {} setTimeout(() => { n.src && n.src.stop(); n.out.disconnect(); }, 1600); };

  /* slow chords with a wandering melody, like a quiet piano in the next room */
  const TUNES = {
    tender: { bar: 3200, chords: [[48, 55, 64, 71], [45, 52, 60, 67], [41, 48, 57, 64], [43, 50, 59, 65]] },
    dinner: { bar: 2400, chords: [[50, 57, 65, 72], [43, 53, 59, 69], [48, 55, 64, 71], [45, 55, 61, 67]] },
    club: { bar: 1920, drums: 4, chords: [[45, 57, 64, 69], [41, 53, 60, 69], [48, 60, 64, 67], [43, 55, 62, 71]] },
    dark: { bar: 1760, drums: 4, chords: [[38, 50, 57, 62], [38, 50, 58, 62], [36, 48, 55, 63], [41, 53, 56, 60]] },
    lounge: { bar: 2600, drums: 2, chords: [[46, 53, 62, 69], [51, 58, 63, 70], [48, 55, 63, 70], [53, 60, 63, 69]] },
    playful: { bar: 1500, chords: [[53, 60, 69, 76], [48, 55, 64, 72], [50, 57, 65, 74], [46, 53, 62, 70]] },
  };
  const note = (out, midi, at, len, level) => {
    const o = ac.createOscillator(), h = ac.createOscillator(), g = ac.createGain(), hg = ac.createGain();
    o.type = "sine"; h.type = "triangle";
    o.frequency.value = 440 * 2 ** ((midi - 69) / 12);
    h.frequency.value = o.frequency.value * 2;
    hg.gain.value = 0.18;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(level, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0008, at + len);
    o.connect(g); h.connect(hg); hg.connect(g); g.connect(out);
    o.start(at); h.start(at); o.stop(at + len); h.stop(at + len);
  };
  const kick = (out, at) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(130, at);
    o.frequency.exponentialRampToValueAtTime(42, at + 0.14);
    g.gain.setValueAtTime(0.5, at);
    g.gain.exponentialRampToValueAtTime(0.001, at + 0.24);
    o.connect(g); g.connect(out); o.start(at); o.stop(at + 0.26);
  };
  const A = (BL.audio = {
    /* one drum hit right now, for the dance game */
    drum() { if (vol.music && !muted() && ctx()) { const g = ac.createGain(); g.gain.value = vol.music; g.connect(ac.destination); kick(g, ac.currentTime); setTimeout(() => g.disconnect(), 500); } },
    vol,
    music(name) {
      if (music && music.name === name) return;
      fade(music);
      music = null;
      const t = TUNES[name];
      if (!t || !vol.music || muted() || !ctx()) return;
      const m = (music = { name, out: bus(vol.music * 0.5) });
      let i = 0;
      const bar = () => {
        const c = t.chords[i++ % t.chords.length], now = ac.currentTime + 0.05, s = t.bar / 1000;
        c.forEach((n, k) => note(m.out, n, now + k * s * 0.12, s * 1.5, k ? 0.09 : 0.14));
        for (let k = 0; k < (t.drums || 0); k++) kick(m.out, now + (s * k) / t.drums);
        [0.5, 0.75].forEach((p) => Math.random() < 0.7 && note(m.out, c[1 + Math.floor(Math.random() * 3)] + 12, now + s * p, s, 0.07));
      };
      bar();
      m.timer = setInterval(bar, t.bar);
    },
    air(name) {
      if (air && air.name === name) return;
      fade(air);
      air = null;
      const F = { rain: [2400, 0.09], fire: [900, 0.1], waves: [420, 0.2], city: [220, 0.12] }[name];
      if (!F || !vol.sound || muted() || !ctx()) return;
      const b = ac.createBuffer(1, ac.sampleRate * 4, ac.sampleRate), d = b.getChannelData(0);
      let last = 0;
      for (let i = 0; i < d.length; i++) {
        last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.02;
        d[i] = name === "rain" ? Math.random() * 2 - 1 : last * 4;
        if (name === "waves") d[i] *= 0.35 + 0.65 * Math.sin((Math.PI * i) / d.length) ** 2;
        if (name === "fire" && Math.random() < 0.00025) d[i] = 1.5;
      }
      const src = ac.createBufferSource(), f = ac.createBiquadFilter();
      src.buffer = b; src.loop = true; f.type = "lowpass"; f.frequency.value = F[0];
      air = { name, src, out: bus(vol.sound * F[1]) };
      src.connect(f); f.connect(air.out); src.start();
    },
    /* a few soft syllables; the same person always has the same voice */
    blip(seed, text) {
      if (!vol.sound || muted() || !ctx()) return;
      const h = [...String(seed)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7), base = 190 + (h % 190);
      for (let i = 0; i < Math.min(7, Math.ceil(String(text).length / 9)); i++) {
        const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + i * 0.085;
        o.type = "triangle"; o.frequency.value = base * (0.92 + ((h >>> i) % 5) * 0.045);
        g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(vol.sound * 0.07, at + 0.012); g.gain.linearRampToValueAtTime(0, at + 0.07);
        o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + 0.08);
      }
    },
    stop() { fade(music); fade(air); music = air = null; },
    playing: () => [music && music.name, air && air.name],
  });
  document.addEventListener("visibilitychange", () => { if (ac) document.hidden ? ac.suspend().catch(() => {}) : ac.resume().catch(() => {}); });
  BL.sound = (file) => {
    if (!vol.sound || muted()) return;
    try { const a = new Audio(`sounds/${file}`); a.volume = vol.sound; a.play().catch(() => {}); } catch {}
  };

  const phone = document.querySelector(".phone");
  const applySize = () => phone.style.setProperty("--bl-fs", (0.85 + size * 0.43).toFixed(3));
  applySize();
  const openSettings = () => {
    const back = BL.el("section");
    back.id = "blSettings";
    const box = BL.el("div", "bl-card");
    box.append(BL.el("h3", "", BL.text("Sound & Text")));
    [["music", "Music", vol.music], ["sound", "Sounds and voices", vol.sound], ["text", "Text size", size]].forEach(([k, label, v]) => {
      const l = BL.el("label", "bl-slide", BL.text(label)), i = BL.el("input");
      i.type = "range"; i.min = 0; i.max = 100; i.value = Math.round(v * 100); i.dataset.set = k;
      i.oninput = () => {
        const n = i.value / 100;
        put(k, n);
        if (k === "text") { size = n; applySize(); } else { vol[k] = n; if (k === "sound") A.blip("test", "hello there"); }
      };
      l.append(i);
      box.append(l);
    });
    const done = BL.el("button", "bl-done", BL.text("Done"));
    done.type = "button";
    done.onclick = () => back.remove();
    box.append(done);
    back.append(box);
    phone.append(back);
  };
  A.openSettings = openSettings;
  new MutationObserver(() => {
    if (sTitle.textContent !== "MAIN MENU" || sList.querySelector("#blSoundRow")) return;
    const row = BL.el("div", "row"), t = BL.el("div", "t");
    row.id = "blSoundRow";
    t.append(BL.el("b", "", BL.text("Sound & Text")), BL.el("span", "", BL.text("Music, voices and text size")));
    row.append(BL.el("i", "bl-film", "♪"), t);
    row.onclick = openSettings;
    sList.prepend(row);
  }).observe(sList, { childList: true });
})();
