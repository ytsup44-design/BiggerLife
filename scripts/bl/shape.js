/* BiggerLife body shape: every piece of clothing is drawn on one simple pattern. This file bends that pattern into the
   real proportions (broader shoulders, fuller arms and legs, shorter legs, soft joints), so all clothes fit the same body.
   To change how people are built, change the numbers here and nothing else. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  /* a smooth line through [y, value] points */
  const along = (t) => (y) => {
    if (y <= t[0][0]) return t[0][1];
    for (let i = 1; i < t.length; i++) if (y <= t[i][0]) { const [a, p] = t[i - 1], [b, q] = t[i], k = (y - a) / (b - a); return p + (q - p) * k * k * (3 - 2 * k); }
    return t[t.length - 1][1];
  };
  const NECK = 61, CHIN = 71;
  /* heights: chin, hips, ankles, soles */
  const tall = (y) => (y <= NECK ? CHIN + (y - NECK) * 1.1 : y <= 118 ? CHIN + ((y - NECK) * 56) / 57 : y <= 181 ? 127 + ((y - 118) * 55) / 63 : 182 + (y - 181) * 0.95);
  const width = { m: along([[60, 1.17], [72, 1.15], [86, 1.16], [104, 1.1], [120, 1.12], [150, 1.1], [181, 1.06]]), f: along([[60, 1.15], [72, 1.09], [86, 1.11], [102, 1.04], [118, 1.17], [150, 1.1], [181, 1.05]]) };
  const armMid = { m: along([[66, 29], [80, 26], [96, 22], [112, 19.6], [124, 19.2], [137, 20.4]]), f: along([[66, 30], [80, 27.4], [96, 23.8], [112, 21], [124, 20], [137, 21]]) }, armFat = { m: along([[66, 1.08], [78, 1.14], [92, 1.1], [102, 1.16], [120, 1.12], [130, 1.14]]), f: along([[66, 1], [78, 1.03], [92, 1.02], [102, 1.08], [120, 1.05], [130, 1.07]]) };
  const legMid = along([[116, 40.3], [150, 40.9], [181, 41.4], [190, 41.2]]), legFat = along([[116, 1.12], [130, 1.2], [150, 1.1], [163, 1.2], [180, 1.05], [186, 1]]), skinFat = along([[116, 1.45], [130, 1.42], [150, 1.2], [163, 1.36], [180, 1.12], [186, 1.05]]);
  const ZONES = {
    torso: (x, y, g) => { const d = x - 50, a = Math.min(1.5, Math.abs(d) / 11), near = y > 58 && y < 84 ? 1 - Math.abs(y - 66) / 18 : 0; return [50 + d * width[g](y), tall(y) + (near > 0 ? near * (a * a * 1.9 - 1.9) : 0)]; },
    arm: (x, y, g) => { const mid = y < 121 ? 31.5 - ((y - 68) * 9.3) / 53 : 22.2; return [armMid[g](y) + (x - mid) * armFat[g](y), CHIN + 1.4 + (y - NECK) * 0.925]; },
    leg: (x, y) => [legMid(y) + (x - 41.9) * legFat(y), tall(y)],
    skin: (x, y) => [legMid(y) + (x - 42.4) * skinFat(y), tall(y)],
  };
  const done = new Map(), r2 = (n) => Math.round(n * 100) / 100;
  const bend = (d, zone, g) => {
    const key = zone + g + d;
    if (done.has(key)) return done.get(key);
    const at = ZONES[zone], out = [], put = (c, ...pts) => out.push(c + pts.map(([x, y]) => at(x, y, g).map(r2).join(" ")).join(" "));
    let x = 0, y = 0, sx = 0, sy = 0, cx = 0, cy = 0;
    const line = (a, b) => { const n = Math.max(1, Math.ceil(Math.hypot(a - x, b - y) / 5)); for (let i = 1; i <= n; i++) put("L", [x + ((a - x) * i) / n, y + ((b - y) * i) / n]); x = a; y = b; };
    for (const [, c, rest] of d.matchAll(/([a-zA-Z])([^a-zA-Z]*)/g)) {
      const n = (rest.match(/-?(?:\d+\.?\d*|\.\d+)/g) || []).map(Number), C = c.toUpperCase(), rel = c !== C, size = { M: 2, L: 2, H: 1, V: 1, Q: 4, T: 2, C: 6, S: 4, A: 7, Z: 0 }[C];
      if (C === "Z") { if (Math.hypot(sx - x, sy - y) > 5) line(sx, sy); out.push("Z"); x = sx; y = sy; continue; }
      for (let i = 0; i + size <= n.length; i += size) {
        const v = n.slice(i, i + size), ox = rel ? x : 0, oy = rel ? y : 0, p = (k) => [v[k] + ox, v[k + 1] + oy];
        if (C === "M") { if (i) line(...p(0)); else { [x, y] = p(0); sx = x; sy = y; put("M", [x, y]); } }
        else if (C === "L") line(...p(0));
        else if (C === "H") line(v[0] + ox, y);
        else if (C === "V") line(x, v[0] + oy);
        else if (C === "Q") { [cx, cy] = p(0); put("Q", p(0), p(2)); [x, y] = p(2); }
        else if (C === "T") { cx = 2 * x - cx; cy = 2 * y - cy; put("Q", [cx, cy], p(0)); [x, y] = p(0); }
        else if (C === "C") { [cx, cy] = p(2); put("C", p(0), p(2), p(4)); [x, y] = p(4); }
        else if (C === "S") { const q = [2 * x - cx, 2 * y - cy]; [cx, cy] = p(0); put("C", q, p(0), p(2)); [x, y] = p(2); }
        else if (C === "A") { const e = [v[5] + ox, v[6] + oy], w = at(...e, g).map(r2); out.push(`A${v.slice(0, 5).join(" ")} ${w.join(" ")}`); [x, y] = e; }
        if (!"QT".includes(C) && !"CS".includes(C)) { cx = x; cy = y; }
      }
    }
    const s = out.join("");
    if (done.size > 6000) done.clear();
    done.set(key, s);
    return s;
  };
  /* the head, as wide as this its chin a little below the top of the neck so the neck stays short (a figure is 100 by 200) */
  BL.HEAD = { chin: CHIN + 4.5, width: (age) => (age < 8 ? 74 : age < 13 ? 70 : age < 18 ? 66 : 65) };
  BL.shapeBody = (svg, g) => {
    const sex = g === "f" ? "f" : "m";
    svg.querySelectorAll("path, circle, rect, text").forEach((e) => {
      if (e.closest("defs")) return;
      const part = e.closest("[class^=arm-], [class^=leg-]"), kind = part ? part.getAttribute("class").slice(0, 3) : "torso", at = (z, x, y) => ZONES[z](x, y, sex);
      if (e.tagName === "path") { const d = e.getAttribute("d"); e.setAttribute("d", bend(d, kind === "leg" && /^M37 (116h11l|140h10l)/.test(d) ? "skin" : kind, sex)); return; }
      const [a, b] = e.tagName === "circle" ? ["cx", "cy"] : ["x", "y"], w = Number(e.getAttribute("width") || 0) / 2, h = Number(e.getAttribute("height") || 0) / 2;
      const [x, y] = at(kind, Number(e.getAttribute(a) || 0) + w, Number(e.getAttribute(b) || 0) + h);
      e.setAttribute(a, r2(x - w)); e.setAttribute(b, r2(y - h));
    });
  };
})();
