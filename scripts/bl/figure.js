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
    const leg = (side, x1, x2, foot) => `<g class="leg-${side}"><path d="M${x1} 122h${x2 - x1}l${side === "l" ? -1 : 1} 62h-${x2 - x1 - 1}z" fill="${skirt ? skin : pants}" ${line}/><ellipse cx="${foot}" cy="187" rx="11" ry="6" fill="${shoes}" ${line}/></g>`;
    const arm = (side) => {
      const f = side === "l" ? "" : ' transform="matrix(-1 0 0 1 100 0)"';
      return `<g class="arm-${side}"><g${f}><path d="M29 84 19 122l9 3 9-38z" fill="${skin}" ${line}/><circle cx="23" cy="127" r="5.5" fill="${skin}" ${line}/><path d="M37 67l-10 6-5 25 12 4 6-14z" fill="${shirt}" ${line}/></g></g>`;
    };
    const root = BL.el("div", "bl-fig");
    root.style.setProperty("--age", age < 4 ? 0.5 : age < 13 ? 0.68 : age < 18 ? 0.86 : 1);
    root.style.setProperty("--d", `-${h % 40 / 10}s`);
    root.innerHTML = `<div class="bl-body"><svg viewBox="0 0 100 200" aria-hidden="true">
      <ellipse cx="50" cy="191" rx="30" ry="6" fill="#000" opacity=".18"/>${leg("l", 34, 49, 40)}${leg("r", 51, 66, 60)}
      <g class="torso"><path d="M33 114h34l1 14H53l-3 6-3-6H32z" fill="${skirt ? shirt : pants}"/>${skirt ? `<path d="M33 116h34l8 40H25z" fill="${shirt}" ${line}/>` : ""}
      <rect x="43" y="56" width="14" height="16" fill="${skin}"/>
      <path d="M36 66h28l5 6-2 47H33l-2-47z" fill="${shirt}" ${line}/><path d="M56 66h8l5 6-2 47H57z" fill="#000" opacity=".13"/>
      <path d="M43 66q7 8 14 0" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/></g>${arm("l")}${arm("r")}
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
    let mood = "";
    root.setMood = (m) => {
      if (m === mood) return;
      mood = m;
      try {
        const face = npcFace(p.look, p.g || "m", age, m, "bl-face");
        const old = body.querySelector(".bl-face");
        old ? old.replaceWith(face) : body.append(face);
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
