/* The materials of the whole game: a beam, a wall, paper. */
import { box, ball, flat, paint, planks, tint, rnd } from "./kit.js";
const grain = (a, b, c) => paint((g, w, h) => { g.fillStyle = a; g.fillRect(0, 0, w, h); for (let i = 0; i < 120; i++) { g.strokeStyle = (i % 3 ? b : c) + "55"; g.lineWidth = 1 + Math.random() * 3; const y = Math.random() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * 0.3, y + 9, w * 0.6, y - 9, w, y + 4); g.stroke(); } }, 1024, 256);
/* one compartment of a shelf: the wall behind it, two posts, a board to stand on, a warm lamp above */
const cell = (wall, wood, edge, lamp) => () => {
  flat(0, 0, -0.5, 3, 3, "#ffffff", { m: { map: planks(wall, 4) } });
  [-1.05, 1.05].forEach((x) => box(x, -1.4, 0, 0.13, 2.8, 0.9, "#ffffff", { m: { map: grain(wood, tint(wood, -0.25), tint(wood, 0.2)) }, r: 0.02, lc: "#1c0f1c" }));
  box(0, -1.2, 0.05, 2.4, 0.15, 1.05, "#ffffff", { m: { map: grain(edge, tint(edge, -0.2), tint(edge, 0.25)) }, r: 0.03, lc: "#1c0f1c" }); box(0, 1.09, 0.05, 2.4, 0.13, 1.05, "#ffffff", { m: { map: grain(edge, tint(edge, -0.2), tint(edge, 0.25)) }, r: 0.03, lc: "#1c0f1c" });
  ball(0, 0.93, 0.2, 0.05, lamp, { m: { emissive: lamp, emissiveIntensity: 1.4 }, line: 0 });
  return { ortho: 2.4, cam: [0, 0.16, 6], look: [0, 0, 0], W: 360, H: 414, keyc: "#ffd9a8", keyI: 1.25, domeI: 0.95, vig: 0.25 };
};
export const scenes = {
  "art-cell1": cell("#4a2a52", "#5b2f35", "#a5522c", "#ffd27a"), "art-cell2": cell("#1f5668", "#1c3a52", "#8a5a34", "#ffe2a0"), "art-cell3": cell("#1f5d4a", "#174536", "#2f8a63", "#a8ffd0"), "art-cell4": cell("#6a2436", "#4a1a2c", "#b5743a", "#ffb08a"),
  "art-beam": () => { box(0, -0.31, 0, 5.4, 0.62, 0.4, "#ffffff", { lc: "#4a2a1c", m: { map: grain("#7b4a30", "#66391f", "#a2683f") }, r: 0.02 }); [-0.235, 0.235].forEach((y) => box(0, y - 0.02, 0.2, 5.4, 0.04, 0.03, "#d9a441", { line: 0.004 })); [-1.98, 1.98].forEach((x) => { box(x, -0.3, 0.08, 0.13, 0.6, 0.36, "#3a3f55", { r: 0.02 }); [-0.16, 0.16].forEach((y) => ball(x, y, 0.27, 0.028, "#a6aec6", { line: 0.004 })); }); return { ortho: 4.3, cam: [0, 0, 6], look: [0, 0, 0], W: 840, H: 118, keyc: "#ffe2b8", keyI: 1.5, domeI: 1.3, vig: 0 }; },
  "art-wall": () => { flat(0, 0, 0, 6, 6, "#ffffff", { m: { map: planks("#3a2a5c", 7) } }); return { ortho: 4.3, cam: [0, 0, 6], look: [0, 0, 0], W: 840, H: 840, keyc: "#c9b8ff", keyI: 1.1, domeI: 1.2, vig: 0 }; },
  "art-paper": () => { flat(0, 0, 0, 6, 6, "#ffffff", { m: { map: paint((g, w, h) => { g.fillStyle = "#f7e9c8"; g.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { g.fillStyle = i % 2 ? "#e6d09c22" : "#fffaea44"; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 2 + Math.random() * 26, 1 + Math.random() * 9, Math.random() * 3, 0, 7); g.fill(); } }, 1024, 1024) } }); return { ortho: 4.3, cam: [0, 0, 6], look: [0, 0, 0], W: 840, H: 840, keyc: "#fff4dd", keyI: 1.6, domeI: 1.6, vig: 0 }; },
};
