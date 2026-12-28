/* BiggerLife eras: which time it is, and how everything looks in it. Signs, colors, letters, town, shop, gym, clothes and hair.
   It works for lives lived in those years, and for trips with the old elevator (lift.js). Needs era-looks.js, town-map.js, story.js. */
(() => {
  "use strict";
  const BL = window.BL; if (!BL || !BL.era || !BL.era.looks) return;
  const E = BL.era, LK = E.looks, T = BL.story, C = BL.clothes, M = BL.town, phone = document.querySelector(".phone"), tx = BL.text, el = BL.el;
  const on = () => typeof state !== "undefined" && !!state.lifeId && !state.dead;
  E.NOW = [[1800, 1899, "y1800"], [1900, 1934, "y1920"], [1935, 1949, "y1940"], [1950, 1964, "y1950"], [1965, 1979, "y1970"], [1980, 1989, "y1980"], [1990, 1999, "y1990"], [2085, 9999, "future"]];
  E.trip = () => (on() && state.blEra && state.blEra.key ? state.blEra : null);
  E.off = () => { try { return localStorage.getItem("biggerlife-era-off") === "1"; } catch { return false; } };
  /* a whole life in Egypt runs on the old rules, with the years counted differently */
  E.then = () => (on() && !E.trip() && state.blThen && state.blThen.key ? state.blThen : null);
  E.year = () => (E.trip() ? E.trip().year : state.birthYear + state.age + (E.then() ? E.then().off : 0));
  E.key = () => { if (!on()) return null; const t = E.trip(); if (t) return t.key; if (E.then()) return E.then().key; if (E.off() || !state.birthYear) return null; const y = state.birthYear + state.age, h = E.NOW.find(([a, b]) => y >= a && y <= b); return h ? h[2] : null; };
  E.been = () => on() && !!(state.blLift && state.blLift.n);
  /* on a trip you look like yourself until you've changed your clothes */
  E.blended = () => { const t = E.trip(); return t ? !!t.blend : !!E.key(); };
  E.wear = (setting) => { const k = E.key(), w = k && LK.WEAR[k]; if (!w || setting === "sleep") return null; return w[{ rave: "club", formal: w.formal ? "formal" : "club", smart: w.formal ? "formal" : "club", sparkle: "club", leather: "club", kitchen: "work", site: "work", clinic: "work", work: "work", gym: "gym", club: "club" }[setting]] || w.street; };
  E.mine = (setting, kept) => { const k = E.key(); if (!k || setting === "sleep") return false; if (E.trip()) return E.blended(); return !kept; };

  /* ---- backgrounds: the shop is that year's shop, the gym is that year's gym ---- */
  const TO = { shop: "store boutique bank salon office mall toy market crowd-shop cafe restaurant bakery", gym: "gym pool ring sports locker", club: "club vip stage karaoke underground cinema opera casino disco gala arcade", street: "street alley park hallway station airport bus shops town crowd neighborhood" }, WHICH = {};
  Object.entries(TO).forEach(([k, l]) => l.split(" ").forEach((x) => { WHICH[x] = k; }));
  E.scene = (part, key = E.key()) => `era-${key}-${key === "dino" && /shop|gym/.test(part) ? "street" : part}`;
  E.bg = (bg) => { const k = E.key(); return k && WHICH[bg] ? E.scene(WHICH[bg], k) : bg; };
  const light0 = BL.light; BL.light = (box, bg) => { const b = E.bg(bg); if (b !== bg) { const far = box.querySelector && box.querySelector(".bl-far"); if (far) far.src = `bl/scene-${b}.webp`; else if (/scene-/.test(box.style.backgroundImage)) box.style.backgroundImage = `url(bl/scene-${b}.webp)`; } return light0(box, bg); };
  if (BL.art && BL.art.draw) { const d0 = BL.art.draw; BL.art.draw = () => { d0(); const t = document.querySelector(".bl-arttop"); if (!t || t.dataset.er || !E.key()) return; t.dataset.er = 1; const m = /scene-([\w-]+)\.webp/.exec(t.style.backgroundImage), b = m && E.bg(m[1]); if (b && b !== m[1]) t.style.backgroundImage = `url(bl/scene-${b}.webp)`; }; }

  /* ---- the whole phone gets that time's wood, paper, lamps and letters ---- */
  let was = null;
  E.refresh = () => { const k = E.key(); if (k === was) return; [...phone.classList].filter((c) => /^era-|^er-on$/.test(c)).forEach((c) => phone.classList.remove(c)); if (k) phone.classList.add("er-on", `era-${k}`); const first = was === null; was = k; if (!first) { BL.refreshFigures && BL.refreshFigures(); } if (M && M.isOpen && M.isOpen() && !T.db) M.draw(); };
  setInterval(E.refresh, 500);

  /* the house of things: that time's garage door, dance floor and shop */
  if (BL.estate && BL.estate.open) { const o0 = BL.estate.open; BL.estate.open = (...a) => { const r = o0(...a), k = E.key(); if (k) [["garage", "street"], ["play", "club"], ["shop", "shop"]].forEach(([f, s]) => { const x = document.querySelector(`#blStory .f-${f}`); if (x) { x.style.backgroundImage = `url(bl/scene-${E.scene(s, k)}.webp)`; x.style.backgroundPosition = "50% 78%"; } }); return r; }; }

  /* ---- town: a street from that year with its own signs, not today's map ---- */
  E.PLACE = {
    y1800: { home: "Home", park: "The Common", zoo: "The Stables", school: "Schoolhouse", work: "The Workshop", gym: "Gentlemen's Boxing", garage: "Horses & Carts", salon: "The Barber", club: "The Music Hall", casino: "Card House", cinema: "The Theatre", cafe: "Tea Room", mall: "General Store", bank: "The Bank", hall: "Town Hall", hospital: "The Doctor", airport: "Railway", church: "Church", harbor: "The Docks", estate: "The Manor", strange: "The Strange House", alley: "Dark Alley", grave: "Graveyard" },
    y1920: { park: "Bandstand Park", school: "Grammar School", work: "The Firm", gym: "Physical Culture", garage: "Motor Cars", salon: "Bobs & Shaves", club: "The Speakeasy", casino: "The Back Room", cinema: "Picture Palace", cafe: "The Automat", mall: "Department Store", hospital: "Infirmary", airport: "Aerodrome", harbor: "Ocean Liners", estate: "The Mansion" },
    y1940: { park: "Victory Garden", school: "School", work: "The Factory", gym: "Church Hall Gym", garage: "Bicycle Repairs", salon: "Set & Wave", club: "The Swing Room", casino: "Card Night", cinema: "The Picture House", cafe: "Tea & Buns", mall: "Ration Shop", hospital: "The Ward", airport: "The Airfield", harbor: "The Docks", estate: "The Big House" },
    y1950: { park: "The Drive-In", school: "High School", work: "The Office", gym: "Muscle Beach", garage: "Chrome & Fins", salon: "Beehive Bar", club: "Rock & Roll Hop", casino: "Lucky Strike Lanes", cinema: "The Rialto", cafe: "The Diner", mall: "Records & Shakes", airport: "Jet Age Airport", harbor: "The Pier" },
    y1970: { park: "The Love-In", work: "The Agency", gym: "Iron House", garage: "Vans & Wagons", salon: "Shag & Afro", club: "Studio Disco", casino: "The Lounge", cinema: "Grindhouse", cafe: "Fondue Corner", mall: "Records & Beads", airport: "Jumbo Jets", harbor: "Houseboats" },
    y1980: { park: "Roller Park", work: "Power Lunch Inc.", gym: "Aerobics Studio", garage: "Turbo Cars", salon: "Perms & Mullets", club: "Club Neon", casino: "The Strip", cinema: "Video Rental", cafe: "Mall Food Court", mall: "The Mall", airport: "Synth Airways", harbor: "The Marina", estate: "The Penthouse", bank: "Greed Is Fine Bank" },
    y1990: { park: "Skate Park", work: "Cubicles", gym: "No Pain No Gain", garage: "Hatchbacks", salon: "The Haircut", club: "Rave Warehouse", cinema: "Multiplex", cafe: "The Coffee Sofa", mall: "Music & Tapes", airport: "Low-Cost Air" },
    future: { home: "Your Pod", park: "Gravity Garden", zoo: "Robot Pets", school: "Brain Upload", work: "The Orbit Office", gym: "Zero-G Gym", garage: "Hover Lot", salon: "Hair Printer", club: "Saturn Lounge", casino: "Quantum Dice", cinema: "Dream Theater", cafe: "Pill Bar", mall: "Hologram Mall", bank: "Bank of Everything", hall: "City Brain", hospital: "Repair Bay", airport: "Spaceport", church: "Quiet Room", harbor: "Sky Harbor", estate: "The Dome", strange: "The Glitch", alley: "Service Tunnel", grave: "Memory Garden" },
  };
  E.placeName = (id) => { const k = E.key(); return k && E.PLACE[k] && E.PLACE[k][id]; };
  /* one icon for every place, in every time */
  const ICO = { home: "home", park: "duck", zoo: "elephant", school: "book", work: "suitcase", gym: "dumbbell", garage: "carkey", salon: "scissors", club: "disco", casino: "cards", cinema: "clapper", cafe: "popcorn", mall: "handbag", shop: "handbag", bank: "bank", hall: "podium", hospital: "stethoscope", airport: "plane", church: "candles", harbor: "yacht", estate: "tophat", strange: "hourglass", alley: "crowbar", grave: "moon", heart: "heart", meet: "rose", kin: "familytree", post: "mail" }, OLDICO = { garage: "horse", club: "trumpet", cinema: "masks", airport: "suitcase", mall: "goldbars", shop: "crate" };
  E.icon = (id) => { const k = E.key(), o = /y1800|egypt|rome|knight|pirate/.test(k || "") && OLDICO[id]; const i = el("img"); i.alt = ""; i.src = `bl/ico-${o || ICO[id] || "star"}.webp`; return i; };
  E.shelf = (b, id) => { const pl = el("span", "er-plate"); [...b.childNodes].forEach((n) => { if (!(n.classList && n.classList.contains("bl-tfaces"))) pl.append(n); }); b.append(E.icon(id), pl); return b; };
  if (M) {
    const n0 = M.name, b0 = M.bg; M.name = (id) => (E.placeName(id) ? tx(E.placeName(id)) : n0(id));
    const BY = { mall: "shop", bank: "shop", salon: "shop", cafe: "shop", garage: "street", gym: "gym", school: "gym", club: "club", casino: "club", cinema: "club", alley: "street", airport: "street", harbor: "street", hall: "street", park: "street", zoo: "street", work: "shop", estate: "club" };
    M.bg = (id) => (E.key() && BY[id] ? E.scene(BY[id]) : b0(id));
    const GRP = [["Along the street", "home park school work mall cafe"], ["Around the corner", "gym salon garage bank cinema club"], ["Further out", "hall hospital church harbor airport zoo estate casino strange alley grave"]];
    const d0 = M.draw; M.draw = () => {
      d0(); const k = E.key(), root = document.getElementById("blTown"), map = root && root.querySelector(".bl-map"); if (!k || !map) return;
      const pins = [...map.querySelectorAll(".bl-pin")], street = el("div", "er-street"); street.style.backgroundImage = `url(bl/scene-${E.scene("street")}.webp)`;
      street.append(el("span", "er-year", String(E.year())), T.me("street")); const folk = T.near && BL.people.list().filter((p) => p.age >= 13 && p.kind !== "ex" && T.near(p)).slice(0, 2); folk.forEach((p) => street.append(T.actor(p, "street")));
      const wrap = el("div", "er-map"); wrap.append(street); GRP.forEach(([h, l]) => { const mine = l.split(" ").map((id) => pins.find((p) => p.dataset.place === id)).filter(Boolean); if (!mine.length) return; wrap.append(el("h3", "er-h", tx(h))); const g = el("div", "er-signs"); mine.forEach((p) => { p.style.left = p.style.top = ""; p.className = `er-sign${p.classList.contains("off") ? " off" : ""}${p.classList.contains("event") ? " event" : ""}`; g.append(E.shelf(p, p.dataset.place)); }); while (g.children.length % 3) g.append(el("i", "er-sign void")); wrap.append(g); }); map.replaceWith(wrap);
    };
    const e0 = M.enter; M.enter = (id) => { e0(id); const root = document.getElementById("blTown"); if (root) root.classList.toggle("er-in", !!E.key()); };
  }
})();
