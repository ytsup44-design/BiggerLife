/* BiggerLife characters and room choice: an SVG body with the game's own face on top. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  const BRAND = /logo|swoosh|icon|pony|croc|nike|adidas|under armour|ralph lauren|tommy|burberry|hellstar|amiri|lacoste|gucci|jordan|new balance|asics|yeezy|bulls|lakers|\bheat\b|yankees|dodgers|miami|celtics|spurs|rockets|warriors|\bnets\b|red sox|white sox|pirates|giants|cardinals|braves|brazil|portugal/i;
  const COLORS = { white: "#eef0f3", black: "#2b2d33", grey: "#8d929b", gray: "#8d929b", navy: "#27406b", blue: "#3f6fb5", red: "#c4483f", green: "#3f8f5f", cream: "#eadfc4", khaki: "#a99a6b", tan: "#c09a6b", camo: "#66704a", gold: "#d5a936", purple: "#7a55a8", pink: "#d9749a", brown: "#7a5236" };
  const SHIRTS = ["#3f9e78", "#8257b0", "#d5a12c", "#d4574b", "#3f7fbf", "#2f8f96"];
  const PANTS = ["#3b5684", "#4d5566", "#2f3540", "#6b5a49"];

  const labels = () => BL.clothLabels || {};
  const colorOf = (label, fallback) => {
    const m = String(label || "").toLowerCase().match(/white|black|grey|gray|navy|blue|red|green|cream|khaki|tan|camo|gold|purple|pink|brown/);
    return m ? COLORS[m[0]] : fallback;
  };
  /* "ropa/x.png" keeps its picture unless its label names a brand. A plain piece keeps the colour. */
  BL.plainOutfit = (wardrobe) => {
    const out = {};
    for (const slot of ["top", "bottom", "shoes"]) {
      const file = wardrobe && wardrobe[slot];
      if (!file) continue;
      const label = labels()[file] || file.replace(/^.*\//, "").replace(/\.\w+$/, "").replace(/-/g, " ");
      out[slot] = slot === "shoes" || BRAND.test(label) ? { color: colorOf(label, null) } : { src: file };
    }
    return out;
  };
  Promise.all(["ropa", "tenis"].map((d) => fetch(`${d}/names.json`).then((r) => r.json()).then((list) => list.forEach((i) => ((BL.clothLabels ||= {})[`${d}/${i.file}`] = i.label))).catch(() => {}))).then(() => BL.refreshFigures && BL.refreshFigures());

  const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const safe = (c, d) => (/^#[0-9a-f]{3,8}$/i.test(c || "") ? c : d);

  let uid = 0;
  const L = 'stroke="#2a1a14" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"';
  const thin = 'fill="none" stroke="#1b1210" stroke-width=".7" stroke-linecap="round" opacity=".45"';
  /* light from the left on anything with this outline */
  const solid = (d, color, id, extra = L) => `<path d="${d}" fill="${color}" ${extra}/><path d="${d}" fill="url(#s${id})"/>`;

  /* newborns lie in a blanket, small ones sit; nobody stands before they can walk */
  const newborn = (skin, cloth, id) => `<ellipse cx="50" cy="191" rx="34" ry="6" fill="#000" opacity=".18"/>
    <g class="torso">${solid("M50 66C24 66 14 92 17 118C19 140 30 150 50 150S81 140 83 118C86 92 76 66 50 66z", cloth, id)}
    ${solid("M22 128C14 160 26 191 50 191S86 160 78 128C66 142 34 142 22 128z", cloth, id)}
    <path d="M24 138C40 158 62 160 77 140M30 152C46 172 62 172 72 156M40 172q12 10 24-2" ${thin}/><path d="M26 134L66 176" stroke="#fff" stroke-width="5" opacity=".35"/>
    <path d="M58 146q7-8 12-2q1 7-7 9z" fill="${skin}" ${L}/></g><g class="arm-l"></g><g class="arm-r"></g>`;
  const sitting = (skin, cloth, id) => {
    const leg = (side) => `<g class="leg-${side}"><g${side === "l" ? "" : ' transform="matrix(-1 0 0 1 100 0)"'}>${solid("M44 160C30 158 17 168 16 180q0 9 9 9q14-1 24-14z", cloth, id)}<path d="M19 174q-9 1-9 9q1 8 11 7q6-6 4-13z" fill="${skin}" ${L}/><path d="M13 179v5M16 177v5" ${thin}/></g></g>`;
    const arm = (side) => `<g class="arm-${side}"><g${side === "l" ? "" : ' transform="matrix(-1 0 0 1 100 0)"'}>${solid("M36 132C26 134 20 146 21 158l9 2q2-10 9-15z", cloth, id)}<circle cx="25" cy="162" r="5.6" fill="${skin}" ${L}/></g></g>`;
    return `<ellipse cx="50" cy="191" rx="40" ry="6" fill="#000" opacity=".18"/><g class="torso">${solid("M36 128h28q9 20 7 46q-1 14-21 14t-21-14q-2-26 7-46z", cloth, id)}<path d="M50 140v34" ${thin}/><circle cx="50" cy="146" r="1.4" fill="#fff"/><circle cx="50" cy="156" r="1.4" fill="#fff"/><circle cx="50" cy="166" r="1.4" fill="#fff"/></g>${leg("l")}${leg("r")}${arm("l")}${arm("r")}`;
  };

  const TOPS = ["tee", "hoodie", "shirt", "sweater", "jacket", "tee", "polo"];
  const BOTTOMS = ["jeans", "slacks", "jeans", "cargo"];
  const grown = (o) => {
    const { skin, shirt, pants, shoes, id, h, g, age } = o;
    const woman = g === "f" && age >= 13;
    const top = o.plainTop ? "tee" : TOPS[h % TOPS.length], low = o.plainLow ? "slacks" : BOTTOMS[(h >>> 4) % BOTTOMS.length];
    const dress = g === "f" && !o.plainLow && !o.plainTop && h % 4 === 0, skirt = g === "f" && !o.plainLow && !dress && h % 4 === 1;
    const long = ["hoodie", "sweater", "jacket", "shirt"].includes(top) && !dress, inner = ["#f3f1ea", "#2f3540", "#d9dde6"][h % 3];
    const bare = dress || skirt;
    const legD = "M33.5 118h16l-.8 34 .3 31h-12.500l-1.5-31z";
    const leg = (side) => `<g class="leg-${side}"><g${side === "l" ? "" : ' transform="matrix(-1 0 0 1 100 0)"'}>${bare
      ? `${solid("M37 140h10l-.6 18 .2 24h-7.600l-.6-24z", skin, id)}<path d="M39 160q3 2 6 0" ${thin}/>`
      : `${solid(legD, pants, id)}<path d="M35.5 122q4 6 11 6M37 153q5 2 10 0M38 157q4 1 8 0" ${thin}/>${low === "jeans" ? `<path d="M36 180h12.5" stroke="#fff" stroke-width=".8" opacity=".45" stroke-dasharray="1.6 1"/><path d="M34.8 121q1 7 7 8" fill="none" stroke="#fff" stroke-width=".6" opacity=".5" stroke-dasharray="1.4 1"/>` : ""}${low === "cargo" ? `<path d="M34.5 146h7v10h-6.500z" fill="#000" opacity=".16"/><path d="M34.5 149h7" ${thin}/>` : ""}`}
      <path d="M36 181h12.500l1 6.500q0 3.5-4 3.500H31q-4.5 0-4-3.500q1-4 9-6.500z" fill="${shoes}" ${L}/><path d="M27.2 188.400h22" stroke="#2a1a14" stroke-width="1.6" opacity=".55"/><path d="M36.5 183.500l4 1.600M35 185.500l4 1.5" stroke="#2a1a14" stroke-width=".7" opacity=".6"/></g></g>`;
    const hand = `<path d="M24.5 122.5q4.4 1.600 4 6.200q-.8 3.800-4.500 2z" fill="${skin}" ${L}/><path d="M17.5 121l8.5 1.800q1.8 5-.2 9.500q-1 3.6-3.6 3.400q-5.6-.6-6.5-6.500q-.3-4 1.8-8.200z" fill="${skin}" ${L}/><path d="M19.5 129.500l-.4 4.500M22.4 130.300l-.2 4.6" fill="none" stroke="#2a1a14" stroke-width=".8" stroke-linecap="round" opacity=".75"/>`;
    const arm = (side) => `<g class="arm-${side}"><g${side === "l" ? "" : ' transform="matrix(-1 0 0 1 100 0)"'}>${hand}${long
      ? `${solid("M35 66q-8 1-10 10l-8.6 43q4.6 3.6 10 2.200L36 88z", top === "jacket" ? o.coat : shirt, id)}<path d="M23 92q4 3 8 2M21 104q4 2 8 1" ${thin}/><path d="M16.6 117.500l10.2 2.4" stroke="#1b1210" stroke-width="1.3" opacity=".4"/>`
      : `${solid("M27 82l-9.6 38 9 2.200L36 88z", skin, id)}${solid("M36 65.500q-9 .5-11.4 10L21.5 90q6 4 13 3l3-10z", shirt, id)}<path d="M22.4 87.500q6 3.5 12.4 3" ${thin}/>`}</g></g>`;
    const body = woman ? "M36 65q14 5 28 0q5 1 6 6l-3.5 22q-1.5 6-.5 12l2 18q-18 5-36 0l2-18q1-6-.5-12L30 71q1-5 6-6z" : "M35 65q15 5 30 0q6 1 7 7l-3 24 .6 27q-19.6 5-39.2 0L31 96l-3-24q1-6 7-7z";
    const chest = top === "jacket" && !dress ? inner : shirt;
    const deco = {
      tee: `<path d="M43 66.500q7 7 14 0" fill="none" stroke="#1b1210" stroke-width="1.5" opacity=".35"/>${h % 3 === 0 ? `<path d="M31 88h38M31 94h38" stroke="#fff" stroke-width="3" opacity=".4"/>` : `<path d="M57 82h7v8h-7z" ${thin}/>`}`,
      polo: `<path d="M42 65l8 9 8-9 3 4-8 9h-6l-8-9z" fill="#fff" opacity=".85" ${L}/><path d="M50 75v12" ${thin}/><circle cx="50" cy="80" r=".9"/><circle cx="50" cy="85" r=".9"/>`,
      shirt: `<path d="M41 64l9 11-7 6-5-13zM59 64l-9 11 7 6 5-13z" fill="#fff" opacity=".8" ${L}/><path d="M50 75v48" ${thin}/>${[84, 94, 104, 114].map((y) => `<circle cx="50" cy="${y}" r="1" fill="#fff" stroke="#1b1210" stroke-width=".4"/>`).join("")}<path d="M56 86h8v9h-8z" ${thin}/>`,
      sweater: `<path d="M42 65.500q8 8 16 0" fill="none" stroke="#1b1210" stroke-width="2.6" opacity=".3"/><path d="M31 120h38" stroke="#1b1210" stroke-width="4" opacity=".18"/><path d="M33 88l4-4 4 4 4-4 5 4 4-4 5 4 4-4 4 4" fill="none" stroke="#fff" stroke-width="1.8" opacity=".55"/>`,
      hoodie: `<path d="M35 66q15 16 30 0q-2 12-15 13T35 66z" fill="#000" opacity=".22"/><path d="M45 76v13M55 76v11" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><path d="M38 104h24l3 14H35z" fill="#000" opacity=".12"/><path d="M38 104l-3 14M62 104l3 14M38 104h24" ${thin}/>`,
      jacket: `<path d="M43 66.500q7 7 14 0" fill="none" stroke="#1b1210" stroke-width="1.3" opacity=".35"/>${solid("M36 64.500q-8 1-8 8l3 24-.6 27.500q7 2 13 2.500L42 90z", o.coat, id)}${solid("M64 64.500q8 1 8 8l-3 24 .6 27.500q-7 2-13 2.500L58 90z", o.coat, id)}<path d="M37 65l5 14 1.5-5zM63 65l-5 14-1.5-5z" fill="#fff" opacity=".35"/><path d="M33 106l7 1M67 106l-7 1" ${thin}/>`,
    };
    return `<ellipse cx="50" cy="191" rx="30" ry="6" fill="#000" opacity=".18"/>${leg("l")}${leg("r")}
      <g class="torso">${bare ? "" : `<path d="M31.5 114h37l1 12q-9 3-17 2l-2.5 6-2.5-6q-8 1-17-2z" fill="${pants}"/><path d="M50 128v8" ${thin}/>`}
      ${skirt ? `${solid("M32 116q18 5 36 0l7 36q-25 7-50 0z", pants, id)}<path d="M41 122l-4 30M50 123v31M59 122l4 30" ${thin}/>` : ""}
      <path d="M43.5 54h13v11q-6.5 6-13 0z" fill="${skin}" ${L}/><path d="M43.5 58q6.5 7 13 0v4q-6.5 7-13 0z" fill="#000" opacity=".18"/>
      ${dress ? `${solid("M37 65q13 6 26 0q6 2 6 7l-4 22q-1 6 1 11l12 47q-28 8-56 0l12-47q2-5 1-11l-4-22q0-5 6-7z", shirt, id)}<path d="M35 102q15 4 30 0" stroke="#fff" stroke-width="2.6" opacity=".6" fill="none"/><path d="M42 110l-7 42M50 111v44M58 110l7 42" ${thin}/><path d="M43 66.500q7 9 14 0" fill="${skin}" ${L}/>` : `${solid(body, chest, id)}${deco[top]}<path d="M33 98q4 3 9 2M66 108q-4 3-9 2" ${thin}/>`}
      ${!bare && (top === "shirt" || top === "polo") ? `<path d="M31 121.500h38v4.500H31z" fill="#3a2a20" ${L}/><path d="M47 121h6v5.500h-6z" fill="#e2bd58" ${L}/>` : ""}</g>${arm("l")}${arm("r")}`;
  };

  BL.figure = (p) => {
    const age = Number(p.age) || 0;
    const h = hash(p.seed != null ? p.seed : JSON.stringify(p.look || {}));
    const skin = safe(p.look && p.look.skin, "#c68a5e");
    /* pieces from clothes.js; older picture clothes and plain colors still work */
    const worn = (BL.clothes && age >= 3 ? BL.clothes.resolve(p) : p.outfit) || {};
    const drawnUp = BL.clothes && (worn.dress || (worn.top && worn.top.type));
    const shirt = (worn.top && worn.top.color) || SHIRTS[(h >>> 2) % SHIRTS.length];
    const pants = (worn.bottom && worn.bottom.color) || PANTS[(h >>> 6) % PANTS.length];
    const shoes = (worn.shoes && worn.shoes.color) || ["#f4f4f4", "#3a3f4a", "#c9574b", "#8a5f3c"][(h >>> 9) % 4];
    const id = ++uid;
    const stage = age < 1 && !p.stand ? "newborn" : age < 3 && !p.stand ? "sitting" : "grown";
    const root = BL.el("div", `bl-fig ${stage}`);
    root.style.setProperty("--age", age < 1 ? 0.5 : age < 4 ? 0.52 : age < 8 ? 0.64 : age < 13 ? 0.76 : age < 18 ? 0.9 : age > 74 ? 0.95 : 1);
    /* children have bigger heads for their body, as in life */
    root.style.setProperty("--hw", stage !== "grown" ? 66 : BL.HEAD.width(age));
    root.style.setProperty("--chin", stage === "newborn" ? 140 : stage === "sitting" ? 132 : BL.HEAD.chin);
    root.style.setProperty("--wide", stage === "grown" ? ({ slim: 0.9, sporty: 1.02, curvy: 1.13, big: 1.24 }[p.look && p.look.blBody] || 0.95 + (h % 13) / 100).toFixed(2) : 1);
    root.style.setProperty("--d", `-${h % 40 / 10}s`);
    const cloth = ["#a9cdf0", "#f3c1cf", "#f6e3a4", "#b9e0c6", "#d3c4ee"][h % 5];
    const inside = stage === "newborn" ? newborn(skin, cloth, id) : stage === "sitting" ? sitting(skin, cloth, id)
      : drawnUp ? BL.clothes.draw({ skin, id, h, g: p.g, age }, worn)
      : grown({ skin, shirt, pants, shoes, id, h, g: p.g, age, coat: ["#4a5a78", "#6d4c3a", "#2f3a35", "#7a3b45"][(h >>> 5) % 4], plainTop: !!worn.top, plainLow: !!worn.bottom });
    root.innerHTML = `<div class="bl-body"><svg viewBox="0 0 100 200" aria-hidden="true"><defs><linearGradient id="s${id}"><stop stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient></defs>${inside}</svg></div>`;
    const body = root.firstChild;
    if (stage === "grown") BL.shapeBody(body.firstChild, p.g === "f" && age >= 13 ? "f" : "m");
    for (const [slot, cls] of [["bottom", "w-bottom"], ["top", "w-top"]]) {
      if (worn[slot] && worn[slot].src) {
        const img = BL.el("img", cls);
        img.alt = "";
        img.src = worn[slot].src;
        body.append(img);
      }
    }
    let mood = "";
    root.setMood = (m) => {
      if (m === mood) return;
      mood = m;
      if (p.body) return;
      try {
        const face = npcFace(p.look, p.g || "m", age, m, "bl-face");
        const old = body.querySelector(".bl-face:not(.bl-headwear)");
        old ? old.replaceWith(face) : body.append(face);
        /* sunglasses and hats sit on top of the face and move with it */
        if (!old && drawnUp && worn.extra && age >= 13) ["shades", "hat"].filter((k) => worn.extra.includes(k)).forEach((k) => { const s = BL.el("span", "bl-face bl-headwear"); s.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${k === "shades" ? '<path d="M24 47h22q3 0 2 5q-2 11-12 11t-12-9zM54 47h22l0 7q-2 9-12 9t-12-11q-1-5 2-5z" fill="#15151c" stroke="#e2b93c" stroke-width="1.6"/><path d="M46 49q4-3 8 0M24 49l-7-2M76 49l7-2" fill="none" stroke="#e2b93c" stroke-width="2"/><path d="M28 50l7 0-6 7zM58 50l7 0-6 7z" fill="#fff" opacity=".35"/>' : '<path d="M8 27q42 15 84 0q3 4-3 7q-39 14-78 0q-6-3-3-7z" fill="#1d1b26" stroke="#0a0910" stroke-width="1.4"/><path d="M24 29q2-24 12-25q14 5 28 0q10 1 12 25q-26 9-52 0z" fill="#2b2838" stroke="#0a0910" stroke-width="1.4"/><path d="M24 24q26 9 52 0v6q-26 9-52 0z" fill="#e0357f"/>'}</svg>`; body.append(s); });
      } catch (e) { console.warn("[bl] face", e); }
    };
    /* plays a gesture once, or keeps it with ms = 0 */
    let timer = 0;
    root.act = (name, ms = 1600) => {
      clearTimeout(timer);
      root.dataset.act = "";
      void root.offsetWidth;
      root.dataset.act = name;
      if (ms) timer = setTimeout(() => (root.dataset.act = ""), ms);
    };
    /* blush, laugh, cry or sleepy, drawn over the face */
    root.setFace = (name) => {
      body.querySelector(".bl-over")?.remove();
      if (!name) return;
      const o = BL.el("span", `bl-over ${name}`);
      o.append(BL.el("i"), BL.el("i"));
      if (name === "sleepy") o.append(BL.el("b", "", "z z z"));
      body.append(o);
    };
    root.setMood(p.mood || "happy");
    return root;
  };

  BL.roomKey = (s) => {
    if (s.prison) return "prison";
    if (s.age < 13) return "child";
    let worth = Number(s.money) || 0;
    try { if (s === state) worth = bankTotal(); } catch {}
    return worth >= 5e6 ? "mansion" : worth >= 2e5 ? "comfy" : "modest";
  };
})();
