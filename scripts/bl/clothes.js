/* BiggerLife clothes: dozens of drawn pieces in many colors and patterns, and what people wear where.
   A look is { top:{type,color,pat}, bottom:{type,color}, dress:{type,color,pat}, shoes:{type,color}, extra:[...] }.
   BL.clothes.pick(setting, g, seed, age) dresses anybody; the same person always owns the same clothes. */
(() => {
  "use strict";
  const BL = window.BL;
  if (!BL) return;
  const C = (BL.clothes = {});
  const COLORS = (C.COLORS = { black: "#26272d", white: "#f1f2f4", grey: "#8d929b", charcoal: "#474c57", navy: "#27406b", blue: "#3f7fcf", sky: "#8fc7ee", teal: "#2f8f96", green: "#3f9a5f", olive: "#6c7347", lime: "#a8d64a", yellow: "#f2c744", orange: "#ee8a3a", red: "#cf4040", burgundy: "#7c2338", pink: "#ee86ae", hot: "#e0357f", purple: "#7c55ad", lilac: "#c3a8e6", brown: "#7a5236", tan: "#c4a072", cream: "#efe4c9", gold: "#d9ac3a", silver: "#c3cad6", denim: "#4c6fa3", dark: "#2f4166" });
  C.PATTERNS = { "": "Plain", stripe: "Stripes", pin: "Pinstripes", dots: "Dots", plaid: "Plaid", flower: "Flowers", leaf: "Leaves", star: "Stars", sequin: "Sequins", camo: "Camo", heart: "Hearts", leopard: "Leopard" };

  /* sl: sleeves none, short, long. neck: crew, v, high, collar, strap, off. open: worn over a shirt. for: f or m. adult: 18 and over */
  const TOPS = (C.TOPS = {
    tee: { n: "T-shirt", sl: "short" }, tank: { n: "Tank Top", sl: "none", neck: "strap" }, longtee: { n: "Long Sleeve", sl: "long" }, polo: { n: "Polo Shirt", sl: "short", neck: "collar", d: "polo" },
    shirt: { n: "Button-up Shirt", sl: "long", neck: "collar", d: "buttons" }, shortshirt: { n: "Summer Shirt", sl: "short", neck: "collar", d: "buttons" }, flannel: { n: "Flannel Shirt", sl: "long", neck: "collar", d: "buttons", pat: "plaid" }, hawaii: { n: "Holiday Shirt", sl: "short", neck: "collar", d: "buttons", pat: "leaf" },
    sweater: { n: "Sweater", sl: "long", d: "knit" }, turtle: { n: "Turtleneck", sl: "long", neck: "high" }, cardigan: { n: "Cardigan", sl: "long", open: "cardigan" },
    hoodie: { n: "Hoodie", sl: "long", d: "hood" }, zip: { n: "Zip Hoodie", sl: "long", open: "hood" }, track: { n: "Track Jacket", sl: "long", neck: "high", d: "track" }, jersey: { n: "Sports Jersey", sl: "short", neck: "v", d: "number" },
    varsity: { n: "Varsity Jacket", sl: "long", open: "varsity" }, denim: { n: "Denim Jacket", sl: "long", open: "denim" }, leather: { n: "Leather Jacket", sl: "long", open: "leather" }, bomber: { n: "Bomber Jacket", sl: "long", open: "bomber" }, puffer: { n: "Puffer Jacket", sl: "long", d: "puffer", neck: "high" }, coat: { n: "Long Coat", sl: "long", open: "coat" },
    blazer: { n: "Blazer", sl: "long", open: "blazer" }, suit: { n: "Suit and Tie", sl: "long", open: "blazer", d: "tie" }, tux: { n: "Tuxedo", sl: "long", open: "blazer", d: "bow" }, vest: { n: "Waistcoat", sl: "long", open: "vest" },
    satin: { n: "Satin Shirt", sl: "long", neck: "collar", d: "buttons", shine: 1 }, mesh: { n: "Party Shirt", sl: "short", neck: "v", pat: "sequin" },
    blouse: { n: "Blouse", sl: "long", neck: "v", for: "f", d: "ruffle" }, crop: { n: "Crop Top", sl: "short", for: "f", crop: 1, adult: 1 }, off: { n: "Off-shoulder Top", sl: "none", neck: "off", for: "f", adult: 1 }, sequin: { n: "Sequin Top", sl: "none", neck: "strap", for: "f", pat: "sequin", adult: 1 }, halter: { n: "Halter Top", sl: "none", neck: "v", for: "f", adult: 1 },
    pajama: { n: "Pajama Shirt", sl: "long", neck: "collar", d: "buttons" }, robe: { n: "Bathrobe", sl: "long", open: "robe" }, rash: { n: "Surf Shirt", sl: "short", neck: "high" }, bare: { n: "No Shirt", sl: "none", for: "m", adult: 1 },
    scrubs: { n: "Scrubs", sl: "short", neck: "v", d: "pocket" }, chef: { n: "Chef Jacket", sl: "long", neck: "high", d: "double" }, work: { n: "Work Shirt with Vest", sl: "long", d: "hiviz" }, school: { n: "School Blazer", sl: "long", open: "blazer", d: "tie" },
  });
  const LOWS = (C.LOWS = {
    jeans: { n: "Jeans", d: "jeans" }, ripped: { n: "Ripped Jeans", d: "ripped" }, slacks: { n: "Smart Trousers", d: "crease" }, chinos: { n: "Chinos" }, cargo: { n: "Cargo Pants", d: "cargo" }, sweats: { n: "Sweatpants", d: "sweats" }, track: { n: "Track Pants", d: "side" }, leatherpants: { n: "Leather Pants", d: "shine" }, leggings: { n: "Leggings", d: "slim" }, pajama: { n: "Pajama Pants" },
    shorts: { n: "Shorts", cut: "shorts" }, jorts: { n: "Denim Shorts", cut: "shorts", d: "jeans" }, sport: { n: "Sport Shorts", cut: "shorts", d: "side" }, trunks: { n: "Swim Shorts", cut: "shorts", pat: "leaf" },
    mini: { n: "Mini Skirt", cut: "mini", for: "f", adult: 1 }, skirt: { n: "Skirt", cut: "skirt", for: "f" }, pleated: { n: "Pleated Skirt", cut: "skirt", d: "pleats", for: "f" }, maxi: { n: "Long Skirt", cut: "maxi", for: "f" },
  });
  const DRESSES = (C.DRESSES = {
    sun: { n: "Sundress", len: 158, neck: "strap", pat: "flower" }, day: { n: "Day Dress", len: 156, sl: "short" }, wrap: { n: "Wrap Dress", len: 160, sl: "long", neck: "v" }, sweaterdress: { n: "Sweater Dress", len: 150, sl: "long", neck: "high" }, shirtdress: { n: "Shirt Dress", len: 154, sl: "short", neck: "collar" },
    cocktail: { n: "Cocktail Dress", len: 148, neck: "strap", adult: 1 }, party: { n: "Sequin Dress", len: 142, neck: "strap", pat: "sequin", adult: 1 }, slip: { n: "Satin Slip Dress", len: 158, neck: "strap", shine: 1, adult: 1 }, bodycon: { n: "Fitted Dress", len: 146, sl: "long", tight: 1, adult: 1 },
    maxi: { n: "Maxi Dress", len: 178, neck: "strap", pat: "flower" }, gown: { n: "Evening Gown", len: 188, neck: "off", wide: 1, adult: 1 }, ball: { n: "Ball Gown", len: 188, neck: "strap", wide: 2, shine: 1 }, velvet: { n: "Velvet Gown", len: 184, sl: "long", neck: "v" }, old: { n: "Victorian Dress", len: 188, sl: "long", neck: "high", wide: 1 }, swim: { n: "Swimsuit", swim: 1, neck: "strap", adult: 1 },
  });
  const SHOES = (C.SHOES = { sneakers: "Sneakers", hightops: "High-tops", loafers: "Loafers", dress: "Dress Shoes", boots: "Boots", heels: "Heels", flats: "Flats", sandals: "Sandals", slippers: "Slippers", barefoot: "Barefoot" });
  const EXTRAS = (C.EXTRAS = { chain: "Gold Chain", pearls: "Pearls", necklace: "Necklace", scarf: "Scarf", shoulder: "Shoulder Bag", backpack: "Backpack", clutch: "Clutch", watch: "Watch", headphones: "Headphones", lei: "Flower Garland", belt: "Belt", pin: "Lapel Flower", towel: "Towel", tag: "Work Badge" });

  /* ---- drawing ---- */
  const L = 'stroke="#2a1a14" stroke-width="1.1" stroke-linejoin="round" stroke-linecap="round"';
  const thin = 'fill="none" stroke="#1b1210" stroke-width=".7" stroke-linecap="round" opacity=".45"';
  const dim = (hex, k) => `#${[1, 3, 5].map((i) => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, "0")).join("")}`;
  const light = (hex) => parseInt(hex.slice(1, 3), 16) + parseInt(hex.slice(3, 5), 16) + parseInt(hex.slice(5, 7), 16) > 560;
  const PAT = {
    stripe: (a) => ["9", "8", `<path d="M0 2h9" stroke="${a}" stroke-width="3"/>`], pin: (a) => ["6", "6", `<path d="M3 0v6" stroke="${a}" stroke-width=".7"/>`], dots: (a) => ["8", "8", `<circle cx="2" cy="2" r="1.4" fill="${a}"/><circle cx="6" cy="6" r="1.4" fill="${a}"/>`],
    plaid: (a) => ["12", "12", `<path d="M0 3h12M0 9h12" stroke="#0005" stroke-width="2.4"/><path d="M3 0v12M9 0v12" stroke="${a}" stroke-width="1.6" opacity=".7"/>`], flower: (a) => ["15", "15", `<g fill="${a}"><circle cx="4" cy="2.4" r="1.7"/><circle cx="4" cy="5.6" r="1.7"/><circle cx="2.4" cy="4" r="1.7"/><circle cx="5.600" cy="4" r="1.7"/></g><circle cx="4" cy="4" r="1.1" fill="#f2c744"/><circle cx="11.5" cy="11.5" r="1.8" fill="${a}"/>`],
    leaf: (a) => ["17", "17", `<path d="M2 9q4-8 9-6q-1 7-9 6zM9 16q1-6 6-6q0 6-6 6z" fill="${a}"/>`], star: (a) => ["14", "14", `<path d="M5 1l1.200 2.700 2.900.3-2.200 1.900.7 2.900L5 7.300 2.400 8.800l.7-2.900L.9 4l2.900-.3z" fill="${a}"/>`], sequin: () => ["5", "5", '<circle cx="1.5" cy="1.500" r="1.300" fill="#fff" opacity=".75"/><circle cx="4" cy="3.800" r="1" fill="#000" opacity=".25"/><circle cx="3.800" cy=".9" r=".7" fill="#ffe9a8"/>'],
    camo: () => ["22", "20", '<path d="M1 4q6-5 9 0t8 1q-2 6-9 4T1 4z" fill="#0005"/><path d="M8 14q5-4 11 0q-4 6-11 0z" fill="#fff3"/>'], heart: (a) => ["13", "13", `<path d="M4 7Q0 3 2.200 1.600T4 2.900Q5 .400 6.500 2T4 7z" fill="${a}"/>`], leopard: () => ["13", "12", '<path d="M2 3q2-3 4 0q0 3-3 2zM8 9q2-3 4-1q0 3-3 2z" fill="#0000" stroke="#2a1a10" stroke-width="1.4"/><circle cx="10" cy="3" r="1" fill="#2a1a10"/>'],
  };

  C.draw = (o, w) => {
    const { skin, id, g, age, h } = o, defs = [];
    const woman = g === "f" && age >= 13;
    let pn = 0;
    /* a filled shape with light from the left, an optional pattern and shine */
    const cloth = (d, color, pat, shine) => {
      let s = `<path d="${d}" fill="${color}" ${L}/>`;
      if (pat && PAT[pat]) { const [pw, ph, art] = PAT[pat](light(color) ? "#c8506e" : "#ffffffcc"), k = `p${id}_${++pn}`; defs.push(`<pattern id="${k}" width="${pw}" height="${ph}" patternUnits="userSpaceOnUse">${art}</pattern>`); s += `<path d="${d}" fill="url(#${k})"/>`; }
      if (shine) s += `<path d="${d}" fill="url(#s${id})"/><path d="${d}" fill="#fff" opacity=".13"/>`;
      return `${s}<path d="${d}" fill="url(#s${id})"/>`;
    };
    const both = (f) => ["l", "r"].map((side) => f(side, side === "l" ? "" : ' transform="matrix(-1 0 0 1 100 0)"')).join("");
    const T = TOPS[w.top && w.top.type] || TOPS.tee, D = w.dress && DRESSES[w.dress.type], B = LOWS[w.bottom && w.bottom.type] || LOWS.jeans;
    const tc = D ? w.dress.color : (w.top && w.top.color) || COLORS.blue, tp = D ? w.dress.pat ?? D.pat : (w.top && w.top.pat) ?? T.pat, bc = (w.bottom && w.bottom.color) || COLORS.denim, bp = (w.bottom && w.bottom.pat) ?? B.pat;
    const cut = D ? "bare" : B.cut || "long", sc = (w.shoes && w.shoes.color) || "#3a3f4a", st = (w.shoes && w.shoes.type) || "sneakers", extra = w.extra || [], sl = (D ? D.sl : T.sl) || "none", neck = (D ? D.neck : T.neck) || "crew";
    const inner = T.d === "tie" || T.d === "bow" || T.open === "vest" ? COLORS.white : ["#f3f1ea", "#2f3540", "#d9dde6"][h % 3];

    /* legs and shoes */
    const legD = "M33.5 118h16l-.8 34 .3 31h-12.500l-1.5-31z", slim = "M35.5 118h13.500l-1 34 .2 31h-9.700l-1.6-31z";
    const foot = { sneakers: `<path d="M36 181h12.500l1 6.500q0 3.5-4 3.500H31q-4.5 0-4-3.500q1-4 9-6.500z" fill="${sc}" ${L}/><path d="M27.200 188.400h22" stroke="#fff" stroke-width="2"/><path d="M36.500 183.500l4 1.600M35 185.500l4 1.500" stroke="#0007" stroke-width=".8"/>`, hightops: `<path d="M37 172h11.500l1 15.500q0 3.500-4 3.500H31q-4.500 0-4-3.500q1-3 9-5z" fill="${sc}" ${L}/><path d="M27.200 188.400h22" stroke="#fff" stroke-width="2.4"/><circle cx="42.500" cy="177" r="2" fill="#fff"/>`, dress: `<path d="M37 180h11.500l.6 8q0 2.800-3.600 2.800H28q-3.400 0-2.600-2.600q2-3.500 11.600-8.200z" fill="${sc}" ${L}/><path d="M29 186q4-3 7-4" stroke="#fff" stroke-width="1" opacity=".6" fill="none"/>`, boots: `<path d="M35.500 160h13.500l.8 28q0 3-4 3H30q-4 0-3.500-3q1-4 9.500-6z" fill="${sc}" ${L}/><path d="M36 165h13M27 188.500h22.500" stroke="#0006" stroke-width="1.4"/>`, heels: `<path d="M38 183q5 3 9.500 0l1.200 1.500-.4 6.500h-1.500l-.6-4.500q-5 4.200-14.500 4.500q-3.500-.3-1.700-2.700q5-1.300 8-5.300z" fill="${sc}" ${L}/>`, flats: `<path d="M37 184q5 3.500 11 0l.5 4.500q0 2.500-3.500 2.500H31q-3.500 0-2.500-2.500q3-1.500 8.500-4.500z" fill="${sc}" ${L}/>`, sandals: `<path d="M37 182h10.500l.5 6H30q3-4 7-6z" fill="${skin}" ${L}/><path d="M28 189h21v2.200H28z" fill="${sc}" ${L}/><path d="M34 185l8 3M41 183l-5 6" stroke="${sc}" stroke-width="2"/>`, slippers: `<path d="M34 183q8-2 14 1l1 4.500q0 2.500-3 2.500H31q-4 0-3-3q1-3 6-5z" fill="${sc}" ${L}/><circle cx="34" cy="185.500" r="2.400" fill="#fff"/>`, barefoot: `<path d="M38 181h9.500l.8 7.500q0 2-3 2H32q-3.500 0-2.500-2.200q3-2.300 8.500-7.300z" fill="${skin}" ${L}/>` };
    foot.loafers = foot.dress.replace("M29 186q4-3 7-4", "M35 184q4 3 9 1");
    const bareLeg = `${cloth("M37 116h11l-.8 42 .2 25h-8l-.8-25z", skin)}<path d="M39 158q3 2.500 6.500 0" ${thin}/>`;
    const deco = { jeans: '<path d="M35.500 122q4 6 11 6" stroke="#fff" stroke-width=".7" opacity=".5" fill="none" stroke-dasharray="1.4 1"/><path d="M36 180h12.500" stroke="#fff" stroke-width=".9" opacity=".5" stroke-dasharray="1.600 1"/>', crease: '<path d="M42 121v60" stroke="#0004" stroke-width=".9"/>', cargo: '<path d="M34.500 145h8v12h-7.500z" fill="#0003"/><path d="M34.500 149h8" stroke="#0005" stroke-width=".8"/>', sweats: '<path d="M37 178h12v5H37z" fill="#0003"/><path d="M46 119v6" stroke="#fff" stroke-width="1"/>', side: '<path d="M35.600 120l1.600 62" stroke="#fff" stroke-width="2.200"/>', shine: '<path d="M39 122l1.500 58" stroke="#fff" stroke-width="2.200" opacity=".3"/>', ripped: `<path d="M37 150h9l-1 5h-7z" fill="${skin}"/><path d="M36.500 152h10M37 164h7" stroke="#fff" stroke-width=".9"/>` };
    const legs = both((side, m) => `<g class="leg-${side}"><g${m}>${cut === "long" ? `${cloth(B.d === "slim" ? slim : legD, bc, bp)}${deco[B.d] || '<path d="M35.500 122q4 6 11 6M37 153q5 2 10 0" ' + thin + "/>"}` : `${bareLeg}${cut === "shorts" ? `${cloth("M32.500 116h17.300l-.6 30H33z", bc, bp)}${B.d === "side" ? '<path d="M34 118l.4 27" stroke="#fff" stroke-width="2"/>' : `<path d="M33 142.500h16" ${thin}/>`}` : ""}`}${foot[st] || foot.sneakers}</g></g>`);
    const skirts = D ? "" : cut === "mini" ? cloth("M32 114q18 5 36 0l4 25q-22 6-44 0z", bc, bp) : cut === "skirt" ? `${cloth("M32 114q18 5 36 0l7 40q-25 7-50 0z", bc, bp)}${B.d === "pleats" ? '<path d="M38 120l-6 34M44 122l-3 35M50 122v35M56 122l3 35M62 120l6 34" stroke="#0003" stroke-width="1.200" fill="none"/>' : `<path d="M41 122l-4 30M59 122l4 30" ${thin}/>`}` : cut === "maxi" ? `${cloth("M32 114q18 5 36 0l10 68q-28 8-56 0z", bc, bp)}<path d="M41 122l-6 60M50 123v62M59 122l6 60" ${thin}/>` : "";

    /* arms */
    const hand = `<path d="M24.5 122.5q4.4 1.600 4 6.200q-.8 3.800-4.500 2z" fill="${skin}" ${L}/><path d="M17.500 121l8.500 1.800q1.800 5-.2 9.500q-1 3.600-3.600 3.400q-5.600-.6-6.500-6.500q-.3-4 1.800-8.200z" fill="${skin}" ${L}/><path d="M19.500 129.500l-.4 4.500M22.400 130.300l-.2 4.600" fill="none" stroke="#2a1a14" stroke-width=".8" stroke-linecap="round" opacity=".75"/>`;
    const coatC = T.open ? tc : null, armC = T.open === "varsity" ? COLORS.cream : T.open === "vest" ? inner : T.d === "hiviz" ? COLORS.navy : tc;
    const arms = both((side, m) => `<g class="arm-${side}"><g${m}>${hand}${sl === "long" ? `${cloth("M35 66q-8 1-10 10l-8.600 43q4.600 3.600 10 2.200L36 88z", armC, T.open && !D ? "" : tp, D ? D.shine : T.shine)}${!D && T.d === "puffer" ? '<path d="M24 82q6 4 11 2M22 94q6 4 11 2M20 106q5 3 9 2" stroke="#0004" stroke-width="1.400" fill="none"/>' : `<path d="M23 92q4 3 8 2M21 104q4 2 8 1" ${thin}/>`}<path d="M16.600 117.500l10.200 2.400" stroke="#1b1210" stroke-width="1.300" opacity=".4"/>` : `${cloth(sl === "short" ? "M27 82l-9.600 38 9 2.200L36 88z" : "M35 67q-6 2-8 9l-9.600 44 9 2.200L37 86z", skin)}${sl === "short" ? cloth("M36 65.500q-9 .5-11.400 10L21.500 90q6 4 13 3l3-10z", tc, tp) : ""}`}${extra.includes("watch") && side === "l" ? '<path d="M17.500 117l9.500 2.200-.6 3.200-9.700-2.400z" fill="#d9ac3a" ' + L + "/>" : ""}</g></g>`);

    /* torso */
    const bodyF = "M36 65q14 5 28 0q5 1 6 6l-3.500 22q-1.500 6-.5 12l2 18q-18 5-36 0l2-18q1-6-.5-12L30 71q1-5 6-6z", bodyM = "M35 65q15 5 30 0q6 1 7 7l-3 24 .6 27q-19.600 5-39.200 0L31 96l-3-24q1-6 7-7z", body = woman ? bodyF : bodyM;
    const neckline = { crew: `<path d="M43 66q7 7 14 0" fill="${skin}" stroke="#1b1210" stroke-width="1" stroke-opacity=".5"/>`, v: `<path d="M41.500 65.500L50 80l8.500-14.500q-8.500 4-17 0z" fill="${skin}" ${L}/>`, strap: `<path d="M35 64.500q3 13 8 14q7 3 14 0q5-1 8-14l-4-.7q-11 4-22 0z" fill="${skin}"/><path d="M38.500 65l2.500 13.500M61.500 65l-2.500 13.500" stroke="${tc}" stroke-width="2.600"/><path d="M41 78q9 4.500 18 0" fill="none" ${L}/>`, off: `<path d="M34 64.500l-3.500 9.500q19.500 9 39 0L66 64.500q-16 5-32 0z" fill="${skin}"/><path d="M30.500 74q19.500 9 39 0" fill="none" ${L}/>`, high: `<path d="M42.500 58h15v8.500q-7.500 4-15 0z" fill="${tc}" ${L}/><path d="M42.500 62q7.500 3 15 0" ${thin}/>`, collar: `<path d="M41 64l9 11-7 6-5-13zM59 64l-9 11 7 6 5-13z" fill="${D || !light(tc) ? dim(tc, 1.25) : "#fff"}" ${L}/>` };
    const neckArt = `<path d="M43.500 54h13v11q-6.500 6-13 0z" fill="${skin}" ${L}/><path d="M43.500 58q6.500 7 13 0v4q-6.500 7-13 0z" fill="#000" opacity=".18"/>`;
    const coat = (len, lapel) => { const f = (s) => (s ? `M64 64.500q8 1 8 8l-3 24 1 ${len}q-7 2.500-13.500 2.500L58 90z` : `M36 64.500q-8 1-8 8l3 24-1 ${len}q7 2.500 13.500 2.500L42 90z`); return `${cloth(f(0), tc, tp)}${cloth(f(1), tc, tp)}${lapel}`; };
    const FRONT = { polo: '<path d="M50 75v12" ' + thin + '/><circle cx="50" cy="80" r=".9"/><circle cx="50" cy="85" r=".9"/>', buttons: '<path d="M50 76v47" ' + thin + "/>" + [84, 94, 104, 114].map((y) => `<circle cx="50" cy="${y}" r="1.100" fill="#fff" stroke="#1b1210" stroke-width=".4"/>`).join(""), knit: '<path d="M31 119h38" stroke="#000" stroke-width="4" opacity=".18"/><path d="M33 90l4-4 4 4 4-4 5 4 4-4 5 4 4-4 4 4" fill="none" stroke="#fff" stroke-width="1.800" opacity=".5"/>', hood: '<path d="M35 66q15 16 30 0q-2 12-15 13T35 66z" fill="#000" opacity=".22"/><path d="M45 76v13M55 76v11" stroke="#fff" stroke-width="1.300" stroke-linecap="round"/><path d="M38 104h24l3 14H35z" fill="#000" opacity=".12"/>', track: '<path d="M50 66v56" stroke="#fff" stroke-width="1.200"/><path d="M31 80l19 7 19-7" fill="none" stroke="#fff" stroke-width="2.200"/>', number: `<text x="50" y="106" text-anchor="middle" font-family="sans-serif" font-weight="900" font-size="22" fill="${light(tc) ? "#26272d" : "#fff"}">${(h % 98) + 1}</text>`, puffer: '<path d="M50 66v57M29 80q21 6 42 0M30 94q20 6 40 0M31 108q19 6 38 0" stroke="#0004" stroke-width="1.500" fill="none"/>', ruffle: '<path d="M50 79q5 5 0 9t0 9q5 5 0 9" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>', pocket: '<path d="M55 84h9v10h-9z" ' + thin + "/>", double: [80, 92, 104].map((y) => `<circle cx="44" cy="${y}" r="1.400" fill="#26272d"/><circle cx="56" cy="${y}" r="1.400" fill="#26272d"/>`).join(""), hiviz: '<path d="M36 65l-6 8 2 50h12l-2-46zM64 65l6 8-2 50H56l2-46z" fill="#f0e22a" ' + L + '/><path d="M31.500 98h12M56.500 98h12M31.500 110h12M56.500 110h12" stroke="#e9eef5" stroke-width="3.500"/>' };
    const lapel = `<path d="M37 65l5.500 22 7-9L42 65zM63 65l-5.500 22-7-9L58 65z" fill="${T.type === "tux" || T.d === "bow" ? "#111" : dim(tc, 0.82)}" ${L}/>`;
    const OPEN = { blazer: () => coat(27, lapel) + `<circle cx="45.500" cy="106" r="1.300" fill="#111"/>`, cardigan: () => coat(29, `<path d="M42 90l1 34M58 90l-1 34" stroke="#0003" stroke-width="2"/>`), hood: () => coat(27, `<path d="M35 66q15 14 30 0l-5 10q-10 5-20 0z" fill="${dim(tc, 0.8)}" ${L}/>`), varsity: () => coat(25, `<path d="M31 119h12M57 119h12" stroke="${COLORS.cream}" stroke-width="4"/><text x="36" y="92" text-anchor="middle" font-family="serif" font-weight="900" font-size="11" fill="${COLORS.cream}">B</text>`), denim: () => coat(25, '<path d="M32 84h9v7h-9zM59 84h9v7h-9z" fill="none" stroke="#ffe0a0" stroke-width=".9"/><path d="M37 65l5 14 1.500-5zM63 65l-5 14-1.500-5z" fill="#fff5"/>'), leather: () => coat(24, `<path d="M36 65l3 18 7-8zM64 65l-3 18-7-8z" fill="${dim(tc, 0.7)}" ${L}/><path d="M34 100l6 8M34 72q-2 14 1 24" stroke="#fff" stroke-width="1" opacity=".5" fill="none"/>`), bomber: () => coat(24, `<path d="M31 118h13M56 118h13" stroke="#0005" stroke-width="5"/><path d="M36 64l6 6 2-4zM64 64l-6 6-2-4z" fill="#0005"/>`), coat: () => coat(58, lapel) + '<path d="M33 128h9M58 128h9" stroke="#0004" stroke-width="1.200"/>', vest: () => `${cloth("M37 65l-6 8 1.500 48 10 3 7.500-5 7.500 5 10-3 1.500-48-6-8-13 24z", tc, tp)}<circle cx="50" cy="96" r="1.100"/><circle cx="50" cy="104" r="1.100"/><circle cx="50" cy="112" r="1.100"/>`, robe: () => `${cloth("M36 64.500q-8 1-8 8l2 50-5 40q25 8 50 0l-5-40 2-50q0-7-8-8L50 92z", tc, tp)}<path d="M50 92l-4 72" ${thin}/><path d="M29 112q21 6 42 0v5q-21 6-42 0z" fill="${dim(tc, 0.75)}" ${L}/>` };
    const tie = T.d === "tie" ? `<path d="M47.500 73h5l-1 5 3 22-4.500 6-4.500-6 3-22z" fill="${COLORS[["burgundy", "navy", "teal", "gold", "purple"][h % 5]]}" ${L}/>` : T.d === "bow" ? '<path d="M43 71l7 3 7-3v7l-7-3-7 3z" fill="#111" ' + L + "/>" : "";
    let torso;
    if (D && D.swim) torso = `${cloth(woman ? "M37 65q13 6 26 0q6 2 6 7l-4 22q-1 6 1 11l2 15q-9 8-14 14h-8q-5-6-14-14l2-15q2-5 1-11l-4-22q0-5 6-7z" : body, tc, tp)}${neckline.strap}`;
    else if (D) {
      const e = D.len, k = D.wide ? 12 + D.wide * 7 : D.tight ? 1 : 10, x1 = 35 - k, x2 = 65 + k;
      torso = `${cloth(`M37 65q13 6 26 0q6 2 6 7l-4 22q-1 6 1 11L${x2} ${e}q-${(x2 - x1) / 2} 8-${x2 - x1} 0L34 105q2-5 1-11l-4-22q0-5 6-7z`, tc, tp, D.shine)}<path d="M35 101q15 4 30 0" stroke="${dim(tc, 0.65)}" stroke-width="2.800" fill="none"/>${D.tight ? "" : `<path d="M42 110l-${k * 0.7} ${e - 114}M50 111v${e - 112}M58 110l${k * 0.7} ${e - 114}" ${thin}/>`}${D.neck === "collar" ? FRONT.buttons : ""}${neckline[neck]}`;
    } else {
      const base = T.type === "bare" || (w.top && w.top.type === "bare") ? `${cloth(body, skin)}<path d="M40 84q5 4 9 0M51 84q5 4 9 0M50 94v18" ${thin}/>` : T.crop ? `${cloth(body, skin)}<circle cx="50" cy="112" r=".9" opacity=".5"/>${cloth("M36 65q14 5 28 0q5 1 6 6l-3.500 22q-1 4-.8 8q-15.700 4-31.400 0q.2-4-.8-8L30 71q1-5 6-6z", tc, tp)}${neckline.crew}` : T.open ? `${cloth(body, inner)}${neckline[tie ? "collar" : "crew"]}${tie}${OPEN[T.open]()}` : `${cloth(body, T.d === "hiviz" ? COLORS.navy : tc, tp, T.shine)}${T.d === "hood" || T.d === "puffer" ? "" : neckline[neck]}${T.d === "puffer" ? neckline.high : ""}${FRONT[T.d] || ""}`;
      const hips = cut === "bare" || skirts ? "" : `<path d="M31.500 114h37l1 12q-9 3-17 2l-2.500 6-2.500-6q-8 1-17-2z" fill="${bc}"/>`;
      const tuck = !T.open && ["shirt", "satin", "blouse", "turtle"].includes(w.top && w.top.type);
      torso = T.open === "coat" || T.open === "robe" ? `${hips}${skirts}${base}` : tuck && skirts ? `${base}${skirts}` : `${hips}${skirts}${base}`;
      if ((extra.includes("belt") || (tuck && !skirts)) && !T.open) torso += '<path d="M31 119.500h38v4.500H31z" fill="#3a2a20" ' + L + '/><path d="M47 119h6v5.500h-6z" fill="#e2bd58" ' + L + "/>";
    }
    const ex = { chain: '<path d="M42 67q8 17 16 0" fill="none" stroke="#e2b93c" stroke-width="2.200"/><circle cx="50" cy="76.500" r="2.400" fill="#e2b93c"/>', pearls: Array.from({ length: 9 }, (_, i) => { const t = i / 8; return `<circle cx="${42 + 16 * t}" cy="${66 + 24 * t * (1 - t)}" r="1.500" fill="#fff" stroke="#b9b2a6" stroke-width=".4"/>`; }).join(""), necklace: '<path d="M43 66q7 14 14 0" fill="none" stroke="#c3cad6" stroke-width="1.100"/><path d="M50 73l2 3-2 3-2-3z" fill="#e0357f"/>', scarf: `<path d="M41 60q9 7 18 0l2 7q-11 7-22 0z" fill="#cf4040" ${L}/><path d="M53 67l7 26-7 1-5-25z" fill="#cf4040" ${L}/><path d="M54 88l6-1" stroke="#fff" stroke-width="1.500"/>`, shoulder: `<path d="M38 66l28 46" stroke="#5a3a26" stroke-width="2.200" fill="none"/>${cloth("M58 108h19l1.500 17H57z", COLORS.brown)}<path d="M58 113h19" stroke="#0004"/>`, backpack: '<path d="M36 66q-3 16 0 30M64 66q3 16 0 30" stroke="#2f4166" stroke-width="4.500" fill="none"/>', clutch: `<path d="M69 126h15v10H69z" fill="#d9ac3a" ${L}/><circle cx="76.500" cy="128" r="1.300" fill="#fff"/>`, headphones: '<path d="M40 66q10 9 20 0" stroke="#26272d" stroke-width="3" fill="none"/><circle cx="40" cy="67" r="3.600" fill="#cf4040"/><circle cx="60" cy="67" r="3.600" fill="#cf4040"/>', lei: Array.from({ length: 11 }, (_, i) => { const t = i / 10; return `<circle cx="${38 + 24 * t}" cy="${66 + 78 * t * (1 - t)}" r="2.700" fill="${["#ee86ae", "#fff", "#f2c744"][i % 3]}"/>`; }).join(""), pin: '<circle cx="38.500" cy="82" r="3" fill="#cf4040" stroke="#7c2338" stroke-width=".7"/><path d="M38.500 85v5" stroke="#3f9a5f" stroke-width="1.300"/>', towel: `<path d="M36 64l8-1 2 40-9 1zM64 64l-8-1-2 34 9 1z" fill="#fff" ${L}/><path d="M37 98h9M54 92h9" stroke="#3f7fcf" stroke-width="2"/>`, tag: '<path d="M44 66l5 24M56 66l-5 24" stroke="#3f7fcf" stroke-width="1.300"/><rect x="45" y="89" width="10" height="12" rx="1.500" fill="#fff" stroke="#2a1a14" stroke-width=".8"/><circle cx="50" cy="94" r="2" fill="#c4a072"/>' };
    return `<defs>${defs.join("")}</defs><ellipse cx="50" cy="191" rx="30" ry="6" fill="#000" opacity=".18"/>${extra.includes("backpack") ? cloth("M27 70q23-9 46 0l3 42q-26 8-52 0z", COLORS.dark) : ""}${legs}<g class="torso">${neckArt}${torso}${extra.map((k) => ex[k] || "").join("")}</g>${arms}`;
  };

  /* ---- who wears what, where: [top or dress:x, bottom, shoes, extras, colors] ---- */
  const neutral = "black white grey navy charcoal cream tan olive", bright = "red blue teal green yellow orange purple pink sky", deep = "black navy burgundy charcoal", neon = "hot purple lime black silver gold", soft = "sky lilac cream pink grey";
  const W = {
    street: { m: [["tee", "jeans", "sneakers"], ["hoodie", "jeans", "hightops"], ["zip", "sweats", "sneakers", "headphones"], ["flannel", "jeans", "boots"], ["denim", "chinos", "sneakers"], ["polo", "chinos", "loafers"], ["varsity", "ripped", "hightops"], ["bomber", "cargo", "sneakers", "chain"], ["sweater", "slacks", "loafers"], ["shortshirt", "shorts", "sneakers", "watch"], ["leather", "ripped", "boots"], ["longtee", "cargo", "hightops", "backpack"], ["jersey", "sport", "sneakers"], ["cardigan", "chinos", "loafers"]],
      f: [["tee", "jeans", "sneakers"], ["hoodie", "leggings", "sneakers"], ["dress:sun", "", "sandals"], ["dress:day", "", "flats", "shoulder"], ["blouse", "jeans", "flats", "necklace"], ["denim", "skirt", "sneakers"], ["sweater", "pleated", "boots"], ["cardigan", "jeans", "flats"], ["crop", "cargo", "hightops"], ["leather", "ripped", "boots"], ["dress:shirtdress", "", "sandals", "shoulder"], ["turtle", "skirt", "boots", "necklace"], ["longtee", "maxi", "sandals"], ["zip", "sweats", "sneakers", "headphones"], ["dress:sweaterdress", "", "boots"], ["varsity", "leggings", "hightops"]], c: `${neutral} ${bright}` },
    club: { m: [["satin", "leatherpants", "dress", "chain"], ["mesh", "slacks", "boots", "chain"], ["leather", "ripped", "boots", "chain"], ["shirt", "slacks", "dress", "watch"], ["blazer", "ripped", "hightops"], ["tee", "leatherpants", "hightops", "chain"], ["bomber", "ripped", "hightops", "chain"], ["turtle", "slacks", "dress", "chain"]], f: [["dress:party", "", "heels", "clutch"], ["dress:cocktail", "", "heels", "necklace"], ["dress:bodycon", "", "heels", "clutch"], ["sequin", "leatherpants", "heels"], ["crop", "mini", "boots", "necklace"], ["halter", "ripped", "heels", "chain"], ["off", "mini", "heels", "clutch"], ["dress:slip", "", "heels", "necklace"], ["leather", "mini", "boots"]], c: neon },
    rave: { m: [["tank", "cargo", "boots", "chain"], ["mesh", "ripped", "boots"], ["leather", "leatherpants", "boots", "chain"], ["hoodie", "cargo", "hightops"], ["tee", "ripped", "boots", "chain"]], f: [["crop", "cargo", "boots", "chain"], ["halter", "leatherpants", "boots"], ["tank", "ripped", "boots", "chain"], ["leather", "mini", "boots"], ["sequin", "cargo", "hightops"]], c: "black charcoal lime hot purple silver" },
    formal: { m: [["tux", "slacks", "dress"], ["suit", "slacks", "dress", "pin"], ["suit", "slacks", "dress", "watch"], ["tux", "slacks", "dress", "pin"]], f: [["dress:gown", "", "heels", "pearls"], ["dress:ball", "", "heels", "necklace"], ["dress:velvet", "", "heels", "pearls"], ["dress:slip", "", "heels", "clutch"], ["dress:gown", "", "heels", "clutch"]], c: `${deep} teal purple gold red` },
    smart: { m: [["blazer", "slacks", "loafers"], ["shirt", "slacks", "dress", "watch"], ["turtle", "slacks", "loafers"], ["vest", "slacks", "dress"], ["sweater", "chinos", "loafers"], ["satin", "slacks", "dress"]], f: [["dress:cocktail", "", "heels", "necklace"], ["dress:wrap", "", "heels"], ["blouse", "slacks", "heels", "pearls"], ["satin", "skirt", "heels"], ["dress:slip", "", "heels", "clutch"], ["dress:velvet", "", "heels"]], c: `${deep} teal cream red pink` },
    beach: { m: [["bare", "trunks", "sandals"], ["hawaii", "shorts", "sandals"], ["tank", "trunks", "barefoot"], ["hawaii", "trunks", "sandals", "lei"], ["bare", "trunks", "barefoot", "towel"]], f: [["dress:swim", "", "barefoot"], ["dress:sun", "", "sandals"], ["dress:swim", "", "sandals", "lei"], ["tank", "jorts", "sandals"], ["dress:maxi", "", "sandals"]], c: "sky yellow orange pink teal white red" },
    gym: { m: [["tank", "sport", "sneakers"], ["tee", "sport", "sneakers", "headphones"], ["track", "track", "sneakers"], ["jersey", "sport", "sneakers"], ["hoodie", "sweats", "sneakers", "towel"]], f: [["tank", "leggings", "sneakers"], ["tee", "leggings", "sneakers", "headphones"], ["track", "leggings", "sneakers"], ["tank", "sport", "sneakers", "towel"], ["crop", "leggings", "sneakers"]], c: "black grey red blue lime hot white" },
    sleep: { m: [["pajama", "pajama", "slippers"], ["tee", "pajama", "slippers"], ["longtee", "sweats", "barefoot"]], f: [["pajama", "pajama", "slippers"], ["tee", "pajama", "slippers"], ["longtee", "pajama", "barefoot"]], c: soft },
    work: { m: [["suit", "slacks", "dress"], ["shirt", "slacks", "dress", "tag"], ["polo", "chinos", "loafers", "tag"], ["vest", "slacks", "dress"], ["sweater", "chinos", "loafers"], ["blazer", "chinos", "loafers"]], f: [["blazer", "skirt", "heels"], ["blouse", "slacks", "flats", "tag"], ["dress:wrap", "", "heels"], ["cardigan", "slacks", "flats", "tag"], ["dress:shirtdress", "", "flats"], ["shirt", "skirt", "heels", "pearls"]], c: "navy charcoal grey white sky cream burgundy teal" },
    school: { m: [["school", "slacks", "dress", "backpack"], ["polo", "chinos", "sneakers", "backpack"], ["sweater", "slacks", "sneakers"]], f: [["school", "pleated", "flats", "backpack"], ["cardigan", "pleated", "flats"], ["polo", "skirt", "sneakers", "backpack"]], c: "navy burgundy green charcoal" },
    winter: { m: [["puffer", "jeans", "boots", "scarf"], ["coat", "slacks", "boots", "scarf"], ["sweater", "jeans", "boots", "scarf"]], f: [["puffer", "leggings", "boots", "scarf"], ["coat", "jeans", "boots", "scarf"], ["dress:sweaterdress", "", "boots", "scarf"], ["sweater", "skirt", "boots", "scarf"]], c: "red navy cream teal charcoal burgundy" },
    casual: { m: [["tee", "jeans", "sneakers"], ["shortshirt", "chinos", "sneakers"], ["hoodie", "jeans", "hightops"], ["flannel", "jeans", "boots"]], f: [["tee", "jeans", "sneakers"], ["crop", "jeans", "hightops"], ["dress:sun", "", "sneakers"], ["denim", "skirt", "sneakers"]], c: `${neutral} ${bright}` },
    old: { m: [["vest", "slacks", "boots"], ["coat", "slacks", "boots", "scarf"], ["shirt", "slacks", "boots", "belt"]], f: [["dress:old", "", "boots"], ["blouse", "maxi", "boots"], ["dress:old", "", "boots", "scarf"]], c: "brown burgundy navy olive charcoal cream" },
    clinic: { m: [["scrubs", "chinos", "sneakers", "tag"]], f: [["scrubs", "chinos", "sneakers", "tag"]], c: "teal sky green" },
    kitchen: { m: [["chef", "slacks", "dress"]], f: [["chef", "slacks", "flats"]], c: "white" },
    site: { m: [["work", "cargo", "boots"]], f: [["work", "cargo", "boots"]], c: "navy olive tan" },
  };
  W.sparkle = { m: [["mesh", "slacks", "dress", "chain"], ["satin", "leatherpants", "boots", "chain"]], f: [["dress:party", "", "heels", "clutch"], ["sequin", "mini", "heels", "necklace"]], c: "hot gold purple silver" };
  W.leather = { m: [["leather", "ripped", "boots", "chain"], ["tee", "leatherpants", "boots", "chain"]], f: [["leather", "leatherpants", "boots"], ["halter", "leatherpants", "heels", "chain"]], c: "black" };
  W.cozy = { m: [["sweater", "sweats", "slippers"], ["hoodie", "sweats", "slippers"]], f: [["sweater", "leggings", "slippers"], ["cardigan", "leggings", "slippers"]], c: soft };
  C.SETTINGS = Object.keys(W);
  const BYBG = { club: "club", vip: "club", stage: "club", karaoke: "casual", rooftop: "smart", underground: "rave", gala: "formal", opera: "formal", paris: "smart", restaurant: "smart", "love-suite": "smart", church: "formal", "love-yacht": "smart", "love-beachhouse": "beach", "love-island": "beach", rink: "winter", "love-cabin": "winter", office: "work", "love-office": "work", classroom: "school", school: "school", jet: "smart", penthouse: "smart", boutique: "smart", cemetery: "formal", hall: "school" };
  C.forScene = (bg) => BYBG[bg] || "street";
  const hash = (s) => [...String(s)].reduce((n, c) => (Math.imul(n, 31) + c.charCodeAt(0)) >>> 0, 11);
  const okFor = (it, g, age) => it && !(it.adult && age < 18) && (!it.for || it.for === g);
  C.pick = (setting, g, seed, age = 30) => {
    const old = typeof isOldEra === "function" && isOldEra() && setting !== "sleep";
    let set = W[old ? "old" : setting] || W.street;
    /* children go to the beach in a surf shirt */
    if (age < 18 && setting === "beach") return { top: { type: "rash", color: COLORS.sky }, bottom: { type: "trunks", color: COLORS.orange }, shoes: { type: "sandals", color: COLORS.brown }, extra: [] };
    const s = hash(`${seed}|${setting}`), sex = g === "f" ? "f" : "m";
    const fits = set[sex].filter(([t, l]) => { const d = /^dress:/.test(t); return okFor(d ? DRESSES[t.slice(6)] : TOPS[t], sex, age) && (!l || okFor(LOWS[l], sex, age)); });
    const [t, l, shoes, ...more] = fits[s % fits.length] || ["tee", "jeans", "sneakers"], pal = set.c.split(" "), c1 = COLORS[pal[(s >>> 5) % pal.length]], c2 = COLORS[["dark", "black", "tan", "charcoal", "denim", "olive", "cream"][(s >>> 9) % 7]];
    const pats = ["", "", "", "", "stripe", "dots", "stripe", "star", "flower"], plain = ["leather", "suit", "tux", "blazer", "puffer", "coat", "vest", "scrubs", "chef", "work", "school", "jersey", "bare"];
    const out = { shoes: { type: shoes, color: COLORS[{ dress: "black", loafers: "brown", boots: "brown", heels: "black", sandals: "brown", flats: "black", slippers: "pink" }[shoes] || ["white", "black", "red", "blue", "grey"][(s >>> 13) % 5]] }, extra: more };
    if (/^dress:/.test(t)) { const type = t.slice(6); out.dress = { type, color: c1 }; if (DRESSES[type].pat == null && !["gown", "ball", "velvet", "slip", "bodycon", "swim"].includes(type)) out.dress.pat = pats[(s >>> 17) % pats.length]; }
    else {
      out.top = { type: t, color: t === "tux" ? COLORS.black : t === "leather" ? COLORS[["black", "brown", "burgundy"][(s >>> 5) % 3]] : t === "denim" ? COLORS.denim : c1 };
      if (TOPS[t].pat == null && !plain.includes(t)) out.top.pat = pats[(s >>> 17) % pats.length];
      const low = { jeans: ["denim", "dark", "black", "sky"], ripped: ["denim", "black", "sky"], jorts: ["denim", "sky"], leatherpants: ["black", "burgundy"], leggings: ["black", "charcoal", "purple"], sport: ["black", "blue", "red"], trunks: ["blue", "red", "teal", "orange"], track: ["black", "navy"] }[l];
      out.bottom = { type: l, color: t === "suit" || t === "tux" || (t === "pajama" && l === "pajama") ? out.top.color : low ? COLORS[low[(s >>> 9) % low.length]] : c2 };
      if (l === "pleated" && s % 2) out.bottom.pat = "plaid";
    }
    return out;
  };

  /* ---- your own closet: one outfit for each kind of day ---- */
  C.DAYS = { street: "Every day", club: "Night out", smart: "Date", formal: "Fancy", beach: "Beach", gym: "Sport", work: "Work", sleep: "Sleep" };
  C.mine = (setting) => {
    const g = /^f/i.test(state.gender || "") ? "f" : "m", kept = (state.blCloset || {})[setting];
    if (kept) return kept;
    if (setting === "street" && state.wardrobe && (state.wardrobe.top || state.wardrobe.bottom)) return BL.plainOutfit(state.wardrobe);
    return C.pick(setting, g, state.lifeId, state.age);
  };
  /* an outfit may be a name ({ look: "sparkle" }), nothing at all, or real pieces */
  C.resolve = (p) => {
    const w = p.outfit, mine = typeof state !== "undefined" && p.seed != null && p.seed === state.lifeId;
    const pieces = w && Object.keys(w).some((k) => k !== "look");
    if (pieces) return w;
    const setting = (w && w.look) || p.setting || "street";
    return mine && (!w || !w.look || C.DAYS[setting]) ? C.mine(setting) : C.pick(setting, p.g, p.seed != null ? p.seed : JSON.stringify(p.look || {}), p.age);
  };

  C.open = () => {
    if (state.age < 3) return;
    screen.classList.remove("open");
    const g = /^f/i.test(state.gender || "") ? "f" : "m", { body } = BL.sheet("blCloset", "Closet", () => BL.refreshFigures && BL.refreshFigures());
    let day = "street", part = "top";
    const days = Object.entries(C.DAYS).filter(([k]) => state.age >= 18 || !["club", "smart"].includes(k));
    const btn = (label, on, fn, cls = "") => { const b = BL.el("button", `${cls} ${on ? "on" : ""}`.trim(), label); b.type = "button"; b.setAttribute("aria-pressed", String(!!on)); b.onclick = fn; return b; };
    const get = () => JSON.parse(JSON.stringify(C.mine(day)));
    const put = (w) => { (state.blCloset ||= {})[day] = w; draw(); };
    const list = { top: TOPS, dress: DRESSES, bottom: LOWS, shoes: Object.fromEntries(Object.entries(SHOES).map(([k, n]) => [k, { n }])), extra: Object.fromEntries(Object.entries(EXTRAS).map(([k, n]) => [k, { n }])) };
    const draw = () => {
      let w = get();
      /* old picture clothes become drawn ones once you change something */
      if (!w.dress && !(w.top && w.top.type)) w = { ...C.pick(day, g, state.lifeId, state.age), ...(w.shoes && w.shoes.type ? { shoes: w.shoes } : {}) };
      const show = BL.el("div", "bl-mirror");
      show.append(BL.figure({ look: state.look, g, age: state.age, seed: state.lifeId, outfit: get() }));
      const chips = BL.el("div", "bl-chips one"); days.forEach(([k, n]) => chips.append(btn(BL.text(n), k === day, () => { day = k; draw(); })));
      const tabs = BL.el("div", "bl-chips one"); [["top", "Tops"], ...(g === "f" ? [["dress", "Dresses"]] : []), ["bottom", "Bottoms"], ["shoes", "Shoes"], ["extra", "Extras"]].forEach(([k, n]) => tabs.append(btn(BL.text(n), k === part, () => { part = k; draw(); })));
      const items = BL.el("div", "bl-items");
      Object.entries(list[part]).filter(([, it]) => okFor(it, g, state.age)).forEach(([k, it]) => {
        const on = part === "extra" ? (w.extra || []).includes(k) : w[part] && w[part].type === k && !(part !== "dress" && part !== "shoes" && w.dress);
        const b = btn(BL.text(it.n), on, () => {
          if (part === "extra") w.extra = on ? w.extra.filter((x) => x !== k) : [...(w.extra || []), k].slice(-3);
          else if (part === "dress") { const c = w.dress || w.top || {}; delete w.top; delete w.bottom; w.dress = { type: k, color: c.color || COLORS.red }; }
          else {
            if (part !== "shoes" && w.dress) { const c = w.dress.color; delete w.dress; w.top = { type: "tee", color: c }; w.bottom = { type: "jeans", color: COLORS.denim }; }
            w[part] = { color: COLORS.black, ...(w[part] || {}), type: k };
            delete w[part].pat;
          }
          put(w);
        });
        b.dataset.item = `${part}-${k}`;
        const demo = part === "dress" ? { dress: { type: k, color: (w.dress || w.top).color } } : part === "extra" ? { top: { type: "tee", color: COLORS.sky }, bottom: { type: "jeans", color: COLORS.denim }, extra: [k] } : { top: { type: "tee", color: COLORS.grey }, bottom: { type: "jeans", color: COLORS.denim }, ...(part === "shoes" ? { shoes: { type: k, color: (w.shoes || {}).color } } : { [part]: { type: k, color: (w[part] || w.dress || {}).color } }) };
        b.prepend(BL.figure({ look: state.look, g, age: Math.max(18, state.age), seed: "demo", outfit: demo, body: true }));
        items.append(b);
      });
      const palette = BL.el("div", "bl-swatches"), cur = w[part] && !(part !== "dress" && part !== "shoes" && w.dress) ? w[part] : null;
      if (part !== "extra" && cur) Object.entries(COLORS).forEach(([n, c]) => { const b = btn("", cur.color === c, () => { w[part].color = c; put(w); }); b.style.background = c; b.setAttribute("aria-label", BL.text(n)); palette.append(b); });
      const pats = BL.el("div", "bl-chips one");
      if (cur && ["top", "dress", "bottom"].includes(part)) Object.entries(C.PATTERNS).forEach(([k, n]) => pats.append(btn(BL.text(n), (cur.pat ?? (list[part][cur.type] || {}).pat ?? "") === k, () => { w[part].pat = k; put(w); })));
      const lucky = btn(BL.text("Surprise me"), false, () => put(C.pick(day, g, Math.random(), state.age)), "bl-shift"), keep = body.scrollTop, was = body.querySelector(".bl-items");
      const x = was ? was.scrollLeft : 0;
      body.replaceChildren(chips, show, tabs, items, palette, pats, lucky);
      body.scrollTop = keep; items.scrollLeft = x;
    };
    draw();
  };
  (BL.townRows ||= []).push(["closet", "self", "act/accessories.png", "Closet", "Choose your clothes for every occasion", () => state.age >= 3 && !BL.confined(), C.open]);
  const room = document.getElementById("blRoom");
  if (room) {
    const b = BL.el("button");
    b.id = "blHanger"; b.type = "button"; b.setAttribute("aria-label", BL.text("Closet"));
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4a2.600 2.600 0 0 1 1 5l9 7.500c1 1 .5 2.500-1 2.500H3c-1.500 0-2-1.500-1-2.500L12 9V7.500a.9.9 0 1 0-1-1H9A3 3 0 0 1 12 4zm0 7.300L5 17h14z"/></svg>';
    b.onclick = C.open;
    room.append(b);
    BL.yearly(() => (b.hidden = state.age < 3 || BL.confined()));
  }
  BL.refreshFigures && BL.refreshFigures();
})();
