/* BiggerLife pets: the pets you already have become characters, with a cartoon face, a personality and their own stories.
   Built on state.pets and the existing shelter, breeders and pet page. Test link only (?newlook=1). */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story;
  let on = false; try { on = sessionStorage.getItem("blNewLook") === "1"; } catch {}
  if (!on || !T) return;
  const { roll } = T, P = Math.random;
  const live = () => typeof state !== "undefined" && !!state.lifeId && !state.dead && !BL.confined();
  const mine = () => (live() ? (state.pets || []).filter((p) => !p.dead && (p.status ?? "home") === "home") : []);

  /* ================= cartoon faces, drawn here ================= */
  const KIND = (s) => (/dog/i.test(s) ? "dog" : /big cat/i.test(s) ? "big" : /cat/i.test(s) ? "cat" : /rabbit/i.test(s) ? "bunny" : /fish|platypus/i.test(s) ? "fish" : /bird|parrot/i.test(s) ? "bird" : /horse|zebra/i.test(s) ? "horse" : /snake|lizard|pangolin/i.test(s) ? "snake" : /primate|monkey|sloth/i.test(s) ? "ape" : "round");
  const COL = { black: "#3b3a40", white: "#f4efe6", brown: "#9a6a44", golden: "#d9a441", gray: "#9ba0a8", grey: "#9ba0a8", orange: "#e08a3c", red: "#c4603a", cream: "#ead7b4", tan: "#c99b6a", blue: "#7f93ad", yellow: "#e8c34f", green: "#6fae6a" };
  const hue = (p) => COL[Object.keys(COL).find((c) => new RegExp(c, "i").test(p.color || ""))] || ["#d9a441", "#9a6a44", "#3b3a40", "#e08a3c", "#c99b6a"][T.hash(p.name) % 5];
  const art = (p) => {
    const k = KIND(p.species), c = hue(p), d = "#2a2230";
    const ears = { dog: `<ellipse cx="24" cy="50" rx="13" ry="25" fill="${c}" stroke="${d}" stroke-width="3"/><ellipse cx="96" cy="50" rx="13" ry="25" fill="${c}" stroke="${d}" stroke-width="3"/>`,
      cat: `<path d="M24 52L28 12L54 30ZM96 52L92 12L66 30Z" fill="${c}" stroke="${d}" stroke-width="3"/>`,
      bunny: `<ellipse cx="42" cy="24" rx="10" ry="30" fill="${c}" stroke="${d}" stroke-width="3"/><ellipse cx="78" cy="24" rx="10" ry="30" fill="${c}" stroke="${d}" stroke-width="3"/>`,
      horse: `<path d="M34 40L34 8L52 30ZM86 40L86 8L68 30Z" fill="${c}" stroke="${d}" stroke-width="3"/><path d="M52 24q8-16 20 0l-10 14z" fill="${d}"/>`,
      big: `<circle cx="28" cy="32" r="15" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="92" cy="32" r="15" fill="${c}" stroke="${d}" stroke-width="3"/>`,
      ape: `<circle cx="18" cy="62" r="15" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="102" cy="62" r="15" fill="${c}" stroke="${d}" stroke-width="3"/>`,
      round: `<circle cx="32" cy="30" r="13" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="88" cy="30" r="13" fill="${c}" stroke="${d}" stroke-width="3"/>`,
      fish: `<path d="M94 64l24-24v48z" fill="${c}" stroke="${d}" stroke-width="3"/>`, bird: `<path d="M50 24q4-22 18-18-8 6-4 16z" fill="${c}" stroke="${d}" stroke-width="3"/>`, snake: "" }[k];
    const nose = k === "bird" ? `<path d="M48 72h24L60 92z" fill="#f0a830" stroke="${d}" stroke-width="3"/>` : k === "snake" ? `<path d="M60 84v14l-6 8m6-8l6 8" stroke="#e0485a" stroke-width="4" fill="none"/>`
      : `<ellipse cx="60" cy="82" rx="${k === "horse" ? 22 : 17}" ry="13" fill="#fff" opacity=".55"/><ellipse cx="60" cy="77" rx="7" ry="5" fill="${d}"/><path d="M50 87q10 9 20 0" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">${ears}<circle cx="60" cy="64" r="40" fill="${c}" stroke="${d}" stroke-width="3"/><circle cx="44" cy="58" r="9" fill="#fff"/><circle cx="76" cy="58" r="9" fill="#fff"/><circle cx="45" cy="60" r="5.5" fill="${d}"/><circle cx="75" cy="60" r="5.5" fill="${d}"/><circle cx="47" cy="58" r="1.8" fill="#fff"/><circle cx="77" cy="58" r="1.8" fill="#fff"/>${nose}</svg>`)}`;
  };
  BL.petArt = art;
  const NATURE = { cuddly: "A soft idiot who needs to be on you", chaos: "Pure chaos with a face", snob: "Judges everyone, you included", brave: "Would fight a lorry for you" };
  const nature = (p) => (p.blNature ||= Object.keys(NATURE)[T.hash(p.name) % 4]);
  const img = (p, cls) => { const i = BL.el("img", cls); i.src = art(p); i.alt = p.name; return i; };

  /* ================= stories ================= */
  const put = (t, p) => String(t).split("{pet}").join(p.name);
  const scene = (p, s, who, done = T.close) => {
    const a = T.play({ title: put(s[0], p), bg: s[1], who: who || undefined, text: put(s[2], p), choices: s[3].map((c) => c.map((x, i) => (i === 1 || i === 3 || i === 5 ? x : x && put(x, p)))) }, done);
    a.el.append(img(p, "bl-petin"));
  };
  const event = (id, w, gap, find, run) => T.event({ id: `pet-${id}`, w, gap, modern: 1, when: () => find() || null, run });
  const any = (f = () => true) => () => { const l = mine().filter(f); return l.length ? roll(l) : null; };
  const love = () => { const p = any()(), w = T.partner(); return p && w ? { p, w } : null; };
  const bump = (p, n) => (p.rel = Math.max(0, Math.min(100, (p.rel ?? 60) + n)));

  event("mischief", 9, 2, any(), (p) => scene(p, roll([
    ["{pet} Has Eaten Something", "livingroom", "{pet} is lying very flat next to half a shoe and looking at the wall, as if the wall did it.", [["Laugh", "", "{pet} takes this as permission and fetches the other shoe.", "hap+10"], ["\"Bad. Very bad\"", "~honest.6", "{pet} is so sorry you end up apologising.", "hap+4", "{pet} yawns in your face.", "hap-2"], ["Take a photo first", "", "It's the best photo you own.", "hap+8"]]],
    ["The Great Escape", "street", "{pet} is out, running down the middle of the road with someone's pants.", [["Chase!", "~bold.6", "You catch {pet} and hand back the pants to a very handsome stranger.", "hap+10 looks+1", "You fall in a bush. {pet} comes back to watch.", "hea-3 hap+2"], ["Shake the treat bag", "~sweet.8", "{pet} skids, turns and is home in four seconds.", "hap+6", "{pet} has been fooled by that bag before.", "hap-3"]]],
    ["3 a.m.", "bedroom", "{pet} is standing on your face, because something in the kitchen looked at them.", [["Go and check", "~bold.5", "It was the fridge. {pet} is enormously proud of you both.", "hap+8", "You walk into a door. {pet} goes back to your warm spot.", "hea-2"], ["Make room", "", "{pet} takes all of the room.", "hap+9"]]]]), null));
  event("bond", 8, 2, any(), (p) => scene(p, ["A Bad Day", "evening", "You've had a rotten one. {pet} notices before you've got your shoes off, and won't leave.", [["Sit on the floor with {pet}", "", "An hour goes by. Nothing's fixed. Everything's better.", "hap+16 hea+2"], ["Go for a long walk together", "", "{pet} finds a stick bigger than the two of you.", "hap+10 hea+4"], ["\"Not now\"", "", "{pet} waits outside the door the whole evening.", "hap-4"]]], null));
  event("jealous", 4, 4, love, ({ p, w }) => scene(p, ["{pet} Has Opinions", "livingroom", `{pet} has climbed between you and ${w.obj.first} and is staring at ${w.obj.first} without blinking.`, [["\"{pet}, be nice\"", "~honest.6", `{pet} rests a chin on ${w.obj.first}'s knee. It's an official approval.`, "rel+6 hap+8", `{pet} sits on ${w.obj.first}'s phone.`, "hap+4 res+4"], ["Move {pet} and get closer", "", "{pet} watches the whole kiss. It's very off-putting, and you both get the giggles.", "spk+10 hap+8"], ["Side with {pet}", "~tease.6", `${w.obj.first} is pretending to be hurt, and is a bit hurt.`, "hap+6", "Sofa. You. Tonight.", "res+10"]]], w));
  event("show", 6, 3, any((p) => /dog|cat|rabbit/i.test(p.species)), (p) => scene(p, ["Best in Show", "stage", "A hall full of brushed animals and people with no other hobbies. {pet} is number 14.", [["Do it properly", "~honest.45", "A rosette! {pet} eats part of it.", "hap+16 mon+300 petfame+10", "{pet} sits down halfway and will not be moved.", "hap+2"], ["Let {pet} be {pet}", "~tease.55", "The judge laughs until they cry. Special prize.", "hap+18 petfame+15", "{pet} wees on a table leg that turns out to be a judge.", "hap-4"]]], null));
  event("famous", 4, 5, any((p) => (p.blFame || 0) >= 10), (p) => scene(p, ["The Internet Wants {pet}", "tvstudio", "A clip of {pet} falling off a chair has four million views. A biscuit company is on the phone.", [["Take the deal", "", "{pet} is the face of a biscuit and behaves like it.", "mon+2500 hap+10 petfame+10"], ["\"{pet} has a private life\"", "", "Very dignified. {pet} licks the floor.", "hap+8"]]], null));
  event("ride", 8, 2, any((p) => KIND(p.species) === "horse"), (p) => scene(p, T.partner() ? ["Two Saddles", "field", "You take {pet} out with your partner on a borrowed pony that hates them.", [["Gallop", "~bold.6", "Wind, noise, grass, and a kiss at the gate with both of you still out of breath.", "spk+18 hap+14", "{pet} stops. You don't.", "hea-6 hap-2"], ["Walk and talk", "", "Two hours of nothing but each other.", "tru+10 spk+8 hap+10"]]] : ["The Long Way Round", "field", "{pet} wants the field, not the path.", [["Let {pet} run", "~bold.65", "You've never gone so fast without paying for it.", "hap+16 hea+3", "Ditch.", "hea-6"], ["Keep it gentle", "", "A slow, golden afternoon.", "hap+10 hea+2"]]], T.partner()));
  event("contest", 6, 3, any((p) => KIND(p.species) === "horse"), (p) => scene(p, ["The County Ribbon", "field", "Your rival has a horse with plaited hair and a horrible smile. So does the horse.", [["Ride to win", "~bold.45", "Clear round! {pet} takes a bow that nobody taught.", "mon+1500 hap+18 petfame+10", "Last fence, then mud. Your rival films it.", "hea-5 hap-6"], ["Ride clean and safe", "~honest.8", "Third. A yellow ribbon and a very happy horse.", "hap+10 mon+300", "Fourth. {pet} was looking at a butterfly.", "hap+2"]]], null));
  event("exotic", 6, 3, any((p) => ["big", "ape", "snake"].includes(KIND(p.species))), (p) => scene(p, ["The Guests", "penthouse", "You've invited people round, and every one of them is pretending {pet} is normal.", [["Make an entrance with {pet}", "~bold.6", "Silence, then envy. You're the story of the year.", "hap+14 looks+2", "{pet} takes a guest's wig.", "mon-800 hap+8"], ["Keep {pet} upstairs", "", "A calm, boring, expensive evening.", "hap+2"]]], null));
  event("old", 9, 2, any((p) => p.age >= Math.max(1, (p.life || 14) * 0.8) && KIND(p.species) !== "fish"), (p) => scene(p, ["Slower Now", "garden", "{pet} still gets up to greet you. It takes longer.", [["One perfect day", "", "The beach, the forbidden sausage, the whole bed. {pet} sleeps smiling.", "hap+12"], ["Vet, and every comfort", "", "A soft bed by the heater and somebody to carry {pet} up the stairs. More good months.", "mon-400 hap+6"], ["Sit together and say thank you", "", "You say all of it. {pet} thumps a tail once.", "hap+8 sma+1"]]], null));
  event("neglect", 10, 3, any((p) => (p.rel ?? 60) < 30), (p) => scene(p, ["{pet} Misses You", "hallway", "{pet} brings you the lead, drops it, and doesn't look hopeful.", [["Clear the afternoon", "", "All is forgiven in under a minute.", "hap+12 petrel+30"], ["\"Tomorrow, I promise\"", "", "{pet} lies down facing the door.", "hap-6"]]], null));
  event("stray", 3, 6, () => (live() && (state.pets || []).length < 4 ? true : null), () => {
    const sp = P() < 0.5 ? "Dog" : "Cat", pet = { name: roll(["Biscuit", "Pickle", "Mabel", "Waffle", "Juno", "Sprout"]), species: sp, breed: sp === "Dog" ? "Mutt" : "Stray", color: roll(["brown", "black", "orange", "gray"]), age: 1 + Math.floor(P() * 5), g: P() < 0.5 ? "m" : "f", rel: 55, expense: 40, life: 14, status: "home" };
    scene(pet, ["Followed Home", "street", "A scruffy {pet} (you've already named it, which is fatal) has followed you for nine streets.", [["Open the door", "", "{pet} walks in as if they've paid the rent for years.", "hap+14 petkeep+1"], ["Find the owner first", "~honest.5", "Nobody's looking. {pet} stays, legally and smugly.", "hap+10 petkeep+1", "A family comes, crying with joy. You cry a bit too.", "hap+6"], ["Shut the door", "", "You think about that face all week.", "hap-6"]]], null);
    T.fx.petkeep = () => { (state.pets ||= []).push(pet); return null; };
  });
  event("present", 3, 8, () => (T.partner() && (state.pets || []).length < 4 && T.partner().obj.rel >= 60 ? T.partner() : null), (w) => {
    const pet = { name: roll(["Noodle", "Bean", "Olive", "Pumpkin", "Mochi"]), species: roll(["Dog", "Cat", "Rabbit"]), breed: "Surprise", color: roll(["white", "golden", "black"]), age: 0, g: P() < 0.5 ? "m" : "f", rel: 70, expense: 40, life: 12, status: "home" };
    T.fx.petkeep = () => { (state.pets ||= []).push(pet); return null; };
    scene(pet, ["The Box Is Moving", "livingroom", `${w.obj.first} hands you a box with holes in it. Inside is {pet}, wearing a ribbon and already chewing it.`, [["Burst into tears", "", "Everyone cries. {pet} wees.", "hap+20 rel+10 petkeep+1"], ["\"We discussed this. We said no\"", "~tease.4", "You hold out for eleven seconds.", "hap+14 petkeep+1", `${w.obj.first} takes the box back. Awful silence.`, "res+12 hap-8"]]], w);
  });
  T.fx.petfame = (n) => { const p = mine()[0]; if (p) p.blFame = (p.blFame || 0) + n; return null; };
  T.fx.petrel = (n) => { mine().forEach((p) => bump(p, n)); return null; };

  /* ================= where you see them ================= */
  const css = document.createElement("style");
  css.textContent = ".bl-petin{position:absolute;bottom:6px;right:8%;width:74px;z-index:3}.bl-petrow{position:absolute;left:70px;bottom:34%;display:flex;gap:4px;z-index:4}.bl-petrow button{border:0;background:none;padding:0;width:54px;height:54px}.bl-petrow img{width:100%}.bl-petface{display:block;width:120px;margin:0 auto}";
  document.head.append(css);
  /* the home screen: your pets sit with you */
  const home = () => {
    const host = document.querySelector(".bl-home, #blHome, .bl-hero") || document.querySelector(".phone");
    let row = document.querySelector(".bl-petrow"); const l = BL.current() === "home" ? mine().slice(0, 3) : [];
    if (!l.length) return row?.remove();
    if (!row) { row = BL.el("div", "bl-petrow"); host.append(row); }
    const key = l.map((p) => p.name + p.species).join(); if (row.dataset.k === key) return; row.dataset.k = key;
    row.replaceChildren(...l.map((p) => { const b = BL.el("button"); b.type = "button"; b.setAttribute("aria-label", p.name); b.append(img(p)); b.onclick = () => openPet(state.pets.indexOf(p)); return b; }));
  };
  BL.onChange(() => setTimeout(home, 100)); setInterval(home, 1500);

  /* their own page: the same one, with a face, a nature, and a choice about babies */
  const open0 = window.openPet;
  if (open0) window.openPet = (i) => {
    open0(i); const p = state.pets[i], list = document.getElementById("sList"); if (!p || !list) return;
    const top = BL.el("div"), face = img(p, "bl-petface"); top.append(face, BL.el("p", "bl-hint big", `${NATURE[nature(p)]}.`)); list.prepend(top);
    if (p.age >= 1 && p.age < (p.life || 14) * 0.6 && !p.blLitter && /dog|cat|rabbit|horse/i.test(p.species)) {
      const b = BL.el("button", "row sm", `Let ${p.name} have babies`); b.type = "button"; list.append(b);
      b.onclick = () => { p.blLitter = state.age; scene(p, ["Tiny Ones", "livingroom", "{pet} is now in charge of a box of small, blind potatoes.", [["Keep one", "", "The smallest one. Obviously.", "hap+16 petkeep+1"], ["Find them all good homes", "~honest.7", "Good people, long goodbyes.", "hap+10 mon+200", "One home falls through, so one stays.", "petkeep+1"]]], null); const kid = { ...p, name: roll(["Dot", "Pip", "Nugget", "Tig"]), age: 0, rel: 70, blNature: undefined, blLitter: 0, blFame: 0 }; T.fx.petkeep = () => { state.pets.push(kid); return null; }; };
    }
  };
})();
