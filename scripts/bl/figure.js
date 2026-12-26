/* BiggerLife characters and room choice: an SVG body with the game's own face on top. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  const BRAND = /nike|adidas|under armour|ralph lauren|tommy|burberry|hellstar|amiri|lacoste|gucci|jordan|new balance|asics|yeezy|bulls|lakers|\bheat\b|yankees|dodgers|miami|celtics|spurs|rockets|warriors|\bnets\b|red sox|white sox|pirates|giants|cardinals|braves|brazil|portugal/i;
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
      out[slot] = BRAND.test(label) ? { color: colorOf(label, null) } : { src: file };
    }
    return out;
  };
  Promise.all(["ropa", "tenis"].map((d) => fetch(`${d}/names.json`).then((r) => r.json()).then((list) => list.forEach((i) => ((BL.clothLabels ||= {})[`${d}/${i.file}`] = i.label))).catch(() => {}))).then(() => BL.refreshFigures && BL.refreshFigures());

  const hash = (s) => [...String(s)].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const safe = (c, d) => (/^#[0-9a-f]{3,8}$/i.test(c || "") ? c : d);

  BL.figure = (p) => {
    const age = Number(p.age) || 0;
    const h = hash(p.seed != null ? p.seed : JSON.stringify(p.look || {}));
    const skin = safe(p.look && p.look.skin, "#c68a5e");
    const worn = p.outfit || {};
    const shirt = (worn.top && worn.top.color) || SHIRTS[h % SHIRTS.length];
    const pants = (worn.bottom && worn.bottom.color) || PANTS[(h >> 3) % PANTS.length];
    const shoes = (worn.shoes && worn.shoes.color) || "#f4f4f4";
    const skirt = p.g === "f" && h % 3 === 0 && !worn.bottom;
    const line = 'stroke="#2a1a14" stroke-width="1.4" stroke-linejoin="round"';
    const legs = skirt
      ? `<path d="M37 150h11v34H38zM52 150h11l-1 34H52z" fill="${skin}" ${line}/><path d="M33 116h34l8 40H25z" fill="${shirt}" ${line}/>`
      : `<path d="M32 116h36l-3 68H53l-3-48-3 48H35z" fill="${pants}" ${line}/>`;
    const root = BL.el("div", "bl-fig");
    root.style.setProperty("--age", age < 4 ? 0.5 : age < 13 ? 0.68 : age < 18 ? 0.86 : 1);
    root.innerHTML = `<div class="bl-body"><svg viewBox="0 0 100 200" aria-hidden="true">
      <ellipse cx="50" cy="191" rx="30" ry="6" fill="#000" opacity=".18"/>${legs}
      <ellipse cx="40" cy="187" rx="11" ry="6" fill="${shoes}" ${line}/><ellipse cx="60" cy="187" rx="11" ry="6" fill="${shoes}" ${line}/>
      <path d="M31 72 19 122l9 3 11-38zM69 72l12 50-9 3-11-38z" fill="${skin}" ${line}/>
      <circle cx="23" cy="127" r="5.5" fill="${skin}" ${line}/><circle cx="77" cy="127" r="5.5" fill="${skin}" ${line}/>
      <rect x="43" y="56" width="14" height="16" fill="${skin}"/>
      <path d="M37 66h26l11 7 5 24-10 3-3-8 1 30H33l1-30-3 8-10-3 5-24z" fill="${shirt}" ${line}/>
      <path d="M55 66h8l11 7 5 24-10 3-3-8 1 30H56z" fill="#000" opacity=".13"/>
      <path d="M43 66q7 8 14 0" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/>
      <path d="M34 80v12M66 80v12" stroke="#2a1a14" stroke-width="1" opacity=".5"/>
    </svg></div>`;
    const body = root.firstChild;
    for (const [slot, cls] of [["bottom", "w-bottom"], ["top", "w-top"]]) {
      if (worn[slot] && worn[slot].src) {
        const img = BL.el("img", cls);
        img.alt = "";
        img.src = worn[slot].src;
        body.append(img);
      }
    }
    try {
      const face = npcFace(p.look, p.g || "m", age, p.mood || "happy", "bl-face");
      body.append(face);
    } catch (e) { console.warn("[bl] face", e); }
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
