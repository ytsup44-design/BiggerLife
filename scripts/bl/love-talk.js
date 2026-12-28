/* BiggerLife love, update 1: real conversations. You're asked something, you answer, they tell you theirs, and you have to do something with that.
   What you said is kept for life: obj.blTalk { me: { topic: [answer, age] }, them: { topic: 1 }, joke, habit, years }. They bring it up again. */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, S = BL && BL.social, R = BL && BL.romance;
  if (!T || !BL.couple) return;
  const K = (BL.talk = {}), { roll, btn, hash } = T;
  const seed = (p) => `${p.name}${p.obj.g || p.g}`;
  const book = (K.book = (p) => { const b = (p.obj.blTalk ||= {}); b.me ||= {}; b.them ||= {}; return b; });

  /* How somebody is when it gets serious. Everyone has one of these for life. */
  const WAY = (K.WAY = {
    shy: ["{n} looks at the table the whole time.", "{n} starts three times.", "{n} says it to your sleeve.", "\"Don't look at me while I say it,\" says {n}."],
    dry: ["\"Well,\" says {n}. That's a long speech, for {n}.", "{n} says it as if reading out a shopping list.", "One eyebrow goes up. That's how you know it matters.", "\"This is going terribly well,\" says {n}."],
    warm: ["{n} takes both your hands first.", "{n} moves the chair closer until your knees touch.", "{n}'s eyes are already wet. They always are.", "{n} pours you more tea, and none for {n}."],
    loud: ["{n} says it so loudly that the next table turns round.", "{n} stands up for this. {n} always stands up.", "{n} talks with both arms. A glass falls over.", "\"RIGHT,\" says {n}."],
    calm: ["{n} thinks for so long that you hear the fridge.", "{n} nods slowly, before saying anything at all.", "{n} looks out of the window until the words are ready.", "{n} puts the phone away. Properly. In a drawer."],
  });
  K.way = (p) => { const k = Object.keys(WAY); return k[hash(`${seed(p)}way`) % k.length]; };

  /* id: [label, how close (0..100), room, question, [three answers: key, your words, what they do when you say it, their own words if it's theirs], why, bring it back] */
  const TOPICS = (K.TOPICS = {
    dream: ["What you'd do if you weren't scared", 0, "cafe", "\"If you couldn't fail,\" says {n}, turning a spoon round and round, \"what would you do tomorrow?\"", [
      ["leave", "\"Sell everything, and just go\"", "{n} looks at the door, as if it might be tomorrow already.", "\"I'd go. One bag. I wouldn't even lock the door.\""],
      ["make", "\"Make something that's still here after me\"", "\"A book? A bridge?\" You don't know. {n} likes that you don't know.", "\"I'd build something. With my hands. Something you can lean on.\""],
      ["home", "\"Exactly this. A bit slower\"", "{n} stops turning the spoon.", "\"I'd have a small kitchen, and people in it. That's the whole dream. Is that sad?\""]],
      "My father had a list like that. We found it in his coat, after. He hadn't crossed anything off.", "what you'd do if you couldn't fail"],
    child: ["When you were small", 0, "park", "There's a boy on the swings, going much too high. \"Were you like that?\" says {n}. \"Or were you the one holding the coats?\"", [
      ["wild", "\"I was on the roof. Usually\"", "\"Of COURSE you were,\" says {n}, and checks you for old scars. There are four.", "\"I broke the same arm twice. My mother stopped signing the forms.\""],
      ["quiet", "\"I held the coats\"", "\"Me too, sometimes,\" says {n}. \"You see more from there.\"", "\"I had a friend who wasn't real until I was nine. His name was Mr. Button.\""],
      ["alone", "\"I was waiting for somebody to come home\"", "{n} doesn't say anything. {n} just puts an arm through yours, and leaves it there.", "\"I could cook when I was six. Nobody asked me to. That was sort of the problem.\""]],
      "I still do it, you know. When it's dark, and somebody's late, I'm seven again.", "what you were like as a child"],
    fear: ["What scares you", 35, "evening", "Three in the morning, and neither of you is asleep. \"What are you scared of?\" says {n} to the ceiling. \"Not spiders. The real one.\"", [
      ["alone", "\"That one day there's nobody left who knows me\"", "{n}'s hand comes across the blanket and finds yours in the dark.", "\"That I'll be old in a room with a TV on, and nobody will notice it's been on for days.\""],
      ["same", "\"That this is all there is\"", "\"All of this?\" says {n}. Then, after a while: \"I know what you mean, though.\"", "\"That I'll wake up at sixty and it'll be the same Tuesday.\""],
      ["parents", "\"That I'll turn into my parents\"", "\"You do fold the towels like your mother,\" says {n}. You both lie there, horrified, and then can't stop laughing.", "\"I heard myself on the phone last week. It was my dad's voice. Coming out of ME.\""]],
      "I've never said that out loud. It's smaller, out here.", "what scares you most"],
    kids: ["Children", 45, "playground", "A very small person has just given {n} a stone, as a present. {n} closes a hand around it. \"Do you want this?\" says {n}. \"One day? Not the stone.\"", [
      ["yes", "\"Yes. Loud ones\"", "{n} puts the stone into a pocket, carefully, like money.", "\"I've got names. I've had names since I was eleven. You're not allowed to laugh at them.\""],
      ["no", "\"No. I'm sure about that\"", "\"Okay,\" says {n}. Not hurt, not happy. Just putting it somewhere safe, to think about.", "\"I love them. For three hours. And then I love giving them back.\""],
      ["maybe", "\"I don't know. Is that allowed?\"", "\"It's the only answer I believe,\" says {n}.", "\"Ask me on Monday and it's yes. Ask me on Friday and I'm booking a flight.\""]],
      "My sister says you just know. I've been waiting to just know for ten years.", "having children"],
    where: ["Where to live", 40, "rooftop", "From up here you can see the whole city, and the dark bit behind it where it stops. \"Which side would you be on?\" says {n}. \"If you could pick a light?\"", [
      ["city", "\"That one. With the noise and the pizza\"", "\"Fourth floor, no elevator,\" says {n}. \"I can see it.\"", "\"I can't sleep when it's quiet. I need at least one siren.\""],
      ["country", "\"The dark bit. With a dog\"", "{n} looks at the dark bit for a long time.", "\"I want to walk outside in my socks and not meet ANYBODY.\""],
      ["sea", "\"Anywhere I can hear the sea\"", "You both listen. It's a highway. If you close your eyes, it isn't.", "\"I grew up near water. I'm a bit wrong without it.\""]],
      "I moved nine times before I was fifteen. I don't unpack the last box. I never have.", "where you want to live"],
    money: ["Money", 25, "diner", "The bill's on a little plate. You've both been not looking at it for some time. \"Can I ask you something rude?\" says {n}. \"What's it FOR? Money?\"", [
      ["safe", "\"So that I can sleep\"", "{n} nods. \"There's a jar in my kitchen,\" says {n}. \"I've never told anybody how much is in it.\"", "\"We had none. I count everything. I count other people's change.\""],
      ["fun", "\"It's for right now\"", "\"Then we're having dessert,\" says {n}. You have two.", "\"I've never saved anything in my life. I HAVE seen a whale, though.\""],
      ["give", "\"It's for the people I love\"", "{n} takes the bill. You take it back. This goes on until the waiter gets a chair.", "\"I send half of it home. You should know that. Before... well. Before.\""]],
      "I lied about it once, to somebody I loved. It wasn't the money that ended it.", "what money's for"],
    ex: ["The one before", 40, "studentbar", "\"Tell me about the last one,\" says {n}. \"I'll tell you about mine. One minute each. No crying, no lawyers.\"", [
      ["me", "\"It was my fault. Mostly\"", "{n} puts down the glass. \"Nobody ever says that,\" says {n}. \"Nobody.\"", "\"I stopped asking questions. I thought that was peace. It was just the end, being quiet.\""],
      ["them", "\"They left. I found out from a neighbor\"", "\"Which neighbor?\" says {n}, already standing up. It's oddly the nicest thing anybody's done about it.", "\"I came home, and half the books were gone. MY half. They couldn't tell which were whose.\""],
      ["nobody", "\"Nobody did anything. It just ran out\"", "\"Like soap,\" says {n}. Exactly like soap.", "\"We were very polite. We were so polite that nobody noticed we'd broken up. Including us.\""]],
      "I kept one sweater. It's not about them. It's just a really good sweater.", "the one before me"],
    family: ["Family", 20, "livingroom", "There's a photo you've never asked about, at the back, behind the plant. \"You can ask,\" says {n}. \"But you go first. Yours. One word.\"", [
      ["loud", "\"Loud\"", "\"Good loud, or plates loud?\" says {n}. Both. It was both.", "\"Eleven people, one bathroom. I still knock on doors in my own house.\""],
      ["small", "\"Small\"", "\"How small?\" You show the number with your fingers. {n} folds one of them back up. \"There,\" says {n}. \"Plus me.\"", "\"It was two of us, and a radio. The radio did the talking.\""],
      ["hard", "\"Complicated\"", "\"Say it when you want to,\" says {n}. \"I'm not going anywhere before the soup.\"", "\"That's my brother in the photo. We don't speak. It's about a car. It isn't about the car.\""]],
      "I moved it behind the plant so I could tell myself I hadn't put it away.", "your family"],
    work: ["Work", 0, "station", "Your train's an hour late. \"If they'd pay you the same for anything,\" says {n}, sharing out the last sandwich very exactly, \"would you still do what you do?\"", [
      ["yes", "\"Yes. I'd just complain more quietly\"", "\"That's the most romantic thing I've ever heard about an office,\" says {n}.", "\"I'd do it for nothing. Please don't ever tell them.\""],
      ["no", "\"I'd be gone before you'd finished asking\"", "\"To do what?\" The train comes, and goes. You're still talking.", "\"I hate it. I've hated it for six years. I've never said it out loud. Wow. I HATE it.\""],
      ["who", "\"I'd miss the people. Only the people\"", "{n} wants all their names. {n} remembers every one of them, a month later.", "\"There's a woman at reception who saves me the good biscuits. That's the whole job, really.\""]],
      "My grandmother cleaned one bank for forty years. She said she'd only ever been sorry on Mondays.", "your work"],
    faith: ["What comes after", 45, "stars", "You're lying on the hood of the car. It's the kind of sky that makes you feel rude for talking. \"Do you think there's something?\" says {n}. \"After?\"", [
      ["yes", "\"Yes. I couldn't tell you what\"", "\"I hope there are dogs,\" says {n}. You both hope there are dogs.", "\"I talk to my gran in the car. She doesn't answer. But I park better.\""],
      ["no", "\"No. That's why this matters\"", "{n} moves a little closer. As if there were less time than before.", "\"I think it's just off. Like a lamp. It used to scare me. Now I mostly think: well, look at the LAMP, then.\""],
      ["ask", "\"I ask every night. I've never had an answer\"", "\"Me neither,\" says {n}. \"But it's nice to know who else is awake.\"", "\"I go to every kind of church. I like the singing, and that they let me sit at the back.\""]],
      "When my friend died, I kept his number. I still pay for it. It's nine a month. I just like that it rings.", "what comes after"],
    proud: ["The thing you're proudest of", 15, "library", "{n} has found the shelf with the prize winners. \"You've got one,\" says {n}. \"Everybody's got one. What's yours? Something nobody gave you a cup for.\"", [
      ["stay", "\"I stayed, once, when everyone else left\"", "{n} doesn't ask where. {n} just looks at you as if you'd got taller.", "\"I carried my dad up the stairs every night for a year. I've got really good knees.\""],
      ["left", "\"I got out\"", "\"That takes longer than people think,\" says {n}. It does. {n} knows.", "\"I walked out of a wedding. Mine. In the shoes and everything. Best walk of my life.\""],
      ["small", "\"I once taught a crow to say hello\"", "There's a long silence. \"I need to know EVERYTHING about this crow,\" says {n}.", "\"I've never missed a birthday. Not one. Ask anyone. Ask the POSTMAN.\""]],
      "It's funny. You carry it about for years, and it takes ten seconds to say.", "what you're proudest of"],
    shame: ["The thing you've never told anybody", 60, "love-cabin", "Rain on the roof, one candle left. \"I'll tell you mine,\" says {n}, \"if you tell me yours. The one you skip, when you tell the story of your life.\"", [
      ["lied", "\"I let somebody else take the blame once\"", "{n} listens to the end. \"Find them,\" says {n}. \"I'll come with you. I'll wait in the car.\"", "\"I wrote my best friend's exam for money. He's a doctor now. I check the news a lot.\""],
      ["left", "\"I didn't go to the hospital. I said I was busy\"", "{n} doesn't tell you it's fine. {n} blows out the candle, so that you can cry in the dark.", "\"I read my brother's diary, and used it. In front of people. He was twelve.\""],
      ["took", "\"I stole from my mother. She knew. She never said\"", "\"Oh, she knew,\" says {n}, very gently. \"That's why she never said.\"", "\"I had a whole other name for one summer. I told a girl I was a pilot. She cried at the airport.\""]],
      "Say something. Or don't. Just don't be NICE about it for a minute.", "the thing you'd never told anybody"],
    love: ["When you first knew", 65, "love-small", "\"When did you know?\" says {n}. \"About us. I don't mean the kiss. I mean when did you KNOW?\"", [
      ["early", "\"Before you'd finished saying your name\"", "\"Liar,\" says {n}, bright red. \"...Really?\"", "\"You held the door for a dog. A dog on its OWN. I thought: oh no.\""],
      ["late", "\"Later than I told you. When you were ill\"", "\"When I was DISGUSTING?\" says {n}. Yes. Exactly then.", "\"When we had that awful fight, and you still filled up my car. I sat in it and thought: right. That's that.\""],
      ["now", "\"I find out again. About once a week\"", "{n} pulls the blanket over both your heads. It takes a long time to come out again.", "\"I don't think I knew. I think I just noticed I'd stopped looking at the exits.\""]],
      "I wrote the date down. I'm not telling you which one. You'll have to outlive me and find the book.", "when you knew"],
    old: ["Being old together", 70, "cemetery", "An old couple's sharing one bench, one newspaper and one pair of glasses. {n} watches them for a while. \"Which one will you be?\" says {n}.", [
      ["dance", "\"The one who still dances. Badly\"", "{n} holds out a hand, right there, on the gravel. The old couple put down the newspaper to watch.", "\"I'll be the one with the scooter. I'll be FAST. You'll have to hold on.\""],
      ["care", "\"The one who remembers your pills\"", "\"That's worse than a ring,\" says {n}, and has to look at the trees.", "\"I'll be the one who pretends to have lost the glasses. So you'll read to me.\""],
      ["first", "\"The one who goes first. Please\"", "\"No,\" says {n}. Only that. And doesn't let go of you until the car.", "\"I want to go second. I know. It's the bad job. I still want it.\""]],
      "I looked it up. It's about eleven thousand breakfasts, if we're lucky. I'd like the eggs to be better.", "being old together"],
    hurt: ["What makes you shut down", 50, "hallway", "\"You went quiet on Sunday,\" says {n}. \"I counted. Four hours. I'm not angry. I'd just like to know where you GO.\"", [
      ["voice", "\"When somebody raises their voice, I'm gone\"", "\"Then I won't,\" says {n}. It isn't always true, later. But you see {n} trying, every time.", "\"When people say 'fine'. My whole house was 'fine'. I'd rather have a plate.\""],
      ["judge", "\"When I feel like I'm being marked\"", "\"You got an A for Sunday,\" says {n}, and gets a cushion in the face.", "\"When I'm laughed at. Not with. I still can't walk past a school.\""],
      ["alone", "\"I don't go anywhere. I'm waiting for you to come in\"", "{n} stands there with one hand on the door frame. Four hours, and it wasn't even locked.", "\"I go and clean things. If you ever come home and the oven's shining, please ask me what's wrong.\""]],
      "Next time, just hold up a hand. You don't have to say it. I'll know what the hand means.", "where you go when you go quiet"],
    secret: ["Something silly", 0, "kitchen", "It's midnight, and you're both eating cereal out of the box. \"Tell me something completely useless about you,\" says {n}. \"I mean it. The worst fact.\"", [
      ["song", "\"I still know every word of my school song\"", "All four verses. By the third, {n}'s doing the trumpet part.", "\"I can only whistle breathing IN.\" It's terrible. It's like a sad kettle."],
      ["ghost", "\"I say good night to the oven\"", "\"What does it SAY?\" whispers {n}. From now on you both do it.", "\"I name my umbrellas. This one's Gerard. The last one was Gerard too. It was a hard year.\""],
      ["count", "\"I've never finished a single jigsaw. I hide the last piece\"", "\"You MONSTER,\" says {n}, deeply in love.", "\"I came third in a national yodeling competition. There were three of us.\""]],
      "I've never told ANYBODY that. I'm going to have to marry you or move.", "that useless fact"],
  });
  /* their own answer is fixed by who they are */
  K.theirs = (p, id) => { const a = TOPICS[id][4]; return a[hash(`${seed(p)}talk${id}`) % a.length]; };
  const AGREE = ["You look at each other. The same answer. The SAME answer. \"Stop it,\" says {n}, very pleased.", "\"Get out of my head,\" says {n}. You won't. It's nice in here.", "{n} laughs, and then doesn't. \"I've never met anybody else who says that.\"", "You both say the end of it at the same time.", "\"Write that down,\" says {n}. \"We agreed on something. I want the date.\""];

  /* A joke that belongs to the two of you, and a habit nobody else would understand. */
  const JOKES = (K.JOKES = { spoon: ["the spoon", "{n} holds up a spoon, from the other side of the room. That's all. You have to leave."], crow: ["\"hello,\" like a crow", "\"Hello,\" says {n}, in the crow voice, at the worst possible moment."], gerard: ["Gerard", "\"Gerard would never,\" says {n}. You're finished."], pilot: ["\"this is your captain\"", "\"This is your captain speaking,\" whispers {n}. In a church."], kettle: ["the sad kettle", "{n} breathes in, and there it is: the sad kettle. In the middle of a speech."], cheese: ["the word \"cheese\"", "Somebody says \"cheese\". Only you two are crying with laughter in that photo."], left: ["\"it isn't about the car\"", "\"It isn't about the car,\" says {n}, about the dishes."], ninety: ["\"ninety days a month\"", "\"Ninety,\" says {n}. The accountant doesn't understand why that's funny."] });
  const HABITS = (K.HABITS = {
    walk: ["A walk every Sunday, whatever the weather", "It's pouring. {n} is at the door in a coat, holding yours. \"Sunday,\" says {n}. That's the whole discussion."],
    soup: ["Soup on Thursdays, and no phones", "Thursday soup. {n} has forgotten the salt. You both eat it as if it were a test of character."],
    letter: ["A note in each other's pocket", "At the bottom of your pocket: a bus ticket. On the back: \"Still you.\""],
    dance: ["One song in the kitchen before bed", "You're too tired. {n} puts the song on anyway. Two minutes fifty. You're not too tired."],
    question: ["One question before the light goes out", "\"Best thing today?\" says {n} in the dark. You had to think. It was this."],
    crossword: ["One crossword, two pencils", "Nine down. You've both known it for an hour. Neither of you will say it."],
  });

  const stepNote = (p) => { const b = book(p); return b.joke && Math.random() < 0.3 ? T.fill(JOKES[b.joke][1], p) : ""; };
  /* ---- one conversation ---- */
  K.start = (p, id, done = T.close) => {
    const [, , bg, q, answers, why] = TOPICS[id], b = book(p), th = K.theirs(p, id), way = roll(WAY[K.way(p)]); b.year = b.year && b.year.age === state.age ? b.year : { age: state.age, n: 0 }; b.year.n++;
    let mine = null; const at = { title: "Talking", bg, who: p };
    T.play({ ...at, note: stepNote(p), text: q, choices: answers.map(([, say1, back]) => [say1, "", back, "rel+3 spk+3 tru+2"]), pick: (i) => { mine = answers[i][0]; b.me[id] = [mine, state.age]; } }, () => {
      const same = mine === th[0]; b.them[id] = 1;
      const listen = [["\"Why?\"", "", `"${why}"`, "tru+7 rel+4 spk+3"], ["Say nothing. Hold {n}'s hand", "~sweet.6", "It's the right thing. {n} breathes out, all the way down.", "spk+7 tru+5", "{n} was hoping for a word. Just one. You both look at the hand.", "tru+1 spk+2"], ["Make {n} laugh about it", "~tease.55", "{n} was nearly crying, and now it's coming out of the nose. \"I HATE you.\"", "spk+8 hap+5 joke+1", "It was too early for that. You can see it land.", "rel-4 tru-3"]];
      const argue = [["\"I see that completely differently\"", "~honest.6", "You go at it for two hours. Nobody wins. You've rarely liked each other more.", "tru+7 spk+6 sma+1", "It gets loud, for a second. Then it gets quiet. That's worse.", "rel-3 res+3"], ...listen.slice(0, 1), listen[2]];
      T.play({ ...at, text: `${T.fill(way, p)} ${th[3]}`, choices: same ? listen : argue }, () => {
        if (same) { const chips = T.apply("rel+4 spk+4 hap+3", p); return T.finish("Talking", T.fill(roll(AGREE), p), chips, () => K.after(p, done), (h) => T.hearts(T.stage(h, bg, [p]).el, 6)); }
        K.after(p, done);
      });
    });
  };
  T.fx.joke = (n, p) => { if (!p) return null; const b = book(p); if (b.joke) return null; b.joke = roll(Object.keys(JOKES)); return ["A joke only you two get", 1]; };
  /* after enough talks, a habit */
  K.after = (p, done) => { const b = book(p); if (b.habit || Object.keys(b.them).length < 4 || p.kind !== "lover") return done(); const three = T.mix(Object.keys(HABITS)).slice(0, 3); T.play({ title: "A Small Thing", bg: "livingroom", who: p, text: "\"We should have a thing,\" says {n}. \"A small one. Every week. Something nobody else would understand.\"", choices: three.map((k) => [HABITS[k][0], "", "You shake hands on it, very seriously. It's the longest contract you'll ever sign.", "rel+6 spk+5 tru+4"]), pick: (i) => { b.habit = three[i]; BL.remember(p, `Your habit: ${HABITS[three[i]][0].toLowerCase()}`); } }, done); };

  /* ---- choosing what to talk about ---- */
  K.can = (p) => T.free() && p.age >= 18 && (p.kind === "lover" || p.kind === "friend") && S.romantic(p);
  K.left = (p) => { const y = book(p).year; return 3 - (y && y.age === state.age ? y.n : 0); };
  K.menu = (p, back) => {
    const b = book(p), body = T.page(BL.text("Talk about something real"), back || T.close), left = K.left(p); T.stage(body, "evening", [p]).el.classList.add("short");
    body.append(BL.el("p", "bl-hint", left > 0 ? BL.text("Whatever you say, they'll remember it.") : BL.text("You've talked a lot this year. Let it settle.")));
    const box = BL.el("div", "bl-schoolacts");
    Object.entries(TOPICS).filter(([k]) => !b.them[k]).sort((x, y) => x[1][1] - y[1][1]).slice(0, 7).forEach(([k, t]) => { const shut = p.obj.rel < t[1], e = btn(t[0], "", () => K.start(p, k, () => K.menu(T.person(p.obj), back)), `talk-${k}`); e.disabled = shut || left <= 0; if (shut) e.append(BL.el("small", "", BL.text("When you're closer"))); box.append(e); });
    if (!box.children.length) body.append(BL.el("p", "bl-hint", BL.text("You know all of it now. The rest is just living.")));
    body.append(box); const said = Object.keys(b.them); if (!said.length) return;
    body.append(BL.el("h3", "", BL.text("What you've told each other"))); const g = BL.el("div", "bl-said");
    said.forEach((k) => { const t = TOPICS[k]; if (!t) return; const m = t[4].find((x) => x[0] === (b.me[k] || [])[0]), e = BL.el("div"); e.append(BL.el("b", "", BL.text(t[0]))); if (m) e.append(BL.el("p", "", `${BL.text("You")}: ${BL.text(m[1]).replace(/^"|"$/g, "")}`)); e.append(BL.el("p", "", `${p.obj.first}: ${BL.text(K.theirs(p, k)[3]).replace(/^"|"$/g, "")}`)); g.append(e); });
    body.append(g); if (b.habit) body.append(BL.el("p", "bl-hint", `${BL.text("Your habit")}: ${BL.text(HABITS[b.habit][0])}`));
  };
  BL.closeup.extend((p, tab) => ((tab === "talk" || tab === "love") && K.can(p) ? [{ id: `real-${tab}`, label: "Talk About Something Real", cls: tab === "love" ? "pink" : "", fn: () => { const o = p.obj; BL.closeup.close(); K.menu(T.person(o)); } }] : []));

  /* ---- years later ---- */
  const old1 = (p) => Object.entries(book(p).me).filter(([k, v]) => TOPICS[k] && v[1] <= state.age - 3);
  const answer = (k, v) => BL.text(TOPICS[k][4].find((x) => x[0] === v)[1]).replace(/^"|"$/g, "");
  T.event({ id: "yousaid", w: 3, gap: 4, when: () => { const p = T.partner(); return p && T.near(p) && old1(p).length ? p : null; }, run: (p) => {
    const [k, v] = roll(old1(p)), n = state.age - v[1], others = TOPICS[k][4].filter((x) => x[0] !== v[0]);
    T.play({ title: "You Said", bg: TOPICS[k][2], who: p, text: `${n} ${BL.text("years ago I asked you about")} ${BL.text(TOPICS[k][6])}. ${BL.text("You said")}: "${answer(k, v[0])}." {n} ${BL.text("looks at you. \"Is that still true?\"")}`, choices: [
      ["\"Every word\"", "", "\"I thought so,\" says {n}. \"I've been building on it.\"", "tru+8 rel+5 spk+4"],
      [`"${BL.text("No. Now it's")}: ${BL.text(others[0][1]).replace(/^"|"$/g, "").toLowerCase()}"`, "~honest.65", "{n} takes a moment to move everything around inside. \"Okay,\" says {n}. \"Hello, new you.\"", "tru+9 spk+5", "\"When were you going to tell me?\" says {n}.", "tru-3 res+4"],
      ["\"I said THAT?\"", "~tease.55", "\"You cried,\" says {n}. \"I did NOT.\" \"You cried on a duck.\"", "hap+7 spk+6 joke+1", "\"Yes,\" says {n}. \"It mattered to me, actually.\"", "rel-3 tru-2"]], pick: (i) => { if (i === 1) book(p).me[k] = [others[0][0], state.age]; else v[1] = state.age; } });
  } });
  T.event({ id: "habit2", w: 2.5, gap: 4, when: () => { const p = T.partner(); return p && T.near(p) && book(p).habit ? p : null; }, run: (p) => { const h = HABITS[book(p).habit]; T.play({ title: "Our Small Thing", bg: "livingroom", who: p, photo: true, text: h[1], choices: [["Of course", "", "Later, that's what you'll miss. Not Paris. This.", "spk+7 rel+6 hap+5"], ["\"Not today. I'm so tired\"", "~honest.55", "\"Then I'll do it for both of us,\" says {n}. And does. You watch from the sofa, feeling very loved.", "tru+6 rel+4", "{n} does it alone. You hear it, through the wall.", "rel-4 spk-4"], ["Invite somebody else along", "", "It's nice. It isn't the same. You both know, and neither of you says it.", "hap+3 spk-2"]] }); } });
  T.event({ id: "injoke", w: 1.6, gap: 7, when: () => { const p = T.partner(); return p && T.near(p) && book(p).joke ? p : null; }, run: (p) => { const j = JOKES[book(p).joke]; T.play({ title: "Not Now", bg: "church", who: p, wear: "smart", text: `${T.fill(BL.text("Somebody's giving a very serious speech. It's completely silent."), p)} ${BL.text(j[1])}`, choices: [["Bite your own hand", "H.45", "You survive. Barely. There are tooth marks. {n} is looking at the ceiling, shaking.", "spk+9 hap+8", "A sound comes out of you like a tire. Everybody turns round. You pretend to sneeze for a whole minute.", "spk+8 hap+8"], ["Do it back", "", "You're both asked to wait outside. Two grown adults, sliding down a wall.", "spk+13 hap+10"], ["Look away. Think about taxes", "S.5", "It works! Then you hear {n} try not to laugh. It stops working.", "spk+8 hap+6", "Taxes are funny too, it turns out.", "spk+8 hap+7"]] }); } });
  /* two people who want different things, and it's time to say so */
  T.event({ id: "kidsgap", w: 5, gap: 40, when: () => { const p = T.partner(); if (!p || !T.near(p) || p.obj.rel < 55 || state.age < 25 || state.age > 42) return null; const m = book(p).me.kids, t = K.theirs(p, "kids")[0]; return m && book(p).them.kids && ((m[0] === "yes" && t === "no") || (m[0] === "no" && t === "yes")) ? p : null; }, run: (p) => { const me = book(p).me.kids[0]; T.play({ title: "The Big One", bg: "livingroom", who: p, mood: "sad", text: `${me === "yes" ? BL.text("You want children. {n} doesn't.") : BL.text("{n} wants children. You don't.")} ${BL.text("You've both been walking around it for a year, like a piano in the hall. Tonight {n} stops in front of it.")}`, choices: [
    ["\"I'd rather have you\"", "~sweet.6", "\"Don't say that unless it's true in ten years,\" says {n}. You think. You say it again.", "tru+10 spk+9 hap-2", "\"You'd hate me for it,\" says {n}. \"Quietly. Every Christmas.\"", "tru-2 hap-6"],
    ["\"Let's ask again in two years. Honestly\"", "", "You write the date on the calendar. It isn't an answer. But it isn't a piano anymore.", "tru+7 rel+4 >kidsagain"],
    ["\"Then maybe we can't\"", "", "It's the kindest, worst evening. You hold on to each other until it's light, and then you help with the boxes.", "hap-13 tru+10"]], pick: (i) => { if (i === 2) T.breakUp(p, `${p.name} and I wanted different lives. We parted as friends.`); } }); } });
  T.LATER.kidsagain = (p) => p && T.play({ title: "The Date on the Calendar", bg: "livingroom", who: p, text: "It's today. Neither of you has mentioned it. {n} takes the calendar down from its nail. \"So,\" says {n}. \"Two years.\"", choices: [
    ["\"I've changed my mind\"", "", "\"So have I,\" says {n}. You both stare. Then you're laughing so hard that you have to sit on the floor. Now you've got the same problem, the other way round.", "hap+9 spk+9 tru+4"],
    ["\"Same as before. And I'm still here\"", "", "\"Me too,\" says {n}. \"I think that's the answer. I think that WAS the answer.\"", "tru+11 rel+8"],
    ["Hang it back up", "", "{n} turns the page for you. It has a picture of a lighthouse.", "tru-2 hap-2 rel+2"]] });
  void R;
})();
