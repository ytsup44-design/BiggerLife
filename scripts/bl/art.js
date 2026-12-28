/* BiggerLife art: every page of the old game hangs under a wooden beam, with a picture of the place, you in it, and somebody who has an opinion.
   Pages are recognised by their title. Apps that look like apps are left alone. */
(() => {
  "use strict";
  const BL = window.BL, scr = document.getElementById("screen"), title = document.getElementById("sTitle"), list = document.getElementById("sList");
  if (!BL || !scr || !title || !list) return;
  const A = (BL.art = {});
  const APP = /^(instagram|tiktok|snapchat|facebook|youtube|twitter|x|twitch|discord|roblox|xbox live|playstation|steam|onlyfans|podcast|thread|post|email|leaderboards?|today's leaderboards|themes|settings|match|mod |username market)/i;
  /* title, picture, who is there [name, g, age, clothes], what they say */
  A.PLACE = [
    [/^crime|street$/i, 0],
    [/^assets|portfolio|assets$/i, "bank", ["Mr. Abernathy", "m", 67, "office"], ["\"Everything you own fits in one book. It's a thin book. For now.\"", "\"Money's like cheese. It smells, and everybody wants some.\""]],
    [/bank|loan|account/i, "bank", ["Mr. Abernathy", "m", 67, "office"], ["\"A deposit! Somebody ring the bell! We don't have a bell.\"", "\"I count it twice. The second time's for fun.\""]],
    [/invest|stock|crypto|metal|mineral|bond|exchange/i, "startup", ["Tibor", "m", 34, "office"], ["\"It goes up. Or down. I've got a chart for both.\"", "\"Buy low, sell high. I do it the other way round.\""]],
    [/propert|estate|house|home|villa|island|mansion/i, "love-mansion", ["Coco", "f", 45, "office"], ["\"The damp's a FEATURE, darling.\"", "\"It has a view. You have to lean. It has a view.\""]],
    [/horse|farm|stable|ranch|barn/i, "field", ["Old Wim", "m", 71, "street"], ["\"That one bites. That one bites, too. Welcome.\"", "\"Horses know. I couldn't tell you what.\""]],
    [/zoo|pet|animal|dog|cat|vet/i, "zoogate", ["Pip", "f", 29, "street"], ["\"The parrot says hello. I'm sorry about the other word.\"", "\"Something's out. It isn't dangerous. It's very fast.\""]],
    [/car|garage|vehicle|motor|bike|boat|jet|aircraft|dealer/i, "garage", ["Nuno", "m", 41, "street"], ["\"One owner. She only drove it to church. The church was in Morocco.\"", "\"That noise is normal. That one isn't.\""]],
    [/jewel|luxury|collect|watch|boutique|belong|closet|cloth|fashion|accessor/i, "boutique", ["Celestine", "f", 52, "formal"], ["\"You may touch it. With your eyes.\"", "\"It isn't expensive. It's shy.\""]],
    [/shop|store|market|buy|supply/i, "shop", ["Marga", "f", 58, "street"], ["\"If you break it, it's yours. If you hug it, it's also yours.\"", "\"Two for one. I don't sell ones.\""]],
    [/family tree|bloodline|heirloom/i, "love-nice", ["Aunt Odette", "f", 74, "street"], ["\"We don't talk about Uncle Basil. Sit down, I'll tell you.\"", "\"You've got the family nose. It skips the lucky ones.\""]],
    [/relationship|people|friend|famil|lover|ex(es)?$|love|wedding|dating|marri/i, "park", null, ["Some of these people would hide a sofa for you.", "Call somebody. Not that one. The other one."]],
    [/school|class|study|education|student|prefect|college|university|teacher|seminar/i, "hallway", ["Mr. Oduya", "m", 48, "office"], ["\"There are no stupid questions. There was one on Tuesday.\"", "\"Walk. WALK. Thank you.\""]],
    [/job|occupation|career|work|staff|office|business|company|compan/i, "office", ["Birgit", "f", 50, "office"], ["\"You'll be fine. The last one cried less than we expected.\"", "\"Coffee's there. Don't use the blue cup.\""]],
    [/military|army|navy|soldier|war/i, "field", ["Sergeant Brandt", "f", 44, "street"], ["\"Boots. Bed. Breakfast. In THAT order.\""]],
    [/doctor|hospital|health|rehab|surgery|clinic|patient|fertil|donor|surrog|dentist|medic/i, "hospital", ["Dr. Achterberg", "f", 55, "office"], ["\"It's probably nothing. Say 'ah'. Hm. Say it again.\"", "\"Drink water. I went to university for nine years for that.\""]],
    [/mind|body|gym|fitness|sport|martial|diet|meditat|yoga|box|fight/i, "gym", ["Zoltan", "m", 38, "gym"], ["\"Pain is only opinion. Lift the opinion.\"", "\"Rest day? I had one. In 2009.\""]],
    [/salon|spa|hair|beauty|tattoo|pierc/i, "salon", ["Fabrizio", "m", 46, "street"], ["\"Who DID this to you? ...I did? Beautiful.\"", "\"We fix it. We tell nobody.\""]],
    [/casino|gambl|lotter|slot|poker|bet|race/i, "casino", ["Desmond", "m", 50, "formal"], ["\"The house always wins. I live in the house.\"", "\"Lucky seat, that. The last man left in a barrel.\""]],
    [/movie|cinema|theat|acting|film|tv|on set|show/i, "cinema", ["Ines", "f", 31, "formal"], ["\"Darling, cry with the LEFT eye. That's your good one.\""]],
    [/music|band|concert|album|instrument|sing/i, "studio", ["Jules", "m", 36, "club"], ["\"Again. With feeling. A different feeling.\""]],
    [/restaurant|food|cook|tavern|bar$|pub|club/i, "restaurant", ["Chef Amara", "f", 43, "street"], ["\"The fish is fresh. It winked at me this morning.\""]],
    [/travel|country|emigrat|vacation|visit|airport|passport/i, "airport", ["Captain Rusk", "m", 57, "office"], ["\"Window or aisle? Doesn't matter. You'll get the middle.\""]],
    [/church|religion|spirit|cemet|funeral|ghost|witch|vampire|seance/i, "church", ["Sister Agnes", "f", 69, "street"], ["\"We're all sinners, dear. Take a biscuit.\""]],
    [/law|court|police|justice|lawsuit|will|crew|gang|network|mafia|wanted|security/i, "court", ["Perpetua Vane", "f", 49, "office"], ["\"Say nothing. Say it politely.\""]],
    [/royal|palace|politic|mayor|council|president/i, "gala", ["Lord Tisk", "m", 66, "formal"], ["\"Chin up. Not THAT far up.\""]],
    [/activit/i, "street", ["Marga", "f", 58, "street"], ["\"You can't sit there all year. I've counted.\"", "\"It's a big town. Try not to break it.\""]],
    [/game|gaming|roll|arcade|trophy/i, "arcade", ["Pip", "f", 29, "street"], ["\"I'm not addicted. I'm WINNING.\""]],
    [/garden|forest|wood|fish|hunt|plant|nature|camp/i, "garden", ["Old Wim", "m", 71, "street"], ["\"It grows when you don't look. So don't look.\""]],
    [/person|worker|coworker|neighbo/i, 0],
  ];
  const low = /^(of|the|a|an|and|or|to|in|on|at|for|&)$/i, nice = (t) => (t === t.toUpperCase() ? t.toLowerCase().replace(/(^|[\s\-/("'’.])(\p{L}+)/gu, (m, a, w, i) => a + ((a === "'" || a === "’") && i > 0 ? w : i > 0 && low.test(w) ? w : w[0].toUpperCase() + w.slice(1))) : t);
  A.nice = nice;
  let was = "", top = null, turn = 0;
  const own = () => scr.classList.contains("mkt") || scr.classList.contains("lb") || scr.classList.contains("snap") || scr.classList.contains("blk") || scr.classList.contains("ft-over");
  A.draw = () => {
    const t = title.textContent.trim(), app = APP.test(t) || own(), key = `${t}|${app}|${typeof state !== "undefined" && state ? state.age : ""}|${scr.classList.contains("open")}`;
    if (key === was) return; was = key;
    title.dataset.t = nice(t); scr.classList.toggle("bl-art-on", !app && !!t); scr.classList.remove("bl-hastop"); title.style.setProperty("--fit", Math.max(0.46, Math.min(1, 7.6 / Math.max(1, ...nice(t).split(/[\s]+/).map((w) => w.length)), 24 / nice(t).length)).toFixed(2));
    if (top) { top.remove(); top = null; }
    if (app || !t || !scr.classList.contains("open") || typeof state === "undefined" || !state.look) return;
    const p = A.PLACE.find((x) => x[0].test(t)); if (!p || !p[1] || BL.confined()) return;
    top = BL.el("div", "bl-arttop"); top.style.backgroundImage = `url(bl/scene-${p[1]}.webp)`;
    const me = BL.story ? BL.story.me("street") : null; if (me) { me.classList.add("me"); top.append(me); }
    if (p[2]) { const [n, g, age, set] = p[2], e = BL.figure({ look: A.face(n, g), g, age, seed: n, setting: set, mood: "happy" }); e.classList.add("host"); top.append(e); }
    const said = BL.el("p", p[2] ? "says" : "says mine"); if (p[2]) said.append(BL.el("b", "", p[2][0])); said.append(BL.text(p[3][turn++ % p[3].length])); top.append(said);
    list.before(top); scr.classList.toggle("bl-hastop", !!top);
  };
  /* the old little pictures, drawn again as things you could pick up. Real shop and bank signs stay as they are */
  const DIR = "bl/ico-", MAP = {}; Object.entries({
    bank: "1f3e6", horse: "horse3c act/horse", cardpay: "1f4b3", villa: "island-01-modern-villa", painting: "1f3a8", racecar: "ui-race-car", lion: "zoo/lion mkt/zoo", chart: "investments", goldbars: "mining/gold-bars", backpack: "1f392", familytree: "1f333", garage: "ui-tire", phone: "ui-users act/social love/app", clapper: "mkt/director", coffin: "mkt/vampire", camp: "mkt/outdoor", diamond: "mkt/luxury", champagne: "1f37e", camera: "1f4f8", car: "ui-car-side", target: "1f9e2", oni: "bm-07-oni-mask", license: "ui-license act/licenses", scales: "act/lawsuit", star: "stat-emoji/star love/celeb", glove: "act/fight", cards: "act/gamble", fishing: "1f98c", popcorn: "act/movies", cocktail: "act/nightlife", paw: "act/pets", candles: "act/pray", book: "1f4d6 mind/book", binoculars: "act/zoo", pawn: "265f-fe0f", teddy: "act/adoption", babybottle: "act/fertility", heart: "act/love", rose: "love/date", street: "act/profile", crown: "royal/crown", beach: "act/vacation", handbag: "act/accessories", idbadge: "act/identity", brain: "act/mindbody", handmirror: "act/surgery", scissors: "act/salon", stethoscope: "act/doctor", pills: "act/rehab", coins: "1f4b0", piggy: "act/loan", ticket: "act/lottery", cart: "act/shopping", gift: "act/sweepstakes", will: "act/will", clock: "occ/parttime", perfume: "1f48e", passport: "act/passport", timemachine: "act/timemachine", podium: "1f3db-fe0f", wand: "1fa84", salad: "mind/salad", gardenpot: "mind/garden", dumbbell: "mind/gym-m mind/gym-f", guitar: "mind/instrument", library: "mind/library", blackbelt: "mind/martial", lotus: "mind/meditate", puzzle: "mind/memory", heels: "mind/model", rocket: "mind/space", sneaker: "mind/walk", mic: "mind/voice", masks: "mind/acting", doghouse: "ui-shelter", cat: "ui-cat", dog: "ui-dog", parrot: "ui-exotic", snake: "ui-exoticpet", petstore: "ui-store", bicycle: "ui-bicycle", jewel: "ui-diamond jewelry/lux-33", blackjewel: "ui-diamond-black", trumpet: "instruments/trumpet", yacht: "ship-06-superyacht-white", motorcycle: "sportbike-01-ducati-red", jet: "aircraft/private-jet", helicopter: "heli-07-corporate-black", spray: "jdm-13", home: "1f3e0", mansion: "1f3e1 1f3f0", gavel: "1f528", bed: "love/hookup", bride: "love/bride", flutter: "love/gay",
  }).forEach(([k, l]) => l.split(" ").forEach((x) => { MAP[x] = k; })); MAP["ui-horse"] = "horse";
  const NAME = { Email: "mail", "Gaming Platforms": "gamepad", "Subscription Services": "tv", Flutter: "flutter", "Dating App": "flutter", "High Society": "tophat", "Speed Dating": "hourglass", "The Matchmaker": "rose", "Theme Park": "ferris", "A Night Out": "disco", "Wild Things": "parachute", "Look After Yourself": "duck", Hobbies: "brush", "Travel the World": "globe", "Night Shift": "moon", "My Home": "home", Closet: "shirt", Emigrate: "suitcase", Vacation: "plane", "Car Rental": "carkey", "Horse Races": "jockey", "Zoo Trip": "elephant", Crime: "crowbar", Lawsuit: "gavel", "Investments": "chart", Threesome: "cocktail" };
  A.icon = (r) => { const i = r.querySelector(":scope > img"), b = r.querySelector(".t b"); if (!i || !b || i.dataset.ico) return; const src = (i.dataset.blSrc || i.getAttribute("src") || "").replace(/\.[a-z]+$/, "").split("/"), k = NAME[b.textContent.trim()] || MAP[src.slice(-2).join("/")] || MAP[src[src.length - 1]]; if (!k) return; const n = BL.el("img"); n.alt = ""; n.dataset.ico = k; n.onerror = () => n.replaceWith(i); n.src = `${DIR}${k}.webp`; i.replaceWith(n); };
  /* menus become shelves: every row is a thing standing in a compartment. Anything that isn't a menu row stays a paper card */
  A.shelve = () => {
    if (!scr.classList.contains("bl-art-on")) return scr.classList.remove("bl-shelves");
    const kids = [...list.children].filter((e) => getComputedStyle(e).display !== "none"), rows = kids.filter((e) => e.classList.contains("row")), menu = (r) => { const b = r.querySelector(".t b"), i = r.querySelector(":scope > img"); return !!(b && i && b.textContent.trim().length <= 34 && r.textContent.trim().length <= 125 && r.querySelectorAll(".t > *").length <= 2 && !r.querySelector("input, .ck, .bar, .bars, .meter, canvas, button")); }, good = rows.filter(menu);
    const on = good.length >= 4 && good.length >= rows.length * 0.6; scr.classList.toggle("bl-shelves", on); if (!on) return;
    let sec = 0, run = []; const close = () => { const n = run.length, odd = n % 3; run.forEach((r, i) => { r.dataset.w = i >= n - odd ? (odd === 1 ? 6 : 3) : 2; }); run = []; };
    kids.forEach((e) => { if (e.classList.contains("row") && menu(e)) { A.icon(e); e.dataset.sh = (sec % 4) + 1; run.push(e); } else { close(); if (e.dataset) { delete e.dataset.sh; delete e.dataset.w; } if (e.classList.contains("sec")) sec++; } }); close();
  };
  /* the same faces every time: [skin, hair, hair name, eyes, eye name, seed] */
  const PALE = "#fbe3d0", FAIR = "#f3cfb0", TAN = "#e3b088", OLIVE = "#c98f62", BROWN = "#8a5a3a", DARK = "#6a4028", H = { gray: "#c9c9cd", black: "#14110f", red: "#b5451f", brown: "#5a3520", blonde: "#e0b566" };
  A.LOOK = { "Mr. Abernathy": [FAIR, "gray", 212], Tibor: [PALE, "brown", 351], Coco: [TAN, "red", 640], "Old Wim": [FAIR, "gray", 77], Pip: [OLIVE, "black", 417], Nuno: [TAN, "black", 351], Celestine: [DARK, "black", 640], Marga: [PALE, "blonde", 417], "Aunt Odette": [FAIR, "gray", 640], "Mr. Oduya": [DARK, "black", 212], Birgit: [PALE, "blonde", 640], "Sergeant Brandt": [FAIR, "red", 417], "Dr. Achterberg": [TAN, "gray", 417], Zoltan: [OLIVE, "black", 77], Fabrizio: [TAN, "brown", 212], Desmond: [BROWN, "black", 351], Ines: [OLIVE, "brown", 640], Jules: [BROWN, "black", 212], "Chef Amara": [DARK, "black", 417], "Captain Rusk": [FAIR, "gray", 351], "Sister Agnes": [PALE, "gray", 417], "Perpetua Vane": [BROWN, "black", 640], "Lord Tisk": [PALE, "gray", 77] };
  A.face = (n) => { const [skin, h, seed] = A.LOOK[n]; return { skin, hair: H[h], hairName: h, eyes: "#4a2c17", eyeName: "brown", seed }; };
  const both = () => { A.draw(); A.shelve(); }, soon = BL.later ? BL.later(both) : () => setTimeout(both, 0);
  new MutationObserver(soon).observe(title, { childList: true, characterData: true, subtree: true });
  new MutationObserver(soon).observe(scr, { attributes: true, attributeFilter: ["class"] });
  new MutationObserver(soon).observe(list, { childList: true, attributes: true, subtree: true, attributeFilter: ["style", "hidden", "class"] });
  list.addEventListener("scroll", () => { if (top) top.classList.toggle("up", list.scrollTop > 30); }, { passive: true });
  soon();
})();
