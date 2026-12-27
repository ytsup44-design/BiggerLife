/* BiggerLife far away: people from other countries, love over a long distance, and travelling to meet.
   While one of you is visiting, they count as living here (obj.livesIn waits in obj.blLivesIn until the next birthday), so every date and choice works. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social, R = BL && BL.romance, M = BL && BL.meet;
  if (!S || !R || !M) return;
  const A = (BL.abroad = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  A.name = (code) => (COUNTRIES[code] || [code])[0];
  A.city = (code) => (COUNTRIES[code] || [])[1] || A.name(code);
  A.list = () => Object.keys(COUNTRIES).map((k) => [k, A.name(k)]).sort((a, b) => a[1].localeCompare(b[1]));
  A.far = (o) => !!(o.livesIn && o.livesIn !== state.country);
  A.fare = () => localPrice(650);
  /* gives someone a nationality: a name and looks to match, and maybe a home over there */
  A.from = (o, code, far) => {
    const age = loverAge(o);
    if (code && COUNTRIES[code] && code !== state.country) {
      o.first = uname(o.g, code);
      o.last = ulast(code);
      o.look = randomLook(o.g, age, code);
      o.blNat = code;
      if (far) o.livesIn = code;
    } else o.blNat = state.country;
    return o;
  };
  const near = (o) => { o.blLivesIn = o.livesIn; delete o.livesIn; };
  BL.yearly(() => {
    [...state.lovers, ...state.friends, ...state.exes].forEach((o) => { if (o.blLivesIn) { if (!o.livesIn && o.blLivesIn !== state.country) o.livesIn = o.blLivesIn; delete o.blLivesIn; } });
    const l = state.lovers.find(A.far);
    if (l && !BL.confined() && Math.random() < 0.55) queuePopup(() => A.far(l) && state.lovers.includes(l) && A.event(BL.people.find(l)));
  });

  const talk = (r) => BL.closeup.reply(r);
  const CALLS = ["You froze with your mouth open. I took a picture.", "Show me your window. I want to see your weather.", "It's four in the morning here. Worth it.", "My mother just walked past and waved at you.", "Let's eat dinner together. Mine's breakfast.", "You look tired. A lovely kind of tired.", "I moved the phone so it's like you're on the chair.", "Don't hang up. You hang up. No, don't."];
  A.call = (p) => {
    const o = p.obj, b = o.blCalls && o.blCalls.age === state.age ? o.blCalls : (o.blCalls = { age: state.age, n: 0 });
    if (b.n >= 4) return talk({ ok: false, line: "I'm falling asleep on the keyboard. Tomorrow?", act: "nod" });
    b.n++;
    o.seenAt = state.age;
    o.rel = cl(o.rel + (b.n < 3 ? 4 : 1));
    if (S.romantic(p)) R.add(p, b.n < 3 ? 7 : 2);
    if (b.n === 1) { say(R.old() ? `I sent ${esc(p.name)} a long letter across the sea.` : `I talked to ${esc(p.name)} on video for hours.`); BL.remember(p, "You talked across the ocean"); }
    renderStats();
    talk({ ok: true, line: R.pick("abroad.call", CALLS), act: "wave", face: "laugh", mood: "happy" });
  };
  A.visit = async (p, theirs = false) => {
    const o = p.obj, where = o.livesIn, life = state.lifeId, city = A.city(where);
    if (!theirs) state.money -= Math.min(Math.max(0, state.money), A.fare());
    near(o);
    o.seenAt = state.age;
    o.rel = cl(o.rel + 10);
    if (S.romantic(p)) R.tried(p, `visit:${where}`), R.add(p, 14);
    fx({ Happiness: 7 }, "");
    BL.remember(p, theirs ? "They flew across the world to see you" : `You flew to ${A.name(where)} to see them`);
    say(theirs ? `${esc(p.name)} came all the way from ${A.name(where)} to see me.` : `I flew to ${A.name(where)} to see ${esc(p.name)}.`);
    renderStats();
    BL.closeup.hide();
    if (BL.cinema.enabled()) await BL.cinema.play({ key: "visit", title: BL.text(theirs ? "Arrivals" : city), bg: "airport", near: "in", music: "tender", cast: [M.me(), M.actor(p)], beats: [
      { who: null, say: theirs ? "Arrivals. You've read every sign twice." : "Eleven hours, two films, one terrible sandwich.", cam: "wide" },
      { who: 1, say: R.pick("abroad.meet", ["You're taller than on my screen!", "You're real. You're actually real.", "I had a sign with your name. I dropped it when I saw you.", "Hi. I practiced this for weeks. Hi."]), act: "jump", face: "laugh" },
      { who: null, say: "Neither of you lets go for a long time.", duo: "hug", hearts: 5 },
      ...(theirs ? [] : [{ who: 1, say: `Come on. I'm going to show you ${city}. All of it. Tonight.`, act: "cheer", bg: "street", near: "out", pose: "walk" }]),
      { who: 1, say: "We've got the whole visit. What do you want to do first?", act: "shy", face: "blush", pose: "stand" },
    ] });
    if (state.lifeId !== life || state.dead) return;
    const now = BL.people.find(o) || (p.kind === "new" ? p : null);
    now ? BL.closeup.open(now) : BL.closeup.close();
  };
  A.invite = (p) => {
    const o = p.obj;
    if (o.blInvited === state.age) return talk({ ok: false, line: "I looked at flights again. Next year. Promise.", act: "nod" });
    o.blInvited = state.age;
    if (Math.random() < 0.2 + o.rel / 200 + R.model(p).spark / 260) return void A.visit(p, true);
    talk({ ok: false, line: "I can't this year. I checked the price twice. I'm sorry.", act: "no", mood: "sad" });
  };
  A.moveHere = (p) => {
    const o = p.obj, m = R.model(p);
    if (o.blAskMove === state.age) return talk({ ok: false, line: "I'm still thinking about it. It's my whole life over here.", act: "nod" });
    o.blAskMove = state.age;
    if (Math.random() < (o.rel - 40) / 90 + (m.spark - 40) / 160 + (p.kind === "lover" ? 0.1 : -0.3)) {
      delete o.livesIn; delete o.blLivesIn;
      m.home = p.kind === "lover" ? true : m.home;
      R.add(p, 12);
      fx({ Happiness: 8 }, "");
      say(`${esc(p.name)} left ${A.name(o.blNat || "")} and moved here to be with me.`);
      BL.remember(p, "They moved across the world for you");
      renderStats();
      return talk({ ok: true, line: "Two suitcases and a plant. That's everything. That's all I need.", act: "jump", face: "laugh", mood: "happy" });
    }
    talk({ ok: false, line: "I want to. My family's here. Can we wait a little longer?", act: "no", mood: "sad" });
  };
  A.event = (p) => {
    if (!p) return;
    const o = p.obj, c = (title, lead, choices) => jCard({ tag: "Relationship", iconSrc: "act/love.png", title: BL.text(title), person: { name: esc(p.name), look: o.look, g: p.g, age: p.age, mood: "sad" }, lead: esc(lead), choices: choices.map(([l, f]) => [BL.text(l), () => { f(); renderStats(); }]) });
    const note = (t, x) => notice(BL.text(t), esc(x), null, true);
    R.pick("abroad.event", [
      () => c("Different Midnights", `It's your birthday. In ${A.name(o.livesIn)} it's already tomorrow. ${o.first} forgot.`, [["Tell them it hurt", () => { S.mind(p).trust = cl(S.mind(p).trust + 4); o.rel = cl(o.rel + 2); note("A cake by post", "A cake arrives nine days later. It's flat. It's the best cake you've ever had."); }], ["Say it's fine", () => { S.mind(p).resentment = cl(S.mind(p).resentment + 8); R.add(p, -4); note("\"It's fine\"", "It isn't fine. You both know what \"it's fine\" means."); }]]),
      () => c("Who's That?", `In the corner of ${o.first}'s photo there's a hand on their shoulder. You don't know that hand.`, [["Ask about it", () => { o.rel = cl(o.rel + 3); note("Cousin Leo", "It's cousin Leo. You now have a long call with cousin Leo. He's great."); }], ["Accuse them", () => { o.rel = cl(o.rel - 10); note("Cousin Leo", "It was cousin Leo. Now cousin Leo is upset too."); }], ["Say nothing and worry", () => { fx({ Happiness: -4 }, ""); note("Three in the morning", "You zoom in on the hand until it's only squares."); }]]),
      () => c("Is This Working?", `${o.first}: "I love your voice. But I'm tired of only having your voice. What are we doing?"`, [["\"We'll make a plan. A real one\"", () => { R.add(p, 8); note("A date on the calendar", "You both circle the same week in red."); }], ["\"I don't know\"", () => { R.add(p, -10); o.rel = cl(o.rel - 6); note("A long silence", "The line is so quiet that you check if it dropped."); }], ["End it, kindly", () => { say(`${esc(p.name)} and I ended things. The distance won.`); toEx(o); if (state.spouse === o) { o.married = false; state.spouse = null; } note("The last call", "Neither of you hangs up first. Then you both do."); }]]),
    ])();
  };

  BL.closeup.extend((p, tab) => {
    if (tab !== "hang" || !A.far(p.obj) || BL.confined() || state.age < 18 || p.age < 18 || !["lover", "friend", "new", "ex"].includes(p.kind)) return [];
    const list = [{ id: "videocall", label: R.old() ? "Write a Long Letter" : "Video Call", fn: () => A.call(p) }, { id: "flyout", label: `${BL.text("Fly to")} ${A.city(p.obj.livesIn)} (${usd(A.fare())})`, off: A.fare() > state.money, fn: () => (A.fare() > state.money ? talk({ ok: false, line: "Save your money. I'll still be here.", act: "nod" }) : void A.visit(p)) }];
    if (p.kind !== "ex") list.push({ id: "flyin", label: "Invite Them Over", fn: () => A.invite(p) });
    if (p.kind === "lover") list.push({ id: "movehere", label: "Ask Them to Move Here", fn: () => A.moveHere(p) });
    return list;
  });
})();
