/* BiggerLife nights out: pick a place, an outfit and company, then play the evening. As often as you like, 18 and older.
   Also the night jobs: Disk Jockey, Bartender and Bouncer get shifts to play. */
(() => {
  "use strict";
  const BL = window.BL;
  const S = BL && BL.social, R = BL && BL.romance, M = BL && BL.meet;
  if (!S || !R || !M || !BL.cinema) return;
  const N = (BL.night = {});
  const cl = (v) => Math.max(0, Math.min(100, v));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const cost = (n) => (n ? localPrice(n) : 0);
  const SOBER = 2, STOP = 5;
  const tell = (say, more = {}) => ({ who: null, say, cam: "wide", ...more });
  const fame = () => Number((state.art && state.art.fame) || 0);
  const pay = (n) => { const c = Math.min(Math.max(0, state.money), cost(n)); state.money -= c; return c; };

  N.VENUES = {
    club: { label: "Big Nightclub", bg: "club", price: 25, wear: "sparkle", music: "club", log: "a nightclub", tempo: 480, open: ["The bass hits you before the door is even open.", "Lights, smoke, and a queue for the queue.", "Somebody hugs you by mistake. It's that kind of night."], game: ["Hit the dance floor", "Tap on the beat!"], special: "vip" },
    rooftop: { label: "Rooftop Bar", bg: "rooftop", price: 35, wear: "dressy", music: "lounge", log: "a rooftop bar", tempo: 650, open: ["The whole city is down there, pretending to sleep.", "Fairy lights, a warm wind, and tiny expensive snacks.", "The lift opens and everyone looks up for one second."], game: ["Dance under the lights", "Slow and easy. Tap on the beat."], special: "vip" },
    karaoke: { label: "Karaoke Bar", bg: "karaoke", price: 15, wear: "casual", music: "playful", log: "a karaoke bar", tempo: 560, open: ["A man in a tie is destroying a love song. The room adores him.", "The microphone is sticky. Nobody asks why.", "The song book is four hundred pages. You flick straight to the bad ones."], game: ["Sing something", "Hit every word!"], special: "duet" },
    underground: { label: "Underground Party", bg: "underground", price: 10, wear: "leather", music: "dark", log: "an underground party", tempo: 420, open: ["An address, a password, a very long staircase.", "There's no sign. There's a cat, and the cat lets you in.", "You feel the music in your teeth."], game: ["Lose yourself in the music", "Fast. Tap on the beat!"], special: "secret" },
  };
  N.OUTFITS = { casual: ["Casual", null], dressy: ["Dressed up", { look: "smart" }], sparkle: ["Something sparkly", { look: "sparkle" }], leather: ["All black", { look: "leather" }], disco: ["Glitter and disco", { look: "disco" }], tight: ["Tight and hot", { look: "tight" }], vip: ["VIP", { look: "vipnight" }], latin: ["Latin night", { look: "latin" }], glam: ["Gold glam", { look: "glam" }] };
  /* what suits which place: the right clothes get you in, and get you looks */
  N.FITS = { club: ["sparkle", "disco", "tight", "vip", "latin", "glam"], rooftop: ["dressy", "vip", "glam", "latin", "tight"], karaoke: ["casual", "disco", "sparkle", "latin"], underground: ["leather", "tight", "disco"] };
  const OK = ["Fine", "Tipsy", "Wobbly", "Too much"];
  N.level = (d) => OK[d <= 1 ? 0 : d <= SOBER ? 1 : d < STOP ? 2 : 3];
  N.left = () => 99;
  const used = () => { const b = state.blNight && state.blNight.age === state.age ? state.blNight : (state.blNight = { age: state.age, n: 0, shifts: 0 }); return b; };

  /* ---- tap on the beat: rings close in, ten beats, 0 to 1 ---- */
  N.rhythm = (tempo, beats = 10) => ({ root, world, actors, stop }) => new Promise((done) => {
    const box = BL.el("button", "bl-beat"), ring = BL.el("i"), word = BL.el("b", "", BL.text("Ready")), dots = BL.el("span");
    box.type = "button";
    box.append(ring, word, dots);
    for (let i = 0; i < beats; i++) dots.append(BL.el("u"));
    root.append(box);
    const gap = tempo * 1.7, start = performance.now() + 900, hits = Array(beats).fill(0);
    let raf = 0, last = -1, over = false;
    const end = (score) => { if (over) return; over = true; cancelAnimationFrame(raf); box.remove(); done(score); };
    const paint = (i, v) => { dots.children[i].className = v > 0.9 ? "best" : v ? "good" : "miss"; };
    const tick = (now) => {
      const at = (now - start) / gap, i = Math.floor(at + 0.5), near = at - Math.floor(at);
      ring.style.transform = `scale(${(2.1 - 1.1 * (at < 0 ? Math.max(0, 1 + at) : near)).toFixed(3)})`;
      if (at >= 0 && Math.floor(at) > last) {
        last = Math.floor(at);
        BL.audio && BL.audio.drum();
        box.classList.remove("hit"); void box.offsetWidth; box.classList.add("hit");
        if (last >= 1 && last <= beats && !hits[last - 1]) paint(last - 1, 0);
      }
      if (at > beats) return end(hits.reduce((a, b) => a + b, 0) / beats);
      raf = requestAnimationFrame(tick);
    };
    box.onpointerdown = (e) => {
      e.stopPropagation(); e.preventDefault();
      const at = (performance.now() - start) / gap, i = Math.round(at), off = Math.abs(at - i) * gap;
      if (i < 0 || i >= beats || hits[i]) return;
      const v = off < 110 ? 1 : off < 230 ? 0.6 : 0;
      if (!v) { word.textContent = BL.text(at > i ? "Late!" : "Early!"); return; }
      hits[i] = v;
      paint(i, v);
      word.textContent = BL.text(v === 1 ? "Perfect!" : "Good!");
      const a = actors.filter(Boolean);
      a[i % a.length] && a[i % a.length].f.act(v === 1 ? "jump" : "cheer", 500);
      v === 1 && world.classList.toggle("flash");
    };
    box.onclick = (e) => e.stopPropagation();
    /* no quick fingers? Fast forward gives a fair result */
    stop(() => end(0.5));
    raf = requestAnimationFrame(tick);
  });

  /* ---- company ---- */
  N.company = () => BL.people.list().filter((p) => p.age >= 18 && p.obj.rel >= 30 && ["friend", "lover"].includes(p.kind) && !p.tag && !p.obj.away && !p.obj.blSugar);

  const FRIEND = ["\"I've needed this for weeks. Don't let me text anyone.\"", "\"That one's looking at you. No, don't look. Okay, look.\"", "\"If I climb on a table, film it. If I fall off, delete it.\"", "\"Remember when we were too scared to come in here?\"", "\"This is my song! They're all my song!\"", "\"I'd be lost without you. Actually lost. Where's the exit?\""];
  const PARTNER = ["\"We should do this more. We always say that.\"", "\"You still dance like nobody told you.\"", "\"Was the music always this loud? When did that happen?\"", "\"Come here. This is our song now. I've decided.\""];
  const GOOD = ["People make room for you. A stranger yells \"YES!\"", "Someone starts copying your moves. Then six people do.", "For three minutes, you are the best thing in this building."];
  const FAIR = ["You find the beat, lose it, and find it again. Fun either way.", "You mostly move your shoulders. They're good shoulders.", "Nobody's watching. It's wonderful."];
  const POOR = ["You hit an elbow, a pillar and a waiter. In that order.", "A kind person asks if you need to sit down.", "Your feet and the music never met."];
  const SING = { 2: ["The whole bar sings the last line with you. You get goosebumps.", "\"Encore!\" The man in the tie is crying."], 1: ["You lose the second verse, so you hum it with feeling.", "Big finish. The middle was a journey."], 0: ["The dog outside joins in. The dog is better.", "The machine gives you eleven points. Out of a hundred."] };
  const VIP = {
    star: ["A very famous face pats the seat next to them.", "Sit. Everyone here wants a photo. Talk to me about anything else."],
    bore: ["A man in a white suit tells you about his boat. Then about his other boat."],
  };

  /* ---- the evening: a list of beats that grows with every choice ---- */
  N.start = (key, wear, friend) => {
    const v = N.VENUES[key], n = { key, v, wear, friend, partner: friend && friend.kind === "lover", drinks: 0, moves: 0, danced: 0, met: 0, fun: 0, out: [], trouble: Math.random() < (key === "underground" ? 0.5 : 0.33), life: state.lifeId };
    const beats = (n.beats = []);
    const add = (...b) => beats.push(...b.filter(Boolean));
    const with1 = friend ? M.actor(friend) : null;
    const fits = v.wear === wear || (N.FITS[key] || []).includes(wear); n.star = fits;
    add(tell(R.pick(`night.open.${key}`, v.open), { music: v.music, air: "" }));
    if (friend) add({ who: 1, say: R.pick(n.partner ? "night.partner" : "night.friend", n.partner ? PARTNER : FRIEND).replace(/^"|"$/g, ""), act: "cheer", face: "laugh" });
    if (fits) { n.fun += 1; add(tell("The person at the door looks you over. \"Now THAT is an outfit. In you go.\"")); }
    if (N.door) N.door(n, add, tell, end, hub);
    const back = () => add(friend ? tell(`${friend.obj.first} finds you again.`, { swap: [1, with1] }) : { silent: true, swap: [1, null] });

    const dance = () => {
      n.moves++; n.danced++;
      n.last = 0.5;
      add({ say: v.game[1], game: async (g) => (n.last = await N.rhythm(v.tempo)(g)) }, { silent: true, run: () => {
        const k = n.last >= 0.75 ? 2 : n.last >= 0.4 ? 1 : 0, sing = key === "karaoke";
        n.fun += k + 1;
        if (friend) { friend.obj.rel = cl(friend.obj.rel + 1 + k); n.partner && R.tried(friend, "nightdance"); }
        add(tell(R.pick(`night.${sing ? "sing" : "dance"}.${k}`, sing ? SING[k] : [POOR, FAIR, GOOD][k]), { hearts: k === 2 && n.partner ? 6 : 0 }));
        hub();
      } });
    };
    const drink = () => {
      n.moves++;
      const got = (alc, line) => () => { pay(alc ? 9 : 2); if (alc) { n.drinks++; drankAlcohol(1); n.fun += n.drinks <= SOBER ? 1 : 0; } else n.drinks = Math.max(0, n.drinks - 1); add(tell(line)); if (n.drinks >= STOP) tooMuch(); else hub(); };
      add({ ask: `At the bar. You feel: ${N.level(n.drinks)}.`, reply: [
        { label: `Something strong (${usd(cost(9))})`, tone: "bold", run: got(true, n.drinks >= SOBER ? "The floor tilts a little. Has it always done that?" : "It tastes like a bonfire. A friendly one.") },
        { label: "Something fruity with an umbrella", tone: "sweet", run: got(true, n.drinks >= SOBER ? "You explain the umbrella to someone for a very long time." : "You keep the umbrella. Obviously.") },
        { label: "Water", tone: "honest", run: got(false, "Boring. Brilliant. You feel sharper already.") },
      ] });
    };
    const tooMuch = () => {
      n.sick = true;
      add(tell("The room goes around, slowly, like a big kind fairground ride."), friend ? { who: 1, say: "Okay. That's enough. I've got you. Shoes on, we're leaving.", act: "talk" } : tell("The bartender takes your glass away. \"Taxi's outside. It's paid for. Go to bed.\""), tell("...", { fade: true }));
    };
    const meet = () => {
      n.moves++; n.met++;
      const p = (n.stranger = M.make());
      const mood = { into: friend && n.partner ? -1 : 0, drinks: 0 }, theirs = Math.floor(Math.random() * 2);
      add(tell("Somebody is standing on their own by the wall.", { swap: [1, M.actor(p)] }), { who: 1, say: M.who(p).hello, act: "talk" });
      if (N.looked) N.looked(n, mood, add, p);
      const step = (i) => {
        if (i < 3 && !mood.left) { add(...M.round(p, mood, n.drinks <= SOBER), { silent: true, run: () => step(i + 1) }); return; }
        if (mood.left || mood.into < 2) { if (!mood.left) add({ who: 1, say: "Well. Nice meeting you. I should find my friends.", act: "wave" }); back(); hub(); return; }
        close(p, mood, theirs + mood.drinks > SOBER);
      };
      step(0);
    };
    /* they like you: what happens now is up to both of you. drunkard: they had too much, so nothing goes further tonight */
    const close = (p, mood, drunkard, kissed = false) => {
      const number = () => { n.out.push(["number", p]); n.fun += 2; back(); hub(); };
      const ask = () => {
        if (n.drinks > SOBER) { add({ who: 1, say: "You can barely stand. Not like this. Call me tomorrow, okay?", act: "nod" }); number(); }
        else if (drunkard) { add(tell(`${p.obj.first} says yes, and then misses the chair completely. You get them a taxi and write your number on their hand.`)); p.obj.rel = cl(p.obj.rel + 10); number(); }
        else if (mood.into >= 4 && Math.random() < 0.45 + mood.into * 0.07) { add({ who: 1, say: R.pick("night.yes", ["I thought you'd never ask. Let me get my coat.", "Yours or mine? Mine has better pillows. Yours has you.", "Yes. Before I pretend to think about it.", "One condition. We take the stairs, because I'm not waiting for a lift.", "I already told my friends not to wait up."]), act: "cheer", face: "blush" }); n.home = p; }
        else { add({ who: 1, say: "Not tonight. But I do like you. Here, take my number.", act: "shy" }); number(); }
      };
      add({ ask: kissed ? "You both come up for air." : `${p.obj.first} smiles and doesn't leave.`, reply: [
        mood.into >= 4 && !kissed && { label: "Make out in the corner", tone: "bold", run: () => makeOut(p, mood, () => close(p, mood, drunkard, true), drunkard) },
        { label: "Ask them to come home with you", tone: kissed ? "bold" : "honest", run: ask },
        mood.into >= 3 && n.drinks <= SOBER && !drunkard && !T.partner() && { label: "Ask to be together", tone: "sweet", run: () => { n.official = p; back(); hub(); }, then: { who: 1, say: "Together? Like, officially? ...Yes. Fuck it. Yes.", act: "cheer", face: "blush" } },
        { label: "Swap numbers", tone: "sweet", run: number, then: { who: 1, say: kissed ? "I already put mine in your phone. Under \"trouble\"." : "Call me. Actually call me. Not in three weeks.", act: "cheer", face: kissed ? "laugh" : "" } },
        { label: "Say good night", tone: "honest", run: () => { back(); hub(); }, then: { who: 1, say: kissed ? "A mystery. Fine. I like a mystery." : "It was nice. Good night, you.", act: "wave" } },
      ].filter(Boolean) });
    };
    /* a dark corner, two choices, and a lot of kissing */
    const CORNER = ["The corner by the coats. Dark enough, loud enough.", "Behind the big speaker, where the bass shakes the wall.", "The end of the long sofa. Somebody left a hat there. It's yours now.", "A doorway that goes nowhere. Perfect."];
    const HOT = { slow: ["Slower. Yes. We've got the whole song.", "Mmm. You kiss like you're not in a hurry. I like that.", "I forgot the music was playing.", "Okay. That one went all the way to my knees."], hair: ["Hands in my hair. How did you know?", "If you stop, I'll complain to the manager.", "There goes an hour of styling. Worth it.", "Do that again. Exactly that."], close: ["There's no room between us. Good.", "Careful. I'm about to forget we're in public.", "I can feel your heart. It's faster than the song.", "Closer. I didn't know there was a closer. There is."], whisper: ["You can't say that to me in here. Say it again.", "My ears are burning. Keep talking.", "That's a very bad idea. I love it.", "Oh. Oh, you're trouble."] };
    const makeOut = (p, mood, then, drunkard) => {
      if (n.drinks > SOBER || drunkard) { add({ who: 1, say: n.drinks > SOBER ? "You taste like the whole bar, and you're swaying. Water first. Then we'll see." : "Everything's spinning a bit. Can we just sit?", act: "nod" }); mood.into = Math.min(mood.into, 3); then(); return; }
      n.fun += 3; n.kissed = p; n.out.push(["kiss", p]);
      mood.into += 1;
      const pick = (title) => ({ ask: title, reply: [["slow", "Kiss them slowly", "sweet"], ["hair", "Run your hands through their hair", "sweet"], ["close", "Pull them in by the waist", "bold"], ["whisper", "Whisper in their ear", "tease"]].map(([k, label, tone]) => ({ label, tone, run: () => { R.add(p, R.fits(p, tone) ? 7 : 4); if (R.fits(p, tone)) mood.into++; }, then: [tell({ slow: "Slowly, like there's nobody else in the room.", hair: "Your fingers in their hair, their back against the wall.", close: "One pull, and there's no space left between you.", whisper: "Your lips by their ear. The bass covers every word." }[k], { duo: k === "hair" || k === "whisper" ? "hug" : "kiss", hearts: 6 }), { who: 1, say: R.pick(`night.hot.${k}`, HOT[k]), act: "shy", face: "blush", hearts: 3 }] })) });
      add(tell(R.pick("night.corner", CORNER)), tell(`${p.obj.first} pulls you in by the collar, and that's the end of the talking.`, { duo: "kiss", hearts: 8, sound: "a16_sndHarp.wav" }), pick("You..."), tell(R.pick("night.bump", ["Someone squeezes past with four drinks. \"Sorry! Sorry. Carry on.\"", "The song changes. Neither of you notices.", "A stranger's hat lands on your head. You both ignore it.", "The spotlight swings over you. A few people cheer."]), { duo: "kiss", hearts: 6 }), pick("And then..."), { silent: true, run: then });
    };
    /* the dancers on the stage: watching, tipping and talking. On stage they work, so nobody touches them there. */
    const dancers = () => {
      n.moves++; n.dancer = true;
      const p = M.make({ who: R.pick("night.dancer", M.DANCERS), ages: [Math.max(21, state.age - 5), Math.max(24, state.age + 8)] }), act = { ...M.actor(p), outfit: { look: "sparkle" } };
      const mood = { into: 0, drinks: 0 }, w = M.who(p);
      n.stranger = p;
      const like = (x, fun) => () => { mood.into += x; n.fun += fun; };
      add(tell(w.show, { bg: "stage", swap: [1, act], on: 1, act: "groove" }), { ask: "What do you do?", reply: [
        { label: `Tip them (${usd(cost(20))})`, tone: "sweet", run: () => { pay(20); like(1, 1)(); p.obj.rel = cl(p.obj.rel + 4); }, then: tell("They catch the note between two fingers and blow you a kiss.", { on: 1, act: "groove" }) },
        { label: "Clap louder than anyone", tone: "tease", run: like(1, 2), then: tell("They point straight at you. The whole room turns around.", { on: 1, act: "groove" }) },
        { label: "Dance along from the floor", tone: "bold", run: () => (Math.random() < 0.6 ? like(2, 3) : like(0, 1))(), then: tell("They see you copying the steps and slow down, just for you.", { on: 1, act: "groove" }) },
        { label: "Try to climb on the stage", tone: "bold", run: () => { mood.into = -9; n.fun -= 1; }, then: tell("A very large hand lands on your shoulder. \"The stage is for the dancers.\"") }] },
      { silent: true, run: () => {
        if (mood.into < 0) { add(tell("You spend the next song by the fire exit, thinking about manners.", { bg: v.bg, swap: [1, with1] })); hub(); return; }
        if (mood.into < 1) { add(tell("The show ends. They bow, wave to everyone, and disappear behind the curtain.", { bg: v.bg, swap: [1, with1] })); hub(); return; }
        add(tell("Break time. They come down the steps in a big coat and sit next to you.", { bg: v.bg, swap: [1, M.actor(p)] }), { who: 1, say: w.hello, act: "talk" });
        if (n.partner) { add({ who: 1, say: "You two are sweet together. Hold on to each other.", act: "nod" }, tell(`${friend.obj.first} squeezes your hand.`, { swap: [1, with1] })); hub(); return; }
        const step = (i) => {
          if (i < 2 && !mood.left) return add(...M.round(p, mood, n.drinks <= SOBER), { silent: true, run: () => step(i + 1) });
          if (mood.left || mood.into < 3) { if (!mood.left) add({ who: 1, say: "That's my music. Back to work. Enjoy your night!", act: "wave" }); back(); hub(); return; }
          add({ who: 1, say: "My last show's in ten minutes. After that I'm just a person in a coat. If you're still here.", act: "shy" }, tell("You're still here.", { hearts: 3 }));
          mood.into++;
          close(p, mood, false);
        };
        step(0);
      } });
    };
    const vip = () => {
      n.moves++; n.vip = true;
      const free = fame() >= 40;
      if (!free) pay(180);
      add(tell(free ? "The rope opens before you reach it. They know your name." : "You pay. The rope opens. The air smells more expensive in here.", { bg: "vip" }));
      const x = Math.random();
      /* not in front of your partner, and not after "Not my kind of thing, ever" */
      if (x < 0.4 && !n.partner && !state.blNoSugar && BL.sugar && BL.sugar.open()) {
        const p = BL.sugar.make();
        n.sugar = p;
        add({ who: null, say: "Someone older, in a very good coat, sends a glass to your table.", swap: [1, M.actor(p)] }, { who: 1, say: BL.sugar.hello(p), act: "talk" }, { ask: "What do you say?", reply: [
          { label: "Sit down and talk", tone: "sweet", run: () => n.out.push(["sugar", p]), then: { who: 1, say: "Good. Here's my private number. I have a proposal. A polite one.", act: "nod" } },
          { label: "Thank them and go", tone: "honest", then: { who: 1, say: "A pity. Enjoy your evening.", act: "wave" } }] });
      } else if (x < 0.75) {
        const p = M.make({ celeb: true });
        add(tell(VIP.star[0], { swap: [1, M.actor(p)] }), { who: 1, say: VIP.star[1], act: "talk" }, { ask: "You say...", reply: [
          { label: "Ask what they miss about normal life", tone: "honest", run: () => { if (Math.random() < 0.6) n.out.push(["number", p]); n.fun += 3; }, then: { who: 1, say: "Supermarkets. I miss supermarkets. You're the first to ask.", act: "shy" } },
          { label: "Ask for a photo", tone: "tease", run: () => { n.fun += 1; state.art && (state.art.fame = cl(fame() + 1)); }, then: { who: 1, say: "...Everyone wants a photo. Say cheese.", act: "nod" } },
          { label: "Pretend not to recognize them", tone: "bold", run: () => { n.fun += 2; if (Math.random() < 0.4) n.out.push(["number", p]); }, then: { who: 1, say: "I play an accountant? Yes. Yes, I'm an accountant. This is great.", act: "cheer", face: "laugh" } }] });
      } else { n.fun -= 1; add(tell(VIP.bore[0], { swap: [1, null] }), tell("Third boat. There's a third boat.")); }
      add(tell("Back downstairs, the music is louder.", { bg: v.bg, swap: [1, with1] }));
      hub();
    };
    const duet = () => { n.moves++; n.vip = true; n.fun += 2; if (friend) friend.obj.rel = cl(friend.obj.rel + 3); add(tell(friend ? `You and ${friend.obj.first} pick the most dramatic love song in the book.` : "A stranger grabs the second microphone. It's a duet now."), friend ? { who: 1, say: "I'll do the high part. Pray for me.", act: "cheer", face: "laugh" } : null, tell("You both hold the last note far too long. Standing ovation. From four people, but still.")); hub(); };
    const secret = () => { n.moves++; n.vip = true; add(tell("Behind the speakers there's a small door."), { ask: "Do you go in?", reply: [
      { label: "Go in", tone: "bold", run: () => { n.fun += 3; add(tell("An old projector, forty beanbags, and a room full of people eating toast in silence. It's perfect.")); hub(); } },
      { label: "Leave it alone", tone: "honest", run: () => { add(tell("Some doors are better as a story.")); hub(); } }] }); };
    const SPECIAL = { vip: () => ({ label: fame() >= 40 ? "Walk into the VIP area" : `Pay for the VIP area (${usd(cost(180))})`, tone: "bold", run: vip, ok: fame() >= 40 || state.money >= cost(180) }), duet: () => ({ label: "Sing a duet", tone: "sweet", run: duet, ok: true }), secret: () => ({ label: "Find out what's behind the small door", tone: "bold", run: secret, ok: true }) };

    /* things that go wrong, at most once a night */
    const fight = () => {
      add(tell("A glass breaks. Two men are shouting, chest to chest.", { sound: "a16_SFX_UFM_BlockedHit.wav" }), { ask: "What do you do?", reply: [
        { label: "Step between them", tone: "bold", run: () => { if (Math.random() < 0.5) { fx({ Health: -6 }, ""); add(tell("You catch an elbow with your eyebrow. They stop, horrified, and buy you ice.")); } else { n.fun += 2; add(tell("\"He's my brother,\" one says, and starts to cry. Now everyone's hugging.")); } hub(); } },
        { label: "Get security", tone: "honest", run: () => { n.fun += 1; add(tell("Two large, calm people walk over. It's finished in ten seconds.")); hub(); } },
        { label: "Get everyone out of the way", tone: "sweet", run: () => { if (friend) friend.obj.rel = cl(friend.obj.rel + 4); add(friend ? { who: 1, say: "You pulled me out by my hood. That's love, that is.", act: "nod" } : tell("A girl you moved out of the way says thank you, very quietly.")); hub(); } }] });
    };
    const lost = () => {
      const what = friend && !n.partner && Math.random() < 0.4 ? "friend" : Math.random() < 0.5 ? "wallet" : "phone";
      if (what === "friend") add(tell(`You turn around. ${friend.obj.first} is gone.`, { swap: [1, null] }), { ask: "Where do you look first?", reply: [["The kebab stand outside", 0.6], ["The dance floor", 0.4], ["Ask the bouncer", 0.7]].map(([label, odds]) => ({ label, tone: "honest", run: () => { const ok = Math.random() < odds; friend.obj.rel = cl(friend.obj.rel + (ok ? 5 : 1)); add(tell(ok ? "There. Eating chips, wearing somebody else's hat, completely happy." : "Not there. Twenty minutes later they walk past you. \"I've been looking for YOU!\"", { swap: [1, with1] })); hub(); } })) });
      else add(tell(`You pat your pocket. Your ${what} is gone.`), { ask: "What now?", reply: [
        { label: "Walk back every step", tone: "honest", run: () => { if (Math.random() < 0.55) { n.fun += 1; add(tell(`Under the third table, next to a shoe: your ${what}.`)); } else { const c = pay(what === "wallet" ? 80 : 350); add(tell(`Gone for good. Replacing it costs ${usd(c)}.`)); n.fun -= 2; } hub(); } },
        { label: what === "phone" ? "Call it from another phone" : "Ask at the bar", tone: "sweet", run: () => { if (Math.random() < 0.7) add(tell(what === "phone" ? "The bartender's apron starts ringing. \"Somebody handed it in!\"" : "\"Is this you in the photo? Oh dear. Here you go.\"")); else { const c = pay(what === "wallet" ? 80 : 350); n.fun -= 2; add(tell(`No luck. It costs you ${usd(c)}.`)); } hub(); } }] });
    };
    const raid = () => add(tell("The music stops. \"POLICE! Everybody stay where you are!\"", { sound: "a16_sndCops.wav" }), { ask: "Quick.", reply: [
      { label: "Out through the kitchen", tone: "bold", run: () => { if (Math.random() < 0.65) { n.fun += 3; add(tell("You run past a chef who only says \"left, then left\". Fresh air. You laugh until it hurts.")); } else { const c = pay(150); add(tell(`Wrong left. A policeman holds the door for you, politely. The fine is ${usd(c)}.`)); } n.done = true; end(); } },
      { label: "Stand still and be polite", tone: "honest", run: () => { add(tell("\"Name? Go home, please.\" That's all. It was the noise.")); n.done = true; end(); } }] });

    function hub() {
      if (n.home || n.sick || n.done) return;
      if (n.trouble && n.moves >= 2) { n.trouble = false; return key === "underground" && Math.random() < 0.55 ? raid() : Math.random() < 0.5 ? fight() : lost(); }
      if (n.moves >= 5) { add(tell("The lights come on. Everyone looks a hundred years old.")); return end(); }
      const sp = SPECIAL[v.special]();
      add({ ask: n.moves ? "What next?" : "What do you do first?", reply: [
        n.danced < 2 && { label: n.partner && key !== "karaoke" ? `Dance with ${friend.obj.first}` : v.game[0], tone: "sweet", run: dance },
        { label: "Go to the bar", tone: "tease", run: drink },
        n.met < 2 && !n.partner && { label: "Talk to someone new", tone: "bold", run: meet },
        !n.dancer && ["club", "underground"].includes(key) && { label: "Watch the dancers", tone: "bold", run: dancers },
        n.partner && !n.snog && n.moves > 0 && { label: `Make out with ${friend.obj.first} in the corner`, tone: "bold", run: () => { n.moves++; n.snog = true; makeOut(friend, { into: 5 }, hub, false); } },
        !n.gold && !n.partner && BL.dig && key !== "karaoke" && { label: "Buy a drink for the one eyeing your watch", tone: "bold", run: () => { n.gold = true; add(tell("They're young, gorgeous, and they've already priced your shoes. You walk over anyway.")); end(); } },
        !n.vip && sp.ok && sp,
        n.moves > 0 && { label: "Call it a night", tone: "honest", run: end },
      ].filter(Boolean) });
    }
    function end() {
      if (friend && !n.partner) add({ ask: `${friend.obj.first} is hungry. Dangerously hungry.`, reply: [
        { label: "Late-night diner", tone: "sweet", run: () => { n.fun += 2; friend.obj.rel = cl(friend.obj.rel + 6); S.mind(friend).trust = cl(S.mind(friend).trust + 4); pay(14); n.food = true; add(tell("Half past three. Chips, coffee, and that light that makes everyone honest.", { bg: "diner", music: "tender", swap: [1, with1] }), { who: 1, say: R.pick("night.food", ["I don't say it enough. You're my person.", "Tell nobody I cried during the slow song.", "Ten years from now, this is the bit I'll remember. The chips.", "I think I want to change my whole life. After this milkshake."]), act: "nod" }); } },
        { label: "Straight home", tone: "honest", run: () => add(tell("Shoes in your hand, the first birds, your own front door.", { bg: "street" })) }] });
      else add(tell(n.partner ? "You walk home the long way, sharing one coat." : "Shoes in your hand, the first birds, your own front door.", { bg: "street", pose: n.partner ? "walk" : "stand" }));
    }
    if (!n.stopped) hub();
    return n;
  };
  N.scene = (n) => ({ key: "night", title: BL.text(n.v.label), bg: n.v.bg, near: "in", music: n.v.music, cast: [M.me(N.worn ? N.worn(n.wear) : N.OUTFITS[n.wear][1]), ...(n.friend ? [M.actor(n.friend)] : [])], beats: n.beats });

  N.finish = (n) => {
    const good = n.fun >= 6, okay = n.fun >= 2;
    fx({ Happiness: n.sick ? -2 : good ? 8 : okay ? 4 : 1, Health: n.drinks >= STOP ? -5 : n.drinks > SOBER ? -2 : 0 }, "");
    if (n.friend) {
      n.friend.obj.seenAt = state.age;
      BL.remember(n.friend, n.sick ? "They carried you home" : n.food ? "Chips at half past three" : good ? "The best night out in years" : `A night at ${n.v.log}`);
      if (n.partner) R.add(n.friend, good ? 10 : 5);
    }
    say(`I went out to ${n.v.log}${n.friend ? ` with ${esc(n.friend.name)}` : ""}.`);
    const seen = new Set();
    n.out.forEach(([kind, p]) => {
      if (kind === "kiss") S.cheat(p);
      if (kind === "number" && !seen.has(p.obj)) { seen.add(p.obj); M.keep(p, `You met at ${n.v.log}`); if (state.lovers.length) S.cheat(p); if (n.kissed === p) R.model(M.entry(p.obj)).kissed = true; }
    });
    renderStats();
  };
  N.go = async (key, wear, friend) => {
    pay(N.VENUES[key].price);
    used().n++;
    const n = N.start(key, wear, friend);
    if (BL.cinema.enabled()) await BL.cinema.play(N.scene(n));
    else { n.fun = 2 + Math.floor(Math.random() * 6); if (Math.random() < 0.35 && !n.partner) n.out.push(["number", M.make()]); }
    if (state.lifeId !== n.life || state.dead) return n;
    N.finish(n);
    if (n.official) { M.keep(n.official, `You met at ${n.v.log}`); T.together(M.entry(n.official.obj)); renderStats(); }
    if (n.home) M.home(n.home);
    if (n.gold) void M.calm(() => BL.dig.meet(["sweet", "pro", "influ", "honest"].find((k) => !(state.blDigs || {}).seen?.[k]) || "sweet", BL.dig.next));
    /* a night with someone else comes first; the dinner invitation waits its turn */
    const rich = n.out.find(([kind]) => kind === "sugar");
    if (rich) void M.calm(() => BL.sugar.meet(rich[1]));
    return n;
  };

  /* ---- the page where you plan it ---- */
  const NIGHTJOB = { "Disk Jockey": "dj", Bartender: "bar", Bouncer: "door", Doorman: "door" };
  /* a promotion changes the title, not the trade */
  N.job = () => (state.job && (NIGHTJOB[state.job.t] || NIGHTJOB[((state.job.ladder || [])[0] || {}).t])) || "";
  let plan = { key: "club", wear: "sparkle", friend: "" };
  N.open = () => {
    if (state.age < 18) return notice(BL.text("Too Young"), BL.text("You must be at least 18 to go out at night."), null, true);
    if (BL.confined()) return notice(BL.text("Not Tonight"), BL.text("Nobody lets you out of here for a party."), null, true);
    screen.classList.remove("open");
    const sheet = BL.sheet("blNight", "Night Out"), { body, close } = sheet, company = N.company();
    if (!company.some((p) => p.key === plan.friend)) plan.friend = "";
    const h = (t) => body.append(BL.el("h3", "", BL.text(t)));
    const group = (cls, items, key, draw) => {
      const box = BL.el("div", cls);
      items.forEach(([k, ...rest]) => { const b = BL.el("button", plan[key] === k ? "on" : ""); b.type = "button"; b.dataset[key] = k; b.setAttribute("aria-pressed", String(plan[key] === k)); draw(b, k, ...rest); b.onclick = () => { plan[key] = k; box.querySelectorAll("button").forEach((x) => { x.classList.toggle("on", x === b); x.setAttribute("aria-pressed", String(x === b)); }); ready(); }; box.append(b); });
      body.append(box);
    };
    if (N.job()) { const b = BL.el("button", "bl-shift", BL.text({ dj: "Play a set tonight", bar: "Work a bar shift", door: "Work the door" }[N.job()])); b.type = "button"; b.disabled = used().shifts >= 2; b.onclick = () => { close(); void N.shift(); }; body.append(b); }
    h("Where to?");
    group("bl-venues", Object.entries(N.VENUES), "key", (b, k, v) => { b.style.backgroundImage = `linear-gradient(#0000 40%, #000c), url(bl/scene-${v.bg}.webp)`; b.append(BL.el("b", "", BL.text(v.label)), BL.el("span", "", usd(cost(v.price)))); });
    h("What do you wear?");
    group("bl-chips", Object.entries(N.OUTFITS), "wear", (b, k, v) => (b.textContent = BL.text(v[0])));
    h("Who comes along?");
    group("bl-mates", [["", null], ...company.slice(0, 12).map((p) => [p.key, p])], "friend", (b, k, p) => { b.append(p ? npcFace(p.obj.look, p.g, p.age, "happy", "bl-mface") : BL.el("i", "", "★"), BL.el("span", "", p ? p.obj.first : BL.text("Just me"))); });
    const go = BL.el("button", "bl-go");
    go.type = "button";
    const ready = () => { const poor = cost(N.VENUES[plan.key].price) > state.money; if (N.mirror) N.mirror(body, plan); go.disabled = poor; go.textContent = BL.text(poor ? "You can't afford this place" : "Let's go"); };
    ready();
    go.onclick = () => { const f = company.find((p) => p.key === plan.friend); close(); void (N.leave || N.go)(plan.key, plan.wear, f ? BL.people.find(f.obj) : null); };
    body.append(go);
  };

  /* ---- night shifts ---- */
  const SHAKE = [["Lime", "🍋"], ["Ice", "🧊"], ["Cherry", "🍒"], ["Mint", "🌿"], ["Honey", "🍯"]];
  /* watch the recipe, then repeat it */
  N.recipe = (len) => ({ root, stop }) => new Promise((done) => {
    const box = BL.el("div", "bl-recipe"), show = BL.el("b"), row = BL.el("div");
    const order = Array.from({ length: len }, () => Math.floor(Math.random() * SHAKE.length));
    let i = 0, open = false, over = false;
    const end = (v) => { if (over) return; over = true; clearInterval(t); box.remove(); done(v); };
    SHAKE.forEach(([name, icon], k) => { const b = BL.el("button", "", icon); b.type = "button"; b.setAttribute("aria-label", BL.text(name)); b.onclick = (e) => { e.stopPropagation(); if (!open) return; if (k !== order[i]) return end(i / len); b.classList.remove("ok"); void b.offsetWidth; b.classList.add("ok"); show.textContent = "✓".repeat(++i); if (i === len) setTimeout(() => end(1), 350); }; row.append(b); });
    box.onclick = (e) => e.stopPropagation();
    box.append(show, row);
    root.append(box);
    box.dataset.order = order.join("");
    let at = -1;
    const t = setInterval(() => { at++; show.textContent = at >= len ? BL.text("Your turn!") : at % 1 === 0 ? SHAKE[order[at]][1] : ""; show.classList.remove("pop"); void show.offsetWidth; show.classList.add("pop"); if (at >= len) { open = true; clearInterval(t); } }, 750);
    stop(() => end(0.5));
  });
  const DOOR = [
    ["A boy with a drawn-on mustache. His card says he is forty-one.", 0, "He's fourteen. His mother is on the phone. She says thank you.", "The manager finds a schoolbag under table six. It's a big fine."],
    ["A quiet woman with no ticket. She says she's the singer.", 1, "She's the singer. She sings for two hours and thanks you from the stage.", "There's no music tonight. The singer went home."],
    ["Eight men in matching shirts. The shirts say BANNED FOR LIFE.", 0, "They cheer. They've collected another one.", "They bring their own trumpet. All night."],
    ["A man offers you a folded note and a wink.", 0, "He was from head office. You passed.", "He was from head office. That was a test."],
    ["A shy couple, both seventy-five. It's their anniversary.", 1, "They dance until four. The whole room claps.", "They nod, hold hands, and walk home. You feel terrible."],
    ["A man in sunglasses says \"Do you know who I am?\"", 0, "You don't. It turns out nobody does.", "He's in the kitchen now. He's telling the chef who he is."],
    ["A group with one friend who can't stand up.", 0, "You call them a taxi. They text the club to say thanks.", "The friend is asleep in the coat room. For two days."],
    ["Someone in a full lion costume. The ID is real.", 1, "The lion is the best dancer you've ever seen.", "The lion sits on the kerb. Everyone asks why there's a sad lion."],
  ];
  N.shiftScene = (kind) => {
    const s = { score: 0, of: 0 }, beats = [];
    const v = kind === "dj" ? N.VENUES.club : kind === "bar" ? N.VENUES.rooftop : N.VENUES.club;
    if (kind === "dj") beats.push(tell("Midnight. Two thousand faces look up at you."), { say: "Keep them moving. Tap on the beat!", game: async (g) => { s.score += await N.rhythm(430, 14)(g); s.of++; } }, { ask: "The floor is getting thin. What do you play?", reply: [
      { label: "The song everyone knows", tone: "sweet", run: () => { s.score += 0.8; s.of++; }, then: tell("Arms up. All of them. Even the bartender.") }, { label: "Something nobody's heard", tone: "bold", run: () => { const ok = Math.random() < 0.5; s.score += ok ? 1.2 : 0.2; s.of++; beats.push(tell(ok ? "Silence. Then the whole room explodes. That one was yours." : "Forty people go to the bar at once.")); } }, { label: "Total silence for three seconds", tone: "tease", run: () => { s.score += 1; s.of++; }, then: tell("One. Two. Three. BOOM.") }] });
    else if (kind === "bar") beats.push(tell("Friday. The bar is five people deep."), ...[3, 4, 5].flatMap((len, i) => [{ say: ["\"One Sunrise, please!\" Watch the recipe.", "\"Two of whatever THAT is!\"", "\"Surprise me. I'm hard to surprise.\""][i], game: async (g) => { s.score += await N.recipe(len)(g); s.of++; } }]), { ask: "A regular is crying into his peanuts.", reply: [{ label: "Listen to him", tone: "honest", run: () => { s.score += 1; s.of++; }, then: tell("Her name was Linda. You know everything about Linda now. He tips you double.") }, { label: "Make him something bright pink", tone: "tease", run: () => { s.score += 0.8; s.of++; }, then: tell("He looks at the umbrella. He almost smiles.") }, { label: "Serve the queue first", tone: "bold", run: () => { s.score += 0.5; s.of++; }, then: tell("Fast hands, full till. The stool is empty when you look back.") }] });
    else { beats.push(tell("Your spot by the door. The queue goes around the corner.", { bg: "street" })); [...DOOR].sort(() => Math.random() - 0.5).slice(0, 4).forEach(([who, right, good, bad]) => beats.push(tell(who), { ask: "Do they get in?", reply: [["Let them in", 1], ["Not tonight", 0]].map(([label, x]) => ({ label, tone: x ? "sweet" : "bold", run: () => { s.score += x === right; s.of++; }, then: tell(x === right ? good : bad) })) })); }
    return { s, scene: { key: "shift", title: BL.text({ dj: "Your Set", bar: "Behind the Bar", door: "At the Door" }[kind]), bg: v.bg, near: "in", music: v.music, cast: [M.me(N.OUTFITS.leather[1], 50)], beats } };
  };
  N.shift = async () => {
    const kind = N.job();
    if (!kind || used().shifts >= 2) return;
    used().shifts++;
    const { s, scene: sc } = N.shiftScene(kind), life = state.lifeId;
    if (BL.cinema.enabled()) await BL.cinema.play(sc);
    if (state.lifeId !== life || state.dead || !state.job) return;
    const q = s.of ? s.score / s.of : 0.5, tips = cost(Math.round(40 + q * 260));
    state.money += tips;
    state.job.perf = cl((state.job.perf || 50) + Math.round(q * 12 - 3));
    fx({ Happiness: q > 0.6 ? 4 : 1 }, "");
    say(`I worked a ${q > 0.7 ? "brilliant" : q > 0.4 ? "good" : "rough"} night shift and made ${usd(tips)} in tips.`);
    renderStats();
    notice(BL.text(q > 0.7 ? "What a night" : q > 0.4 ? "Good shift" : "Long night"), `${BL.text("Tips")}: ${usd(tips)}`, null, true);
    return q;
  };

  /* the old Nightlife row opens this now; the 1800s keep their tavern */
  const old = openNightlife;
  openNightlife = () => (R.old() ? old() : N.open());
})();
