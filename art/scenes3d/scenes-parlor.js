/* A massage parlor with a red lamp and a curtain, and the back door of a nightclub. */
import { box, ball, cyl, lathe, shape, tube, flat, group, room, planks, bricks, speck, glow, tint, rnd, curtain, picture, art, plant, candle, rug, shelf, bottle, pendant } from "./kit.js";
import { sign, neon, sky, floor, G, GL, WARM, NIGHT } from "./scenes-eras.js";
const gold = "#e3b04b", ink = "#1d1a2c", steel = "#b9c1d0";
const lantern = (x, y, z, c, s = 1) => { cyl(x, y + 0.3 * s, z, 0.01, 1.6, ink); lathe(x, y, z, [[0.05 * s, 0], [0.16 * s, 0.05 * s], [0.2 * s, 0.16 * s], [0.16 * s, 0.28 * s], [0.05 * s, 0.33 * s]], c, G); glow(x, y + 0.16 * s, z + 0.12, 1.3 * s, c, 0.5); };
const E = {
  parlor: () => {
    room({ w: 5, h: 3.4, wall: "#7a2f3c", floor: planks("#5a3424", 9), skirt: "#3a1f1a", crown: "#3a1f1a", ceil: "#4a2028" });
    box(0, 2.95, 0.5, 4.8, 0.05, 0.05, gold); [-1.9, -1.5, -1.1].forEach((x, i) => box(x, 0.05, 0.5 + (i % 2) * 0.05, 0.42, 2.9, 0.12, i % 2 ? "#b8323f" : "#a02a38", { r: 0.06 })); [1.5, 1.9].forEach((x, i) => box(x, 0.05, 0.5 + (i % 2) * 0.05, 0.42, 2.9, 0.12, i % 2 ? "#b8323f" : "#a02a38", { r: 0.06 }));
    group(0.1, 0, 1.0, 0, () => { box(0, 0.62, 0, 2.3, 0.16, 0.85, "#e9dcc4", { r: 0.07 }); box(0, 0.5, 0, 2.2, 0.12, 0.8, "#6b3f2a"); [-0.95, 0.95].forEach((x) => [-0.3, 0.3].forEach((z) => box(x, 0, z, 0.09, 0.5, 0.09, "#6b3f2a"))); box(0.25, 0.77, 0.02, 1.2, 0.05, 0.9, "#f7f2e6", { r: 0.03 }); lathe(-0.93, 0.78, 0, [[0.13, 0], [0.18, 0.05], [0.17, 0.11], [0.12, 0.13]], "#f7f2e6"); [0, 1, 2].forEach((i) => box(0.82, 0.82 + i * 0.075, 0, 0.34, 0.07, 0.3, ["#e8b0a0", "#fff6e8", "#e8b0a0"][i], { r: 0.03 })); });
    group(2.05, 0, 1.55, 0, () => { box(0, 0, 0, 0.6, 0.72, 0.45, "#6b3f2a", { r: 0.03 }); [-0.17, 0, 0.17].forEach((x, i) => bottle(x, 0.72, 0, ["#d98a3a", "#7a9a5a", "#c86a8a"][i], 0.8)); }); [[-2.1, 1.5], [-1.9, 1.72], [-2.25, 1.8]].forEach(([x, z], i) => { candle(x, 0.02, z, 0.14 + i * 0.05, 0.05); glow(x, 0.3, z + 0.1, 0.5, "#ffb060", 0.4); });
    picture(0, 2.05, 0.9, 0.62, art.sun(), gold); lantern(-0.95, 2.35, 1.0, "#ff4a4a", 1.25); lantern(1.05, 2.5, 0.9, "#ff5a4a", 1.05); plant(-2.2, 0.6, 0.8, { pot: "#3a1f1a" }); rug(0.1, 1.9, 2.8, 1.0, "#5a1f2e", "#d8a85a");
  },
  "club-back": () => {
    sky(["#0d0d2a", "#221a48", "#3a2458"], 1); floor("#3a3644", speck("#3a3644", 900, 0.08, [4, 4]));
    box(0, 0, -1.4, 6.4, 4.6, 0.3, "#6a3f48", { m: { map: bricks("#6a3f48", [3, 2], 12) } }); box(0.2, 0, -1.2, 1.25, 2.35, 0.12, "#2c2f3a"); box(0.2, 0.04, -1.12, 1.08, 2.2, 0.08, "#8a2438", { r: 0.02 }); box(0.62, 1.05, -1.05, 0.06, 0.3, 0.06, steel); box(0.2, 2.42, -1.0, 1.5, 0.08, 0.55, "#2c2f3a"); sign(0.2, 2.65, -1.18, 1.2, 0.34, "STAGE DOOR", "#fff0c8", "#1d1a2c", { size: 110 }); glow(0.2, 2.8, -0.9, 1.4, "#ff6ab0", 0.4); lathe(1.15, 2.0, -1.1, [[0.05, 0.2], [0.14, 0.1], [0.14, 0]], "#ffd07a", G); glow(1.15, 2.0, -0.9, 1.6, "#ffc878", 0.55);
    [[-1.7, 0], [-1.15, 0], [-1.45, 0.36]].forEach(([x, y], i) => group(x, y, 0.1 + i * 0.05, i * 0.1, () => { box(0, 0, 0, 0.5, 0.34, 0.4, ["#c8413a", "#3f6fb5", "#e0a83a"][i], { r: 0.03 }); for (let k = 0; k < 3; k++) cyl(-0.15 + k * 0.15, 0.34, 0, 0.035, 0.09, "#3f7a4a"); }));
    group(2.2, 0, -0.2, -0.15, () => { box(0, 0.12, 0, 1.1, 0.95, 0.75, "#3f6a58", { r: 0.05 }); box(0, 1.07, -0.05, 1.16, 0.08, 0.8, "#2f5044", { r: 0.03, rx: 0.08 }); [-0.42, 0.42].forEach((x) => cyl(x, 0, 0.3, 0.07, 0.12, ink)); }); cyl(-2.5, 0, -1.1, 0.07, 4.4, "#59606e"); for (let i = 0; i < 3; i++) flat(-2.0 + i * 0.52, 1.5 + (i % 2) * 0.16, -1.23, 0.44, 0.62, ["#ff7ab0", "#ffd86a", "#7ad8ff"][i], { m: { kind: "cloth" } }); neon && 0; lathe(1.05, 0, 0.75, [[0.14, 0], [0.19, 0.3], [0.2, 0.32]], "#9aa6b8"); for (let i = 0; i < 6; i++) box(1.05 + (rnd() - 0.5) * 0.2, 0.28, 0.75 + (rnd() - 0.5) * 0.2, 0.09, 0.08, 0.09, "#d8f0ff", { r: 0.02, m: { shine: 0.9 } });
  },
};
export const scenes = Object.fromEntries(Object.entries(E).map(([k, f]) => [k, () => { f(); return { ...(k === "parlor" ? WARM : NIGHT), ...(k === "parlor" ? {} : { cam: [0, 1.9, 8.2], look: [0, 1.75, 0], focus: 8.6 }) }; }]));
