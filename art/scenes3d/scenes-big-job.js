/* The Big Job: four places at night, painted for a phone held upright. */
import { S, box, ball, cyl, cone, ring, lathe, capsule, shape, tube, flat, group, room, paint, words, planks, tiles, bricks, speck, stripes, grad, glow, tint, rnd, view, windowIn, picture } from "./kit.js";
const NIGHT = { keyc: "#a9b4ff", keyI: 1.0, domec: "#7c79d8", domeI: 1.0, ambient: "#8078d0", amb: 0.36, sat: 1.12, vig: 0.26, ex: 1.14, W: 840, H: 1000, fov: 40, cam: [0, 1.75, 6.6], look: [0, 1.55, 0] }, gold = "#e3b04b", steel = "#aeb6cc", ink = "#1d1a3c";
const lie = (x, y, z, r, h, c, o = {}) => cyl(0, 0, 0, r, h, c, { rx: Math.PI / 2, ...o }).position.set(x, y, z);
export const scenes = {
  "job-bank": () => {
    room({ w: 5, h: 3.9, wall: "#4a4f86", floor: tiles("#5b5f95", "#3f4378", 9), skirt: "#7d5a3a", crown: "#8a6a4a", ceil: "#2a2a55" });
    /* the vault: a round door as big as a car */
    box(0, 0, 0.06, 2.9, 3.1, 0.24, "#5d668f", { r: 0.08 }); lie(0, 1.55, 0.24, 1.28, 0.22, "#8e97b8"); lie(0, 1.55, 0.36, 1.1, 0.14, "#b9c1d8"); lie(0, 1.55, 0.45, 0.82, 0.08, "#8e97b8"); for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.283; ball(Math.cos(a) * 0.97, 1.55 + Math.sin(a) * 0.97, 0.46, 0.055, gold); } for (let i = 0; i < 4; i++) box(0, 1.07, 0.56, 0.09, 0.96, 0.08, gold, { rz: (i * Math.PI) / 4 }).position.y = 1.55; ring(0, 1.55, 0.6, 0.48, 0.05, gold); lie(0, 1.55, 0.6, 0.17, 0.14, ink); lie(0.86, 0.72, 0.5, 0.0, 0.0, gold);
    [-1.95, 1.95].forEach((x) => { box(x, 0, 0.25, 0.42, 0.16, 0.42, "#c9b78c"); cyl(x, 0.16, 0.25, 0.15, 2.9, "#e3d5ae", { top: 0.13 }); box(x, 3.05, 0.25, 0.4, 0.16, 0.4, "#c9b78c"); });
    /* the counter, and somebody's forgotten umbrella */
    box(-1.7, 0, 2.2, 1.7, 0.95, 0.5, "#6d3e2a", { r: 0.04 }); box(-1.7, 0.95, 2.2, 1.82, 0.08, 0.62, "#a5673c"); box(-1.95, 1.03, 2.2, 0.4, 0.02, 0.3, "#f6ead0"); lathe(-1.2, 1.03, 2.2, [[0.001, 0], [0.09, 0], [0.1, 0.03], [0.02, 0.06], [0.02, 0.28]], gold); lathe(-1.2, 1.26, 2.2, [[0.17, 0], [0.09, 0.14]], "#3c9f6c", { m: { glow: 1 } }); glow(-1.2, 1.22, 2.3, 1.3, "#a8ffc8", 0.5);
    [0.9, 1.5, 2.1].forEach((x) => { cyl(x, 0, 2.5, 0.13, 0.03, gold); cyl(x, 0.03, 2.5, 0.022, 0.85, gold); ball(x, 0.92, 2.5, 0.05, gold); }); [[0.9, 1.5], [1.5, 2.1]].forEach(([a, b]) => tube([[a, 0.82, 2.5], [(a + b) / 2, 0.62, 2.52], [b, 0.82, 2.5]], 0.03, "#a3364f"));
    group(1.75, 3.0, 0.7, -0.5, () => { box(0, 0, 0, 0.18, 0.17, 0.36, "#d8dcea"); lie(0, 0.085, 0.2, 0.06, 0.06, ink); ball(0.05, 0.14, 0.2, 0.018, "#ff3a3a", { m: { glow: 1 }, line: 0 }); }); glow(1.62, 3.12, 1, 0.5, "#ff5a4a", 0.6);
    return { ...NIGHT, points: [[0, 3.1, 2.4, "#cfe0ff", 9, 7], [-1.2, 1.4, 2.6, "#a8ffc8", 5, 3]] };
  },
  "job-jewel": () => {
    room({ w: 5, h: 3.9, wall: "#5a2f5f", floor: tiles("#6b4a80", "#4a2f66", 8), skirt: "#c9a24f", crown: "#c9a24f", ceil: "#2f1a3f", holes: [[-1.45, 1.1, 1.0, 2.1, 1], [1.45, 1.1, 1.0, 2.1, 1]] }); view("night-city");
    [-1.45, 1.45].forEach((x) => windowIn(x, 1.1, 1.0, 2.1, { frame: "#c9a24f", round: 1 }));
    /* the star of the house: under glass, in its own light */
    box(0, 0, 1.0, 1.1, 0.16, 1.1, "#c9a24f"); box(0, 0.16, 1.0, 0.86, 0.95, 0.86, "#3a1f4a", { r: 0.03 }); box(0, 1.11, 1.0, 0.98, 0.08, 0.98, "#c9a24f"); ball(0, 1.22, 1.0, 0.28, "#8f2f58", { s: [1, 0.35, 0.8] }); cone(0, 0, 0, 0.26, 0.3, "#8ff0ff", { seg: 8, rx: Math.PI, m: { glow: 1 } }).position.set(0, 1.44, 1.0); cyl(0, 1.59, 1.0, 0.26, 0.11, "#d8fbff", { seg: 8, top: 0.16, m: { glow: 1 } }); glow(0, 1.5, 1.1, 1.8, "#8ff0ff", 0.6);
    [[-0.44, 0.57], [0.44, 0.57], [-0.44, 1.43], [0.44, 1.43]].forEach(([x, z]) => cyl(x, 1.19, z, 0.014, 0.95, "#e8f4ff", { line: 0.004 })); box(0, 2.12, 1.0, 0.94, 0.03, 0.94, "#c9a24f"); [[-0.3, 1.35, 1.46], [-0.2, 1.8, 1.46]].forEach(([x, y, z]) => tube([[x, y, z], [x + 0.12, y + 0.22, z]], 0.008, "#ffffff", { line: 0 }));
    [[-1.7, "#3c8f7c"], [1.7, "#c4487c"]].forEach(([x, c]) => { box(x, 0, 0.9, 0.62, 0.9, 0.5, "#3a1f4a", { r: 0.03 }); box(x, 0.9, 0.9, 0.7, 0.06, 0.58, "#c9a24f"); lathe(x, 0.96, 0.9, [[0.001, 0], [0.13, 0], [0.05, 0.14], [0.13, 0.36], [0.05, 0.48], [0.001, 0.48]], c); ring(x, 1.18, 1.03, 0.09, 0.016, gold); });
    [[-0.9, 0.8], [0, 0.95], [0.9, 0.8]].forEach(([x, s]) => { tube([[x, 3.9, 1.2], [x, 3.4, 1.2]], 0.012, gold); ball(x, 3.3, 1.2, 0.14 * s, "#ffe6b0", { m: { glow: 1 } }); glow(x, 3.3, 1.3, 1.1, "#ffd9a0", 0.35); });
    return { ...NIGHT, points: [[0, 2.0, 2.2, "#9ff2ff", 10, 5]] };
  },
  "job-art": () => {
    room({ w: 5, h: 3.9, wall: "#2f4a6b", floor: planks("#6b4a3a", 10), skirt: "#8a6a4a", crown: "#a5835a", ceil: "#1a2a45" });
    const P = [[-1.4, 2.15, 1.05, 1.3, ["#f4b36a", "#d9647a", "#5b3a8c"]], [1.42, 2.15, 1.05, 1.3, ["#8fd8c8", "#3c8f9f", "#1f3a6b"]]]; P.forEach(([x, y, w, h, c]) => { picture(x, y, w, h, grad(c), gold); box(x, y - h / 2 - 0.24, 0.03, 0.34, 0.1, 0.02, "#f6ead0"); }); 
    picture(0, 2.25, 1.35, 1.75, paint((g, w, h) => { g.fillStyle = "#1f2a55"; g.fillRect(0, 0, w, h); g.fillStyle = "#f4d58a"; g.beginPath(); g.arc(w * 0.68, h * 0.25, 58, 0, 7); g.fill(); g.fillStyle = "#e8b89a"; g.beginPath(); g.ellipse(w * 0.45, h * 0.5, 84, 108, 0, 0, 7); g.fill(); g.fillStyle = "#7a2348"; g.beginPath(); g.moveTo(w * 0.1, h); g.quadraticCurveTo(w * 0.45, h * 0.52, w * 0.82, h); g.fill(); g.fillStyle = "#3a1a2c"; g.beginPath(); g.ellipse(w * 0.44, h * 0.35, 100, 74, -0.2, 0, 7); g.fill(); g.fillStyle = "#1d1a3c"; [0.38, 0.52].forEach((x) => { g.beginPath(); g.arc(w * x, h * 0.5, 8, 0, 7); g.fill(); }); g.strokeStyle = "#a3364f"; g.lineWidth = 7; g.beginPath(); g.arc(w * 0.45, h * 0.565, 22, 0.3, 2.6); g.stroke(); }), gold);
    [-1.4, 0, 1.42].forEach((x) => { box(x, 3.28, 0.2, 0.5, 0.06, 0.12, gold); glow(x, 3.15, 0.3, 1.0, "#ffe6a8", 0.5); });
    box(0, 0, 2.0, 1.7, 0.4, 0.6, "#a3364f", { r: 0.1 }); [-0.7, 0.7].forEach((x) => box(x, 0, 2.0, 0.08, 0.1, 0.5, gold)); [-0.95, 0.95].forEach((x) => { cyl(x, 0, 0.9, 0.12, 0.03, gold); cyl(x, 0.03, 0.9, 0.02, 0.8, gold); ball(x, 0.87, 0.9, 0.045, gold); }); tube([[-0.95, 0.78, 0.9], [0, 0.6, 0.92], [0.95, 0.78, 0.9]], 0.026, "#a3364f");
    group(2.0, 0, 1.4, -0.4, () => { box(0, 0, 0, 0.5, 0.7, 0.5, "#e9dfc9"); lathe(0, 0.7, 0, [[0.001, 0], [0.2, 0], [0.12, 0.2], [0.22, 0.5], [0.13, 0.75], [0.17, 0.85]], "#6fb0c8"); });
    return { ...NIGHT, points: [[0, 3.0, 1.6, "#ffe2a0", 10, 5]] };
  },
  "job-train": () => {
    flat(0, 5, -14, 50, 26, "#ffffff", { m: { map: grad(["#0f0d2e", "#2a2468", "#5a3f8a", "#c97a8a"]), glow: 1 } }); ball(-1.6, 6.3, -13, 0.7, "#f4ead0", { m: { glow: 1 }, line: 0 }); glow(-1.6, 6.3, -12.8, 2.8, "#cfc4ff", 0.4); for (let i = 0; i < 60; i++) ball(-7 + rnd() * 14, 3.6 + rnd() * 6, -13.5, 0.014 + rnd() * 0.02, "#fff7df", { m: { glow: 1 }, line: 0 });
    [[-4, "#241f55", 3.2], [0.5, "#2f2868", 2.4], [4.2, "#241f55", 3.6]].forEach(([x, c, r]) => ball(x, -0.8, -9, r, c, { s: [1.4, 1, 0.5], line: 0 })); flat(0, -0.02, 0, 40, 40, "#ffffff", { rx: -Math.PI / 2, m: { map: speck("#3a2f5c", 900, 0.04, [4, 4]) } });
    /* two wagons with a gap in between, seen from the side of the track */
    [-0.35, 0.95].forEach((z) => box(0, 0.08, z - 1.6, 14, 0.07, 0.09, steel)); for (let i = -9; i < 10; i++) box(i * 0.6, 0, -1.3, 0.24, 0.08, 1.9, "#4a2f35");
    const wagon = (x, c, o) => group(x, 0.2, -1.3, 0, () => { box(0, 0.32, 0, 2.7, 0.16, 1.5, ink); box(0, 0.48, 0, 2.7, 1.72, 1.45, "#ffffff", { lc: "#3a2440", m: { map: planks(c, 12) } }); box(0, 2.18, 0, 2.84, 0.12, 1.62, tint(c, -0.12), { r: 0.05 }); [-0.85, 0.85].forEach((a) => { ring(a, 0.24, 0.72, 0.22, 0.05, steel); lie(a, 0.24, 0.72, 0.17, 0.05, ink); }); o(); });
    wagon(-1.75, "#8b2f45", () => { [-0.75, 0, 0.75].forEach((a) => { box(a, 1.2, 0.73, 0.5, 0.62, 0.03, gold); box(a, 1.24, 0.75, 0.42, 0.54, 0.02, "#ffe0a0", { m: { glow: 1 } }); glow(a, 1.5, 0.8, 0.7, "#ffcf7a", 0.4); }); }); wagon(1.75, "#3c5f8f", () => { box(0, 0.56, 0.74, 1.05, 1.42, 0.05, "#2a4468"); [-0.3, 0.3].forEach((a) => box(a, 0.6, 0.77, 0.07, 1.34, 0.03, steel)); lie(0, 1.25, 0.82, 0.15, 0.07, gold); lie(0, 1.25, 0.86, 0.06, 0.05, ink); });
    tube([[-0.42, 0.56, -1.3], [0, 0.5, -1.3], [0.42, 0.56, -1.3]], 0.07, steel); [0, 1, 2].forEach((i) => ball(-2.9 + i * 0.75, 3.5 + i * 0.34, -1.6, 0.34 + i * 0.13, "#8d88b8", { s: [1.3, 0.8, 0.7], line: 0 }));
    [[-2.3, 1.2], [2.35, 1.6]].forEach(([x, z]) => ball(x, 0, z, 0.42, "#26405a", { s: [1.2, 0.7, 0.9] }));
    return { ...NIGHT, cam: [0, 1.9, 6.4], look: [0, 1.75, 0], points: [[-1.7, 1.6, 0.8, "#ffcf7a", 9, 4]] };
  },
};
