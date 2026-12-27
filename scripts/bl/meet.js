/* BiggerLife strangers: fourteen kinds of people you can meet, how to read them, where they live, and what becomes of a night together.
   Everyone here is 18 or older. BL.meet.make() creates one; BL.meet.home(p) is what happens when you both say yes. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social, R = BL && BL.romance, V = BL && BL.love;
  if (!S || !R || !V) return;
  const M = (BL.meet = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const roll = (a) => a[Math.floor(Math.random() * a.length)];

  /* hit: their answer when you read them right. home: their place. room, morning: what they say there. later: when you meet again. */
  const WHO = (M.WHO = {
    nurse: { job: "Associate Nurse", bio: "Night shifts, strong coffee, no patience for bad drivers.", hello: "I've been awake for nineteen hours. Say something interesting.",
      hit: { joke: "I laughed. I had none left, and I laughed.", ask: "Nobody asks how MY day was. Hi. It was long.", dance: "My feet hurt already. What's one more song?", drink: "Something with ice. I'll wear the ice.", bold: "You're either brave or concussed. Follow my finger." },
      home: ["love-theirs", "Shoes off, please. I know exactly what's on floors."], room: "Your pulse is a hundred and ten. I'm just saying.", morning: "I made you drink water at four. You don't remember. You're welcome.", later: "You again. Did you ever get that knee looked at?" },
    chef: { job: "Chef", bio: "I will judge your fridge. Lovingly.", hello: "Whoever made these snacks should be in prison.",
      hit: { joke: "Good. Dry, a little salty. I approve.", ask: "My grandmother taught me. She also threw a pan at me once.", dance: "I move like I'm carrying hot soup. Watch out.", drink: "You picked well. Most people pick badly.", bold: "Too much sugar. Keep going, though." },
      home: ["love-nice", "The bed's small, the kitchen's huge. I know who I am."], room: "Wait. Are you hungry? I can't not ask.", morning: "Eggs, chives, a tiny bit of showing off. Sit.", later: "I put a dish on the menu after that night. It sold terribly." },
    pilot: { job: "Pilot", bio: "In town until Thursday. Usually.", hello: "I'm here for one night. That's not a line, it's my schedule.",
      hit: { joke: "I'm using that over the speakers tomorrow.", ask: "The best part? Sunrise twice in one day.", dance: "Prepare for some turbulence.", drink: "Just water for me. I fly in two days. But stay.", bold: "Cleared for landing. Sorry. I had to." },
      home: ["love-suite", "It's a hotel. It's always a hotel. The soap is excellent."], room: "I can sleep anywhere. I'm not planning to, yet.", morning: "My taxi's here in ten minutes. That was not enough time.", later: "I looked for you from the window. Everyone's very small up there." },
    magician: { job: "Magician", bio: "Children's parties, weddings, one very bad cruise.", hello: "Is this your card? No? Then I've lost a card.",
      hit: { joke: "You're funnier than my whole act.", ask: "Honestly? The rabbit gets more fan mail than me.", dance: "I'm full of scarves. If one falls out, keep pulling.", drink: "Watch, I'll make it disappear.", bold: "There's something behind your ear. Oh. It's just my hand." },
      home: ["love-theirs", "Don't open that box. Really. There's a dove."], room: "Nothing up my sleeve. Soon, no sleeve.", morning: "Ta-da! ...It's toast. The tada was for the toast.", later: "Pick a card. It's my number. They're all my number." },
    lawyer: { job: "Lawyer", bio: "I argue for a living. I'd like a night off.", hello: "I'm only here because my team won. I hate it here.",
      hit: { joke: "Objection. That was actually funny.", ask: "Between us? I wanted to be a gardener.", dance: "I'll allow it.", drink: "I accept your offer in full.", bold: "That's a strong opening statement." },
      home: ["love-mansion", "Everything here is beige. A person was paid for this."], room: "Let the record show that I'm nervous.", morning: "I drafted three sentences for this moment. They were all terrible. Coffee?", later: "Hello. I've prepared no remarks. How unlike me." },
    vet: { job: "Veterinarian", bio: "Five cats. This is not negotiable.", hello: "Sorry about the hair. It isn't mine. It's five different cats.",
      hit: { joke: "I snorted. Like a pony. Forget you heard that.", ask: "I once delivered a giraffe. Ask me anything.", dance: "I've been told I dance like a startled goat.", drink: "Thank you. A parrot bit me today.", bold: "The last one to look at me like that was a labrador." },
      home: ["love-small", "That's Biscuit, Duke, Mrs. Paws, Kevin and The Other Kevin."], room: "Kevin is watching. Just don't make eye contact.", morning: "The Other Kevin slept on your face. He never does that. He likes you.", later: "Kevin asked about you. In his way. He knocked over a glass." },
    drummer: { job: "Band Member", bio: "Drummer. Yes, my neighbors hate me.", hello: "This DJ is half a beat late. It's physically hurting me.",
      hit: { joke: "Ba-dum tss. I'm contractually obliged.", ask: "We played to nine people last week. Eight clapped.", dance: "Finally! Someone who hears it!", drink: "You're a saint. Drummers get paid in crisps.", bold: "That had rhythm. Do it again, slower." },
      home: ["love-small", "It's a mattress, a drum kit and a dream."], room: "You tap your fingers in four-four. That's why I came over.", morning: "I wrote you a song. It's only drums. It's eleven minutes.", later: "We've got a real gig now. Fourteen people. Come!" },
    fire: { job: "Firefighter", bio: "Yes, I've saved a cat. No, it didn't thank me.", hello: "There are two exits. That one's blocked. Sorry. Habit.",
      hit: { joke: "The whole crew's going to hear that one.", ask: "Scared? Every single time. You go in anyway.", dance: "I can carry you down a ladder. I can't dance. Let's go.", drink: "Cheers. To quiet nights.", bold: "Careful. I'm trained for this exact emergency." },
      home: ["love-theirs", "Four smoke alarms. You're very safe here."], room: "You're shaking a bit. So am I. We can go slow.", morning: "I'm on shift at seven. I ironed your shirt. I don't know why.", later: "I drove past your street with the lights on. For no reason." },
    librarian: { job: "Librarian", bio: "Quiet at work. Only at work.", hello: "I came for my cousin's birthday. I brought a book. Don't tell her.",
      hit: { joke: "Shh! ...No, go on. I'm off duty.", ask: "You really want to know what I'm reading? How long do you have?", dance: "All right. But if I'm good at it, nobody can know.", drink: "Tea, if they have it. They don't. Surprise me.", bold: "That's going in the diary. Underlined." },
      home: ["love-theirs", "Mind the books. That's a chair, under there. I think."], room: "Page one. My favorite part.", morning: "I marked the page we're on. That's a metaphor. I also marked my actual page.", later: "You have something of mine that's three years overdue. Kidding. It's a scarf." },
    heir: { job: "Unemployed", bio: "I collect houses and apologies.", hello: "I own part of this place. I don't know which part.",
      hit: { joke: "Nobody jokes with me. They just laugh at mine. Again!", ask: "No one's asked me that without wanting money after.", dance: "My mother would faint. Let's dance.", drink: "You're buying ME one? That's never happened.", bold: "You don't know who I am, do you? Wonderful." },
      home: ["love-mansion", "Eleven bedrooms. I sleep in the smallest. It's cozy."], room: "I sent the staff home. I can do buttons myself. Mostly.", morning: "I made cereal! By myself! I put the milk in and everything!", later: "I bought the café where you like to sit. Was that strange?" },
    digger: { job: "Archaeologist", bio: "I like old things, dust, and people who can wait.", hello: "In a thousand years someone will dig this place up and be very confused.",
      hit: { joke: "That joke belongs in a museum. I mean it as praise.", ask: "I found a child's toy once. Four thousand years old. I cried on it.", dance: "I'm light on my feet. Years of not stepping on bones.", drink: "I've drunk from a two-thousand-year-old cup. This one's cleaner.", bold: "Now that's a discovery." },
      home: ["love-cabin", "Don't touch the shelf. That's a skull. A nice one."], room: "You've got a tiny scar here. There's a story. I want it.", morning: "I dusted you off. You had crumbs. I used the good brush.", later: "I kept your ticket from that night. Labeled and everything." },
    comic: { job: "Comedian", bio: "Funny on stage. Sad on trains.", hello: "I bombed tonight. Someone's phone got a bigger laugh than me.",
      hit: { joke: "Excuse me, that's MY job. Do another.", ask: "You want the real answer? Nobody ever wants the real answer.", dance: "If I fall, clap. Always clap.", drink: "My heart's broken and my glass is empty. You fixed one.", bold: "I've got a comeback for that. It's coming. ...It's not coming." },
      home: ["love-small", "The poster's of me. The fan who made it is my mother."], room: "I'm out of jokes. That's how you know I'm serious.", morning: "I wrote five minutes about last night. You come out of it very well.", later: "You're in the act now. I changed your name. Not enough, though." },
    baker: { job: "Baker", bio: "Up at three. In bed by nine. Tonight is an exception.", hello: "It's past my bedtime by about four hours. I'm a rebel.",
      hit: { joke: "I needed that. Bread is very serious.", ask: "It's the smell. Six in the morning, the first tray. That's the job.", dance: "Knead, turn, fold. It's the same thing!", drink: "Half of that. I have dough waiting for me.", bold: "I've gone red, haven't I? I always go red." },
      home: ["love-theirs", "We're over the bakery. The floor's warm. It's the ovens."], room: "You smell like smoke and oranges. I'm a professional.", morning: "First tray. Careful, they're hot. This one's shaped like you. It's not. It's a croissant.", later: "I named a bun after you. It's a compliment. It's my best bun." },
    detective: { job: "Detective", bio: "I notice things. You're reading this twice.", hello: "You came with someone, you left your coat, and you hate this song.",
      hit: { joke: "I saw it coming. I laughed anyway. That's rare.", ask: "You ask questions like a person who listens. That's a clue.", dance: "I'm undercover. As someone who can dance.", drink: "You noticed what I was drinking. Nobody notices. I notice.", bold: "Was that a confession?" },
      home: ["love-nice", "I knew you'd look at the wall first. Those are recipes. The string is decoration."], room: "Your hands gave you away an hour ago.", morning: "You talk in your sleep. Relax. Only about cheese.", later: "I could have found you anytime. I thought it'd be more polite to wait." },
  });
  /* dancers from the club stage; you only meet them there */
  M.DANCERS = ["ballet", "acrobat", "legend"];
  Object.assign(WHO, {
    ballet: { stage: true, job: "Dancer", bio: "Ballet by day. Glitter by night.", show: "The lights drop. One dancer, one chair, and suddenly nobody's talking.", hello: "Ballet by day. This pays better, and the shoes hurt less.",
      hit: { joke: "Don't make me laugh, I've got glue on my eyelashes!", ask: "What do I think about up there? Honestly? Soup.", dance: "You want to dance with ME? Brave. Lovely. Come on.", drink: "Water, please. A bucket of it.", bold: "I hear that every night. You said it like you meant it, though." },
      home: ["love-theirs", "Forty pairs of shoes and one plate. I have priorities."], room: "No audience. I'm actually nervous. How funny.", morning: "I stretch for an hour every morning. You may watch. You may not laugh.", later: "I looked for you in the front row. For weeks. Silly, isn't it?" },
    acrobat: { stage: true, job: "Dancer", bio: "Grew up in a circus. Yes, really.", show: "Someone drops from the ceiling on a ribbon and stops one meter above your table.", hello: "I grew up in a circus. Whatever your childhood story is, I win.",
      hit: { joke: "My uncle was a clown, and you're funnier. Don't tell him.", ask: "Fall? Twice. You learn to fall well. That's most of life.", dance: "Give me your hand. If I throw you, bend your knees.", drink: "Something sweet. I burned about a thousand cakes tonight.", bold: "Ooh. I've been thrown by worse. Never by better." },
      home: ["love-small", "Mind the trapeze. It's also where I dry my socks."], room: "I can do the splits, and I can't undo a necklace. Help?", morning: "I made breakfast upside down. No reason. I just can.", later: "I'm off the ribbon for a month. Bad ankle. Good excuse to see you." },
    legend: { stage: true, job: "Dancer", bio: "Twelve years on this stage. It has my name on it. Under the paint.", show: "The crowd starts chanting a name. Then the curtain opens, and you understand why.", hello: "Twelve years on that stage. My knees sound like popcorn. Sit, sit.",
      hit: { joke: "HA! Okay, you can stay at my table.", ask: "I'm saving for a little hotel by the sea. Four rooms. A donkey. That's the dream.", dance: "Off the clock? With no lights? ...Do you know, nobody ever asks.", drink: "You're a gentle soul. Tea. They keep a pot for me.", bold: "Darling, I've had that line from kings. Yours was better." },
      home: ["love-nice", "Mind the feather boas. They bite."], room: "No show tonight. You just get me. Is that all right?", morning: "Coffee, robe, crossword. This is the real performance.", later: "I bought the hotel. Four rooms, one donkey. Come and see it." },
  });
  const CUES = (M.CUES = {
    joke: ["{n} is fighting a smile at someone's terrible hat.", "{n} catches your eye when the waiter trips, and nearly loses it.", "{n} just laughed at their own thought.", "{n} is doing an impression of the DJ for nobody."],
    ask: ["{n} puts their phone away and turns to face you.", "{n} trails off, as if there's more to that story.", "{n} looks a little tired of small talk.", "{n} asks what you do, and actually waits for the answer."],
    dance: ["{n}'s foot hasn't stopped tapping.", "{n} mouths every word of the song.", "{n} keeps glancing at the dance floor.", "{n} is already swaying without noticing."],
    drink: ["{n} shakes an empty glass and sighs.", "{n} has been trying to get the bartender's eye for ten minutes.", "{n} fans their face with a menu.", "{n} says something about their throat being like sand."],
    bold: ["{n} holds your eye one second too long.", "{n} moves closer, though the music isn't that loud.", "{n} fixes their hair, then sees you noticing.", "{n} touches your arm to make a point, and leaves it there."],
    space: ["{n} looks past you at the door. Twice.", "{n} answers in one word and turns away.", "{n} steps back and folds their arms.", "{n} says \"anyway...\" and picks up their coat."],
  });
  const WAYS = (M.WAYS = { joke: ["Make a joke", "tease"], ask: ["Ask a real question", "honest"], dance: ["Ask for a dance", "sweet"], drink: ["Offer them a drink", "sweet"], bold: ["Give a bold compliment", "bold"], space: ["Wish them a good night", "honest"] });
  const MISS = ["Ha. Right.", "Hm? Sorry, I wasn't listening.", "That's... nice.", "Oh. Okay.", "Is that something people say?", "Maybe later."];

  const entry = (M.entry = (o) => BL.people.find(o) || { key: "new:0", kind: "new", obj: o, i: 0, age: loverAge(o), g: o.g, name: `${o.first} ${o.last}`, rel: o.rel, tag: "" });
  /* e.ages, e.celeb and e.minWorth go to the game's own maker of people */
  M.make = (e = {}) => {
    const o = makeLover({ g: PG() === "f" ? "m" : "f", sexuality: "Straight", ages: [Math.max(18, state.age - 6), Math.max(21, state.age + 7)], ...e });
    /* nobody is a brain surgeon at nineteen */
    const young = loverAge(o) < 24;
    o.blWho = R.pick(young ? "meet.young" : "meet.who", Object.keys(WHO).filter((k) => !WHO[k].stage && (!young || ["magician", "drummer", "heir", "comic", "baker"].includes(k))));
    if (e.who) o.blWho = e.who;
    /* a famous face keeps its own job, so it must not go home to the drummer's mattress either */
    if (e.celeb) delete o.blWho;
    else { o.job = WHO[o.blWho].job; if (o.prof) o.prof.job = o.job; }
    o.rel = 38 + Math.floor(Math.random() * 12);
    return entry(o);
  };
  M.who = (p) => WHO[p.obj.blWho];
  M.WHO_STAGE = Object.keys(WHO).filter((k) => WHO[k].stage);
  /* people from Meet Someone New have no lines of their own */
  const later = (p) => (M.who(p) || { later: "I was hoping I'd run into you again." }).later;
  const them = (p, x = 70) => ({ look: p.obj.look, g: p.g, age: p.age, name: p.obj.first, seed: p.name, x });
  const me = (outfit, x = 30) => ({ look: state.look, g: /^f/i.test(state.gender || "") ? "f" : "m", age: state.age, name: BL.text("You"), outfit: outfit || BL.plainOutfit(state.wardrobe), seed: state.lifeId, x });
  M.actor = them; M.me = me;

  /* Read them, then act. Rounds are written into the beats of a running scene. mood: { into, left }. */
  M.round = (p, mood, sober = true) => {
    const w = M.who(p), n = p.obj.first;
    const cue = mood.into <= -2 ? "space" : roll(["joke", "ask", "dance", "drink", "bold", ...(mood.into < 1 ? ["space"] : [])].filter((c) => c !== mood.last));
    mood.last = cue;
    const others = ["joke", "ask", "dance", "drink", "bold"].filter((k) => k !== cue).sort(() => Math.random() - 0.5);
    const show = [...new Set([cue, ...others.slice(0, cue === "space" ? 3 : 2), "space"])].sort(() => Math.random() - 0.5);
    return [
      { who: null, on: 1, say: CUES[cue][Math.floor(Math.random() * CUES[cue].length)].split("{n}").join(n), cam: "wide", act: cue === "dance" ? "cheer" : cue === "space" ? "no" : cue === "bold" ? "shy" : "talk", face: cue === "bold" ? "blush" : "" },
      { ask: "What do you do?", reply: show.map((k) => {
        const right = k === cue, leave = k === "space";
        return { label: WAYS[k][0], tone: WAYS[k][1], run: () => {
          if (leave) { mood.left = true; mood.kind = right; if (right) p.obj.rel = cl(p.obj.rel + 4); return; }
          mood.into += right ? 2 : cue === "space" ? -2 : sober && Math.random() < 0.35 + ((state.stats.Looks || 50) - 50) / 250 ? 0 : -1;
          if (k === "drink") mood.drinks = (mood.drinks || 0) + 1;
          p.obj.rel = cl(p.obj.rel + (right ? 5 : -2));
          if (right) R.add(p, 5);
        }, then: leave ? { who: 1, say: right ? "Thanks. That was decent of you. Good night." : "Oh. Okay. I was having fun, actually.", act: right ? "nod" : "shy" }
          : right ? { who: 1, say: w.hit[k], act: k === "joke" ? "cheer" : k === "dance" ? "jump" : "shy", face: k === "bold" ? "blush" : k === "joke" ? "laugh" : "", mood: "happy" }
          : { who: 1, say: R.pick("meet.miss", MISS), act: "nod" } };
      }) },
    ];
  };

  /* runs fn once no card, menu or scene is open or waiting, if this life still goes on outside */
  M.calm = async (fn) => {
    const life = state.lifeId;
    while (BL.busy() || popupQueue.length) await new Promise((r) => setTimeout(r, 250));
    if (state.lifeId === life && !state.dead && !BL.confined()) fn();
  };

  /* ---- keep a number: they join your friends with a spark, and nothing is decided yet ---- */
  /* A save can come back as copies, so people are told apart by name. Whoever you keep is no longer "someone from that night". */
  const same = (a, b) => a === b || (a.first === b.first && a.last === b.last);
  const known = (o) => [...BL.people.list(), ...BL.people.work()].some((p) => same(p.obj, o));
  const forget = (o) => { if (state.blFlings) state.blFlings = state.blFlings.filter((f) => !same(f.o, o)); };
  const keep0 = S.keep;
  S.keep = (p) => { forget(p.obj); return keep0(p); };
  M.keep = (p, where = "") => {
    const o = p.obj;
    forget(o);
    if ([...state.friends, ...state.lovers].includes(o)) return entry(o);
    o.rel = Math.max(48, o.rel);
    state.friends.push(o);
    const now = entry(o), m = R.model(now);
    m.spark = Math.max(30, m.spark);
    o.seenAt = state.age;
    if (where) BL.remember(now, where);
    say(`I got ${esc(p.name)}'s number.`);
    return now;
  };

  /* ---- a night at yours or theirs ---- */
  M.home = (p) => { BL.closeup.open(p); V.open(p, true, true); };
  const SURPRISE = [
    ["boss", "There's a photo on the shelf. That's your boss. In a paddling pool.", "Oh, that's my uncle. Do you know him?"],
    ["roommate", "A roommate walks in with a bowl of cereal and sits down on the bed.", "That's Ollie. Ollie, no. Ollie, out."],
    ["parrot", "A parrot in the corner repeats something you said last night.", "He'll do that all week. I'm so sorry. And flattered."],
    ["school", "On the wall is a class photo from your old school. You're in it.", "Wait. You're the kid who ate the glue?"],
    ["birthday", "There's a card on the table. Today is their birthday.", "I didn't want to make it weird. Surprise! I'm a year older."],
    ["clowns", "In daylight you see them. Forty porcelain clowns, all facing the bed.", "Grandma's. I can't sell them. They'd know."],
    ["alarm", "The alarm says \"Interview. BIG ONE. Do NOT oversleep.\" It's an hour ago.", "No. No no no. Where are my trousers?!"],
    ["mother", "The front door opens. \"Darling? I brought soup!\"", "That's my mother. Please be a very quiet blanket."],
  ];
  M.lines = (p, plan) => {
    const w = M.who(p);
    if (!w || p.kind === "lover") return null;
    const boss = state.job && state.job.boss;
    const s = plan.surprise = p.obj.blNights ? null : R.pick("meet.surprise", SURPRISE.filter(([k]) => (plan.place === "theirs" ? k !== "boss" || boss : ["school", "birthday", "alarm"].includes(k))));
    if (s && s[0] === "boss" && boss.g === "f") plan.surprise = [s[0], s[1], s[2].replace("uncle", "aunt").replace("him", "her")];
    return { bg: w.home[0], home: plan.place === "theirs" ? w.home[1] : "", room: w.room, morning: w.morning, surprise: s && plan.surprise.slice(1) };
  };

  /* ---- what becomes of it ---- */
  const book = () => (state.blFlings ||= []);
  const after0 = V.after;
  V.after = (p, plan) => {
    after0(p, plan);
    if (plan.interrupted) return;
    if (p.kind !== "lover" && typeof catchSTDs === "function") catchSTDs(plan.safe);
    if (p.kind !== "new" || known(p.obj)) return;
    if (plan.surprise && plan.surprise[0] === "boss" && state.job) p.obj.blBossKin = true;
    const list = book();
    if (!list.some((f) => same(f.o, p.obj))) list.push({ o: p.obj, a: state.age });
    if (list.length > 6) list.shift();
  };
  const card = (p, title, lead, choices, mood = "happy") => jCard({ tag: "Relationship", iconSrc: "night/hookup.png", title: BL.text(title), person: { name: esc(p.name), look: p.obj.look, g: p.g, age: p.age, mood }, lead: esc(lead), choices: choices.map(([label, fn]) => [BL.text(label), () => { fn(); renderStats(); }]) });
  const tell = (title, text) => notice(BL.text(title), esc(text), null, true);
  M.AGAIN = {
    coworker: { when: () => !!(state.job && Array.isArray(state.job.coworkers)), go: (p) => { const o = p.obj; o.age = p.age; o.role = state.job.t; state.job.coworkers.push(o); say(`${esc(p.name)} started working with me. We've met before.`); card(p, "The New Coworker", `Your boss introduces the new hire. It's ${p.name}, from that night. "Hello. Have we... no. We haven't. Hello."`, [
      ["Pretend you've never met", () => { o.rel = cl(o.rel + 3); tell("Nice to meet you", `${o.first}: "Lovely to meet you. For the first time. Ever."`); }],
      ["Laugh about it together", () => { o.rel = cl(o.rel + 10); R.add(entry(o), 8); tell("An inside joke", `${o.first}: "${later(p)}"`); }],
      ["Avoid the kitchen forever", () => { o.rel = cl(o.rel - 8); state.job.perf = cl((state.job.perf || 50) - 3); tell("No more coffee", "You now bring your own kettle."); }]]); } },
    neighbor: { go: (p) => card(p, "The New Neighbor", `Boxes in the hallway. ${p.name} is moving in next door. "${later(p)}"`, [
      ["Carry the boxes", () => { M.keep(p, "They moved in next door"); p.obj.rel = cl(p.obj.rel + 8); }],
      ["Say hello and shut the door", () => tell("Thin walls", "You both turn the music down at exactly ten.")]]) },
    more: { go: (p) => card(p, "More Than One Night", `${p.name} is waiting outside. "I can't stop thinking about you. I know we said it was one night. I'd like it to be more."`, [
      ["Say you feel it too", () => { const now = M.keep(p); if (state.lovers.length) { S.cheat(now, true); tell("Complicated", `${p.obj.first}: "I'll wait. Not forever."`); } else { V.promote(now); tell("Something real", `${p.obj.first}: "I practiced that speech eleven times."`); } }],
      ["Be kind, and say no", () => { p.obj.rel = cl(p.obj.rel + 2); tell("An honest no", `${p.obj.first}: "Okay. Thank you for not letting me guess."`); }],
      ["Pretend nobody's home", () => { fx({ Happiness: -2 }, ""); tell("Behind the curtain", `${p.obj.first} saw the curtain move.`); }]], "sad") },
    again: { go: (p) => card(p, "A Message From That Night", `${p.name}: "${later(p)} Are you around this weekend? No strings."`, [
      ["Yes, let's meet", () => { const now = M.keep(p); R.model(now).fwb = true; BL.remember(now, "You agreed to keep it casual"); tell("No strings", "You have a regular something now. They're in your People."); }],
      ["Meet as friends", () => { M.keep(p, "It turned into a friendship"); }],
      ["Leave it as a good memory", () => tell("One good night", `${p.obj.first}: "Fair. It was a good one."`)]]) },
    wedding: { go: (p) => card(p, "Table Nine", `You're at a friend's wedding. They seat you next to ${p.name}. "${later(p)}"`, [
      ["Dance all evening", () => { M.keep(p, "You danced at a wedding"); R.add(entry(p.obj), 12); fx({ Happiness: 5 }, ""); }],
      ["Swap the name cards", () => tell("Table four", "You spend the evening next to somebody's great-uncle and his boat stories.")]]) },
  };
  M.meetAgain = () => {
    const list = book().filter((f) => state.age - f.a >= 1 && loverAge(f.o) >= 18 && !known(f.o));
    if (!list.length || BL.confined() || R.old()) return "";
    const f = roll(list);
    book().splice(book().indexOf(f), 1);
    const kind = f.o.blBossKin && M.AGAIN.coworker.when() ? "coworker" : roll(Object.keys(M.AGAIN).filter((k) => !M.AGAIN[k].when || M.AGAIN[k].when()));
    /* the job may be gone by the time the card comes up */
    queuePopup(() => !BL.confined() && M.AGAIN[kind === "coworker" && !M.AGAIN.coworker.when() ? "neighbor" : kind].go(entry(f.o)));
    return kind;
  };
  /* the casual thing that stops being casual */
  M.feelings = (p) => card(p, "Not So Casual", `${p.obj.first} is quiet for once. "We said no feelings. I broke the rule. I'm in love with you."`, [
    ["Say it back", () => { if (state.lovers.length) { S.cheat(p, true); tell("Complicated", `${p.obj.first}: "And the person you go home to?"`); } else { R.model(p).fwb = false; V.promote(p); fx({ Happiness: 8 }, ""); } }],
    ["Say you need time", () => { p.obj.rel = cl(p.obj.rel - 3); tell("Waiting", `${p.obj.first}: "Time I can do."`); }],
    ["End it gently", () => { R.model(p).fwb = false; p.obj.rel = cl(p.obj.rel - 10); BL.remember(p, "You ended the casual thing"); tell("The end of something", `${p.obj.first}: "I'll be fine. Not today. But I'll be fine."`); }]]);
  /* ---- someone on vacation: a week, a different country, and no plan ---- */
  const TRIP = ["You share the last sunbed with", "You get hopelessly lost with", "The hotel mixes up your suitcase and somebody else's. It belongs to", "Only two people on this beach can't surf: you and"];
  M.vacation = () => {
    const p = M.make();
    card(p, "A Week in the Sun", `${R.pick("meet.trip", TRIP)} ${p.obj.first}. By the third day you're having breakfast together. "I fly home on Sunday," ${p.obj.first} says. "It's only Thursday."`, [
      ["Spend the evening together", () => { R.add(p, 25); p.obj.blFun = true; p.obj.rel = cl(p.obj.rel + 15); BL.remember(p, "You met on vacation"); setTimeout(() => void M.calm(() => M.home(p)), 200); }],
      ["Swap numbers at the airport", () => { M.keep(p, "You met on vacation"); tell("Gate 14", `${p.obj.first} waves until the plane turns the corner.`); }],
      ["Smile, and enjoy the quiet", () => { fx({ Happiness: 2 }, ""); tell("The sea", "You read an entire book. It's a very good week."); }]]);
  };
  /* one roll per vacation, kept in the save. The story line lands inside the year's own block, hence subtree. */
  const trip = BL.later(() => {
    if (state.vacationAt !== state.age || state.blVac === state.age || state.age < 18 || state.dead || R.old() || BL.confined()) return;
    state.blVac = state.age;
    if (Math.random() < 0.4) queuePopup(() => !BL.confined() && M.vacation(), 1);
  });
  new MutationObserver(trip).observe(document.getElementById("log"), { childList: true, subtree: true });

  BL.yearly(() => {
    if (state.age < 19) return;
    if (Math.random() < 0.3 && M.meetAgain()) return;
    const f = BL.people.list().find((p) => p.kind === "friend" && S.romantic(p) && p.obj.blLove && p.obj.blLove.fwb && (p.obj.blNights || 0) >= 2 && !p.obj.blToldMe);
    if (f && !BL.confined() && Math.random() < 0.35) { f.obj.blToldMe = true; queuePopup(() => !BL.confined() && BL.people.find(f.obj) && M.feelings(BL.people.find(f.obj))); }
  });
})();
