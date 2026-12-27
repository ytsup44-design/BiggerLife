/* BiggerLife: loving somebody famous, or somebody royal. Always invented people. It's rare, but you can go looking for it (Town, "Stars and Royals").
   Two long stories (star, crown), what comes after them, a wedding the whole country watches, and a title of your own.
   Kept on the person: blStar (kind), blRoyal { rank, place } or { gave: 1 } when they left it behind. */
(() => {
  "use strict";
  const BL = window.BL, T = BL && BL.story, R = BL && BL.romance, M = BL && BL.meet;
  if (!T || !BL.loveArcs) return;
  const { roll } = T, X = (BL.stars = {}), log = T.log;
  const quiet = () => !T.db().arcs.length, single = () => !T.partner();
  /* a story may start for somebody who has a partner only if they went looking for it themselves */
  const KIND = (X.KIND = {
    singer: { job: "Singer", money: 9e6, bg: "stage", work: "the tour", thing: "a song", crowd: "Forty thousand people know the words." },
    actor: { job: "Movie Star", money: 1.2e7, bg: "cinema", work: "filming", thing: "a script", crowd: "The poster is nine meters high." },
    athlete: { job: "Soccer Player", money: 1.5e7, bg: "field", work: "the season", thing: "a shirt with your birthday on the back", crowd: "The whole stadium stands up." },
    model: { job: "Model", money: 3e6, bg: "studio", work: "fashion week", thing: "a photo nobody else has seen", crowd: "Six million people press the heart." },
  });
  const boss = () => state.job && !state.school;

  /* ---------------- how you meet a star ---------------- */
  const MEET = {
    accident: () => ["street", "street", "{n} is wearing a cap, sunglasses and somebody else's coat, and can't open an umbrella. \"Please don't scream,\" says {n}. You weren't going to.", [
      ["\"Why would I scream?\"", "~honest.6", "{n} stares at you. Then takes off the sunglasses, and waits. Nothing. \"Oh, this is WONDERFUL,\" says {n}.", "arc+4 spk+12 tru+4", "\"No reason!\" says {n}, much too loudly, and walks into a lamp post.", "arc+2 spk+7"],
      ["Fix the umbrella", "S.45", "It opens. Behind it, a photographer closes his mouth. {n} pulls you round the corner by the sleeve.", "arc+3 spk+10 sma+1", "Now it's inside out. You share it anyway. It's a bowl.", "arc+3 spk+9 hap+3"],
      ["\"You look a bit like somebody\"", "~tease.55", "\"I get that a lot,\" says {n}. \"I'm better looking, though.\" You both look at the bus. {n}'s face is on the bus.", "arc+4 spk+11 hap+3", "\"My cousin,\" says {n}, and buys you a hot dog so you'll stop asking.", "arc+2 spk+6"]]],
    backstage: (a) => ["backstage", KIND[a.kind].bg, "Wrong door. Behind it, {n} is on the floor in huge slippers, eating cereal from a saucepan. Outside, thousands of people are shouting that name.", [
      ["\"Is there more cereal?\"", "~tease.6", "{n} looks at you, looks at the pan, and hands you the lid. \"Bowl,\" says {n}.", "arc+4 spk+12 hap+4", "\"Security?\" says {n}. Then: \"No, wait. Chocolate or plain?\"", "arc+3 spk+7"],
      ["Close the door again, very slowly", "", "It opens again. \"You're the first person all year who LEFT,\" says {n}. \"Come back.\"", "arc+3 spk+9 tru+4"],
      ["\"Are you nervous?\"", "~sweet.6", "\"Every single night,\" says {n}. You hold the saucepan until the lights go out.", "arc+4 spk+9 tru+7", "\"No,\" says {n}. The spoon's shaking. You both see it.", "arc+2 tru+4"]]],
    letter: (a) => ["letter", "evening", `Your phone buzzes at 1:14. It's {n}. The real one, with the little blue tick. "Your comment under my last ${a.kind === "athlete" ? "goal" : a.kind === "actor" ? "film" : "post"} was the only funny one. Are you awake?"`, [
      ["\"Prove it's you\"", "S.5", "A photo. {n}, a toothbrush, and a piece of paper with your name on it, spelled wrong.", "arc+4 spk+10 sma+1", "\"Prove it's YOU,\" writes {n}. You send your worst photo. It works.", "arc+3 spk+8 hap+3"],
      ["Write back something even funnier", "~tease.5", "Three dots. Then: \"I just woke up a whole hotel.\"", "arc+4 spk+12 hap+4", "\"I don't get it,\" writes {n}. A minute later: \"OH. I get it. That's terrible. More.\"", "arc+3 spk+8"],
      ["\"Why are you awake?\"", "~honest.6", "\"Because it's so quiet after,\" writes {n}. You talk until it's light.", "arc+4 spk+9 tru+8", "\"Time zones,\" writes {n}. It isn't time zones.", "arc+2 tru+3"]]],
    work: (a) => ["work", boss() ? "office" : "studio", "\"Two weeks,\" says your boss. \"One client. Whatever they want.\" The client's {n}. What {n} wants is the crossword, and somebody who'll say no.", [
      ["\"No\"", "~bold.6", "{n} puts down the pen. Nobody's said that in six years. \"Again,\" says {n}, delighted.", "arc+4 spk+12 perf+4", "\"I meant about the LUNCH,\" says {n}. \"But I like it.\"", "arc+3 spk+8"],
      ["\"Seven down is 'giraffe'\"", "S.45", "\"I've had 'umbrella' there since Tuesday,\" says {n}. You look at each other over the newspaper.", "arc+3 spk+10 sma+1", "It isn't giraffe. {n} writes it in anyway, very small, at the edge.", "arc+3 spk+9"],
      ["Stay strictly professional", "", "You're so professional that {n} asks for four more weeks.", "arc+3 spk+7 perf+7 mon+400"]]],
  };
  const THIRD = {
    singer: ["\"I wrote something,\" says {n}, at the piano, not looking at you. It's called Tuesday. You met on a Tuesday.", "\"There's only one copy,\" says {n}. \"It isn't for them.\""],
    actor: ["{n} has to practice a love scene, and holds out the script. \"Just read the other part. It's only words.\" On page three, neither of you is reading anymore.", "\"That's not in the script,\" says {n}, a minute later."],
    athlete: ["Empty stadium, eleven at night. {n} has talked the groundsman into five minutes of light. \"Shoot,\" says {n}, standing in the goal. \"I'll let everything in.\"", "Grass in your hair, one shoe gone. {n} hasn't let a single one in, and doesn't mind at all."],
    model: ["\"Everyone has seen this face,\" says {n}, wiping off the last of the makeup. \"Nobody's seen this one.\" There's a small scar, and a very tired smile.", "\"Say something,\" says {n}. You say it. {n} keeps it."],
  };
  T.arc("star", { title: "Somebody Everybody Knows", bg: "street", valid: (a, p) => !p.obj.dead && !p.obj.married,
    steps: (a, p) => { const k = KIND[a.kind] || KIND.singer, m = (MEET[a.how] || MEET.accident)(a), third = THIRD[a.kind] || THIRD.singer; return [
      [m[2], m[3], { bg: m[1] }],
      [`A black car stops at your door. In the back: {n}, two pizzas, and no plan. "I've got four hours before ${k.work}. I'd like to be bored with somebody."`, [
        ["Show {n} the most normal evening ever", "", "The supermarket. The slow checkout. {n} pushes the cart like a racing car. \"Best night of my YEAR,\" says {n}, holding a cabbage.", "arc+4 spk+12 hap+6"],
        ["Drive until the road stops", "", "It stops at a lake. You eat cold pizza on the hood, and {n} falls asleep on your shoulder.", "arc+4 spk+12 tru+4"],
        ["\"Four hours? I've got work tomorrow\"", "", "{n} looks at you as if you'd spoken another language. Then leaves you both pizzas. And a phone number, in ketchup.", "arc+2 spk+6 tru+3"]], { bg: "evening" }],
      [third[0], [
        ["Kiss {n}", "~bold.65", third[1], "arc+5 spk+17 hap+6", "You bump heads. {n} laughs so hard that somebody comes to check. \"Go AWAY,\" you both shout.", "arc+4 spk+13 hap+5"],
        ["Say what you see", "~honest.6", "It takes you three tries. {n} doesn't move until you're finished. \"Nobody talks to me like that,\" says {n}.", "arc+5 spk+11 tru+9", "It comes out as something about the weather. {n} understands anyway.", "arc+3 spk+8"],
        ["Get scared, and go home", "", "You're at the traffic light when your phone lights up. \"I get scared too,\" writes {n}.", "arc+1 spk+4 hap-2"]], { bg: a.kind === "singer" ? "stage" : a.kind === "athlete" ? "field" : a.kind === "model" ? "studio" : "hotel" }],
      ["Flash. Flash flash flash. There are eleven of them behind the bakery. By noon your face is on every phone in the country, holding a croissant.", [
        ["Hold {n}'s hand, and wave the croissant", "P.45", "It's the picture of the year. Somebody makes a croissant T-shirt. {n} wears it.", "arc+5 spk+11 hap+5 newfame+6", "Your eyes are closed, and there's jam. THAT'S the picture of the year.", "arc+4 spk+9 hap-2 newfame+6"],
        ["Run. Through the bakery, over the wall", "H.45", "You land in a stranger's garden. An old man looks up from his tomatoes. \"Tea?\" he says.", "arc+4 spk+13 hap+6", "You land in a stranger's pond. The picture's worse, but {n} can't stop laughing.", "arc+3 spk+11 hea-2"],
        ["\"I didn't ask for this\"", "~honest.55", "\"I know,\" says {n}. {n} makes one phone call. The photographers are still there, but on the other side of the street now. For good.", "arc+3 tru+10 spk+4", "\"Neither did I. I was nineteen,\" says {n}. It's a quiet drive home.", "arc-1 tru+3 hap-4"]], { bg: "street" }],
      [`Eight months of ${k.work}. ${k.crowd} At four in the morning your phone rings. It's {n}, in a hotel in a city with no name. "Which day is it at home?"`, [
        ["Get on a plane. Now", "", "You sleep on a suitcase, in a corridor. {n} opens the door in a hotel bathrobe, and simply sits down on the floor.", "arc+6 spk+17 hap+6 mon-700"],
        ["\"It's Sunday. I'm making pancakes. Watch\"", "", "You put the phone against the flour. {n} watches in silence, eleven thousand kilometers away, until they're done.", "arc+5 spk+10 tru+8"],
        ["\"I can't do this anymore\"", "~honest.4", "\"Then I'll come home between the shows,\" says {n}. \"All of them.\" And does. For fourteen hours at a time.", "arc+2 tru+6 spk+4", "The line's bad. Or {n} isn't saying anything.", "arc-5 spk-6 hap-6"]], { bg: "hotel", alone: true }],
      [`{n} is back. For good, or for a week, that depends. "I could stop," says {n}. "Tomorrow. ${k.crowd} I'd still rather be bored with you. Or come with me, into the noise. Tell me."`, [
        ["\"Don't stop. Take me with you\"", "", "{n} lets out a breath held for about two years. \"You'll hate the food,\" says {n}.", "arc+9 spk+16 hap+7 newfame+12 path+1"],
        ["\"Stop. Stay\"", "~sweet.55", `{n} goes on ${a.kind === "athlete" ? "the pitch" : "stage"} one last time, bows, and walks straight off it to you. The whole country cries. {n} doesn't.`, "arc+9 spk+18 hap+8 path+2", "\"I thought I could,\" says {n}. \"Ask me again next year.\" You both know it's an honest answer.", "arc+7 spk+9 tru+5"],
        ["\"I love you. I don't want this life\"", "", "{n} nods for a long time, and leaves you the slippers.", "arc-30 hap-8 tru+4"]], { bg: "penthouse" }],
    ]; },
    end: (a, p) => {
      const o = p.obj, k = KIND[a.kind] || KIND.singer;
      if (a.score < 17) { log(`${p.name} and I couldn't make it work. Everybody in the country has an opinion about it.`); return T.close(); }
      o.blStar = a.kind; o.job = a.path === 2 ? `Former ${k.job}` : k.job; if (a.path !== 2) o.celeb = true; o.money = Math.max(o.money || 0, k.money); if (o.prof) { o.prof.job = o.job; o.prof.money = o.money; }
      BL.loveArcs.leaveFor(p); T.photo(p, a.path === 2 ? "The last bow" : "Into the noise, together", k.bg); BL.remember(p, a.path === 2 ? "They left it all behind for you" : "You fell in love with a star"); T.close();
    } });
  T.fx.path = (n) => { if (T.cur) T.cur.path = n; return null; };
  /* fame that can also make a nobody famous */
  T.fx.newfame = (n) => { state.art ||= {}; if (!state.art.fameOn) { state.art.fameOn = true; state.art.fame = 0; } state.art.fame = T.cl((state.art.fame || 0) + n); return ["Fame", n]; };

  /* ---------------- somebody with a crown ---------------- */
  const hers = (p, m, f) => (p.g === "f" ? f : m);
  const RMEET = {
    hidden: (p) => ["cafe", "{n} has never used a coin before. {n} holds it up to the light, smiles, and tries to pay for a coffee with a gold button.", [
      ["Pay for the coffee", "", "\"I'll pay you back,\" says {n}. The next day somebody in white gloves brings you ONE coin, on a cushion.", "arc+4 spk+10 tru+4 mon-3"],
      ["\"Where are you FROM?\"", "~tease.55", "\"Oh, a big old house,\" says {n}. \"With a lot of windows. My mother's very strict about the windows.\"", "arc+3 spk+10", "\"Nowhere!\" says {n}, and hides behind the menu. It's upside down.", "arc+3 spk+8 hap+2"],
      ["Teach {n} about money", "S.45", "{n} takes notes. {n} actually takes notes. \"And this one? What does she do all day, the lady on the coin?\" A pause. \"Looks a bit like my gran.\"", "arc+4 spk+11 sma+1", "You run out of coins. {n} has seven friends now, all of them metal.", "arc+3 spk+8"]]],
    ball: (p) => ["gala", "Four hundred candles, and everybody's looking at the stairs. {n} comes down them, trips on the carpet, and whispers in your ear: \"Get me out of here. I'll owe you a castle.\"", [
      ["Faint. Loudly", "P.45", "Two doctors, one duchess and a violinist come running. {n} \"carries\" you out. You run the last part, both barefoot.", "arc+4 spk+13 hap+6", "You faint into the cake. It's a distraction. It's certainly a distraction.", "arc+4 spk+10 hap+3"],
      ["Dance {n} out of the room", "L.45", "One, two, three, and out through the terrace doors. The music goes on without you for an hour.", "arc+4 spk+13", "You dance into a cupboard. It's a nice cupboard. You stay.", "arc+3 spk+12 hap+3"],
      ["\"Which castle?\"", "~tease.6", "\"The small one,\" says {n}. \"The big one's drafty.\" You look at the crest on that ring again. Oh. OH.", "arc+3 spk+11", "\"You're supposed to say 'Your Highness',\" says {n}. \"Please don't.\"", "arc+3 spk+7"]]],
    uni: (p) => ["library", "The quiet one from the back row lends you a pen. It has a tiny gold crown on it. {n} sees that you've seen it, and goes completely white.", [
      ["Give the pen back, and say nothing", "", "The next day there's a coffee on your desk, and a note: \"Thank you for not saying anything. N.\"", "arc+4 tru+9 spk+7"],
      ["\"Nice pen. Did you win it?\"", "~tease.6", "{n} laughs so loudly that the librarian stands up. \"In a way,\" says {n}. \"I was born very fast.\"", "arc+4 spk+12", "\"Yes. In a... raffle,\" says {n}, who's never been in a raffle.", "arc+3 spk+8"],
      ["\"Does your bodyguard want a coffee too?\"", "S.5", "The man with the newspaper lowers the newspaper. It's upside down. \"Two sugars,\" he says.", "arc+4 spk+10 sma+1", "It isn't a bodyguard. It's a professor. The bodyguard's the one with the skateboard.", "arc+3 spk+8 hap+3"]]],
    arranged: (p) => ["garden", "Your families have arranged tea. Two chairs, eleven relatives behind the hedge. {n} pours, very straight, and says without moving a lip: \"I'm supposed to like you. Shall we just pretend, and talk about dogs?\"", [
      ["\"I've got a LOT to say about dogs\"", "", "Three hours. The hedge falls asleep. At the end, neither of you was pretending.", "arc+4 spk+11 tru+4 hap+4"],
      ["\"We could always say no\"", "~honest.6", "\"Could we?\" says {n}. Nobody's ever said that. \"Then... ask me again. Without them.\"", "arc+4 tru+10 spk+7", "The hedge coughs. {n} pours tea into the sugar.", "arc+2 spk+5 hap+2"],
      ["Wave at the hedge", "~bold.55", "The hedge waves back. An aunt falls out of it. {n} puts a napkin over the whole royal face, shaking.", "arc+4 spk+12 hap+5", "The hedge pretends to be a hedge. It's not very good at it.", "arc+3 spk+7 hap+3"]]],
  };
  T.arc("crown", { title: "Above Your Head", bg: "garden", valid: (a, p) => !p.obj.dead && !p.obj.married,
    steps: (a, p) => { const m = (RMEET[a.how] || RMEET.hidden)(p); return [
      [m[1], m[2], { bg: m[0], wear: a.how === "ball" ? "formal" : "" }],
      [a.how === "hidden" || a.how === "uni" ? "A row of black cars. Men with wires in their ears. \"Your Highness, it's time.\" They mean {n}. {n} looks only at you. \"I wanted ONE person who liked me by accident.\"" : "{n} sends no letter and no flowers. {n} comes over the garden wall, in the rain, in a coat with medals on it. \"There's a door,\" you say. \"There's a door!\" says {n}, amazed.", [
        ["\"It was an accident. It still is\"", "~sweet.6", "{n} tells the cars to wait. They wait until morning.", "arc+5 spk+14 tru+4", "\"That's... almost romantic,\" says {n}, and thinks about it for a week, and then calls.", "arc+4 spk+9"],
        ["Laugh. You can't help it", "", "After a second, {n} laughs too. Forty men with wires in their ears look at the sky.", "arc+5 spk+12 hap+6"],
        ["\"You should've told me\"", "~honest.55", "\"Yes,\" says {n}. No excuse, no speech. Only \"yes\". You hadn't expected that.", "arc+3 tru+10 spk+4", "\"People leave when I do,\" says {n}. \"Or they stay for the wrong reason.\"", "arc+3 tru+5 hap-2"]], { bg: "street" }],
      [`Dinner. Nine forks. The Queen hasn't looked at you once. Over the soup she says, to nobody: "It's quite impossible, of course."`, [
        ["\"Then I'll need a tenth fork\"", "~tease.45", "Total silence. Then a very old uncle bangs on the table and shouts, \"I LIKE this one!\"", "arc+5 spk+10 hap+6 crownrep+10", "The soup's taken away. You weren't finished.", "arc+2 hap-4 crownrep-5"],
        ["Look at her, and tell her why you're here", "P.45", "You speak for one minute. She puts down her spoon. \"My mother-in-law said 'impossible' to me as well,\" she says.", "arc+6 spk+9 speaking+3 crownrep+12", "Your voice goes. {n} finishes the sentence for you, standing up.", "arc+5 spk+12 crownrep+3"],
        ["Use the wrong fork, on purpose", "", "{n} looks at your fork. Picks up the same one. Then the uncle does. By dessert it's the whole table but one.", "arc+5 spk+13 hap+5 crownrep+4"]], { bg: "restaurant", wear: "formal" }],
      ["Lessons. How to wave (from the wrist). How to sit (never). How to walk with a book on your head. Your teacher's called Madame Odile, and she's never been happy.", [
        ["Practice until your neck hurts", "H.4", "On the ninth day you walk down forty stairs with a dictionary on your head. Madame Odile sits down. She never sits down.", "arc+5 crownrep+14 loo+2 spk+4", "The dictionary lands on a small dog. The dog's fine. The dog's a duke's.", "arc+4 crownrep+5 hap+3"],
        ["Teach Madame Odile how to dance", "~sweet.5", "It takes until midnight. {n} finds you both on the ballroom floor, barefoot. \"Again,\" says Madame Odile.", "arc+5 hap+8 spk+11 crownrep+7", "\"No,\" says Madame Odile. But her foot moves. You both see the foot.", "arc+4 hap+4 crownrep+4"],
        ["Climb out of the window with {n}", "", "Chips in newspaper, on a bench, in a ball gown and a uniform. Nobody recognizes you. A pigeon does.", "arc+5 spk+15 hap+7 crownrep-4"]], { bg: "hall", wear: "smart" }],
      ["Someone's been in your room. On the bed: an old photo, and a note without a name. \"Ask what happened to the last one who loved a prince.\" At breakfast, cousin Leopold smiles at his egg.".replace("a prince", `a ${hers(p, "prince", "princess")}`), [
        ["Show {n} the note", "", "{n} goes gray, then red, then tells you everything. It was Leopold, that time too. \"He wants the crown. He always has.\"", "arc+5 tru+11 spk+5"],
        ["Sit down opposite Leopold, and eat HIS egg", "~bold.5", "You eat it slowly. You look at him the whole time. He leaves for the country that afternoon.", "arc+5 spk+9 hap+6 crownrep+8", "It's a very hard egg. It takes four minutes. But he does blink first.", "arc+4 hap+4 crownrep+4"],
        ["Search the archive at night", "S.45", "Behind a loose panel: the letters, all of them. The last one never left. She's living by the sea, and she's furious. She'd love to talk.", "arc+6 sma+2 crownrep+10", "You find a panel, a staircase, and the kitchen. The cook gives you soup, and tells you the same story, only better.", "arc+4 hap+4 tru+3"]], { bg: "bossoffice" }],
      [`"There are two papers," says {n}. "If I sign this one, I'm ${hers(p, "King", "Queen")} one day, and you're next to me, always, with everybody watching. If I sign that one, I'm nobody. And we can have a dog." The pen has a tiny crown on it.`, [
        ["\"The crown. I'm not scared of a few forks\"", "", "{n} signs, and then holds your hand so tightly that the pen breaks.", "arc+9 spk+15 hap+6 path+1"],
        ["\"The dog\"", "", "{n} signs in a second. As if the hand had known for years. Outside, somebody lowers a flag. Inside, somebody's already looking at dogs.", "arc+9 spk+20 hap+9 path+2"],
        ["Take the pen away. \"Not because of me\"", "", "You go home alone, through the garden, past the hedge. It doesn't wave.", "arc-30 hap-9 tru+9"]], { bg: "bossoffice" }],
    ]; },
    end: (a, p) => {
      const o = p.obj;
      if (a.score < 17) { log(`${hers(p, "Prince", "Princess")} ${o.first} and I went separate ways.`); return T.close(); }
      const place = a.place || roll(ROY_PLACES); o.blRoyal = a.path === 2 ? { gave: 1, place } : { rank: "prince", place, rep: 50 + (a.rep || 0) };
      o.job = a.path === 2 ? "Dog Trainer" : "Royalty"; o.money = Math.max(o.money || 0, a.path === 2 ? 4e5 : 2e7); if (o.prof) { o.prof.job = o.job; o.prof.money = o.money; }
      BL.loveArcs.leaveFor(p); T.photo(p, a.path === 2 ? "The paper with the dog" : "The paper with the crown", "bossoffice"); BL.remember(p, a.path === 2 ? "They gave up a crown for you" : `You fell in love with the ${hers(p, "Prince", "Princess")} of ${place}`); T.close();
    } });
  T.fx.crownrep = (n, p) => { if (T.cur && T.cur.id === "crown") T.cur.rep = (T.cur.rep || 0) + n; else if (state.royal && !state.royal.abdicated) state.royal.respect = T.cl((state.royal.respect || 50) + n); else if (p && p.obj.blRoyal && !p.obj.blRoyal.gave) p.obj.blRoyal.rep = T.cl((p.obj.blRoyal.rep || 50) + n); return ["Palace", n]; };

  /* ---------------- they find you ---------------- */
  const starHow = () => roll(["accident", "accident", "backstage", ...(T.famous() || state.age < 40 ? ["letter"] : []), ...(boss() ? ["work"] : [])]);
  X.star = (kind, how) => { const p = T.make(); T.step(T.begin("star", p.obj, { kind: kind || roll(Object.keys(KIND)), how: how || starHow() })); };
  X.crown = (how) => { const p = T.make(); T.step(T.begin("crown", p.obj, { how: how || "hidden", place: roll(ROY_PLACES) })); };
  T.event({ id: "star", w: 1, gap: 22, modern: 1, when: () => quiet() && single() && state.age >= 19 && state.age <= 50, run: () => X.star() });
  T.event({ id: "crownhidden", w: 0.7, gap: 30, when: () => quiet() && single() && state.age >= 19 && state.age <= 42, run: () => X.crown("hidden") });
  T.event({ id: "crownuni", w: 2, gap: 60, when: () => quiet() && single() && BL.uni && BL.uni.on() && ROYAL_LANDS.includes(state.country), run: () => X.crown("uni") });
  T.event({ id: "crownarranged", w: 2, gap: 30, when: () => quiet() && single() && state.age >= 21 && state.age <= 40 && (state.money > localPrice(3e6) || T.famous() >= 50 || !!state.royal) && aliveParents().length > 0, run: () => X.crown("arranged") });

  /* ---------------- you go looking ---------------- */
  const old = () => R.old();
  const WAYS = [
    { id: "backstage", modern: 1, label: "A backstage pass", cost: 400, bg: "stage", odds: () => 0.3 + (state.stats.Looks - 50) / 250, go: () => X.star(roll(["singer", "singer", "actor"]), "backstage"), miss: "You see a drummer, a sandwich table, and the back of a very famous head." },
    { id: "match", modern: 1, label: "The players' entrance", cost: 150, bg: "field", odds: () => 0.24 + (state.stats.Health - 50) / 250, go: () => X.star("athlete", "accident"), miss: "Somebody famous signs your ticket without looking up. It says \"To Greg\"." },
    { id: "write", modern: 1, label: "Write to a star", cost: 0, bg: "evening", odds: () => 0.14 + T.famous() / 250 + (state.stats.Smarts - 50) / 300, go: () => X.star("", "letter"), miss: "\"Thank you for your message! Buy the new perfume!\" It isn't from them." },
    { id: "ball", label: "The royal ball", cost: 2500, bg: "gala", odds: () => 0.3 + (state.stats.Looks - 50) / 250 + T.famous() / 400, go: () => X.crown("ball"), miss: "You dance with an ambassador, a general, and a coat stand. The coat stand was the best." },
  ];
  X.can = () => T.free() && state.age >= 18 && state.age <= 70;
  X.open = () => {
    if (!X.can()) return; T.skin = ""; const body = T.page(BL.text("Stars and Royals"), T.close), box = BL.el("div", "bl-schoolacts"), used = state.blLook === state.age, busy = !quiet();
    T.stage(body, old() ? "opera" : "gala", [], "formal");
    body.append(BL.el("p", "bl-hint", BL.text(busy ? "You're in the middle of something with somebody. See how that ends first." : used ? "You've had your evening out this year. Try again next year." : T.partner() ? "One evening a year. You're not single, so think about what you're looking for." : "One evening a year. Most of the time, nothing happens. That's what makes it something when it does.")));
    WAYS.filter((w) => !(w.modern && old())).forEach((w) => { const c = localPrice(w.cost), b = T.btn(w.label, "", () => {
      if (state.blLook === state.age || !quiet() || state.money < c) return; state.blLook = state.age; state.money -= c; renderStats();
      if (Math.random() < Math.max(0.08, Math.min(0.7, w.odds()))) return w.go();
      state.stats.Happiness = clamp(state.stats.Happiness + 2); T.finish(BL.text(w.label), BL.text(w.miss), [["Happiness", 2]], T.close, (h) => T.stage(h, w.bg, [], "formal"));
    }, `way-${w.id}`); b.disabled = used || busy || state.money < c; b.append(BL.el("small", "", w.cost ? usd(c) : BL.text("Free"))); box.append(b); });
    body.append(box);
  };
  (BL.townRows ||= []).push(["starsroyals", "love", "royal/crown.png", "Stars and Royals", "Go where the famous people are", X.can, X.open]);

  /* ---------------- life with a star, or in a palace. One of these can happen in a year. ---------------- */
  const mine = (f) => { const p = T.partner(); return p && quiet() && f(p.obj) ? p : null; };
  const isStar = (o) => o.blStar && o.celeb, isRoyal = (o) => o.blRoyal && !o.blRoyal.gave;
  const LIFE = (X.LIFE = [
    ["tour", isStar, 5, { title: "Three Continents", bg: "airport", text: "{n}'s calendar's on the fridge. There are eleven days in it with nothing written on them. They're not even in a row.", choices: [
      ["Draw a heart on all eleven", "", "{n} comes home, sees the fridge, and cancels Belgium. It's now twelve.", "spk+9 tru+5 rel+4"],
      ["Go along. All the way", "H.45", "Nineteen cities. You learn \"thank you\" in fourteen languages, and to sleep standing up.", "spk+12 hap+6 mon-900 perf-5", "By city nine you've got a fever, and a favorite hotel doctor.", "spk+7 hea-5 mon-900"],
      ["\"I'm married to a fridge\"", "~honest.5", "{n} takes the calendar down. \"Then WE write it,\" says {n}. \"Together. Pencil only.\"", "tru+9 rel+6", "{n} looks at the fridge for a long time. The plane still leaves at six.", "rel-6 res+6 hap-4"]] }],
    ["carpet", isStar, 6, { title: "The Red Carpet", bg: "gala", wear: "formal", text: "Two hundred meters of carpet. {n} squeezes your hand. Somebody shouts: \"And WHO are you wearing?\" You don't know. Your cousin sewed it.", choices: [
      ["Say your cousin's name, proudly", "", "By morning your cousin has four thousand orders, and a nervous breakdown. A happy one.", "hap+8 newfame+3 spk+5"],
      ["Trip. Turn it into a bow", "L.45", "The whole carpet bows back. It's a thing now. People do it at weddings.", "hap+9 newfame+6", "You take a rope, two cameras and an award winner down with you.", "hap-3 newfame+5 hea-2"],
      ["Step back, and let {n} shine", "", "{n} reaches behind, without looking, and pulls you into the light.", "spk+11 tru+5"]] }],
    ["gift", isStar, 7, { title: "Far Too Much", bg: "street", text: "There's a boat outside. On a truck. With a ribbon. You live four hundred kilometers from the sea. \"Do you LIKE it?\" says {n}.", choices: [
      ["\"I love it. Where does it go?\"", "~sweet.6", "In the garden. You have breakfast in it every Sunday. The neighbors salute.", "spk+10 hap+7", "In the road, for six weeks. You get to know the police very well.", "spk+6 hap+3 mon-60"],
      ["\"I'd have liked a sandwich. With you\"", "~honest.6", "{n} sits down on the ribbon. Then makes the worst sandwich in the world. You eat all of it.", "tru+10 spk+8", "\"It's got a KITCHEN,\" says {n}, a little hurt.", "rel-3 tru+2"],
      ["Give it to the children's home", "", "Forty small pirates. {n} watches them for an hour, and holds your hand. \"Next time I'll ask you first.\"", "spk+9 tru+7 hap+7"]] }],
    ["bored", (o) => o.blStar && !o.celeb || (o.blRoyal && o.blRoyal.gave), 6, { title: "Nobody Special", bg: "store", text: "{n} has given up all of it, for you. Now {n} is in the supermarket, holding two kinds of rice, and has been for twenty minutes. \"Nobody's told me which one.\"", choices: [
      ["\"The left one. And I love you\"", "", "{n} puts the rice in the cart as if it were made of glass. \"I CHOSE rice,\" {n} tells the cashier.", "spk+9 rel+5"],
      ["\"Do you miss it?\"", "~honest.6", "\"The noise? On Tuesdays,\" says {n}. \"Never on Sundays.\" It's a real answer. You keep it.", "tru+11 spk+4", "\"No,\" says {n}. Too fast. You buy both kinds.", "tru+2 hap-2"],
      ["Get {n} a small job somewhere", "", "The dog shelter. {n} comes home covered in hair, and more important than ever.", "rel+7 hap+6 spk+5"]] }],
    ["balcony", isRoyal, 6, { title: "The Balcony", bg: "gala", wear: "formal", text: "Doors open. Sixty thousand people. {n} whispers through the smile: \"Wave from the wrist. Don't look at the pigeon.\" You look at the pigeon.", choices: [
      ["Wave from the wrist", "L.4", "Exactly as Madame Odile taught you. Somewhere behind a curtain, someone sniffs into a handkerchief.", "crownrep+8 hap+4", "Your sleeve's caught in the flag. You're now waving the flag.", "crownrep+3 hap+3"],
      ["Wave at the pigeon", "", "It's on the front page. So's the pigeon. The pigeon gets its own stamp.", "crownrep+3 hap+8 newfame+5"],
      ["Kiss {n}. In front of all of them", "~bold.6", "The noise knocks your hat off. The Queen looks straight ahead, and says, \"Hm.\" It's a good \"hm\".", "spk+13 crownrep+4", "You miss, and kiss an ear. Sixty thousand people go \"awww\".", "spk+9 hap+5"]] }],
    ["secret", isRoyal, 9, { title: "The Locked Room", bg: "hallway", text: "There's a door in the east wing that nobody talks about. Tonight there's light under it. {n}'s aunt comes out, sees you, and puts a finger to her lips.", choices: [
      ["Follow her", "S.45", "She writes. Romance novels, thirty-one of them, under the name Candy Storm. She needs somebody to read number thirty-two.", "hap+9 crownrep+6 sma+1", "You lose her at the armor. The armor sneezes.", "hap+4"],
      ["Ask {n} about it", "~honest.6", "\"Oh, THAT,\" says {n}. \"We all know. Nobody's told her that we know. We've all read them.\"", "tru+8 hap+6", "\"Which door?\" says {n}, very carefully.", "tru-4"],
      ["You've seen nothing", "", "The next morning there's a small key on your plate. No note. You're one of them now.", "crownrep+9 tru+2"]] }],
    ["duty", isRoyal, 5, { title: "Duty", bg: "hospital", wear: "smart", text: "A new hospital wing. There's a ribbon, a mayor, and golden scissors that don't cut. A small girl in a gown is looking at you. \"Are you a REAL one?\" she says.", choices: [
      ["\"Only on weekdays\"", "~tease.6", "She thinks about it. Then she lends you her own scissors. The pink ones. They cut.", "crownrep+9 hap+7", "\"It's Saturday,\" she says.", "crownrep+4 hap+5"],
      ["Sit down on the floor with her", "", "The speech is forgotten. The mayor sits down too, in the end. It's the best hour of the year.", "crownrep+10 hap+8"],
      ["Bite through the ribbon", "H.4", "Three seconds. The whole ward cheers.", "crownrep+3 newfame+6 hap+6", "It's a very good ribbon. It takes a while.", "crownrep-3 hap+4"]] }],
    ["leopold", isRoyal, 12, { title: "Cousin Leopold Again", bg: "tvstudio", alone: true, text: "Cousin Leopold is on television, in a chair, with one tear. \"I only want the truth about {n}'s marriage,\" he says. There's a book. Of course there's a book.", choices: [
      ["Send him a very friendly fruit basket", "~tease.5", "With an egg in it. Only the two of you know what it means. The book gets \"delayed\".", "crownrep+8 hap+7", "He eats it on camera. The pineapple looks good.", "crownrep-3 hap+2"],
      ["Go on the same show", "P.45", "You sit in the same chair. You're funny, and you're tired, and you're honest. By the end the host's holding your hand.", "crownrep+12 newfame+6 speaking+3", "You say \"no comment\" eleven times. It's a song by the evening.", "crownrep-6 hap-4"],
      ["Say nothing. With {n}, on the sofa, with ice cream", "", "Chapter four's about your hair. {n} reads it out in Leopold's voice. You have to turn off the light because you can't breathe.", "spk+11 hap+7 crownrep-1"]] }],
  ]);
  LIFE.forEach(([id, f, gap, e]) => T.event({ id: `st-${id}`, w: 2.2, gap, when: () => mine(f), run: (p) => T.play({ ...e, who: p }) }));

  /* ---------------- it ends in public ---------------- */
  T.event({ id: "st-scandal", w: 14, gap: 3, modern: 1, when: () => { const o = (state.exes || []).find((x) => !x.dead && !x.blScandal && (isStar(x) || isRoyal(x)) && (x.exAt ?? -9) >= state.age - 2); return o ? { o } : null; }, run: ({ o }) => { o.blScandal = 1; const p = T.person(o); T.play({ title: "Page One", bg: "street", who: p, alone: true, mood: "sad", text: "\"IT'S OVER!\" It's on every phone, with the photo where you're sneezing. A van with a satellite dish has parked in your flower bed. They all want one sentence.", choices: [
    ["\"I wish {n} well\"", "P.45", "Five words, and a door. By Thursday they've found a duck that can skateboard.", "hap+4 tru+5 rel+6", "The door's locked. You stand there in your socks, wishing {n} well for eleven minutes.", "hap-5"],
    ["Sell your story", "", "It pays for a house. They change one word on every page. You read it once.", "mon+60000 newfame+10 rel-30 hap-4 tru-20"],
    ["Bring the man in the van some soup", "", "He cries a little. He's getting divorced too. He drives away, and nobody ever prints a word.", "hap+7"]] }, () => T.close()); } });

  /* ---------------- the wedding everybody watches, and a title ---------------- */
  X.title = (p) => {
    const o = p.obj, b = o.blRoyal; if (!b || b.gave || (state.royal && !state.royal.abdicated)) return;
    const pay = ROY_RANKS.prince.pay; state.royal = { rank: "prince", place: b.place, title: royTitle("prince", PG(), b.place), respect: T.cl(b.rep || 55), honorific: "Your royal highness", acquired: "Marriage", years: 0, salary: Math.round(pay * 0.6), estate: `${b.place} Palace`, activeAt: -1, lawAt: -1, celebAt: -1, svcAt: -1, svcN: 0, abdicated: false };
    o.royal = { rank: "prince", title: royTitle("prince", p.g, b.place) }; o.look.crown = royCrown("prince", p.g);
    T.fx.newfame(Math.max(0, ROY_RANKS.prince.fame - T.famous())); log(`I am now the ${state.royal.title}.`); renderStats();
  };
  X.nation = (o) => {
    const p = T.person(o), royal = isRoyal(o); if (!royal && !isStar(o)) return;
    T.chain([
      { title: "The Whole Country's Watching", bg: royal ? "church" : "gala", wear: "wedding", who: p, photo: true, sound: "church-bells.wav", text: royal ? "Six white horses, two million people, one shoe that doesn't fit. On the steps, {n} whispers: \"Last chance. There's a very fast horse on the left.\"" : "Three helicopters, and a swan somebody famous has sent. Eleven million people are watching {n} drop the ring. It rolls. It keeps rolling.", choices: royal ? [
        ["\"Which one's the fast one?\"", "~tease.65", "{n} laughs in the middle of the anthem. It's the picture they put on the plates.", "spk+14 hap+9 crownrep+4", "The horse on the left hears you, and leaves.", "spk+10 hap+8"],
        ["Take off the shoe, and walk", "", "Two hundred steps, one shoe. By evening every little girl in the country's wearing only one.", "hap+10 crownrep+7 newfame+4"],
        ["\"I'm exactly where I want to be\"", "", "A microphone's on. All two million of them hear it. The bells aren't loud enough.", "spk+16 tru+6 hap+8"]] : [
        ["Dive after it", "H.45", "You catch it under a famous director. He asks if you've ever thought about action films.", "hap+10 newfame+6 spk+7", "The swan gets it. There's a short negotiation.", "hap+7 newfame+4 spk+7"],
        ["Marry with a ring pull from a soda can", "", "Jewelers sell them for a fortune the next day. You never take yours off.", "spk+16 hap+9"],
        ["\"Leave it. Look at me\"", "~sweet.7", "{n} does. The helicopters might as well not be there.", "spk+16 tru+6 hap+8", "{n} does. And steps on the ring. There it is!", "spk+13 hap+9"]] },
      ...(royal ? [{ title: "The Weight of It", bg: "church", wear: "formal", who: p, text: "Afterwards, in a small cold room, somebody lowers a circle of gold onto your head. It weighs as much as a cat. \"You'll get used to it,\" says the Queen. \"I never have.\"", choices: [
        ["Keep your chin up", "", "Madame Odile's at the back. She's wearing dancing shoes.", "crownrep+9 hap+5"],
        ["Ask her if she wants to sit down for a minute", "~sweet.6", "She does. You sit on the steps together, crowns off, and she tells you about HER wedding. It rained.", "crownrep+12 hap+8", "\"Queens don't sit,\" she says. But she takes your arm on the way out.", "crownrep+9 hap+4"],
        ["Catch {n}'s eye, and cross yours", "", "{n} has to turn round to the wall. The bishop thinks it's emotion.", "spk+11 hap+8"]] }] : []),
    ], () => { X.title(p); BL.remember(p, "The whole country watched you marry"); T.photo(p, "Two million people, and you", royal ? "church" : "gala", "wedding"); T.close(); });
  };
  if (window.MARRIAGE && MARRIAGE.wed) { const wed = MARRIAGE.wed; MARRIAGE.wed = function (o, ...a) { const r = wed.call(this, o, ...a); try { if (o && o.married && (isStar(o) || isRoyal(o)) && !o.blNation) { o.blNation = 1; M.calm(() => X.nation(o)); } } catch (e) { console.warn("[bl] stars", e); } return r; }; }
})();
