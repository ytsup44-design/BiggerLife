/* ui-skin.js: textures (wood, parchment, plank floor, wallpaper) drawn in code when the game loads, then used as
   backgrounds for buttons, panels and rooms in Your People, the zoomed room and Campus Scenes. No image files. */
(() => {
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const rnd = (s) => { let t = s | 0; return () => { t = (t + 0x6D2B79F5) | 0; let r = Math.imul(t ^ (t >>> 15), 1 | t); r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r; return ((r ^ (r >>> 14)) >>> 0) / 4294967296; }; };
  const lat = (ix, iy, seed) => { let h = Math.imul(ix, 374761393) ^ Math.imul(iy, 668265263) ^ Math.imul(seed, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const vn = (x, y, sx, sy, seed) => {
    const fx = x / sx, fy = y / sy, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
    const u = tx * tx * (3 - 2 * tx), v = ty * ty * (3 - 2 * ty);
    const a = lat(ix, iy, seed), b = lat(ix + 1, iy, seed), c = lat(ix, iy + 1, seed), d = lat(ix + 1, iy + 1, seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  };
  const mix = (c1, c2, t) => [c1[0] + (c2[0] - c1[0]) * t, c1[1] + (c2[1] - c1[1]) * t, c1[2] + (c2[2] - c1[2]) * t];
  function paint(w, h, fn) {
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); const im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = fn(x, y), i = (y * w + x) * 4; im.data[i] = c[0]; im.data[i + 1] = c[1]; im.data[i + 2] = c[2]; im.data[i + 3] = 255; }
    g.putImageData(im, 0, 0); return [cv, g];
  }
  const woodPx = (x, y, seed, dark, light) => {
    const warp = vn(x, y, 60, 25, seed) * 9, g = 0.5 + 0.5 * Math.sin(y * 0.55 + warp * 3.2 + vn(x, y, 90, 40, seed + 1) * 6), fib = vn(x, y, 24, 2, seed + 2);
    const t = clamp01((0.55 * g + 0.45 * fib - 0.5) * 1.5 + 0.5), k = 0.9 + 0.2 * vn(x, y, 4, 4, seed + 3), c = mix(dark, light, t);
    return [c[0] * k, c[1] * k, c[2] * k];
  };
  const wood = () => paint(160, 60, (x, y) => woodPx(x, y, 11, [92, 58, 33], [176, 122, 72]))[0].toDataURL('image/jpeg', 0.85);
  const floor = () => paint(128, 64, (x, y) => {
    const n = 4, ph = 64 / n, i = Math.floor(y / ph), yy = y - i * ph;
    if (yy < 1) return [40, 25, 14];
    const tint = lat(i, 3, 5), c = woodPx(x, yy, 21 + i * 10, [70 + 20 * tint, 44, 26], [150 + 30 * tint, 102, 62]);
    const seam = Math.floor(lat(i, 9, 7) * 100 + 14); return Math.abs(x - seam) < 1 ? [35, 22, 12] : c;
  })[0].toDataURL('image/jpeg', 0.85);
  const parch = () => {
    const w = 180, h = 130, [cv, g] = paint(w, h, (x, y) => {
      const n = 0.5 * vn(x, y, 64, 64, 5) + 0.3 * vn(x, y, 16, 16, 6) + 0.2 * vn(x, y, 3, 3, 7), d = Math.hypot((x - w / 2) / (w / 2), (y - h / 2) / (h / 2));
      const vig = Math.max(0.55, Math.min(1, 1 - 0.7 * Math.pow(Math.max(0, d - 0.55), 1.4))), st = 1 - 0.24 * Math.max(0, vn(x, y, 90, 90, 14) - 0.55), k = (0.86 + 0.2 * n) * vig * st;
      return [243 * k, 230 * k, 196 * k];
    });
    const r = rnd(5); g.lineWidth = 1;
    for (let i = 0; i < w * h / 260; i++) { const x = r() * w, y = r() * h, l = 4 + r() * 10, a = r() * 6.28; g.strokeStyle = `rgba(120,90,50,${(0.03 + r() * 0.06).toFixed(3)})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); }
    return cv.toDataURL('image/jpeg', 0.85);
  };
  const wall = () => {
    const [cv, g] = paint(64, 64, (x, y) => { const k = 0.93 + 0.1 * vn(x, y, 3, 3, 31); return [238 * k, 224 * k, 190 * k]; });
    const diamond = (cx, cy, rx, ry, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(cx, cy - ry); g.lineTo(cx + rx, cy); g.lineTo(cx, cy + ry); g.lineTo(cx - rx, cy); g.closePath(); g.fill(); };
    [[16, 16], [48, 48]].forEach(([x, y]) => { diamond(x, y, 12, 20, 'rgba(150,120,70,.3)'); diamond(x, y, 6, 11, 'rgb(238,224,190)'); });
    [[48, 16], [16, 48]].forEach(([x, y]) => { g.fillStyle = 'rgba(112,138,98,.32)'; g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); });
    return cv.toDataURL('image/jpeg', 0.85);
  };
  let T;
  try { T = { wood: wood(), floor: floor(), parch: parch(), wall: wall() }; } catch (e) { try { console.warn('ui-skin', e); } catch {} return; }
  const css = `
html body .pr-acts button.ac,html body .pr-acts button.cl,html body .fl-hall .btns button,html body #fl-stage .paper button{background:linear-gradient(rgba(255,235,200,.16),rgba(0,0,0,.3)),url(${T.wood}) center/cover;color:#fdf0d0;text-shadow:0 1px 0 #2a170a;border:2px solid #2a170a;border-radius:9px;box-shadow:inset 0 1px 0 rgba(255,225,170,.45),inset 0 -2px 0 rgba(0,0,0,.35),0 3px 0 #1d1006,0 7px 10px rgba(0,0,0,.35)}
html body .pr-acts button.ac:active,html body .fl-hall .btns button:active,html body #fl-stage .paper button:active{transform:translateY(2px);box-shadow:inset 0 1px 0 rgba(255,225,170,.35),0 1px 0 #1d1006}
html body .pr-acts button.ac[disabled]{filter:grayscale(.7) brightness(.8)}
html body #fl-stage .paper{background:repeating-linear-gradient(transparent 0 25px,rgba(80,110,150,.32) 25px 26px),url(${T.parch}) center/cover;border-left:34px solid #b9503f;box-shadow:0 -6px 18px rgba(0,0,0,.5),inset 0 0 40px rgba(110,75,30,.25)}
html body .pr-focus .say,html body .fl-hall .slot .nm,html body .pr-focus .top span,html body #fl-stage .top span,html body #fl-stage .p b{background:url(${T.parch}) center/100% 100%;color:#3a2a14;border:1px solid rgba(70,45,20,.55);box-shadow:0 2px 0 rgba(0,0,0,.3)}
html body .pr-focus .bg .floor,html body #fl-stage .floor{background:url(${T.floor}) 0 0/256px 128px repeat !important}
html body .pr-focus .bg .wall::after,html body #fl-stage .wall::after{content:'';position:absolute;inset:0;background:url(${T.wall}) 0 0/128px;mix-blend-mode:multiply;opacity:.6;pointer-events:none}
html body .fl-hall.e1900{background:url(${T.wall}) 0 0/128px}
html body .fl-hall.e1950{background:linear-gradient(rgba(0,0,0,.12),rgba(0,0,0,.4)),url(${T.wood}) 0 0/320px 120px}
html body .fl-hall.e1800{background:linear-gradient(rgba(0,0,0,.55),rgba(0,0,0,.7)),url(${T.wood}) 0 0/320px 120px}
html body .fl-hall .shelf{border-bottom:0;padding-bottom:14px;background:url(${T.wood}) left bottom/320px 12px repeat-x,linear-gradient(transparent 80%,rgba(0,0,0,.12))}
html body .fl-hall .yard{background:linear-gradient(rgba(0,0,0,.35),rgba(0,0,0,.55)),url(${T.floor}) 0 0/256px 128px}
`;
  const s = document.createElement('style'); s.id = 'fl-ui-skin'; s.textContent = css; document.head.appendChild(s);
})();
