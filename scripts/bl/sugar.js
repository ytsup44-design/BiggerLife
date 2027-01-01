/* BiggerLife sugar stories: a rich older person who spoils you, or, once you are rich yourself, someone you spoil.
   Everyone is 18 or older and usually ten to twenty-five years apart. Money pays for time and company; a night together is always its own yes or no.
   The deal lives on the person as obj.blSugar. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social, R = BL && BL.romance, M = BL && BL.meet;
  if (!S || !R || !M) return;
  const G = (BL.sugar = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const roll = (a) => a[Math.floor(Math.random() * a.length)];
  const cost = (n) => localPrice(n);
  const tell = (say, more = {}) => ({ who: null, say, cam: "wide", ...more });

  const LEVEL = [["comfortable", 6000], ["a millionaire", 30000], ["a billionaire", 140000]];
  /* what they are like: hello, a yes, a no, a jealous line, a goodbye */
  const TYPE = (G.TYPES = {
    lonely: { name: "Lonely and kind", hello: "Forgive me. You were laughing, and I haven't heard that in my house for years.", yes: "That sounds more than fair. I've already told the cook you're coming.", no: "I'm generous, dear, not foolish. Try again?", call: "It's a big table for one person. Would you come?", bye: "You were good company. The best. Go and live, now." },
    control: { name: "Generous, with strings", hello: "I like people who don't look impressed. You're almost managing it.", yes: "Good. I like clear terms. My driver has your address.", no: "No. I decide what things cost.", call: "I'm free at eight. So you are too.", bye: "Nobody leaves me. ...Fine. Leave the watch." },
    wild: { name: "Fun and wild", hello: "I'm bored of everyone I know. Are you afraid of helicopters?", yes: "Deal! Shake on it! No, a proper one! Champagne!", no: "Ha! Cheeky. I like cheeky. But no.", call: "Pack a bag. Don't ask. Bring sunglasses and one lie.", bye: "Oh, don't be sad! We were ridiculous. That's the best thing to be." },
  });
  const LIMITS = { own: "My work comes first", space: "No surprise visits", life: "Our lives stay separate", nights: "Thursdays are mine, all night", dress: "I pick what you wear to bed", texts: "Send me something filthy at work" };
  const PAY = [0.5, 0.75, 1, 1.35, 1.8], PAYNAME = ["Small", "Fair", "Good", "Generous", "Outrageous"];
  const TIME = ["A few evenings a year", "Twice a month", "Whenever they call"];

  G.open = () => state.age >= 18 && !BL.confined();
  G.deals = () => BL.people.list().filter((p) => p.obj.blSugar && p.kind !== "ex" && p.age >= 18);
  G.title = (p) => (p.obj.blSugar.side === "me" ? "Sugar baby" : p.g === "f" ? "Sugar mommy" : "Sugar daddy");
  /* any adult who can pay for it */
  G.canSpoil = () => G.open() && state.money >= cost(LEVEL[0][1]);
  const old = (p) => `${p.obj.first}`;

  /* side "them": they are the rich one */
  G.make = (side = "them") => {
    const p = M.make({ ages: side === "them" ? [state.age + 10, Math.min(82, state.age + 25)] : [Math.max(18, state.age - 25), Math.max(18, state.age < 32 ? state.age : state.age - 10)] });
    const o = p.obj, x = Math.random(), level = x < 0.55 ? 0 : x < 0.92 ? 1 : 2;
    delete o.blWho;
    o.blRich = { side, type: roll(Object.keys(TYPE)), level, heart: roll(["gold", "real", "real", "grow"]), wed: side === "them" && Math.random() < 0.35 };
    if (side === "them") { o.job = roll(["Hotel owner", "Retired surgeon", "Art collector", "Shipping family", "Software founder", "Vineyard owner"]); o.money = [900000, 14e6, 2.4e9][level]; if (o.prof) { o.prof.job = o.job; o.prof.money = o.money; } }
    return M.entry(o);
  };
  G.hello = (p) => (p.obj.blRich.side === "them" ? TYPE[p.obj.blRich.type].hello : roll(["Is that your real watch? Sorry. Hi. I'm terrible at this.", "I've got forty in my account and a very good smile.", "You look like someone who owns a boat. Do you own a boat?"]));

  /* ---- agreeing on the rules ---- */
  G.fresh = () => ({ pay: 2, time: 1, quiet: false, limits: [] });
  /* how the other one feels about the terms: 0 or more is a yes */
  G.mood = (p, d) => {
    const r = p.obj.blRich, them = r.side === "them";
    const base = them ? { lonely: 1.6, control: 0.4, wild: 1.1 }[r.type] : { gold: -0.4, real: 1.4, grow: 0.6 }[r.heart];
    const money = (d.pay - 2) * (them ? -1 : 1), time = (d.time - 1) * (them ? 1.1 : -0.9);
    return base + money + time + (d.quiet ? (them ? 0.7 : -0.3) : 0) - d.limits.length * (them ? (r.type === "control" ? 0.8 : 0.35) : 0) + ((state.stats.Looks || 50) - 50) / 60 + (them && r.type === "control" ? -0.2 : 0) + (d.charm || 0);
  };
  G.allowance = (p, d) => Math.round((cost(LEVEL[p.obj.blRich.side === "them" ? p.obj.blRich.level : 0][1]) * PAY[d.pay]) / 100) * 100;
  G.agree = (p, d) => {
    const o = p.obj, r = o.blRich;
    if (o.blSugar) {
      Object.assign(o.blSugar, { pay: G.allowance(p, d), tier: d.pay, time: d.time, quiet: d.quiet, limits: [...d.limits] });
      say(`${esc(p.name)} and I changed our arrangement.`);
      return M.entry(o);
    }
    const now = M.keep(p, r.side === "them" ? "You agreed on the rules over dinner" : "You offered to take care of things");
    o.blSugar = { v: 1, side: r.side, type: r.type, level: r.level, heart: r.heart, wed: r.wed, pay: G.allowance(p, d), tier: d.pay, time: d.time, quiet: d.quiet, limits: [...d.limits], since: state.age, seen: state.age, feel: 0, missed: 0 };
    o.rel = Math.max(58, o.rel);
    if (r.side === "them") state.money += o.blSugar.pay; else state.money -= Math.min(Math.max(0, state.money), o.blSugar.pay);
    say(r.side === "them" ? `I made an arrangement with ${esc(p.name)}, who is ${LEVEL[r.level][0]}.` : `I started taking care of ${esc(p.name)}.`);
    if (state.lovers.length) S.cheat(now);
    renderStats();
    return now;
  };
  G.table = (p, d = G.fresh(), tries = 3) => {
    const r = p.obj.blRich, them = r.side === "them";
    const sheet = BL.sheet("blDeal", "The Arrangement"), { body, close } = sheet;
    const draw = (line) => {
      body.replaceChildren();
      const top = BL.el("div", "bl-dealtop"), talk = BL.el("p", "bl-dealsay", line);
      top.append(npcFace(p.obj.look, p.g, p.age, G.mood(p, d) >= 0 ? "happy" : "sad", "bl-bigface"), talk);
      body.append(top, BL.el("p", "bl-hint", `${p.obj.first}, ${p.age}. ${them ? BL.text(TYPE[r.type].name) : ""}`));
      const step = (label, value, key, max) => {
        const row = BL.el("div", "bl-step");
        const b = (t, by) => { const e = BL.el("button", "", t); e.type = "button"; e.dataset.deal = `${key}${by}`; e.setAttribute("aria-label", `${label} ${t}`); e.disabled = d[key] + by < 0 || d[key] + by > max; e.onclick = () => { d[key] += by; draw((!them && G.haggle && G.haggle(p, key, by)) || talk.textContent); }; return e; };
        const mid = BL.el("div"); mid.append(BL.el("small", "", BL.text(label)), BL.el("b", "", value));
        row.append(b("−", -1), mid, b("+", 1));
        body.append(row);
      };
      step(them ? "Your allowance" : "What you give", `${BL.text(PAYNAME[d.pay])}: ${usd(G.allowance(p, d))} ${BL.text("a year")}`, "pay", 4);
      step("Time together", BL.text(TIME[d.time]), "time", 2);
      const chips = BL.el("div", "bl-chips");
      const chip = (label, on, fn) => { const b = BL.el("button", on ? "on" : "", BL.text(label)); b.type = "button"; b.setAttribute("aria-pressed", String(!!on)); b.onclick = () => { fn(); draw(talk.textContent); }; chips.append(b); };
      chip("Keep it secret", d.quiet, () => (d.quiet = !d.quiet));
      if (them) Object.entries(LIMITS).forEach(([k, label]) => chip(label, d.limits.includes(k), () => (d.limits = d.limits.includes(k) ? d.limits.filter((x) => x !== k) : [...d.limits, k])));
      if (!them && G.charm) G.charm(body, p, d, draw);
      const m = G.mood(p, d), bar = BL.el("div", "bl-spark"), u = BL.el("u");
      bar.append(BL.el("span", "", BL.text(m >= 0.8 ? "Very happy" : m >= 0 ? "Interested" : m > -1 ? "Doubtful" : "Offended")), u);
      bar.style.setProperty("--sp", `${Math.round(cl(50 + m * 25))}%`);
      const go = BL.el("button", "bl-go", BL.text("Shake hands")), no = BL.el("button", "bl-plain", BL.text("Walk away"));
      go.type = no.type = "button";
      go.onclick = () => {
        if (G.mood(p, d) >= 0) { close(); const now = G.agree(p, d); notice(BL.text("A deal"), esc(`${p.obj.first}: "${them ? TYPE[r.type].yes : "Really? For me? Okay. Okay! Wow."}"`), null, true); return now; }
        tries--;
        if (tries <= 0) { close(); notice(BL.text("No deal"), esc(p.obj.blSugar ? `${p.obj.first}: "Then we leave it the way it was."` : `${p.obj.first} folds the napkin and stands up. "We want different things."`), null, true); return; }
        draw(them ? TYPE[r.type].no : "I'd feel strange about that. Could we change it a bit?");
      };
      no.onclick = () => { close(); notice(BL.text("No deal"), esc(`${p.obj.first}: "I respect that. Truly."`), null, true); };
      body.append(chips, bar, BL.el("p", "bl-hint", BL.text("This is for time and company. Anything more is always a separate yes or no, for both of you.")), go, no);
    };
    draw(them ? "Let's be adults about this. What would make you happy?" : "So. How would this work?");
    return sheet;
  };
  /* dinner first, then the table */
  G.meet = async (p) => {
    const life = state.lifeId;
    if (BL.cinema.enabled()) await BL.cinema.play({ key: "sugarmeet", title: BL.text("A Polite Proposal"), bg: "restaurant", near: "in", pose: "table", music: "dinner", cast: [M.me({ look: "formal" }), M.actor(p)], beats: [
      tell(p.obj.blRich.side === "them" ? "A private room, one candle, and a menu without prices." : "You order for two. They stare at the prices and go pale."),
      { who: 1, say: "You came. I wasn't sure you would.", act: "talk" },
      ...(p.obj.blRich.wed ? [tell("There's a pale line on the ring finger. You notice. They notice you noticing.")] : []),
      { who: 1, say: p.obj.blRich.side === "them" ? "I have more money than time, and more rooms than people. I'd like to change one of those." : "I'm not good at being looked after. But I'd like to try.", act: "shy" },
    ] });
    if (state.lifeId === life && !state.dead) G.table(p);
  };

  /* ---- evenings only money can buy ---- */
  const o = (label, tone, say, feel = 1) => ({ label, tone, say, feel });
  const TRIPS = (G.TRIPS = {
    shopping: { label: "Shopping Spree", bg: "boutique", music: "playful", price: 1500, open: "The shop has closed. For everyone except you.", asks: [
      ["You try on something ridiculous.", [o("Do a full catwalk", "bold", "Ha! We're taking it. We're taking the shoes too."), o("Ask for their honest opinion", "honest", "Honestly? You looked happiest in your own coat."), o("Check the price tag and gasp", "tease", "Don't look at that. Never look at that.")]]],
      mine: [["They come out of the fitting room in something ridiculous.", [o("Clap like it's a fashion show", "bold", "Stop it! ...Okay. One more walk."), o("Tell them the first one was better", "honest", "The cheap one? Really? ...I loved the cheap one."), o("Hide the price tag", "tease", "I saw that. How many zeros WAS that?")]]],
      gift: () => { state.stats.Looks = clamp(state.stats.Looks + 2); return "a coat that costs more than a car"; } },
    jet: { label: "Private Jet", bg: "jet", music: "lounge", price: 9000, open: "The pilot knows your name and how you like your eggs.", asks: [
      ["\"Pick a city. Any city.\"", [o("Somewhere warm", "sweet", "Turn left, captain! It's about to be summer."), o("Somewhere neither of us has been", "bold", "At my age? That's a short list. Wonderful."), o("Home. Just the long way round", "honest", "You're a strange one. Tea, then. And clouds.")]]],
      mine: [["\"Wait. We can go anywhere?\"", [o("Somewhere warm", "sweet", "I've never packed for warm. I need a hat!"), o("Somewhere neither of us has been", "bold", "That's easy. I've been to two places."), o("You pick", "honest", "Me? Okay. Somewhere with very old trees.")]]],
      gift: () => { fx({ Happiness: 4 }, ""); return "a suntan"; } },
    gala: { label: "The Winter Gala", bg: "gala", music: "dinner", price: 2500, open: "Chandeliers, violins, and four hundred people pretending not to stare.", asks: [
      ["A woman in diamonds asks how you two know each other.", [o("\"We met over bad champagne\"", "tease", "Perfect. True, and it tells her nothing."), o("\"I'm the entertainment\"", "bold", "Her face! I'll be laughing until March."), o("Let them answer", "honest", "I said you're a dear friend. It surprised me how much I meant it.")]]],
      gift: () => { if (state.job) state.job.perf = cl((state.job.perf || 50) + 6); if (state.art) state.art.fame = cl((state.art.fame || 0) + 1); return state.job ? "a promise from my boss's boss" : "a pocket full of important phone numbers"; } },
    penthouse: { label: "The Penthouse", bg: "penthouse", music: "tender", price: 4000, open: "The lift opens straight into the living room. The city is all windows.", asks: [
      ["\"There's a room here. It could be yours, some nights.\"", [o("\"I'd need my own key\"", "bold", "It's already in your coat pocket."), o("\"It's lonely up here, isn't it?\"", "honest", "...Nobody's ever said that. Yes. It is.", 3), o("Bounce on the very expensive sofa", "tease", "That's Italian! Move over. I've always wanted to.")]]],
      mine: [["\"You can see my old street from up here.\"", [o("\"Show me\"", "sweet", "There. Behind the gas station. The one light that's on."), o("\"It gets lonely up here\"", "honest", "...I didn't think it would. I'm glad you said it.", 3), o("Bounce on the very expensive sofa", "tease", "We're allowed to do that? Move over!")]]],
      gift: () => { fx({ Happiness: 3 }, ""); return "my own key"; } },
  });
  G.trip = async (p, k) => {
    const t = TRIPS[k], s = p.obj.blSugar, me = s.side === "me", life = state.lifeId;
    if (s.trip === state.age) return BL.closeup.reply({ ok: false, line: "Again? Let me sit down for a year first.", act: "nod" });
    if (me && cost(t.price) > state.money) return BL.closeup.reply({ ok: false, line: "Let's stay in instead. I'll make toast.", act: "nod" });
    s.trip = s.seen = p.obj.seenAt = state.age;
    if (me) state.money -= cost(t.price);
    let feel = 1;
    BL.closeup.hide();
    const beats = [tell(t.open), ...((me && t.mine) || t.asks).flatMap(([q, opts]) => [/^"/.test(q) ? { who: 1, say: q.replace(/^"|"$/g, ""), act: "talk" } : tell(q), { ask: "What do you do?", reply: opts.map((x) => ({ label: x.label, tone: x.tone, run: () => { feel += x.feel + R.fits(p, x.tone); }, then: { who: 1, say: x.say, act: "cheer", face: "laugh" } })) }]), ...(G.hot ? G.hot(p, k, (n) => (feel += n)) : []), { who: 1, say: roll([me ? "I keep thinking somebody will ask me to leave. Thank you." : "You're the only person who doesn't want something. Well. You do. But you're honest about it.", "I'd forgotten evenings could be this short.", "Stay for one more song. Not because of the deal."]), act: "shy", face: "blush" }];
    if (BL.cinema.enabled()) await BL.cinema.play({ key: "trip", title: BL.text(t.label), bg: t.bg, near: "in", music: t.music, cast: [M.me({ look: "formal" }), M.actor(p)], beats });
    if (state.lifeId !== life || state.dead) return;
    s.feel += feel;
    R.tried(p, `trip:${k}`);
    p.obj.rel = cl(p.obj.rel + 6);
    fx({ Happiness: 5 }, "");
    BL.remember(p, (me && { shopping: "The shop that closed just for the two of you", penthouse: "You watched the city from the top floor" }[k]) || { shopping: "The shop that closed just for you", jet: "You picked a city from the sky", gala: "The night of the winter gala", penthouse: "They gave you your own key" }[k] || t.mem);
    const got = me ? "" : t.gift();
    say(`${esc(p.name)} and I had an evening money can buy: ${t.label.toLowerCase()}${got ? `. I came home with ${got}` : ""}.`);
    renderStats();
    const now = BL.people.find(p.obj);
    now ? BL.closeup.open(now) : BL.closeup.close();
  };

  /* ---- how it ends, or doesn't ---- */
  G.end = (p, how) => {
    const s = p.obj.blSugar;
    if (!s) return;
    delete p.obj.blSugar;
    p.obj.blWasSugar = true;
    p.obj.rel = cl(how === "kind" ? p.obj.rel : p.obj.rel - 25);
    BL.remember(p, how === "kind" ? "You ended the arrangement as friends" : "The arrangement ended badly");
    say(`My arrangement with ${esc(p.name)} is over.`);
    renderStats();
  };
  G.real = (p) => {
    delete p.obj.blSugar;
    p.obj.blWasSugar = true;
    R.add(p, 20);
    if (state.lovers.includes(p.obj)) say(`${esc(p.name)} and I stopped counting money.`);
    else if (state.lovers.length) { S.cheat(p, true); say(`${esc(p.name)} and I stopped counting money. I haven't told anyone.`); }
    else BL.love.promote(p);
    BL.remember(p, "You stopped the money, and stayed");
  };
  const note = (t, x) => notice(BL.text(t), esc(x), null, true);
  const card = (p, title, lead, choices, mood = "happy") => jCard({ tag: "Relationship", iconSrc: "act/love.png", title: BL.text(title), person: { name: esc(p.name), look: p.obj.look, g: p.g, age: p.age, mood }, lead: esc(lead), choices: choices.map(([l, f]) => [BL.text(l), () => { if (p.obj.blSugar) f(p.obj.blSugar); renderStats(); }]) });
  const rel = (p, n) => (p.obj.rel = cl(p.obj.rel + n));
  /* id: when it can happen, how likely it is to be picked, what happens */
  const EV = (G.EVENTS = {
    call: { side: "them", w: (s) => 1 + s.time * 2, when: (s) => !s.limits.includes("space"), go: (p) => card(p, "The Phone Rings", `${old(p)}: "${TYPE[p.obj.blSugar.type].call}"`, [
      ["Go", (s) => { s.seen = state.age; s.feel++; rel(p, 5); fx({ Happiness: 3 }, ""); note("A good evening", "Three courses, two stories you've heard before, and one you hadn't."); }],
      ["Make up an excuse", (s) => { s.missed++; if (Math.random() < 0.6) note("\"Poor you\"", `${old(p)} sends soup to your door. You feel awful. It's great soup.`); else { rel(p, -8); note("Caught", `${old(p)}: "Your cousin's wedding. The same cousin? He's marrying a lot."`); } }],
      ["Say you can't tonight", (s) => { s.missed++; rel(p, s.limits.includes("own") ? 0 : -3); note("Honest", s.limits.includes("own") ? "\"Your work comes first. We agreed. Next week, then.\"" : "\"At least you're honest. Next week, then.\""); }]]) },
    jealous: { side: "them", w: 2, when: (s) => s.type === "control" || s.feel >= 5, go: (p) => card(p, "Who Was That?", `${old(p)} saw a photo of you with somebody else. "I don't pay to be made a fool of. Who is it?"`, [
      ["\"You don't own my time\"", (s) => { if (s.limits.includes("life")) { rel(p, 3); note("A deal is a deal", "\"Separate lives. I remember. I just didn't think I'd mind.\""); } else { rel(p, -10); s.pay = Math.round(s.pay * 0.8); note("A smaller envelope", "The next envelope is thinner. That's a message."); } }],
      ["Calm them down", () => { rel(p, 2); note("It's fine", "It's fine. But they've started asking where you are."); }],
      ["End the arrangement", () => { G.end(p, "bad"); note("The driver", "\"My driver will collect the car.\" You'd forgotten the car wasn't yours."); }]], "angry") },
    spouse: { side: "them", w: 3, when: (s) => s.wed, go: (p) => { p.obj.blSugar.wed = false; p.obj.blSugar.taken = true; card(p, "Somebody's Husband, Somebody's Wife", `A stranger sits down at your table. "I'm married to ${old(p)}. Twenty-two years. I'd like to know your name before I decide who I'm angry at."`, [
      ["Tell the truth", (s) => { s.told = true; rel(p, -6); state.stats.Happiness = clamp(state.stats.Happiness - 3); note("A long coffee", "You talk for an hour. They pay the bill. That's somehow the worst part."); }],
      ["Say you didn't know", () => note("The ring", "\"There's a mark on the finger the size of a coin. You knew.\"")],
      ["Apologize and end it", () => { G.end(p, "kind"); note("The right thing", "You send the key back in an envelope. You sleep well for the first time in months."); }]], "sad"); } },
    gossip: { side: "any", w: 2, when: (s) => !s.quiet, go: (p) => card(p, "People Talk", state.school && state.school.college ? "Somebody posts a photo of you getting out of a very long car. The whole campus has a theory." : `Somebody ${state.job ? "at work" : "on your street"} saw the car, the watch and the driver. They've started calling you "Your Highness".`, [
      ["Own it", () => { fx({ Happiness: 2 }, ""); note("So what?", "You say \"Yes. And?\" There's nothing left to whisper."); }],
      ["Deny everything", () => { if (state.job) state.job.perf = cl((state.job.perf || 50) - 3); note("Nobody believes you", "You say it's your aunt's car. Your aunt has a bicycle."); }],
      ["Ask who posted it", () => { state.stats.Smarts = clamp(state.stats.Smarts + 1); note("Kevin", "It was Kevin. It's always Kevin."); }]]) },
    friend: { side: "any", w: 2, when: () => state.friends.some((f) => !f.blSugar && f.rel > 40), go: (p) => { const f = roll(state.friends.filter((x) => !x.blSugar && x.rel > 40)); card(p, "A Friend Asks", `${f.first} puts down the cup. "I'm not judging. I'm a bit jealous, honestly. But are you okay? With ${old(p)}?"`, [
      ["Talk about it honestly", () => { f.rel = cl(f.rel + 7); fx({ Happiness: 3 }, ""); note("Good friend", `${f.first}: "Then I'm happy. And if it ever stops being good, you call me."`); }],
      ["\"You're just jealous\"", () => { f.rel = cl(f.rel - 10); note("Cold coffee", `${f.first}: "I said that already. It wasn't the important part."`); }]]); } },
    door: { side: "them", w: 2, go: (p) => card(p, "An Open Door", `${old(p)}: "I had lunch with a man who owes me a favor. What do you want to do with your life?"`, [
      ["Ask for help with your career", (s) => { s.feel++; if (state.job) { state.job.perf = cl((state.job.perf || 50) + 14); note("A phone call", "On Monday your boss is suddenly very interested in your ideas."); } else { state.stats.Smarts = clamp(state.stats.Smarts + 3); note("A teacher", "You get lessons from someone who used to run half the city."); } }],
      ["Ask them to invest in you", () => { const n = cost(8000 * (1 + p.obj.blSugar.level * 3)); state.money += n; note("Seed money", `${usd(n)}, and one piece of advice: "Don't buy a boat."`); }],
      ["\"I want to earn it myself\"", (s) => { s.feel += 2; rel(p, 8); note("Respect", "\"Hm. My own children never said that.\""); }]]) },
    stop: { side: "any", w: 3, when: (s) => s.feel >= 5, go: (p) => card(p, "Without the Money", p.obj.blSugar.side === "me" ? `${old(p)} pushes the envelope back. "I don't want this anymore. I want to know if you'd still come."` : `${old(p)}: "I'd like to stop paying you. And I'd like you to stay. I'm aware of how that sounds."`, [
      ["\"I'd stay anyway\"", () => { G.real(p); note("Something real", `${old(p)}: "Then I'm the richest person I know. Awful line. I mean it."`); }],
      ["\"I like how things are\"", (s) => { s.feel -= 3; rel(p, -8); note("A quiet drive", "\"Of course. Forget I asked.\" Neither of you forgets."); }],
      ["\"No. I'm sorry\"", () => { G.end(p, "kind"); note("Goodbye", p.obj.blRich && p.obj.blRich.side === "them" ? TYPE[p.obj.blRich.type].bye : "\"Take care of yourself.\""); }]]) },
    marry: { side: "them", w: 2, when: (s) => s.feel >= 9 && !s.wed && !s.taken && !state.lovers.length, go: (p) => card(p, "A Small Blue Box", `${old(p)} slides a small blue box across the table. "I'm not buying you. I tried that. I'm asking."`, [
      ["Say yes", () => { G.real(p); p.obj.bride = true; say(`${esc(p.name)} and I are engaged.`); note("Yes", "The whole restaurant claps. They own the restaurant, but still. Plan the wedding from their card."); }],
      ["Say no, gently", () => { G.end(p, "kind"); note("Keep it", "\"Keep the ring. No, really. I've got a drawer of them. That's the problem, isn't it?\""); }]]) },
    replaced: { side: "them", w: 2, when: (s) => s.missed >= 3 && s.feel < 5, go: (p) => card(p, "Someone Younger", `There's someone else in your chair. Same coat. Same watch. ${old(p)}: "You were busy. You're always busy."`, [
      ["Wish them luck and leave", () => { G.end(p, "kind"); fx({ Happiness: -2 }, ""); note("Head high", "You leave the watch on the table. Then you go back and take the watch."); }],
      ["Make a scene", () => { G.end(p, "bad"); fx({ Happiness: 1 }, ""); note("The soup", "You're no longer welcome at that restaurant. The soup was worth it."); }]]) },
    will: { side: "them", w: 4, when: (s, p) => p.age >= 72 && p.kind !== "lover", go: (p) => { const share = cost([20000, 250000, 3e6][p.obj.blSugar.level]); card(p, "The Reading of the Will", `${old(p)} died in their sleep, in clean sheets, with your photo by the bed. Three grown children and a lawyer look at you. You're in the will: ${usd(share)}.`, [
      ["Take what they left you", () => { gone(p); state.money += share; fx({ Happiness: -4 }, ""); say(`${esc(p.name)} left me ${usd(share)}.`); note("A letter", "There's a letter too. \"Spend it on something loud. Think of me.\""); }],
      ["Fight for more", () => { gone(p); if (Math.random() < 0.4) { state.money += share * 2; say(`I won a court case over ${esc(p.name)}'s will.`); note("You win", `The judge agrees. ${usd(share * 2)}. The youngest son spits on your shoe.`); } else { const fee = Math.min(Math.max(0, state.money), cost(9000)); state.money -= fee; say(`I lost a court case over ${esc(p.name)}'s will.`); note("You lose", `The lawyers cost ${usd(fee)}. The will is thrown out. Nobody gets the photo back either.`); } }],
      ["Give it to the children", () => { gone(p); fx({ Happiness: 3 }, ""); note("The daughter", `The daughter follows you outside. "${old(p)} laughed more, that last year. Thank you."`); }]], "sad"); } },
    more: { side: "me", w: 3, when: () => state.money >= cost(18000), go: (p) => card(p, "Just One Little Thing", `${old(p)}: "You know I never ask. But there's this car."`, [
      ["Buy it", (s) => { const n = Math.min(Math.max(0, state.money), cost(18000)); state.money -= n; rel(p, 6); s.asks = (s.asks || 0) + 1; note("Red, of course", s.heart === "gold" ? "By the weekend, there's a boat they'd like to show you." : "They pick you up in it and drive you to the sea. They cry a bit."); }],
      ["Say no", (s) => { if (s.heart === "gold") { rel(p, -15); note("Very quiet", "They're tired tonight. And tomorrow. And all of next week."); } else { rel(p, 4); note("\"Fair enough\"", "\"Worth a try! Shall we get chips instead?\" You get chips. It's a great night."); } }]]) },
    test: { side: "me", w: 2, when: (s) => !s.tested, go: (p) => card(p, "A Small Test", `You wonder what would be left without the money. You could tell ${old(p)} that you've lost everything.`, [
      ["Try it", (s) => { s.tested = true; if (s.heart === "gold") { G.end(p, "bad"); note("An answer", "They pack in eleven minutes. It hurts less than you'd feared, and more than you'd admit."); } else { s.heart = "real"; s.feel += 4; rel(p, 12); note("An answer", `${old(p)} empties a jar of coins on the table. "It's two hundred and six. It's yours. We'll manage."`); } }],
      ["Don't", (s) => { s.tested = true; note("Better not to know", "You put the thought back where you found it."); }]]) },
    young: { side: "me", w: 2, go: (p) => card(p, "Up on the Table", `${old(p)} pulls you onto the dance floor. You're the oldest person in the room by a mile. Nobody cares.`, [
      ["Dance until it hurts", (s) => { s.feel += 2; rel(p, 6); fx({ Happiness: 7, Health: -1 }, ""); note("Your knees", "Your knees file a complaint. You feel twenty-five. It's worth every step."); }],
      ["Watch, and hold the coats", (s) => { s.feel++; fx({ Happiness: 3 }, ""); note("The coats", "They wave at you after every song. Every single one."); }]]) },
  });
  function gone(p) {
    delete p.obj.blSugar;
    p.obj.dead = true;
    [state.friends, state.lovers].forEach((l) => l.includes(p.obj) && l.splice(l.indexOf(p.obj), 1));
    say(`${esc(p.name)} died at ${p.age}.`);
  }
  /* two arrangements at once: names, stories and gifts get mixed up */
  G.mixup = (a, b) => {
    const right = roll([a, b]), wrong = right === a ? b : a;
    const act = (f) => () => { if (right.obj.blSugar) f(); renderStats(); };
    /* no face on this card: whose message it is, is the question */
    jCard({ tag: "Relationship", iconSrc: "act/love.png", title: BL.text("Which One Is This?"), lead: esc(`Your phone lights up: "I loved Tuesday. Wear the blue thing again." No name. It's ${a.obj.first} or ${b.obj.first}. ${right.obj.first}'s ring is in the photo, if you look closely.`), choices: [
      [`"Anything for you, ${right.obj.first}"`, () => { rel(right, 5); note("Phew", "Correct. You start a spreadsheet."); }],
      [`"Anything for you, ${wrong.obj.first}"`, () => { rel(right, -22); right.obj.blSugar.feel = Math.max(0, right.obj.blSugar.feel - 4); if (right.obj.rel < 30) { G.end(right, "bad"); note("One less", `${right.obj.first}: "Who is ${wrong.obj.first}?" That's the last message you get.`); } else note("\"Who?\"", `${right.obj.first}: "Who is ${wrong.obj.first}? ...Never mind. I don't want to know."`); }],
      ["\"New phone, who's this?\"", () => { rel(right, -5); note("Smooth", right.obj.blSugar.side === "me" ? "\"You bought us matching phones. Nice try.\"" : "\"I bought you that phone.\""); }]]
      .map(([l, f]) => [esc(BL.text(l)), act(f)]).sort(() => Math.random() - 0.5) });
  };
  G.year = () => {
    /* a breakup ends the arrangement too */
    state.exes.forEach((x) => delete x.blSugar);
    const deals = G.deals();
    if (BL.confined()) return;
    deals.forEach((p) => {
      const s = p.obj.blSugar;
      if (s.side === "them") { state.money += s.pay; say(`${esc(p.name)} gave me ${usd(s.pay)}.`); }
      else if (state.money >= s.pay) { state.money -= s.pay; say(`I gave ${esc(p.name)} ${usd(s.pay)}.`); }
      else { G.end(p, s.heart === "gold" ? "bad" : "kind"); queuePopup(() => note("Empty pockets", `You can't pay ${p.obj.first} this year. ${s.heart === "gold" ? "They were gone by lunch." : "\"I never cared about that,\" they say. They still text you."}`)); }
      if (state.lovers.length) S.cheat(p);
    });
    const now = G.deals();
    if (now.length >= 2 && Math.random() < 0.35) queuePopup(() => { const l = G.deals(); if (l.length >= 2 && !BL.confined()) G.mixup(l[0], l[1]); });
    else if (now.length) {
      const p = roll(now), s = p.obj.blSugar;
      const pool = Object.entries(EV).filter(([k, e]) => (e.side === "any" || e.side === s.side) && k !== s.last && (!e.when || e.when(s, p))).flatMap(([k, e]) => Array(typeof e.w === "function" ? e.w(s) : e.w).fill(k));
      const k = p.age >= 80 && s.side === "them" && p.kind !== "lover" ? "will" : roll(pool);
      if (k && (k === "will" || Math.random() < 0.85)) { s.last = k; queuePopup(() => p.obj.blSugar && BL.people.find(p.obj) && !BL.confined() && EV[k].go(M.entry(p.obj))); }
    } else if (G.open() && !R.old() && state.age >= 20 && state.age <= 34 && (state.stats.Looks || 0) >= 55 && !state.blNoSugar && Math.random() < 0.05) queuePopup(() => G.open() && G.noticed(), 1);
    renderStats();
  };
  G.noticed = () => {
    const p = G.make();
    jCard({ tag: "Love", iconSrc: "act/love.png", title: BL.text("A Card on a Silver Tray"), person: { name: esc(p.name), look: p.obj.look, g: p.g, age: p.age, mood: "happy" }, lead: esc(`Someone at the next table has paid your bill. ${p.name}, ${p.obj.job}. On the card: "${TYPE[p.obj.blRich.type].hello} Dinner?"`), choices: [
      [BL.text("Accept the dinner"), () => setTimeout(() => void M.calm(() => G.meet(p)), 200)], [BL.text("Send a thank-you and leave"), () => note("Well brought up", "\"How charming,\" says the card you get back.")], [BL.text("Not my kind of thing, ever"), () => { state.blNoSugar = true; note("Noted", "Nobody will offer again unless you go looking."); }]] });
  };
  BL.yearly(G.year);

  /* ---- an evening among the rich ---- */
  const PLACES = { yacht: ["Yacht Party", "love-yacht", 120, "Everyone here is barefoot and worth millions."], gala: ["Charity Gala", "gala", 200, "The soup has gold in it. Nobody mentions it."], golf: ["Golf Club", "park", 60, "Checked trousers, quiet voices, very large cars."] };
  G.out = () => {
    if (!G.open()) return;
    screen.classList.remove("open");
    const b = state.blLux && state.blLux.age === state.age ? state.blLux : (state.blLux = { age: state.age, n: 0 });
    const spoil = G.canSpoil(), { body, close } = BL.sheet("blLux", "High Society");
    body.append(BL.el("p", "bl-hint", BL.text("Dress well, smile, and see who sits down next to you.")), BL.el("h3", "", BL.text("Where to?")));
    let side = "them";
    const box = BL.el("div", "bl-venues");
    const sides = BL.el("div", "bl-chips");
    if (spoil) [["them", "Meet someone richer"], ["me", "Meet someone to spoil"]].forEach(([k, l]) => { const c = BL.el("button", k === side ? "on" : "", BL.text(l)); c.type = "button"; c.dataset.side = k; c.onclick = () => { side = k; sides.querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === c)); }; sides.append(c); });
    Object.entries(PLACES).forEach(([k, [label, bg, price, open]]) => {
      const v = BL.el("button");
      v.type = "button"; v.dataset.lux = k; v.disabled = b.n >= 2 || cost(price) > state.money;
      v.style.backgroundImage = `linear-gradient(#0000 40%, #000c), url(bl/scene-${bg}.webp)`;
      v.append(BL.el("b", "", BL.text(label)), BL.el("span", "", usd(cost(price))));
      v.onclick = async () => {
        close(); b.n++; state.money -= cost(price);
        const luck = Math.random() < 0.45 + ((state.stats.Looks || 50) - 50) / 160, p = luck ? G.make(side) : null, life = state.lifeId;
        say(`I spent an evening in high society: ${label.toLowerCase()}.`); fx({ Happiness: 2 }, "");
        if (BL.cinema.enabled()) await BL.cinema.play({ key: "lux", title: BL.text(label), bg, near: k === "golf" ? "out" : "in", music: "lounge", cast: [M.me({ look: "formal" })], beats: [tell(open), ...(p ? [tell("Someone sits down next to you.", { swap: [1, M.actor(p)] }), { who: 1, say: G.hello(p), act: "talk" }] : [tell("You talk to a duke, a dentist and a very small dog. The dog was the best of them.")])] });
        if (p && state.lifeId === life && !state.dead) void G.meet(p);
      };
      box.append(v);
    });
    body.append(box, ...(spoil ? [sides] : []), BL.el("p", "bl-hint", b.n >= 2 ? BL.text("That's enough small talk for one year.") : ""));
  };
  (BL.townRows ||= []).push(["highsociety", "love", "act/gamble.png", "High Society", "Galas, yachts and rich strangers", () => G.open() && !R.old(), G.out]);

  /* ---- on their card ---- */
  BL.closeup.extend((p, tab) => {
    const s = p.obj.blSugar;
    if (!s) return [];
    if (tab === "hang") return Object.entries(TRIPS).map(([k, t]) => ({ id: `trip-${k}`, label: s.side === "me" ? `${BL.text(t.label)} (${usd(cost(t.price))})` : t.label, fn: () => void G.trip(p, k) }));
    if (tab === "give") return [{ id: "renegotiate", label: "Change the Deal", fn: () => { if (s.talked === state.age) return BL.closeup.reply({ ok: false, line: "We shook hands. Ask me next year.", act: "nod" }); s.talked = state.age; p.obj.blRich = { side: s.side, type: s.type, level: s.level, heart: s.heart, wed: s.wed }; BL.closeup.close(); G.table(p, { pay: s.tier ?? 2, time: s.time, quiet: s.quiet, limits: [...s.limits] }); } }];
    if (tab === "drama") return [{ id: "endsugar", label: "End the Arrangement", cls: "red", fn: () => BL.closeup.ask("How do you end it?", [
      { id: "end-kind", label: "Kindly, over dinner", cls: "pink", fn: () => { G.end(p, "kind"); BL.closeup.reply({ ok: true, line: s.side === "me" ? "Thank you for everything. I mean the talks." : TYPE[s.type].bye, act: "nod", mood: "sad" }); } },
      { id: "end-text", label: "By message", cls: "red", fn: () => { G.end(p, "bad"); BL.closeup.reply({ ok: false, line: "A text. After everything. A text.", act: "no", mood: "angry" }); } },
      { id: "back", label: "Back", cls: "", fn: () => BL.closeup.redraw() }]) }];
    return [];
  });
})();
