/* BiggerLife messages (letters in the 1800s): write to people, play small games, and hear from them first. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social, R = BL && BL.romance;
  if (!S || !R) return;
  const M = (BL.messages = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const phone = document.querySelector(".phone");
  const old = R.old;
  const db = () => (state.blMsgs ||= { v: 1, t: {} });
  const thread = (p) => (db().t[p.name] ||= { m: [], new: 0, age: -1, n: {} });
  const put = (p, me, text) => { const t = thread(p); t.m.push({ me: me ? 1 : 0, t: text, a: state.age }); if (t.m.length > 40) t.m.splice(0, t.m.length - 40); if (!me) t.new++; badge(); }; M.put = put;
  M.unread = () => Object.values(db().t).reduce((n, t) => n + (t.new || 0), 0);
  M.can = (p) => state.age >= (old() ? 8 : 10) && p.age >= 8 && p.kind !== "new" && !BL.confined();
  const love = (p) => S.romantic(p) && S.attracted(p) && (p.kind === "lover" || R.stage(p) >= 1);

  /* kind: [button, who, yearly gains, my lines, their answers warm / cool] */
  const K = (M.KINDS = {
    hi: ["Say Hi", () => true, ["Hey! How's life?", "Thinking of you. How are you?", "Tell me one good thing about your day.", "Still alive over there?"], ["Better now! How are you?", "Busy, tired, happy. You?", "I found a coin in my old coat. Best day.", "Barely. Send help. Or cake."], ["Fine.", "Can't talk now.", "Oh. Hi."]],
    morning: ["Good Morning", love, ["Good morning, you.", "Wake up. The sun's out and so am I.", "First thought of the day: you. Second: coffee."], ["Good morning. You made me smile before coffee.", "Five more minutes. Then I'm all yours.", "You're up early. Did you dream about me?"], ["It's six in the morning.", "Morning."]],
    night: ["Good Night", love, ["Good night. Sleep well.", "I wish you were here to steal my blanket.", "Last thought of the day goes to you."], ["Good night. Leave some room in your dreams.", "Say one more nice thing and I'll sleep.", "I'm hugging a pillow. It's a poor copy of you."], ["Night.", "Already asleep."]],
    deep: ["Late-Night Talk", (p) => state.age >= 13 && p.age >= 13, ["Are you awake? I can't sleep.", "Do you ever wonder where we'd be if one thing had gone differently?", "What are you most afraid of?", "What would you tell yourself ten years ago?"], ["I'm awake. I'm always awake for this.", "All the time. Then I look around, and it's okay.", "Ending up somewhere without people like you.", "\"Relax. It turns out strange, and good.\""], ["It's late. Can we talk tomorrow?", "That's a lot for a weeknight."]],
    twenty: ["Twenty Questions", (p) => state.age >= 10 && p.age >= 10, ["Question one: best meal of your life?", "Question seven: a song you secretly love?", "Question twelve: what's always in your pockets?", "Question nineteen: what did you think when we met?"], ["My grandmother's soup. Nothing comes close.", "If you tell anyone, I'll deny it. That awful summer one.", "Crumbs. A mystery key. Hope.", "\"This one talks too much.\" I was right. I'm glad."], ["I'm out of answers today.", "Pass. Pass. Pass."]],
    dare: ["Truth or Dare", love, ["Truth or dare? ...Dare: tell me your worst joke.", "Truth: when did you first like me?", "Dare: say something nice about my hair.", "Truth: what do you wear to sleep?"], ["What do you call a bear with no teeth? A gummy bear. I'm sorry.", "When you laughed at your own story before finishing it.", "It has personality. A lot. Like, a whole committee.", "A shirt from 1998 and total confidence."], ["Dare denied.", "I'm not playing tonight."]],
    flirt: ["Flirt", love, ["You left your smile here. Come and get it.", "I'm bored. Be distracting.", "Stop being cute in my head. I have work.", "Guess who I'm thinking about. Hint: it's you."], ["Bold of you. Continue.", "Challenge accepted. Look out of your window. Kidding. Unless?", "I just walked into a door because of you.", "I'm blushing in public. I hope you're proud."], ["Ha. Okay, trouble.", "Someone's in a mood."]],
    sorry: ["Say Sorry", (p) => S.mind(p).resentment > 0 || p.obj.rel < 35, ["I was wrong. I'm sorry.", "I keep thinking about what I said. I'm sorry."], ["Thank you. I needed to read that.", "Okay. We're okay."], ["I need more than a message.", "I read it. Give me time."]],
  });
  const fix = (s) => (old() ? s.replace(/Send help/, "Send word").replace(/in public/, "in church").replace(/from 1998/, "of my grandfather's").replace(/It's six in the morning\./, "The rooster isn't even up.") : s);

  M.send = (p, kind) => {
    const k = K[kind], t = thread(p), m = S.mind(p);
    if (t.age !== state.age) { t.age = state.age; t.n = {}; }
    const n = t.n[kind] || 0;
    t.n[kind] = n + 1;
    put(p, true, fix(R.pick(`msg.${kind}.me`, k[2])));
    const total = Object.values(t.n).reduce((a, b) => a + b, 0);
    const warm = Math.random() < Math.max(0.1, Math.min(0.97, 0.65 + (p.obj.rel - 50) / 120 - m.resentment / 130 - Math.max(0, total - 6) * 0.12));
    put(p, false, fix(R.pick(`msg.${kind}.${warm ? "warm" : "cool"}`, k[warm ? 3 : 4])));
    t.new = 0;
    if (warm && n < 2) {
      p.obj.rel = cl(p.obj.rel + (n ? 1 : 2));
      if (["deep", "twenty"].includes(kind)) m.trust = cl(m.trust + 2);
      if (love(p)) R.add(p, ["flirt", "dare", "night", "morning"].includes(kind) ? 3 : 1);
      if (kind === "sorry") { m.resentment = Math.max(0, m.resentment - 12); p.obj.unresolvedArgument = false; }
      if (kind === "deep" && !n) BL.remember(p, old() ? "You wrote each other long letters" : "You talked until three in the morning");
    } else if (!warm && total > 8) p.obj.rel = cl(p.obj.rel - 1);
    badge();
    renderStats();
    return warm;
  };

  /* ---- they write first ---- */
  const FIRST = {
    miss: ["We haven't talked in ages. Are you okay?", "I passed our old place today and thought of you.", "Do you still exist? I miss you."],
    love: ["I can't concentrate. It's your fault.", "Tell me when you're free. I want to see your face.", "I saw a couple arguing over cheese and thought: that's us."],
    dull: ["We feel like roommates lately. Can we change that?", "I miss us. I'm right here, and I miss us."],
    news: ["Big news! I got a promotion!", "I'm moving to a new place. Come and see it?", "I started painting. It's terrible. I love it.", "Rough week. Could use a friend."],
  };
  const ANSWERS = {
    miss: [["I'm sorry. Let's fix that", 4, 3, "Yes. Please. I'll bring snacks."], ["I've been busy", -1, 0, "I know. Everyone is."]],
    love: [["Come over", 3, 5, "Already putting on my shoes."], ["Say more nice things", 2, 3, "You have a good forehead. There."], ["I'm working", -2, -4, "Right. Sorry."]],
    dull: [["You're right. Let's go out", 4, 10, "Really? Okay. Wear the nice shirt."], ["We're fine", -4, -8, "If you say so."]],
    news: [["That's amazing! Or awful! Tell me", 4, 1, "Sit down. It's a long story."], ["Nice", -1, 0, "...Thanks."]],
  };
  M.incoming = () => {
    if (state.age < 10 || BL.confined()) return 0;
    const all = BL.people.list().filter((p) => p.kind !== "ex" && M.can(p) && p.obj.rel >= 35);
    let sent = 0;
    for (const p of all.sort(() => Math.random() - 0.5)) {
      if (sent >= 2) break;
      const romantic = p.kind === "lover" && love(p), gap = state.age - (p.obj.seenAt ?? state.age);
      const kind = romantic && R.model(p).spark < 25 ? "dull" : gap >= 2 ? "miss" : romantic ? "love" : p.age >= 18 ? "news" : "";
      if (!kind || Math.random() > (kind === "dull" ? 0.7 : kind === "love" ? 0.45 : 0.18)) continue;
      put(p, false, R.pick(`msg.first.${kind}`, FIRST[kind]));
      thread(p).ask = kind;
      sent++;
    }
    return sent;
  };
  M.answer = (p, i) => {
    const t = thread(p), a = ANSWERS[t.ask] && ANSWERS[t.ask][i];
    if (!a) return;
    delete t.ask;
    put(p, true, a[0]);
    put(p, false, a[3]);
    t.new = 0;
    p.obj.rel = cl(p.obj.rel + a[1]);
    if (love(p)) R.add(p, a[2]);
    if (a[1] > 0) p.obj.seenAt = Math.max(p.obj.seenAt ?? 0, state.age - 1);
    renderStats();
    badge();
  };

  /* ---- the screen ---- */
  let root = null;
  const shut = () => { root && root.remove(); root = null; badge(); BL.closeup.redraw(); };
  const frame = (title, back) => {
    root && root.remove();
    root = BL.el("section");
    root.id = "blPhone";
    const head = BL.el("header"), b = BL.el("button", "bl-pback", back ? "‹" : "✕");
    b.type = "button";
    b.setAttribute("aria-label", BL.text(back ? "Back" : "Close"));
    b.onclick = back || shut;
    head.append(b, BL.el("h2", "", title));
    const body = BL.el("div", "bl-pbody");
    root.append(head, body);
    phone.append(root);
    return body;
  };
  M.thread = (p, fromList) => {
    const t = thread(p);
    t.new = 0;
    badge();
    const body = frame(p.name, fromList ? M.open : null);
    const chat = BL.el("div", "bl-chat");
    if (!t.m.length) chat.append(BL.el("p", "bl-empty", BL.text(old() ? "No letters yet." : "No messages yet.")));
    let age = null;
    t.m.forEach((m) => { if (m.a !== age) chat.append(BL.el("small", "", String(state.birthYear + (age = m.a)))); chat.append(BL.el("p", m.me ? "me" : "", m.t)); });
    const keys = BL.el("div", "bl-keys");
    const key = (id, label, fn) => { const b = BL.el("button", "", BL.text(label)); b.type = "button"; b.dataset.msg = id; b.onclick = () => { fn(); const now = BL.people.find(p.obj); now ? M.thread(now, fromList) : shut(); }; keys.append(b); };
    if (t.ask && ANSWERS[t.ask]) ANSWERS[t.ask].forEach((a, i) => key(`answer-${i}`, a[0], () => M.answer(p, i)));
    else if (BL.people.find(p.obj)) Object.keys(K).filter((k) => K[k][1](p)).forEach((k) => key(k, K[k][0], () => M.send(p, k)));
    body.append(chat, keys);
    chat.scrollTop = chat.scrollHeight;
  };
  M.open = () => {
    const body = frame(BL.text(old() ? "Letters" : "Messages"));
    const list = BL.el("div", "bl-threads");
    const people = [...BL.people.list(), ...BL.people.work()].filter((p) => db().t[p.name]).sort((a, b) => (thread(b).new || 0) - (thread(a).new || 0));
    if (!people.length) list.append(BL.el("p", "bl-empty", BL.text("Nothing yet. Tap someone in People and write to them.")));
    people.forEach((p) => {
      const t = thread(p), b = BL.el("button"), lastOne = t.m[t.m.length - 1];
      b.type = "button";
      b.append(BL.el("b", "", p.name), BL.el("span", "", lastOne ? lastOne.t : ""));
      if (t.new) b.append(BL.el("i", "", String(t.new)));
      b.onclick = () => M.thread(p, true);
      list.append(b);
    });
    body.append(list);
  };
  const icon = BL.el("button");
  icon.id = "blMail";
  icon.type = "button";
  icon.onclick = M.open;
  icon.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18v13H9l-5 4v-4H3z"/></svg>';
  icon.append(BL.el("i"));
  document.getElementById("blRoom").append(icon);
  function badge() {
    const n = M.unread();
    icon.setAttribute("aria-label", BL.text(old() ? "Letters" : "Messages") + (n ? ` (${n})` : ""));
    icon.lastChild.textContent = n || "";
    icon.lastChild.hidden = !n;
    icon.hidden = state.age < 8 || BL.confined();
  }
  BL.closeup.extend((p, tab) => (tab === "talk" && M.can(p) ? [{ id: "message", label: old() ? "Write a Letter" : "Message", cls: "", fn: () => M.thread(p) }] : []));
  BL.onChange(() => { root && root.remove(); root = null; });

  let lastAge = null, life = null;
  const yearly = () => {
    if (!state.lifeId) return;
    const aged = life === state.lifeId && state.age === lastAge + 1;
    lastAge = state.age; life = state.lifeId;
    if (aged && !state.dead) M.incoming();
    badge();
  };
  const soon = BL.later(yearly);
  new MutationObserver(soon).observe(document.getElementById("log"), { childList: true });
  new MutationObserver(soon).observe(document.getElementById("stats"), { childList: true });
  yearly();
})();
