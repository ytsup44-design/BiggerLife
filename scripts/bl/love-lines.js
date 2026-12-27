/* BiggerLife love lines: every spoken and narrated line for the "spend the night" scene. Data only, no logic.

   Everyone in this scene is an adult (18+) and says yes gladly. The door always closes; nothing explicit is written.
   Placeholders: {you} = the player's first name, {them} = the other person's first name.
   Pools are "group.kind" -> array of strings. replies is topic -> tone -> [{ you, shy, bold }]:
   what the player says (max 70 characters, it is a button) and how a shy or a confident partner answers.
   Checked by tests/bl/check_love_lines.mjs (minimum counts, length, no line twice). */
window.BL_LOVE_LINES = {

  /* ---------- They say yes and lean in ---------- */
  "enter.spouse": [
    "The dishes can wait. I've been married to them longer than I meant to be.",
    "You're looking at me like it's our honeymoon and somebody else is paying.",
    "I put on the good candle. Yes, the one we were saving for guests.",
    "All these years and you can still make me forget what I walked in here for.",
    "Whoever gets to the bedroom last does the bins for a month.",
    "I turned down a perfectly good documentary for you. Come here.",
    "I'd marry you again just for the way you said that.",
    "Lock the front door, my love. Tonight we are not at home to anyone."
  ],
  "enter.lover": [
    "I had a whole speech ready to sound casual. Just kiss me.",
    "I tidied my entire place in case you said that. Even the drawer.",
    "You're trouble. Lucky for you, I cleared my evening for trouble.",
    "I was hoping you'd stay before you'd even taken your coat off.",
    "Yes. Was that too fast? I can say it slower.",
    "I've been trying to end this date for an hour, just to start this part.",
    "You smell like rain and good decisions. Come closer.",
    "If you kiss me like you did in the taxi, I'm never letting you leave."
  ],
  "enter.ex": [
    "This is either a terrible idea or the best one we've had in years.",
    "I deleted your number twice. Turns out I know it by heart.",
    "I still have your sweater. You can't have it back, but you can come in.",
    "We were awful at arguing and very good at this part.",
    "My friends made me promise not to. My friends aren't here.",
    "You've changed your hair. I hate how much I like it.",
    "No talking about the holiday in the rain. Agreed? Good. Now come here.",
    "I told everyone I was over you. I'd like to withdraw that statement."
  ],
  "enter.friend": [
    "So we're finally doing this? I owe the barman twenty bucks.",
    "I've watched you eat soup from the pan, and I still want to kiss you.",
    "If this gets weird, we blame the wine. If it's lovely, we blame me.",
    "I've been laughing at your bad jokes for a reason, you know.",
    "Say that again, but in your not-joking voice. Oh. Oh, wow.",
    "You know where the glasses are, so skip the tour and sit right here.",
    "All those film nights, and I couldn't tell you how a single one ended.",
    "Best friends share everything. I'm starting with this sofa."
  ],
  "enter.new": [
    "I never do this. I say that as someone clearly doing this.",
    "I don't know your middle name, but I do like the way you laugh.",
    "My plan was tea and an early night. You've ruined it beautifully.",
    "Come in. Ignore the laundry chair. Every home has a laundry chair.",
    "You had me at 'are you going to finish those chips?'",
    "Two hours ago you were a stranger with nice eyes. Look at us now.",
    "I texted a friend where I am and that I'm smiling. So yes, stay.",
    "I was about to ask you the same thing, only with more stuttering."
  ],
  "enter.coworker": [
    "I've sat through meetings I had no reason to be in, just to sit near you.",
    "The first person to mention the spreadsheet has to go home.",
    "So that's why you kept fixing a printer that wasn't broken.",
    "Nobody in accounts is ever hearing about this. Come here.",
    "You look different without a lanyard. Better. Much better.",
    "I've been taking the long way past your desk since March.",
    "Consider this my reply to your last eleven emails.",
    "We're off the clock, we both want this, and I've already shut the laptop."
  ],
  "enter.boss": [
    "Off the clock I'm just someone who thinks you're wonderful. Sit with me.",
    "Before anything else: this has nothing to do with work. Good. Come here.",
    "I run a room of forty people, and you make me forget my own sentence.",
    "No titles past this door. In here you're allowed to win the argument.",
    "I've rescheduled a lot of things this week. Not this.",
    "You're the only person who tells me my ideas are bad. It's very attractive.",
    "I'll sort the paperwork with HR properly on Monday. Tonight, stay.",
    "I practised being sensible all the way here. It didn't take."
  ],
  "enter.employee": [
    "Tonight you're not my boss, and I'm picking the music.",
    "To be clear, I'd be here even if you ran a goose farm.",
    "I'm not angling for a raise. I'm angling for the seat next to you.",
    "You're much funnier when nobody is taking minutes.",
    "I asked myself on the bus if I really wanted this. I really do.",
    "Take the jacket off, or the frown, or both. You're home now.",
    "This is me choosing you, on my own time, with a clear head.",
    "I liked you before the org chart got involved."
  ],

  /* ---------- Said between kisses, before the door closes ---------- */
  "during.spouse": [
    "Careful, that's the wedding-present vase. On second thoughts, carry on.",
    "You still go for the left side of my face first. I love that.",
    "Did we ever kiss like this in the old flat? We should go back and tell it.",
    "You're smiling. I can feel you smiling.",
    "Stop laughing, I'm trying to be mysterious for you.",
    "Is that my shirt you're wearing? It has never looked so good.",
    "Mmm. Remind me why we ever watch television."
  ],
  "during.lover": [
    "Wait, my earring is caught in your scarf. We live here now.",
    "Slow down. I want to remember this bit properly.",
    "You taste like the dessert you said you didn't want.",
    "I lost my train of thought. You were standing on the tracks.",
    "That's the wardrobe. The door is the other one.",
    "Every time you do that, I forget one of my passwords.",
    "One more. No, that one was too short to count."
  ],
  "during.ex": [
    "I forgot you hum when you're happy. You're humming.",
    "Oh, that's not fair. You remembered.",
    "We really should have broken up less.",
    "Is that a new scent? Or is it just new confidence?",
    "Somewhere my therapist just dropped a mug.",
    "Don't say anything clever. Just do that again.",
    "It's like finding a favorite song on an old tape."
  ],
  "during.friend": [
    "I can't stop giggling. Give me a second. Okay. Again.",
    "Why did nobody tell me you kiss like that? You should have led with it.",
    "This is so strange. Don't you dare stop.",
    "Your ears go pink. All this time, and I never knew that.",
    "I nearly high-fived you just then. Habit.",
    "Next week's quiz team is going to be so confused.",
    "Hold on, let me look at you. Yep. Still you. Fantastic."
  ],
  "during.new": [
    "Hi. Sorry, I just wanted to say hi from this close.",
    "Bumped noses! That's one point each.",
    "You have a freckle right there. I'm keeping it.",
    "I'd like to thank the friend who made me go to that party.",
    "Are you always this good, or is it a special occasion?",
    "Your hands are freezing. Give them here.",
    "My playlist just skipped to sea shanties. Please ignore it."
  ],
  "during.coworker": [
    "If you say 'let's circle back', I will leave. Okay, circle back.",
    "Your name badge is digging into my shoulder.",
    "I've imagined this through at least nine quarterly updates.",
    "Shh. I thought I heard the photocopier. I'm haunted by it.",
    "You kiss with much better timing than you hit deadlines.",
    "I'll never keep a straight face in the lift again.",
    "This beats the team-building day by quite some way."
  ],
  "during.boss": [
    "I don't usually lose my place. Where were we? Here. Yes.",
    "My phone has buzzed nine times. The company can survive without me.",
    "You've got my glasses fogged up. I can't see a thing. It's wonderful.",
    "Nobody has made me laugh mid-kiss before. Noted, with approval.",
    "You just loosened a week of bad meetings from my shoulders.",
    "Tell me if I'm being bossy. No? Then come back here.",
    "I had a very dignified evening planned, you know."
  ],
  "during.employee": [
    "I'm going to need you to stop thinking about the budget. There we go.",
    "Look at you, with your hair all over the place. Finally.",
    "You asked what I wanted. Nobody does that. More of this, please.",
    "That laugh! You should bring that laugh to the office.",
    "I just called you 'chief' by accident. Let's never discuss it.",
    "So this is what you're like when the calendar's closed.",
    "Your watch keeps beeping. Take it off and hide it in a plant."
  ],

  /* ---------- First thing next morning ---------- */
  "morning.spouse": [
    "Good morning. You stole the whole duvet, and I forgive half of it.",
    "I've been awake ten minutes, admiring you. And that crack in the ceiling.",
    "Same side of the bed, same terrible hair, same luck. Morning, love.",
    "I made you coffee and then drank it. It's the thought that counts.",
    "Shall we phone in and say the house is on fire? A small, romantic fire.",
    "You looked so peaceful I nearly didn't put my cold hands on your face.",
    "Last night was lovely. Also, it's your turn to make the tea."
  ],
  "morning.lover": [
    "You're still here. I did a little victory dance in the bathroom.",
    "Your hair is having its own party. Don't touch it, I love it.",
    "Don't get up yet. I've only just found the comfortable spot.",
    "I dreamed we ran a bakery. You were a very strict boss.",
    "I brushed my teeth and got back in so you'd think I wake up minty.",
    "The sun's on your face, and I'm being very soppy about it.",
    "Have you got plans today? Cancel them. Make them me."
  ],
  "morning.ex": [
    "So. We did that. I'm not sorry, are you?",
    "I woke up and for a second it was three years ago.",
    "You still sleep like a starfish. Some things are sacred.",
    "I should regret this, but I'm too busy making you eggs.",
    "I found your old mug at the back of the cupboard. It waited for you.",
    "Before you go: that wasn't just nostalgia, not for me.",
    "What do we tell people? Nothing? Nothing's good."
  ],
  "morning.friend": [
    "Morning, pal. No. Too soon. Morning, gorgeous? Better.",
    "Okay, on a scale of one to weird, how are we? I'm at 'happy'.",
    "I've seen you hungover on my sofa so often, but never this pretty.",
    "I keep waiting to feel awkward and I just feel hungry.",
    "You snore. I knew that from camping, but now it's my problem.",
    "Our group chat would explode. Let's give it at least until lunch.",
    "I'm glad it was you. I think I always hoped it would be."
  ],
  "morning.new": [
    "Good morning! I've been rehearsing that since six.",
    "Hello, you. I half thought I'd made you up.",
    "I don't even know if you like tea. We did this in a funny order.",
    "There's a spare toothbrush. It's pink and has a dinosaur on it.",
    "You can stay for breakfast or slip away, but I vote breakfast.",
    "Is this the part where we swap surnames?",
    "I normally hate mornings. This one is making a strong case."
  ],
  "morning.coworker": [
    "We have the nine o'clock together. Act natural. No, more natural than that.",
    "You go in first, I'll arrive ten minutes later with a bagel and an alibi.",
    "I just realized I have to watch you present slides today.",
    "You can't wear yesterday's shirt. Reception notices everything.",
    "I've never been this cheerful on a weekday. People will suspect.",
    "Want a lift to work? I'll drop you round the corner like a spy.",
    "If anyone asks, we both have a sudden interest in early yoga."
  ],
  "morning.boss": [
    "I've slept past my alarm for the first time in eleven years.",
    "Good morning. I want to do this properly, so let's talk about work, honestly.",
    "Coffee? I make it myself on weekends. It's quite bad.",
    "Let's find you a manager who isn't me, so I can ask you out properly.",
    "You hogged the pillow. I've never lost a negotiation so badly.",
    "I looked at my inbox, then I looked at you. The inbox lost.",
    "At work nothing changes. Out here, I hope quite a lot does."
  ],
  "morning.employee": [
    "Morning. I made toast. You're not allowed to give me feedback on it.",
    "I like you without the spreadsheet face. Keep it off till Monday.",
    "Today I'd like to be treated exactly as usual. But maybe wink once.",
    "I'll go in through the front, you take the parking lot. Classic.",
    "I slept like someone with no deadlines.",
    "Can we agree that this stays ours, and that I'm still beating you at Friday's quiz?",
    "I've seen you in flamingo pyjamas now. The balance of power has shifted."
  ],

  /* ---------- A kind, clear no ---------- */
  "no.spouse": [
    "Not tonight, love. I'm worn right through. Hold my hand till I nod off?",
    "Can we just be two warm blankets this evening? I haven't got more in me.",
    "My head's still at work. I'd rather wait and be properly here.",
    "No, sweetheart, but I'll take a cuddle and your half of the biscuits.",
    "I'm not in the mood tonight. It isn't you, it's a very long Tuesday.",
    "Ask me tomorrow. Tonight I'm wearing the big socks and I mean it."
  ],
  "no.lover": [
    "Not tonight. I like you too much to do it half asleep.",
    "I'd rather go home this time. Walk me to the corner?",
    "I need a quiet night on my own. Call me in the morning, though.",
    "No, but kiss me goodnight like you're a bit annoyed about it.",
    "I'm not ready for that yet. Thank you for asking so nicely.",
    "Tonight's a no from me. Saturday, dinner, my treat?"
  ],
  "no.ex": [
    "No. I missed you, but I also remember why I had to.",
    "We'd be lovely for a night and miserable by Thursday. I can't.",
    "I've only just stopped looking for you in crowds. Let me keep that.",
    "I'll always be fond of you. That's as far as it goes now.",
    "It's a kind offer, but that door is closed, and I painted over it.",
    "Go home safe. I mean that with real affection."
  ],
  "no.friend": [
    "I love you to bits, but not like that. Are we still on for Sunday?",
    "No, and I'm saying it quickly so it doesn't get heavy. We're okay.",
    "You're my person for bad films and big news. I don't want to change that.",
    "I'm flattered, really. My answer's no, and my friendship's still yes.",
    "That took guts. I don't feel the same, but I'm not going anywhere.",
    "Let's not. I'd be rubbish at losing you if it went wrong."
  ],
  "no.new": [
    "I've had a great time, and I'm going home by myself. Both are true.",
    "That's a no for tonight. I would like your number, though.",
    "I don't know you well enough yet. I'd like to, over coffee.",
    "Thanks, but no. You've been good company.",
    "I'm going to stop here while the evening's still perfect.",
    "Not my sort of thing on a first night. Ask me what is, some time."
  ],
  "no.coworker": [
    "I like working with you, and I'd like to keep it that simple.",
    "No, thank you. I don't date where I do my invoices.",
    "Let's leave it at lunch. Lunch is good. I like our lunches.",
    "I'm going to say no, and on Monday we'll both be perfectly normal.",
    "You're great, but I need one place in my life without complications.",
    "That's kind, but no. See you at the stand-up."
  ],
  "no.boss": [
    "No. I'm responsible for your work, and I take that seriously.",
    "That wouldn't be right while I sign your reviews. The answer is no.",
    "I value you on this team. I won't blur that line.",
    "Let's keep this professional. It won't affect how I treat you.",
    "I'm going to decline, and we'll both be at our desks tomorrow as usual.",
    "Thank you for being honest. It's a firm no, and we needn't mention it again."
  ],
  "no.employee": [
    "No. You're my boss, and I need work to stay work.",
    "I'm not comfortable with that. Please don't ask me again.",
    "I'd like to be known here for my job. So, no.",
    "I'm saying no, and I expect it won't change anything at the office.",
    "Let's keep it to business hours and business topics, please.",
    "I respect you as a manager. That's where I want it to end."
  ],

  /* ---------- They suggest the night ---------- */
  "start.spouse": [
    "The house is quiet. When did that last happen? Quick, come with me.",
    "I have an idea, and it involves you ignoring that crossword.",
    "How about we go to bed at nine like wild young things?",
    "I've put your phone in the bread bin. You're mine this evening, if you like.",
    "Fancy a date? It's twelve steps away and there's no dress code.",
    "You, me, the good sheets. What do you say, partner?"
  ],
  "start.lover": [
    "The last bus went ages ago. I may have let it. Stay?",
    "I bought croissants for two. That's a hint with butter in it.",
    "I don't want to say goodnight to you. Can we just not?",
    "It's cold out, and I happen to be very warm. Would you like to stay?",
    "Ask me what I'm doing tonight. I'm hoping the answer's you and me.",
    "Stay over. I'll even let you pick the side."
  ],
  "start.ex": [
    "I know we said just one drink. Would you like to come up anyway?",
    "Tell me if I'm being daft, but I'd like you to stay tonight.",
    "No promises, no old arguments. Just tonight. Would you want that?",
    "I keep finding reasons to stand here. Come inside?",
    "Your side of the bed has been empty. I'm not proud of telling you.",
    "We could say goodbye properly this time. Or not say it at all."
  ],
  "start.friend": [
    "Can I ruin a perfectly good friendship by asking you to stay?",
    "I'm going to say something brave, and you're allowed to laugh. Stay tonight?",
    "What if tonight you didn't take the sofa?",
    "I'd like to kiss you. I've wanted to since the karaoke. Is that all right?",
    "You always say goodnight at the door. What if you didn't?",
    "Truth or dare? Never mind. Truth: I want you to stay."
  ],
  "start.new": [
    "I live round the corner, and I'd love for you to see it. Interested?",
    "I'm having too good a time to go home alone. Come with me?",
    "They're stacking the chairs. We could carry on talking at mine. Or not talking.",
    "Would it be forward to ask you to stay? I'm asking forwardly.",
    "I make an excellent midnight toastie. There might be kissing too. Coming?",
    "I'll walk you home, or you could walk me home and stay."
  ],
  "start.coworker": [
    "Everyone else went home. I was hoping you wouldn't. My place?",
    "Drinks were nice. I'd like it if the evening didn't stop at drinks. You?",
    "I have a non-work question, and it's a big one. Come home with me?",
    "Share a taxi? We could share just the one stop.",
    "Say no and I'll never bring it up. But would you like to stay with me?",
    "I've run out of excuses to talk about the project. I just like you."
  ],
  "start.boss": [
    "This isn't your boss asking, and 'no' costs you nothing. Would you stay?",
    "I'd like to spend tonight with you. Only if you'd like it just as much.",
    "Forget the job for a moment. As two people, would you stay for a nightcap?",
    "I've been careful for months. Would you prefer I stayed careful?",
    "You owe me no answer at all. But I'd be glad if you stayed.",
    "I'm better at contracts than this. Would you like to come home with me?"
  ],
  "start.employee": [
    "My shift ended hours ago, so this is purely personal. Stay with me tonight?",
    "I'm asking as me, not as staff. Do you want to come over?",
    "You always say 'take initiative'. So: my place, tonight?",
    "I'd like to see you somewhere without a whiteboard. Say, at mine?",
    "It's my idea, so nobody can say you ordered it. Will you stay?",
    "I'm not going to dress this up. I like you, and I'd like tonight."
  ],

  /* ---------- Voices ---------- */
  "voice.shy": [
    "I, um. Yes. That was a yes. It came out as a squeak.",
    "Could we turn the lamp down a bit? I blush in colors.",
    "I had a clever line. It left without me.",
    "Is it all right if I just hold your hand for a minute first?",
    "I'm smiling into this cushion, in case you were wondering.",
    "You go first. I'm good at second.",
    "I wrote down what I wanted to say. It says 'be normal'.",
    "I like it when you talk. It means I don't have to.",
    "I looked at you the whole evening. I hoped you'd notice, and then I panicked.",
    "Can you say that again? I went a bit deaf from happiness.",
    "I'm not quiet because I'm bored. I'm quiet because it's you.",
    "I've never been brave before ten at night. This is new.",
    "Don't look at me when I say this. I think you're lovely.",
    "Oh. You're very close. No, stay. I was only reporting it."
  ],
  "voice.confident": [
    "I know exactly what I want, and it's wearing your smile.",
    "You've been staring. I've been letting you.",
    "Come here. I don't bite, and I give excellent compliments.",
    "I walked past three empty chairs to sit next to you.",
    "I could play hard to get, but we both have work in the morning.",
    "Tell me no and I'll pour the tea. Tell me yes and the tea can wait.",
    "That's the third time you've fixed your hair. It was perfect at one.",
    "I don't do nervous. Ask me again in five minutes, though.",
    "I'm going to kiss you unless you have an objection. No? Lovely.",
    "I make a strong first impression and an even better breakfast.",
    "You can keep being charming. I'm already convinced.",
    "I like how you lost that sentence halfway through. My fault, I believe.",
    "Good evening to me, specifically.",
    "Stop being polite and take the seat next to me."
  ],
  "voice.romantic": [
    "I'd like to keep this evening in a jar on the windowsill.",
    "If there's a moon out there, it's wasting its time. I'm looking at you.",
    "Dance with me. There's no music, but there's a fridge humming in B flat.",
    "You walked in and the whole room improved its manners.",
    "I've read about this feeling. The books undersold it.",
    "Let me look at you a moment longer. I'm learning you.",
    "I picked these flowers myself. The park may want a word.",
    "Somewhere a violinist is out of work because we don't need one.",
    "I want the slow version of tonight, with all the verses.",
    "Your hand fits mine like they compared notes beforehand.",
    "I'd cross a city in the rain for the way you say my name.",
    "Every good thing this year has had you standing somewhere in it.",
    "I believe in signs. That lamp just flickered, so clearly we should kiss.",
    "I was going to write you a poem, but nothing rhymes with how you look."
  ],
  "voice.casual": [
    "Shoes off, lights low, crisps on the table. That's my whole romance.",
    "Yeah, all right. Go on then. Come here.",
    "I'm not great with speeches. I like you a lot. That was the speech.",
    "You want the blanket or me? It's a package deal.",
    "So, kissing. I'm in favour.",
    "I'd say make yourself at home, but you already ate my yoghurt.",
    "No pressure, no plan, nothing that needs ironing. Comfy night.",
    "This is nice. We should do this instead of most things.",
    "I washed my hair for this. Just putting it out there.",
    "Budge up. No, the other way. Towards me.",
    "You're pretty great, you know that? Pass the popcorn.",
    "I was going to be cool about it, but I'm grinning like an idiot.",
    "Stay if you fancy. I've got eggs and a second pillow.",
    "Well, this beats doing my taxes."
  ],

  /* ---------- Traits ---------- */
  "trait.outgoing": [
    "I've told everyone at the bar I like you, so now I'd better tell you.",
    "I'm going to talk the whole time. Kissing is the only known cure.",
    "I made friends with your neighbor on the stairs. We have a barbecue in June.",
    "I love a crowd, but tonight I'd like an audience of one.",
    "Should we sing something? No? One verse? All right, kiss first.",
    "I cheered out loud when you said yes. The dog across the road joined in."
  ],
  "trait.guarded": [
    "I don't let many people past the hallway. Mind the step.",
    "Give me a minute. The walls come down, they're just heavy.",
    "I'm not used to being looked at like that. Don't stop yet.",
    "I keep an exit in mind everywhere I go. I've just forgotten where it is.",
    "That's more than I've told anyone in years. Be careful with it.",
    "You got in. I'm still working out how, but I'm glad."
  ],
  "trait.ambitious": [
    "I had a five-year plan. You weren't in it. I'm redrafting.",
    "I gave up a networking dinner for this, and I've never networked better.",
    "I always finish what I start, so be sure you want to be started.",
    "My to-do list tonight has one item, and it's sitting on my sofa.",
    "I set myself the goal of making you laugh six times. That's five.",
    "I'll conquer the world on Monday. The world can have a lie-in."
  ],
  "trait.patient": [
    "We've got all night. I even took the battery out of the clock.",
    "I'd wait as long as you like. I'm the sort who reads the manual.",
    "No hurry. The best soup I ever made took nine hours.",
    "Say it when you're ready. I'll be here, being fond of you.",
    "I grew an avocado from the stone once. I can manage your maybe.",
    "Take your time with that button. I'm enjoying the concentration."
  ],
  "trait.playful": [
    "Pillow fight first. Winner gets kissed. Loser also gets kissed.",
    "Rock, paper, scissors for who switches off the light. Ha! Off you go.",
    "I've hidden one of your shoes, so you'll have to stay till I remember where.",
    "Bet you can't kiss me without laughing. See? Try again.",
    "I'm the captain of this sofa, and I grant you permission to come aboard.",
    "Guess which hand has the chocolate. Wrong. It was my cheek."
  ],
  "trait.private": [
    "Curtains first. The lady opposite owns binoculars and has opinions.",
    "This stays between us, the ceiling and that spider.",
    "Phone's off, curtains are drawn, and the whole evening is for you.",
    "I won't post about this. I'll just look mysteriously well rested.",
    "I like you best when it's only us and the rain.",
    "Can we keep tonight small? Small things are easier to treasure."
  ],

  /* ---------- Walking in ---------- */
  "place.smallhome": [
    "It's tiny. We'll have to stand very close. What a shame.",
    "The kitchen, the lounge and the hall. You've now had the tour without moving.",
    "I like it here. Everything is within kissing distance.",
    "Watch your head on the shelf. It's got everyone at least once.",
    "The sofa's also the bed, the desk and the dining room. It's very gifted.",
    "Is that heater rattling, or is it applauding us?"
  ],
  "place.nicehome": [
    "You have matching cushions. I'm in the presence of a real adult.",
    "It smells of clean washing and something in the oven. I might never leave.",
    "A coaster! I'm nervous now. I've never been with a coaster person.",
    "I love that window. I can see us having a lot of slow Sundays there.",
    "That's a proper bookshelf. Have you read them, or are they for seduction?",
    "The hallway has its own little lamp. This is how I know you're a romantic."
  ],
  "place.mansion": [
    "Which of these forty rooms is the one with you in it?",
    "I said 'wow' and it echoed. Even your hall agrees with me.",
    "We should leave a trail of breadcrumbs so we can find breakfast.",
    "Do you ever just slide down that banister? We're doing it later.",
    "All these portraits are watching me flirt with you. Tough crowd.",
    "You've got a staircase for arriving and another for sneaking. I choose sneaking."
  ],
  "place.theirs": [
    "Welcome to mine. I hid the ironing in the oven, so we're ordering in.",
    "Sit anywhere. That chair wobbles, and so do I when you look at me.",
    "I've got two good glasses and I've been saving them for you.",
    "Excuse the plant. It's not dead, it's just dramatic.",
    "This is my favorite corner. You look better in it than I do.",
    "Hang your coat there. That hook has been yours in my head for weeks."
  ],
  "place.dorm": [
    "My roommate's away till Sunday. I checked twice, then checked the train.",
    "A single bed. Engineers couldn't have designed a better excuse.",
    "The walls are paper, so whisper. Or let them be jealous.",
    "Those fairy lights are doing a lot of work, and I salute them.",
    "I moved my textbooks off the bed. That's basically rose petals.",
    "The fire alarm goes off when anyone makes toast. No toast. Just us."
  ],
  "place.motel": [
    "One of the letters on the sign is out. We're staying at the 'MOT L'. Classy.",
    "There's a painting of a duck above the bed, and it looks proud of us.",
    "The ice machine sounds like a small war. I love it here.",
    "Fifty channels and I only want to watch you unlace those boots badly.",
    "I feel like we robbed a bank. A very small, polite bank.",
    "The key has a giant plastic fish on it. We're never losing this."
  ],
  "place.suite": [
    "There's a chocolate on the pillow. I'll fight you for it. Or share it.",
    "Two bathrobes! We're rich until eleven tomorrow.",
    "Look at that view. No, I'm looking at the city now. I was looking at you.",
    "There's a phone in the bathroom. Who are we supposed to ring?",
    "The bed's so wide we'll need to send postcards.",
    "I pressed one button and the curtains moved. I've never felt so powerful."
  ],
  "place.cabin": [
    "I'll do the fire, you do the looking at me while I do the fire.",
    "One blanket, one stove, no signal. I couldn't have planned it better.",
    "Did you hear that? It's an owl. Or a bear doing an owl. Come closer.",
    "The whole place smells of pine and wet socks. It's perfect.",
    "Nobody for miles, so we can laugh as loudly as we like.",
    "If we're snowed in, I've got beans, matches and you. I'm set."
  ],
  "place.beachhouse": [
    "Leave the window open. The sea does better music than I do.",
    "There's sand in everything I own, and I've never been happier.",
    "You taste of salt. We both do. It's the whole house's fault.",
    "Look, the moon's put a road on the water. It goes straight to us.",
    "Wet hair, borrowed sweater, sunburnt nose. You're unfair, you know that?",
    "Somebody has decorated entirely with shells. I respect the commitment."
  ],
  "place.yacht": [
    "Do I call you captain? Don't answer that. You'd enjoy it too much.",
    "The floor's moving. Is that the boat or are you that charming?",
    "Everything's tied down except us.",
    "I brought the wrong shoes for a yacht. I'll take them off, then.",
    "If I say 'ahoy' once more tonight, you may throw me overboard.",
    "The harbour lights look like somebody spilled a jewellery box."
  ],
  "place.island": [
    "A whole island and we're still sharing one hammock. Good.",
    "I've counted the people here. It's you, me and a judgemental crab.",
    "No clocks, no post, no shoes. I might become unbearable.",
    "If you had to bring one thing to a desert island, well. Hello.",
    "Listen. Nothing. I didn't know the world could do that.",
    "The stars are showing off tonight. I think they heard you were coming."
  ],
  "place.office": [
    "Mind the desk plant. She's seen enough this quarter.",
    "Everybody's gone. Even the vending machine is on standby.",
    "The lights are on a sensor. If we stay still too long, it gets romantic.",
    "I've never liked this carpet until just now.",
    "Close the blinds. The building opposite works late too.",
    "That chair spins. I'm only mentioning it as a safety matter."
  ],
  "place.car": [
    "Windows are fogging. I'm drawing a heart, and you can't stop me.",
    "Watch the gearstick. And the horn. Especially the horn.",
    "There's an old chip under this seat and I'm choosing not to discuss it.",
    "The radio only gets one station, and it's farming news. Set the mood.",
    "Seat goes back like so. No, that's the wipers.",
    "Rain on the roof, you beside me, nowhere to be. Best parking space ever."
  ],

  /* ---------- Closed door, narrator ---------- */
  "hint.modern": [
    "The door clicks shut. A lamp falls over. Nobody picks it up.",
    "The neighbor knocks on the wall. Someone inside politely knocks back.",
    "One shoe lands in the hallway. The other is never found.",
    "The cat is put outside the room and files a formal complaint.",
    "Somewhere behind the door, a voice says, 'That's not the light switch.'",
    "The smart speaker mishears something and starts playing whale song.",
    "There is a thump, a pause, and then two people laughing helplessly.",
    "The pizza arrives. The pizza waits. The pizza goes cold with dignity.",
    "A picture frame in the hall tilts slightly to the left.",
    "The kettle boils, clicks off, and is completely ignored.",
    "Downstairs, someone turns their television up by three.",
    "A robot vacuum bumps against the door, twice, and gives up.",
    "The bedside alarm clock is knocked to the floor and now thinks it's 1997.",
    "A sock is hung on the door handle. The hallway understands.",
    "The film they were supposed to be watching rolls its credits to an empty sofa.",
    "The dog lies down outside the door and sighs like a landlord.",
    "Muffled voices debate who has more of the blanket. The debate ends quickly.",
    "Rain starts. Someone gets up to shut the window and is pulled straight back.",
    "A drawer of cutlery rattles, two rooms away. Scientists have no comment.",
    "The candle burns down all by itself, doing its best to look elsewhere.",
    "Two phones light up on the kitchen table and keep each other company.",
    "A very old bed frame says everything it has been thinking for years.",
    "The downstairs neighbor writes a note, thinks about it, and draws a heart on it.",
    "The lights go out one by one. The giggling takes a little longer."
  ],
  "hint.old": [
    "The candle is blown out. It takes three tries, on account of the laughing.",
    "A boot drops on the floorboards. The mice hold a brief meeting.",
    "The bolt slides across, and the grandfather clock looks the other way.",
    "The landlady bangs on the ceiling with her broom. There is a contrite silence.",
    "A hat rolls slowly out of the room and settles by the stairs.",
    "Out in the stable, a horse raises its head and thinks its own thoughts.",
    "The fire in the grate burns low, and nobody comes to feed it.",
    "The washbasin goes over with a clang fit to wake the parish.",
    "The bedsprings are brand new, from Birmingham, and make themselves known.",
    "Someone recites half a poem behind the door. The other half goes missing.",
    "The night watchman passes, hears a giggle, and calls all's well.",
    "A shutter bangs in the wind. At least, the innkeeper says it was the wind.",
    "The cook goes down for a glass of milk and comes back up humming.",
    "A stack of letters, tied with ribbon, slides quietly off the dresser."
  ],

  /* ---------- Funny moments ---------- */
  "funny.zipper": [
    "The zip on my coat is stuck. I live in this coat now.",
    "Pull it gently. Gently! Right, fetch the olive oil.",
    "Who puts eleven tiny buttons on a cuff? A monster, that's who.",
    "It went up fine this morning. It must be shy.",
    "You hold the coat, I'll walk away from it. On three.",
    "I was going for elegant, and now I'm trapped in my own hood."
  ],
  "funny.phone": [
    "It's my knitting group. They can sense these things from two counties away.",
    "That ringtone is a duck. I chose it on a better day. Ignore the duck.",
    "It's the dentist, confirming Tuesday. Hello, yes. No, I'm not busy.",
    "Unknown number. Whoever you are, you have the worst timing alive.",
    "I sat on it and called my landlord. You're on speaker. Say hello.",
    "Sorry, it's the allotment chat. Somebody has grown a very big marrow."
  ],
  "funny.giggles": [
    "No, stop, I've got the giggles. Don't look at me. That's worse!",
    "You snorted! That was a real snort! I adore you.",
    "Every time I get serious, I remember your face when you hit the lampshade.",
    "Think of something sad. A lost glove. No, that's funny as well.",
    "I've got hiccups. This is the most alluring I've ever been. Hic.",
    "Okay. Deep breath. Romantic faces on. What is that face?!"
  ],

  /* ---------- Sweet moments ---------- */
  "sweet.ily": [
    "I love you. There, it's out. I've been carrying it around all week.",
    "I was going to wait for a better moment, but you've got crumbs on you and I love you.",
    "I think I love you. No, scratch the 'think'.",
    "You don't have to say it back. I just didn't want you not to know. I love you.",
    "I love you. I realized in the supermarket, next to the lentils.",
    "So this is me, telling you I love you, with a wobbly voice and everything.",
    "I love you. Sorry, I meant to say 'pass the water'. But also, I love you.",
    "I kept nearly saying it on the phone. I love you, {you}.",
    "I've said 'I like you a lot' so many times. It was always this. I love you.",
    "I love you, and I'm terrified, and I'd still rather you knew."
  ],
  "sweet.comfort": [
    "Are you all right? We can stop whenever you like. I mean that.",
    "Tell me what you like and tell me what you don't. I'm listening to both.",
    "If you'd rather just talk, I've got at least four good stories.",
    "Good? Good. I'll keep asking, by the way. I like hearing yes.",
    "There's no script. We go at your speed.",
    "You can change your mind at any point, even for no reason at all.",
    "Warm enough? Happy enough? Right, just checking the important things.",
    "You went quiet. Is that a nice quiet or a wait-a-minute quiet?",
    "I want you to feel safe here. The rest is a bonus.",
    "Squeeze my hand if you want to pause. I won't mind one bit."
  ],
  "sweet.met": [
    "I remember what you were wearing. I also remember forgetting my own name.",
    "The day we met I went home and burned my dinner thinking about you.",
    "I nearly stayed in that day. I think about that more than I should.",
    "You laughed at something I hadn't meant as a joke, and I was done for.",
    "You held the door a second too long. I've been grateful to that door since.",
    "I told a friend about you that same evening. I used the word 'sparkly'.",
    "I practised saying hello to you in a shop window. Someone inside waved.",
    "First thing I noticed was your voice. Second was that I'd stopped walking.",
    "You were a bit rude to me, and very sweet about it afterwards.",
    "I didn't think 'this is the one'. I thought 'oh no', which is better."
  ],

  /* ---------- Under the blanket ---------- */
  "pillow.joke": [
    "What do you call two people hiding from their alarm? Us, in six hours.",
    "I'd give that evening five stars, but the parking was difficult.",
    "Somebody should warn the pillow. It's about to hear my whole life story.",
    "I think I've pulled something. Possibly you.",
    "My smartwatch just congratulated me on a brisk walk.",
    "I have a serious question. Do you think the neighbors clap or just score?",
    "I'd get you a glass of water, but I've become part of the mattress.",
    "Knock knock. No, don't answer. We're not in.",
    "If anyone asks how I got this carpet dust in my hair, I was gardening.",
    "Your hair looks like it lost an argument with a hedge. A gorgeous hedge."
  ],
  "pillow.secret": [
    "I learned to cook that pasta just so you'd stay for dinner.",
    "I sleep with a light on when I'm alone. I didn't need it tonight.",
    "I kept the receipt from our first coffee. It's in my wallet.",
    "I failed my driving test four times. You're the first to hear about the fourth.",
    "I sing to my plants. One of them has a favorite.",
    "I'm scared of being ordinary. I feel less so next to you.",
    "I told you I'd seen your favorite film. I watched it last night till three.",
    "I once applied to be on a dating show. They said I was 'too sincere'.",
    "Sometimes I read our old messages when I'm having a bad day.",
    "I wanted to be a magician. I still have the cape. Not a word."
  ],
  "pillow.future": [
    "Let's get a house with a stupidly big kitchen and dance in it.",
    "One day we'll have a favorite bench, and we'll be very rude about who's on it.",
    "I'd like a dog, a garden and you complaining about both.",
    "Take me somewhere we can't pronounce the menu.",
    "When we're ninety, will you still warm up my side of the bed?",
    "I want to learn something useless with you. The accordion, maybe.",
    "Let's never be the couple who eats dinner looking at two screens.",
    "I can see us with a van, a map and a serious disagreement about north.",
    "I don't need a big plan. I'd just like you in the next one.",
    "In ten years I want to be this comfortable and slightly better at cooking."
  ],
  "pillow.howwas": [
    "I'd like to say something poetic, but all I've got is 'blimey'.",
    "I forgot what day it is. I'll take that as a good sign.",
    "Best part? When you laughed so much you fell off the bed.",
    "I feel like warm bread. That's the highest praise I have.",
    "You were lovely. The lamp was a casualty, but you were lovely.",
    "I've got one note, and the note is 'thank you'.",
    "It felt like we'd been speaking different languages and just found the same one.",
    "I'm still smiling, and I've been trying to stop for ten minutes.",
    "Honestly? I was nervous for about a minute, and then it was just you.",
    "Ask me in the morning. My brain has gone out for a walk."
  ],

  /* ---------- Morning after ---------- */
  "breakfast": [
    "I made pancakes. That one's meant to be a heart. That one's a kidney.",
    "The toast is burnt on one side, so I'm calling it two-tone.",
    "Sit. Eat. You're not allowed to be useful before ten.",
    "I found one egg, half an onion and a lot of ambition.",
    "Coffee's strong enough to propose to somebody. Careful.",
    "You put the milk in first? I'm going to need a minute.",
    "I've cut the crusts off. I don't know why. You bring it out in me.",
    "Breakfast in bed. The crumbs are now your problem as well.",
    "I'd have squeezed the oranges, but I squeezed the carton instead.",
    "Is it still breakfast at one in the afternoon? Then it's ready.",
    "Leftover curry with a fried egg on it. Don't judge, just open up.",
    "I went out for pastries and told the baker all about you.",
    "There's jam on your cheek. Leave it. I'm working up to something.",
    "You do the eggs, I'll do the standing behind you being unhelpful."
  ],
  "awkward": [
    "Your roommate's in the kitchen. We've agreed the weather is nice.",
    "This is your shirt, isn't it? That explains the sleeves.",
    "I've blanked on your name. I'm joking, {you}. Your face, though!",
    "I walked into your wardrobe thinking it was the bathroom. Nice jackets.",
    "I met someone in the hall. I said 'Hello, I'm the plumber.' I panicked.",
    "I've got your sock on one side and mine on the other. We're engaged now.",
    "Your landlord's here about the boiler, and I'm wearing your dressing gown.",
    "I waved at your neighbor. They waved back with two thumbs up.",
    "Why is your whole team on that video call, and why are they waving at me?",
    "I used the blue toothbrush. Please tell me it wasn't for cleaning tiles.",
    "My sweater's on inside out and I've already been to the shop in it.",
    "I left quietly, forgot my keys, and had to ring your bell. Morning again!",
    "The parrot has learned something new overnight. We need to talk to the parrot.",
    "I can only find one shoe, and your dog won't look me in the eye.",
    "You said 'love you, bye' to the delivery driver. They said it back.",
    "The window cleaner's outside. We made eye contact. We both nodded."
  ],
  "note": [
    "Had to run. You looked too peaceful to wake. Coffee's in the pot.",
    "I took your scarf. It's a hostage. Terms: dinner on Friday.",
    "Gone to work, smiling like a fool. This is your doing.",
    "The last slice of cake is yours. This is what love looks like.",
    "You talk in your sleep. You said yes to something. I'm choosing Paris.",
    "I fed your goldfish. I hope that was yours to feed.",
    "Back at six with groceries. Don't get dressed up. Or do.",
    "I've written my number here, though you have it, because it felt romantic.",
    "I fixed your dripping tap. Some people leave roses.",
    "Sorry about the lamp. I'll buy you a better one, and we'll break that too.",
    "I started three versions of this note. The short one is: wow.",
    "Your alarm is set for eight. There's a kiss on your forehead, find it.",
    "If you're reading this, I'm on the bus thinking about you. Check your phone.",
    "I didn't sneak out. I tiptoed, tripped, apologized to a chair and left.",
    "Turn this over. Nothing there. I just like the thought of you checking.",
    "Thank you for last night, and for not laughing at my slippers."
  ],
  "talk": [
    "So what are we now? I'm asking for a friend who is me.",
    "I don't need a label today. I'd just like to know I'm not guessing alone.",
    "Was that a one-time thing, or should I clear out a drawer?",
    "If somebody asks me tomorrow whether I'm single, what do I say?",
    "I like you more than I planned to. I thought you should have the figures.",
    "Do we tell people, or do we enjoy having a secret for a bit?",
    "I'm not seeing anyone else. I don't want to. How about you?",
    "I'll be honest, I'm a bit scared you'll say it was just a nice evening.",
    "Whatever this is, I'd like it to have a second week.",
    "I could play it cool, but I've already told my barber about you.",
    "Be straight with me. Is this the start of something?",
    "Can we skip the part where we both wait three days to text?"
  ],

  /* ---------- Age ---------- */
  "age.young": [
    "I own one pan and a futon, and you still said yes. Incredible.",
    "My rent's late, my car's dying, and tonight I feel like a millionaire.",
    "I've got a job interview at ten. I regret nothing.",
    "My whole week was bills and laundry. Then you. Finally, a good bit.",
    "We could stay up till four. We'll recover. Our bones are practically new.",
    "I can't afford the restaurant, but I do a mean instant noodle by candlelight.",
    "I've no idea what I'm doing with my life. This part I'm sure about.",
    "I told my flatmates to go bowling. I paid for the bowling."
  ],
  "age.mid": [
    "It's past eleven on a weeknight. We're practically outlaws.",
    "I found a grey hair today, and you're still looking at me like that. Good.",
    "I used to stay out till dawn. Now you're the only thing I'd miss sleep for.",
    "Let me just move the laundry basket. There. Sweep me off the floor.",
    "I've got a mortgage, a bad shoulder and a lot of affection for you.",
    "I like us at this age. We know what we want, and we own proper pillows.",
    "Somebody at work called me sensible. If they could see me now.",
    "I booked us a babysitter for the plants. Tonight there's nobody to look after."
  ],
  "age.mature": [
    "Give me a moment with these reading glasses. I want to see you properly.",
    "I've had fifty-odd years of practice at pretending not to be nervous.",
    "At our age we skip the games and go straight to the good chocolate.",
    "You make me feel like a record somebody finally turned over.",
    "I thought this chapter was all garden centres. What a nice surprise you are.",
    "I put on the nice shirt. The bus driver asked if I had a court date.",
    "I know my worth, my wine and my bedtime. I'll move the last one for you.",
    "Laugh lines suit you. I'd like to be to blame for a few."
  ],
  "age.old": [
    "Come and sit close. My hearing's poor, and I don't want to miss you.",
    "At my age, one doesn't wait for a better evening. This is the better evening.",
    "Your hand still makes mine feel steady.",
    "Half my pills are for my heart. None of them work like you do.",
    "We'll take the stairs slowly. I like the company on the way up.",
    "I've been lonely in this big bed. It's kinder with you in it.",
    "My hair's gone white and you still tuck it behind my ear.",
    "Leave the little lamp on, dear. I like to see you when I wake at three."
  ],

  /* ---------- Occasions ---------- */
  "anniversary": [
    "Happy anniversary. I remembered without a calendar. Well, with one calendar.",
    "Another year, and I still save you the crispy bits. That's devotion.",
    "I got you a card. I wrote so much I had to staple in a page.",
    "If they'd told me then how good this would be, I'd have asked you sooner.",
    "I brought out the cork from that first bottle. Yes, I kept it.",
    "Here's to us, and to the waiter who sat us at the wobbly table.",
    "You've grown on me every single year. Like ivy, but better dressed.",
    "I tried on what I wore that day. It fits my memory perfectly, if nothing else.",
    "We've survived flat-pack furniture and two house moves. Kiss me, champion.",
    "I'd sign up for another year. Where do I initial?"
  ],
  "makeup": [
    "I'm sorry. I was wrong, and I was wrong loudly.",
    "I don't even want to win any more. I want you on this side of the sofa.",
    "The spare room is cold, and I miss your complaints about the window.",
    "I came to apologize, and I brought the ice cream as a witness.",
    "Can we stop being polite to each other? It's horrible.",
    "I practised a speech in the shower. It was all just 'please don't stay cross'.",
    "I hate fighting with you. You're so good at it.",
    "Shake on it? No, that's silly. Come here.",
    "You were right about the map. I'll never say it again, so enjoy it.",
    "I heard you, you know. I was just too stubborn to nod."
  ],
  "baby": [
    "I caught myself looking at tiny hats today. Just looking. For an hour.",
    "I keep thinking there's a small person missing at our table.",
    "Imagine someone with your laugh and my sense of direction. Poor thing.",
    "Shall we try? I get goosebumps just asking.",
    "I've been saving a name. I'll whisper it when it's time.",
    "The little room gets the morning sun. I noticed, that's all.",
    "Whatever happens, I want to go through the hoping with you.",
    "We'd be tired for years. I can't think of anyone I'd rather be tired with.",
    "I tested the pram in the shop. It corners beautifully.",
    "If it happens, it happens. But I'm crossing everything I've got."
  ],
  "again": [
    "Back so soon? I only just found your other sock.",
    "We're getting good at this. I might print a loyalty card.",
    "You again! My favorite kind of repeat.",
    "I've stopped calling it the spare toothbrush. It's yours.",
    "The mattress has started leaving a you-shaped space.",
    "I wondered if last time was a fluke. Let's gather more evidence.",
    "Same time, same sofa, same silly grin. I like our habits.",
    "The concierge has stopped asking and started winking.",
    "You know which floorboard creaks now. That's intimacy.",
    "I thought the butterflies would've moved out by now. They've redecorated.",
    "I keep buying enough food for two. My fridge knew before I did.",
    "People say third time lucky. I felt lucky at one."
  ],
  "first": [
    "So. First time you've seen my ceiling. What do you think?",
    "I've changed the sheets, the bulb and my mind about being cool.",
    "I don't know your favorite anything yet. Let's begin with where to kiss you.",
    "I want to get this right. I also want to knock something over, apparently.",
    "It's new for us both, so there's no wrong way to hold hands.",
    "Is your pulse going as well? Oh good. I thought it was the washing machine.",
    "I've imagined this, and in my head I was much smoother.",
    "Hello, stranger. After tonight I'll have to stop calling you that.",
    "I'm going to remember this wallpaper for the rest of my life.",
    "No expectations. If we end up playing cards till dawn, I'm still winning.",
    "You're trembling a little. So am I. Look, we match.",
    "Go gently with me. I've been looking forward to you."
  ],

  /* ---------- The 1800s ---------- */
  "old.enter": [
    "I burned your last letter, as you asked. I learned it by heart first.",
    "Come in quickly, before the whole street has us married or ruined.",
    "My chaperone sleeps like a stone after her sherry. I poured generously.",
    "You may call me by my first name. I have practised hearing you say it.",
    "I told the coachman to come back at dawn. He raised one eyebrow only.",
    "I ought to be scandalised. Kindly give me a moment to try. No, nothing.",
    "Set your hat down. A gentle scandal requires both hands.",
    "I have danced with you in four crowded rooms. I prefer this one.",
    "Let them gossip. The village has had only the turnip prize since harvest.",
    "I sent the maid to bed and lit the good beeswax. You are worth beeswax.",
    "I have read novels with fewer sighs than I've had this week over you.",
    "Is it very wicked that I counted the hours by the church bell?"
  ],
  "old.during": [
    "Mind the inkwell! Oh, well. The blotter was dull anyway.",
    "There are thirty buttons on this coat, and I shall resent each of them.",
    "Your hair pomade, or possibly mine, has got into everything.",
    "Hush, the stairs! No. It is only the clock. Kiss me again.",
    "If I faint, it's from the hot stove and not from you. Mostly.",
    "I had prepared some verses. You've kissed them clean out of me.",
    "You blush so well by candlelight. It would be wasted on gas lamps.",
    "I'm told a glove may be kissed. No one mentioned what comes next.",
    "You had ink on your cheek. I kissed it, and now we match.",
    "What would the vicar say? No, don't do the voice. Don't!"
  ],
  "old.morning": [
    "Good morning. The cockerel has seen everything and will tell the hens.",
    "You must go by the orchard gate, and you must kiss me first.",
    "I shall write to you by the noon post, and again by the evening one.",
    "There's frost on the pane and no fire lit. Stay until it's civilised.",
    "You've left your pocket watch. I'll keep it until you come to claim it.",
    "I feel I ought to look different at church. Do I look different?",
    "The kettle's on the hob, and my reputation is somewhere under the bed.",
    "I woke and thought the night a dream, and then you stole the quilt.",
    "Cook has laid two places and said nothing. That woman is a saint.",
    "Ask for my hand, or run away with me. I'm packed for either."
  ],

  /* ---------- Risky places ---------- */
  "risky.caught": [
    "A torch beam sweeps over you both. 'Evening,' says a guard, deeply tired.",
    "A tour group comes round the corner. The guide improvises magnificently.",
    "The sprinklers come on. All of them. At once.",
    "An elderly couple walks past, stops, and gives you a small round of applause.",
    "A dog finds you first. Then its owner. Then its owner's running club.",
    "Someone leans on the horn. It's you. The whole parking lot turns to look.",
    "The cleaner opens the door, sighs, and says, 'I'll do this room last, then.'",
    "A delivery drone hovers, considers the scene, and leaves the parcel anyway.",
    "The curtain falls down, rail and all. The people at the bus stop wave.",
    "A choir has booked this room for eight o'clock. It is eight o'clock."
  ],
  "risky.trouble": [
    "You're given a fine and a leaflet. The leaflet is more embarrassing.",
    "An officer writes a very short report and a very long bill.",
    "You are asked to leave, politely, by name, over a loudspeaker.",
    "The manager gives you a warning and, oddly, a voucher.",
    "You're banned from here for a year. Your photo goes up by the till.",
    "'Next time, there's a hotel across the road,' the guard says, stamping the ticket.",
    "The fine costs more than a suite with breakfast would have. You both do the sum.",
    "You get off with a stern talk about public benches and their purpose."
  ],
  "risky.thrill": [
    "Did you see the guard's face? He didn't see ours. That's the point.",
    "I can't believe nobody looked behind the curtain. Quick, walk normally.",
    "Your jacket's buttoned up wrong. Smile at the doorman. Keep smiling.",
    "My pulse is doing drum solos. Let's never do that again. Tomorrow?",
    "Shh, shh. They're gone. You can stop being a coat rack.",
    "We'd make excellent criminals. Soft, giggling, useless criminals.",
    "There's a leaf in your hair. That's evidence. Come here.",
    "We got away with it. I'm telling this story when we're ninety-five."
  ],

  /* ---------- What the player says, and how a shy or a confident partner answers ---------- */
  "replies": {

    "room": {
      "sweet": [
        { "you": "It feels warmer in here with you in it.",
          "shy": "That might just be me blushing. I give off heat.",
          "bold": "Then come closer and stop paying for heating." },
        { "you": "You lit candles. For me?",
          "shy": "Six of them. I burned my thumb on the fourth, but yes.",
          "bold": "For you, and because I look fantastic by candlelight." },
        { "you": "I could get used to waking up in this room.",
          "shy": "I could, um, clear you a shelf. A big one.",
          "bold": "Good. The left side is yours, and so is the view of me." }
      ],
      "tease": [
        { "you": "Did you clean up, or did you shove it all in the wardrobe?",
          "shy": "Please don't open the wardrobe. It's under pressure.",
          "bold": "Open it and find out. You'll be buried in jumpers and I'll save you." },
        { "you": "Eleven pillows? Who else is coming?",
          "shy": "I couldn't choose! I'll move them. Some of them.",
          "bold": "Nobody. Throw them on the floor, one by one. I'll watch." },
        { "you": "Is that teddy bear going to stare at us all night?",
          "shy": "I'll turn him round. Sorry, bear. Private meeting.",
          "bold": "He's my chaperone. Bribe him with a biscuit." }
      ],
      "honest": [
        { "you": "I'm glad it's just us and four walls.",
          "shy": "Me too. I'm always better without a crowd.",
          "bold": "Four walls and one lock. I've just turned it." },
        { "you": "I've wondered what your room would look like.",
          "shy": "You have? I hope you didn't picture the ironing board.",
          "bold": "And I've wondered what you'd look like in it. Ten out of ten." },
        { "you": "I'd like the light off, if that's okay.",
          "shy": "Oh, thank goodness. I was about to ask you that.",
          "bold": "Off it goes. I'll find you by the sound of your laugh." }
      ],
      "bold": [
        { "you": "Nice room. Now show me how the door closes.",
          "shy": "It, um, goes like this. Click. Oh dear, that was loud.",
          "bold": "With one hand, while I kiss you. Pay attention." },
        { "you": "That bed looks far too tidy.",
          "shy": "I did hospital corners. You may ruin them, I suppose.",
          "bold": "I give it four minutes. Three, if you keep smiling." },
        { "you": "Skip the tour. I've seen what I came for.",
          "shy": "Oh! You mean me. I nearly pointed at the bookshelf.",
          "bold": "Excellent taste. The tour was only going to end here anyway." }
      ]
    },

    "nerves": {
      "sweet": [
        { "you": "My hands are shaking a bit. It's a good kind.",
          "shy": "Mine too. If we hold on, maybe they'll cancel out.",
          "bold": "Give them to me. I'll keep them busy being held." },
        { "you": "You make me nervous in the nicest way.",
          "shy": "I didn't know I could do that to anyone.",
          "bold": "I do it on purpose. You go a wonderful color." },
        { "you": "Can we go slowly? I want to enjoy every bit.",
          "shy": "Slowly is my favorite speed.",
          "bold": "As slow as you like. I cancelled tomorrow." }
      ],
      "tease": [
        { "you": "Are you nervous? You just folded your scarf four times.",
          "shy": "It's a tricky scarf. All right, yes, I'm very nervous.",
          "bold": "I'm giving you time to appreciate my scarf work." },
        { "you": "You've said 'so, anyway' three times now.",
          "shy": "So, anyway. Oh no. That's four.",
          "bold": "I was hoping you'd interrupt me with a kiss. Hint." },
        { "you": "One of us should be the calm one. Not me.",
          "shy": "Well, it can't be me. I just said hello to your coat.",
          "bold": "I'll do it. Breathe in. Breathe out. Now look at me." }
      ],
      "honest": [
        { "you": "It's been a while for me. I'm a little rusty.",
          "shy": "Same here. We can creak together.",
          "bold": "Then we'll take our time, and I'll tell you when it's wonderful." },
        { "you": "I'm scared of doing something silly.",
          "shy": "I walked into your door frame earlier. The bar is very low.",
          "bold": "Please do. The silly bits are the ones I'll remember fondly." },
        { "you": "I care how this goes. That's why I'm quiet.",
          "shy": "I thought I'd done something wrong. I care too, so much.",
          "bold": "That's the most attractive thing anyone's said to me this year." }
      ],
      "bold": [
        { "you": "Kiss me before I talk myself out of being brave.",
          "shy": "Okay. Eyes closed. Mine, I mean. Here goes.",
          "bold": "You didn't even finish the sentence. That's how ready I was." },
        { "you": "I was nervous. Then you smiled, and now I'm just impatient.",
          "shy": "I'll try not to stop smiling, then. It's not difficult.",
          "bold": "Impatient suits you. Come and do something about it." },
        { "you": "Let's be terrified together, but closer.",
          "shy": "Closer is good. Closer is less terrifying, actually.",
          "bold": "I've never been terrified in my life. I'll come closer to help you." }
      ]
    },

    "compliment": {
      "sweet": [
        { "you": "You have the kindest eyes I've ever seen.",
          "shy": "I don't know where to put them now. On you, I suppose.",
          "bold": "They've been on you all evening, so they've had good material." },
        { "you": "Your laugh is my favorite sound.",
          "shy": "Even the bit where I squeak at the end?",
          "bold": "Then be funny. I'll give you a full concert." },
        { "you": "You look beautiful. I should have said so at the door.",
          "shy": "You did go a bit quiet at the door. I hoped it was that.",
          "bold": "You walked into the umbrella stand. I took it as said." }
      ],
      "tease": [
        { "you": "You're annoyingly good-looking. It's hard to concentrate.",
          "shy": "Sorry! Should I put a hat on?",
          "bold": "Then stop concentrating. Nobody's marking you." },
        { "you": "Did you dress up like that just to ruin me?",
          "shy": "I changed five times. The bed is covered in evidence.",
          "bold": "Yes. And I can see from here that it's working." },
        { "you": "You're almost as charming as you think you are.",
          "shy": "I don't think I'm charming at all, so that's quite easy.",
          "bold": "Almost? Give me ten minutes and we'll measure again." }
      ],
      "honest": [
        { "you": "I feel like myself around you. That's rare.",
          "shy": "It's rare for me as well. I even do my real laugh.",
          "bold": "Good. Yourself is exactly who I invited." },
        { "you": "You listen like it matters. I noticed.",
          "shy": "It does matter. I remember all of it. Even the bit about the goat.",
          "bold": "You're worth hearing. Go on, I've got questions till sunrise." },
        { "you": "I've fancied you since the first time you rolled your eyes.",
          "shy": "At you? Oh no. I thought you hated that.",
          "bold": "I've got plenty more of those. Stay and collect the set." }
      ],
      "bold": [
        { "you": "I can't stop looking at your mouth.",
          "shy": "Is there something on it? Oh. Oh, I see.",
          "bold": "Looking's free. The next bit costs you one step forward." },
        { "you": "That shirt should come with a warning.",
          "shy": "It came with a spare button. Is that close enough?",
          "bold": "It does. The label says 'handle with both hands'." },
        { "you": "You're the best-looking thing in this postcode.",
          "shy": "There's a very nice church, you know. But thank you.",
          "bold": "Only this one? I had my eye on the regional title." }
      ]
    },

    "music": {
      "sweet": [
        { "you": "Put on the song from our first evening.",
          "shy": "I already had it ready. I've had it ready for days.",
          "bold": "Only if you dance to it as badly as you did then." },
        { "you": "Dance with me. Right here, by the bed.",
          "shy": "I only know one step. It's more of a sway.",
          "bold": "I lead till the chorus. After that, it's anyone's game." },
        { "you": "This song makes me think of you.",
          "shy": "Really? I'm going to listen to it on repeat till it wears out.",
          "bold": "It's got a big build-up and a great finish. I'm honored." }
      ],
      "tease": [
        { "you": "Your playlist is called 'Casual Evening'. Really?",
          "shy": "I made it on Wednesday. It took three hours to sound casual.",
          "bold": "The next one's called 'Told You So'. Stick around for it." },
        { "you": "Is this a love song or an advert for car insurance?",
          "shy": "It's an advert! I don't pay for the app! I'm so sorry!",
          "bold": "Both. I'm romantic and fully covered." },
        { "you": "If you start singing, I'm leaving. Probably.",
          "shy": "I'll just mouth the words, then. Very softly.",
          "bold": "You said 'probably'. I'm starting with the high bit." }
      ],
      "honest": [
        { "you": "Can we leave it quiet? I like hearing you breathe.",
          "shy": "Now I've forgotten how to do it normally. But yes, let's.",
          "bold": "Music off. You'll hear me say your name instead." },
        { "you": "I picked slow songs because I've been hoping for this.",
          "shy": "I noticed after the fourth one. I was hoping you were hoping.",
          "bold": "I like someone who plans. Turn the next one up." },
        { "you": "I can't dance, but I'd like to hold you to music.",
          "shy": "That's all dancing is, isn't it? I hope so, or I can't either.",
          "bold": "Hold tight, then. I'll do the fancy bits for both of us." }
      ],
      "bold": [
        { "you": "Turn it up. The neighbors don't need to hear you giggle.",
          "shy": "I don't giggle! Well. I'll turn it up just in case.",
          "bold": "Let them hear. They could use some cheering up." },
        { "you": "This beat is good. Come and stand closer to it.",
          "shy": "The speaker's over there, though. Oh. You mean you.",
          "bold": "I can feel it from here. Let me show you where it goes." },
        { "you": "By the last song, I plan to have kissed you nine times.",
          "shy": "There are only seven songs. You'll need to start now.",
          "bold": "Nine? I put it on shuffle and repeat. Think bigger." }
      ]
    },

    "comfort": {
      "sweet": [
        { "you": "Are you comfortable? Really comfortable?",
          "shy": "I am. It's lovely to be asked, you know.",
          "bold": "Completely. Now tell me, are you?" },
        { "you": "Say stop and we'll have cocoa instead. No sulking.",
          "shy": "Thank you. I don't want to stop. I might want cocoa later.",
          "bold": "Same goes for you. But I'm hoping the cocoa stays in the tin." },
        { "you": "Here, take the soft pillow. You deserve it.",
          "shy": "We could share it. If we put our heads very close.",
          "bold": "I'd rather have your shoulder. Keep the pillow as backup." }
      ],
      "tease": [
        { "you": "Your hands are like ice. Did you hold the fridge?",
          "shy": "I was choosing a snack for a very long time. I was stalling.",
          "bold": "Warm them up, then. That's what you get for noticing." },
        { "you": "You've got all the blanket. All of it. Look.",
          "shy": "I didn't notice! Here. Take half. Take more than half.",
          "bold": "There's a toll for blanket. One kiss per corner." },
        { "you": "If you get any cosier, I'll need to water you.",
          "shy": "I'm happy being a houseplant if this is the window.",
          "bold": "Twice a week, and tell me I'm pretty. I thrive on it." }
      ],
      "honest": [
        { "you": "I only want this if you want it too.",
          "shy": "I do want it. I've just never been good at saying it loudly.",
          "bold": "I want it. I'll put it in writing if you find me a pen." },
        { "you": "Tell me if anything doesn't feel right, okay?",
          "shy": "I will. I promise. So far it all feels right.",
          "bold": "I'll tell you. I'll also tell you what feels great. Often." },
        { "you": "I feel safe with you. I wanted to say it out loud.",
          "shy": "I'm going to need a second. That's a very big nice thing.",
          "bold": "You are safe with me. Your half of the chocolate isn't." }
      ],
      "bold": [
        { "you": "You look tense. I give excellent shoulder rubs.",
          "shy": "Just there. Oh. I think you've found the whole of last year.",
          "bold": "Then get to work. I'm generous with applause." },
        { "you": "Yes or no: may I kiss you until you forget the time?",
          "shy": "Yes. I wasn't wearing a watch, I hoped you'd ask.",
          "bold": "Yes. What time? See, you're already doing well." },
        { "you": "Tell me what you like. I take instructions well.",
          "shy": "I like it when you play with my hair. There, I said it.",
          "bold": "How refreshing. Start with a kiss and wait for further orders." }
      ]
    },

    "joke": {
      "sweet": [
        { "you": "I'd tell you a joke, but I'd rather see you smile slowly.",
          "shy": "It's happening. I can't stop it. Look away. No, don't.",
          "bold": "You get the slow one, but it leads to things." },
        { "you": "You're so sweet, my dentist told me to stay away.",
          "shy": "That's terrible. Please say another one.",
          "bold": "Tell your dentist it's far too late. I'm in every tooth." },
        { "you": "Is it hot in here, or are we just very happy?",
          "shy": "Very happy. And I left the oven on. But mostly happy.",
          "bold": "It's me. It's always me. Open a window and come back." }
      ],
      "tease": [
        { "you": "Knock knock. It's me. I've come for my half of the bed.",
          "shy": "I'd kept it warm. I wasn't sure if that was strange.",
          "bold": "There is no half. There's my bed, and there's being very nice to me." },
        { "you": "You snore like a tiny tractor.",
          "shy": "I do not! Do I? Oh no. How tiny?",
          "bold": "That's a high-performance engine, thank you very much." },
        { "you": "I've seen better pillow talk from actual pillows.",
          "shy": "I'm sorry. I got lost in how nice your face is.",
          "bold": "The pillows don't get kissed for it, though. Your move." }
      ],
      "honest": [
        { "you": "I joke when I'm nervous. I've been hilarious tonight.",
          "shy": "I noticed. I laughed at all of them because I was nervous too.",
          "bold": "You've been a full comedy festival. You can relax, I bought a ticket." },
        { "you": "I had a really good joke. I forgot it when you came in.",
          "shy": "I forgot why I was carrying a spoon. So we're even.",
          "bold": "I have that effect. Take your time, I'll just stand here glowing." },
        { "you": "Nobody else laughs at my puns. Only you.",
          "shy": "I write my favorites down. Is that embarrassing?",
          "bold": "Somebody has to. It's charity work, but the kissing is good." }
      ],
      "bold": [
        { "you": "What's got two thumbs and wants to kiss you? Me.",
          "shy": "I saw the thumbs. I had a feeling. Yes, please.",
          "bold": "Funny, I've got two thumbs and the same idea." },
        { "you": "Bet I can make you laugh without saying a word.",
          "shy": "That eyebrow! No! That's cheating, stop!",
          "bold": "Bet I can make you stop. One kiss. There. Silence." },
        { "you": "I've got a punchline, but it's better whispered.",
          "shy": "My ear's gone red and you haven't even said it yet.",
          "bold": "Lean in, then. And don't rush the ending." }
      ]
    },

    "secret": {
      "sweet": [
        { "you": "I practised saying your name on the way here.",
          "shy": "How did it sound? Mine shook when I practised yours.",
          "bold": "Rehearsal's over. Let's hear it, with feeling." },
        { "you": "I kept the ticket from our first film.",
          "shy": "So did I. They're from seats F9 and F10.",
          "bold": "I kept your popcorn box. I win, and it smells awful." },
        { "you": "Secretly, this is my favorite place on earth.",
          "shy": "This lumpy mattress? Oh. You mean here, with me.",
          "bold": "I'll put a little plaque up. 'They were very smug here.'" }
      ],
      "tease": [
        { "you": "I know who ate the last truffle. I've got proof.",
          "shy": "I was going to replace it! I cracked under pressure!",
          "bold": "Check my lips for evidence, detective." },
        { "you": "Tell me a secret, or I'll tickle one out of you.",
          "shy": "All right! I wrote you a poem! It rhymes 'you' with 'shoe'!",
          "bold": "I've never lost a tickle fight. That's the secret. Run." },
        { "you": "I read your diary. Fine, I read your shopping list.",
          "shy": "Did you see where I wrote your name next to the plums?",
          "bold": "Then you know I underlined 'wine for two' twice." }
      ],
      "honest": [
        { "you": "I almost cancelled tonight. I was scared I'd like you too much.",
          "shy": "I sat in the car for ten minutes for exactly that reason.",
          "bold": "And do you? Good. Best risk you've taken all year." },
        { "you": "I've never told anyone, but I hate sleeping alone.",
          "shy": "Me too. I put the radio on so there's a voice.",
          "bold": "Problem solved. I take up a lot of room and I'm staying." },
        { "you": "I wear a lucky ring on days I see you.",
          "shy": "That one? I thought it was just pretty. Now I'm all wobbly.",
          "bold": "Keep it on. It clearly works, look where you've ended up." }
      ],
      "bold": [
        { "you": "Secret: I left my scarf here last time on purpose.",
          "shy": "I slept with it on my pillow. That's my secret back.",
          "bold": "I know. I hid it so you'd have to come back twice." },
        { "you": "I've imagined kissing you in every room of this place.",
          "shy": "Every room? Even the one with the boiler?",
          "bold": "Let's be systematic. We'll start here and end in the pantry." },
        { "you": "I told a stranger on the train I was going to see you.",
          "shy": "What did they say? Did they say I sounded nice?",
          "bold": "I hope they wished you luck. You're going to need it." }
      ]
    },

    "future": {
      "sweet": [
        { "you": "Where shall we be in ten years?",
          "shy": "Somewhere with a porch. You're in all my porches.",
          "bold": "In a bigger bed, having this same conversation." },
        { "you": "I want to be old and grumpy next to you.",
          "shy": "I'll knit you something ugly, and you'll have to wear it.",
          "bold": "I'll be old and gorgeous. You can do the grumpy." },
        { "you": "Let's plan a holiday. Just us, somewhere warm.",
          "shy": "I've got a folder of places. I never had anyone to show it to.",
          "bold": "Pack light. I intend to keep you off the sightseeing." }
      ],
      "tease": [
        { "you": "In our house, I get the remote. That's not up for debate.",
          "shy": "You can have it. You said 'our house'. You can have anything.",
          "bold": "Keep the remote. I'll have the batteries in my pocket." },
        { "you": "When we're rich, you're getting a wardrobe of your own.",
          "shy": "I've only got four jumpers. They'd be so lonely.",
          "bold": "And you're getting a butler, to pick up your wet towels." },
        { "you": "We'd fight about paint colors for a year.",
          "shy": "I'd let you win. Unless it's beige. I'd be brave about beige.",
          "bold": "Six months. Then I'd kiss you mid-argument and paint it green." }
      ],
      "honest": [
        { "you": "I don't know what's next. I'd like you to be in it.",
          "shy": "I was too afraid to say that first. Yes. Me too.",
          "bold": "Put me down for all of it. I'm free from now on." },
        { "you": "Big plans scare me. Tomorrow with you doesn't.",
          "shy": "Then let's just do tomorrow. And then ask again.",
          "bold": "Tomorrow it is. I'll keep turning up until it's a lifetime." },
        { "you": "Do you ever think about living together?",
          "shy": "I've measured where your desk would go. Is that too much?",
          "bold": "You already have a mug here. You moved in and didn't notice." }
      ],
      "bold": [
        { "you": "One day I'll ask you a very big question.",
          "shy": "I think I know the answer. I'm saying nothing. I'm beaming.",
          "bold": "Don't take too long, or I'll get there first with a better ring." },
        { "you": "Next weekend you're mine. Bring a coat and no questions.",
          "shy": "Not even one? Is there a boat? I'll stop. I'll bring a coat.",
          "bold": "I bring a coat, a map and a counter-offer. Two weekends." },
        { "you": "Let's do this again. And then forever.",
          "shy": "Forever sounds nice. Can there be naps in it?",
          "bold": "Deal. I charge extra for leap years." }
      ]
    },

    "howwas": {
      "sweet": [
        { "you": "That was lovely. You are lovely.",
          "shy": "I'm going to hide under here until my face calms down.",
          "bold": "I know, and I am. But do go on." },
        { "you": "I don't want to move. Ever. Is that all right?",
          "shy": "Please don't. You're holding down all my happiness.",
          "bold": "We'll have the post redirected to this bed." },
        { "you": "I felt so close to you just now.",
          "shy": "I felt it too. I didn't know it could be so gentle.",
          "bold": "Stay right there. I'm not done being close yet." }
      ],
      "tease": [
        { "you": "Did you call me 'boss' at one point?",
          "shy": "I said 'gosh'! I definitely said 'gosh'!",
          "bold": "I did, and don't let it go to your head. It was a moment." },
        { "you": "Points off for getting tangled in the curtain.",
          "shy": "It came out of nowhere! I thought it was you!",
          "bold": "That was choreography. The judges loved it." },
        { "you": "You looked very pleased with yourself.",
          "shy": "I was pleased with you. It just came out on my face.",
          "bold": "I still am. I'm thinking of having a badge made." }
      ],
      "honest": [
        { "you": "Was that all right for you? I'd really like to know.",
          "shy": "It was more than all right. I'm just slow with words.",
          "bold": "It was wonderful. And I love that you asked." },
        { "you": "I was nervous, but you made it easy.",
          "shy": "You kept smiling at me. That's what made it easy for me.",
          "bold": "That's teamwork. We should get matching jackets." },
        { "you": "I laughed more than I expected to. I liked that.",
          "shy": "I'm so glad. I was afraid I'd spoiled it when I sneezed.",
          "bold": "If nobody laughs, you're doing it too seriously. We passed." }
      ],
      "bold": [
        { "you": "Give me five minutes, a sandwich, and ask me again.",
          "shy": "I'll make the sandwich. I'll, um, make it quickly.",
          "bold": "You've got four, and I'm putting pickles in it." },
        { "you": "I think we woke the street.",
          "shy": "Oh no. I have to buy bread on this street.",
          "bold": "They'll send flowers. Or a petition. I'll frame either." },
        { "you": "Admit it. You've thought about this for weeks.",
          "shy": "Months. Please don't make me say the number.",
          "bold": "I put it in my diary. In pen. Tonight I ticked it off." }
      ]
    },

    "iloveyou": {
      "sweet": [
        { "you": "I love you. I think I have for a while.",
          "shy": "I love you too. I've been saying it to your voicemail in my head.",
          "bold": "Took you long enough. I love you right back." },
        { "you": "I love you more than sleep, and I love sleep.",
          "shy": "That's the most serious thing you've ever said to me. Me too.",
          "bold": "I love you more than being right. Think about that." },
        { "you": "I love every odd little thing about you.",
          "shy": "Even that I alphabetise the soup? I love you so much.",
          "bold": "There are hundreds. I love that you'll have to stay to see them all." }
      ],
      "tease": [
        { "you": "I love you, even though you put ketchup on everything.",
          "shy": "I'd give up ketchup for you. Please don't ask me to.",
          "bold": "You love me because of the ketchup. It's called flavour. I love you too." },
        { "you": "I love you. Don't get smug about it.",
          "shy": "I'm not smug, I'm crying a bit. I love you too.",
          "bold": "Too late. I've been smug since the word 'I'. Love you." },
        { "you": "Guess who I love. Clue: they're hogging the blanket.",
          "shy": "Is it me? It's me. I love the person who's freezing.",
          "bold": "Sounds like someone brilliant. Tell them they're loved back." }
      ],
      "honest": [
        { "you": "I love you. I'm scared to say it, but it's true.",
          "shy": "Don't be scared. I've been holding mine in as well. I love you.",
          "bold": "Come here. You never have to be scared of that with me. I love you." },
        { "you": "I haven't said this in years. I love you.",
          "shy": "Then I'll look after it carefully. I love you.",
          "bold": "It still works beautifully. Say it again. I love you as well." },
        { "you": "I don't need an answer. I just love you.",
          "shy": "You're getting one anyway, it's just stuck. It's yes. I love you.",
          "bold": "You're having an answer. I love you. Now act surprised." }
      ],
      "bold": [
        { "you": "I'm in love with you, {them}. Do something about it.",
          "shy": "I don't know what to do! Is kissing you right? I love you!",
          "bold": "With pleasure. Shoes off, phone off, I'm in love with you too." },
        { "you": "I love you, and I'll shout it from that balcony.",
          "shy": "Please whisper it. Just to me. Then I'll whisper mine.",
          "bold": "Go on, I'll hold your drink. And then I'm shouting mine louder." },
        { "you": "You love me. I can see it on your face.",
          "shy": "Is it that obvious? I thought I was hiding it so well.",
          "bold": "Of course I do. I've stopped wearing any other face." }
      ]
    },

    "morning": {
      "sweet": [
        { "you": "Good morning. You're even better in daylight.",
          "shy": "My hair's standing up, isn't it? You're very kind.",
          "bold": "I'm good in fog as well. Stay and see all the weather." },
        { "you": "I made you tea. Two sugars, like you said.",
          "shy": "You remembered. I only mentioned it once, in a parking lot.",
          "bold": "Tea in bed? Careful, I'll expect this for forty years." },
        { "you": "Five more minutes. You're too warm to leave.",
          "shy": "I turned the alarm off already. I hope that's all right.",
          "bold": "Make it fifty. I've told Monday to start without us." }
      ],
      "tease": [
        { "you": "You drooled on my shoulder. I'm honored.",
          "shy": "Oh no. I'll wash the shirt. I'll wash everything you own.",
          "bold": "I was marking my territory. It's quite official." },
        { "you": "Your hair is doing something illegal.",
          "shy": "Don't look at it directly. It gets worse with attention.",
          "bold": "That's your handiwork. Sign it and hang it in a gallery." },
        { "you": "You sang in your sleep. It was a jingle for a carpet shop.",
          "shy": "Was it at least in tune? No, don't tell me.",
          "bold": "Half price till Sunday! You're lucky I take requests." }
      ],
      "honest": [
        { "you": "I was afraid you'd be gone when I woke up.",
          "shy": "I was afraid you'd want me to be. I'm so glad I stayed.",
          "bold": "Gone? You've got a waffle iron. I'm not going anywhere." },
        { "you": "I slept better than I have in months.",
          "shy": "So did I. I didn't even do my worrying hour.",
          "bold": "I'll prescribe myself nightly. Take with breakfast." },
        { "you": "I'm not a morning person. Bear with me.",
          "shy": "That's fine. I'll sit here quietly and pass you things.",
          "bold": "I'll do the talking. You just nod and look rumpled." }
      ],
      "bold": [
        { "you": "Call in late. I haven't finished saying good morning.",
          "shy": "I've never called in late before. My voice will give it away!",
          "bold": "I already did. I said I was held up. Now hold me up." },
        { "you": "You look good in my shirt. Keep it.",
          "shy": "Can I really? I was going to ask, but then I just sniffed it.",
          "bold": "I was never giving it back. I look better in it than you." },
        { "you": "Breakfast, or back under the blanket?",
          "shy": "Could we have toast under the blanket? I don't mind the crumbs.",
          "bold": "Blanket. The eggs have been patient, they'll understand." }
      ]
    },

    "talk": {
      "sweet": [
        { "you": "I'd like to call you mine, if you'd like it too.",
          "shy": "I'd like that. Could you say it again, a bit slower?",
          "bold": "Yours. And you're mine. I'll have it engraved on something." },
        { "you": "Whatever this is, it makes me happy.",
          "shy": "It makes me hum at the bus stop. I never hum.",
          "bold": "Then let's not fix it. Let's just have a lot more of it." },
        { "you": "Can I take you out properly? Tablecloths and everything?",
          "shy": "Tablecloths? I'll need to buy a shirt without soup on it.",
          "bold": "Yes, and I'm ordering two desserts and all of your attention." }
      ],
      "tease": [
        { "you": "So, are we a thing, or do I return the spare key?",
          "shy": "Keep the key! I mean, yes. A thing. Please keep it.",
          "bold": "We're a thing. That key's got your name on it, literally. I had it cut." },
        { "you": "I told my whole choir about you. So it's legally binding.",
          "shy": "What did you tell them? Did they sound pleased?",
          "bold": "Good. When do I meet them? I'll bring gin. Altos love me." },
        { "you": "Am I your partner or just your emergency spider catcher?",
          "shy": "Partner. But there is one behind the curtain. Sorry.",
          "bold": "Both. It's a senior role with excellent benefits." }
      ],
      "honest": [
        { "you": "I don't want to see anyone else. How do you feel?",
          "shy": "The same. I've felt the same for longer than I let on.",
          "bold": "I cancelled everyone else weeks ago. Glad you caught up." },
        { "you": "I need to take this slowly. Is that okay with you?",
          "shy": "It's a relief, honestly. Slow means we get to keep it.",
          "bold": "Take your time. I know what I want, and it'll still be you." },
        { "you": "I'm not sure what I want yet. I didn't want to pretend.",
          "shy": "Thank you for telling me. It stings a little, but I trust you more.",
          "bold": "Fair enough. Work it out, and I'll be over here being tempting." }
      ],
      "bold": [
        { "you": "Let's stop calling it nothing. Be with me.",
          "shy": "Yes. I was so tired of calling it nothing.",
          "bold": "I never called it nothing. I called it 'about time'. Yes." },
        { "you": "Tell everyone. I want to hold your hand in the street.",
          "shy": "In the street? In front of the bakery? All right. Yes!",
          "bold": "I'll do better. I'll kiss you at the crossing until they honk." },
        { "you": "You, me, no more guessing. Deal?",
          "shy": "Deal. Do we shake hands? Oh, a kiss. That's better.",
          "bold": "Deal, sealed and filed. You can't return me without a receipt." }
      ]
    }
  }
};
