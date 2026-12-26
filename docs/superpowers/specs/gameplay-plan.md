# BiggerLife: Gameplay Build Plan

Build BiggerLife around a simple idea: **the life you’ve already lived should change what happens next**. Studying a subject should open opportunities. Showing up for a friend should change how they react when you need help. Buying a house should give you a place to live and a bill to pay. Starting in 1850 instead of 2000 should change your choices, not just the date beside them.

This plan leaves out the interface, artwork, camera work, and animations. It covers the systems underneath them: game rules, NPC behavior, progression, events, replayability, and save compatibility. It’s a proposed build order, not a claim that these features are already working on `main`.

## The build order at a glance

| Order | Phase | What it unlocks |
|---|---|---|
| 0 | Engine integration and save compatibility | A reliable way to add features without breaking existing actions or saves |
| 1 | Time, life stages, and shared rules | One clock, clear action limits, and predictable yearly updates |
| 2 | Eras and world rules | Different opportunities, costs, and constraints across time and place |
| 3 | NPCs, relationships, and family | People who remember you and make decisions of their own |
| 4 | Childhood, school, and university | Subject marks, friendships, clubs, sports, and meaningful paths out of school |
| 5 | Careers, skills, and reputation | Progression that follows what you learned, did, and became known for |
| 6 | Money, stores, and assets | Purchases that matter after you buy them |
| 7 | Home, health, and everyday life | A reason to balance work, family, money, and free time |
| 8 | Activities and minigames | Things to actually play, with a simulation option |
| 9 | World events, long stories, and legacy | Lives that diverge and decisions that carry into the next generation |
| 10 | Balancing, content expansion, and release checks | A game that works across long lives, not just individual feature demos |

***

## Phase 0 — Make the existing game dependable before adding more

The first job is to find out which parts of BiggerLife are actually running. Earlier School and Relationships work passed some isolated checks, but that doesn’t prove the normal game can reach it. This phase is about **gameplay integration**, not redesigning the menus.

### Build in this order

1. **Map the existing action paths.** Trace where the game actually handles studying, complimenting someone, playing a match, buying an item, and aging up. For each, record what state it reads, what it changes, what can block it, and when it saves. The goal is to extend the real action instead of creating a second version that only works inside an add-on.
2. **Verify the add-ons one at a time.** Distinguish between “script downloaded,” “script initialized,” and “action successfully changed the game.” Start with one School action and one relationship action through the normal game path. Then reload and check that the changes persisted. Don’t build around manual version bumps or repeated cache clearing.
3. **Preserve IDs and save fields.** Keep the existing IDs and save format. Add optional, versioned data only where necessary. An old save that never tracked individual subjects should still keep its overall grade; initialize subject records without inventing a detailed academic history.
4. **Create reusable test saves.** Keep fixtures for a child in school, a teen athlete, a working adult with a partner, a household with children and debt, an older character, and at least one early-era life. Include a large family and an older save missing newer fields.
5. **Test accidental double execution.** A double tap, reload, or repeated yearly callback must not award two salaries, charge twice for a purchase, count the same match twice, or process two years of pregnancy or school progression at once.

**Done when:** An existing save loads, a normal school action and a normal relationship action each change the correct game state once, and both changes survive reload. A failed add-on must not make the original game unplayable.

## Phase 1 — Establish the rules every system shares

Before adding more stats, make time, availability, and consequences consistent. Otherwise, each feature invents its own cooldowns, requirements, and yearly updates.

### Time and action costs

Keep the existing age-up loop. Start with **yearly commitments and limited opportunities**, not a second daily calendar. A club leadership role, a demanding job, and an intensive course can compete for your time without making you manage breakfast on Tuesday.

Use different limits for different actions:

- Ordinary conversation remains available, but repeating the same compliment shouldn’t raise a relationship forever.
- Activities with a real cost—tuition, a gift, travel, an asset purchase—charge through the existing balance and save logic.
- Big commitments—taking a second job, captaining a team, caring for a relative—can affect which opportunities fit that year.
- Major decisions with pending outcomes should resolve once. You shouldn’t be able to apply for the same promotion repeatedly while it’s under review.

### A predictable annual update

Decide the order in which the game updates world conditions, income and expenses, school and career progress, NPC life changes, and events. Test the order where it matters. For example, a student’s final marks should be recorded **before** graduation removes them from their current school; a sold house should not charge the former owner another year of maintenance.

Keep the player’s existing headline stats. Add narrower measures only when they drive distinct outcomes. **Reliability** could affect promotions, captaincy, and whether someone trusts you with a responsibility. It shouldn’t just be another happiness bar.

**Done when:** One age-up resolves each subsystem once, and the same setup produces understandable consequences across school, work, family, and money.

## Phase 2 — Build eras that change the rules

Build a shared era system that schools, jobs, stores, and events can ask for answers. Don’t hard-code “modern or historical?” separately into every action. Use the character’s year and, where the game supports it, location. Treat the examples below as gameplay directions, not as rules that apply everywhere in the same year.

| Era | What should play differently |
|---|---|
| 1800s | More paths through apprenticeships, family trades, and local work; fewer ways to maintain distant ties; different education and travel opportunities |
| Early to mid-1900s | Changing access to schooling and training, industrial or clerical career paths, and major world disruptions that can affect a household unevenly |
| Late 1900s | More varied education and career paths, new forms of entertainment and communication, and changing housing or transport options |
| 2000s onward | Digital friendships, online learning, platform jobs, remote opportunities, and different ways for reputation to spread |
| Future eras | Clearly fictional developments with real tradeoffs—for example, automation opening some careers while shrinking others |

### Rules worth building first

- **Availability:** What careers, services, vehicles, and communication methods can this character access now?
- **Costs and wages:** Which prices and incomes change together? Use the game’s existing money conventions rather than adding a second currency model.
- **Transitions:** What happens when the world changes while you own something or work in an occupation? An existing vehicle doesn’t vanish because it’s no longer sold. A declining occupation might offer retraining, a pay cut, or a move instead of abruptly deleting the job.
- **Regional exceptions:** Let the location override a broad era rule where supported. Start with a manageable set of differences rather than claiming detailed coverage everywhere.

**First playable slice:** Take the same young adult in two eras. Give them different options for training, finding work, contacting a friend who moved away, and getting around town. If both lives still play the same, the era system isn’t doing enough yet.

## Phase 3 — Make NPCs, relationships, and families matter

This is where BiggerLife can feel less like a list of stat boosts. A person should remember an important promise, have commitments that don’t involve the player, and occasionally want something different from what the player wants.

### Start with a small NPC model

- **Traits** are relatively stable: outgoing, guarded, ambitious, patient, playful, private.
- **Mood** is temporary: stressed about exams, pleased after a promotion, upset after an argument.
- **Memories** record meaningful events: helped me move, missed my graduation, broke a promise, supported me during a difficult year.
- **Circumstances** give choices context: work schedule, distance, money, family obligations, and existing relationships.

Don’t store every small talk action forever. Keep a limited set of memories with an age, importance, and decay rule. A forgotten joke and a missed wedding should not carry equal weight.

### Build a shared outcome system for social actions

Check whether the action is appropriate and available. Then weigh the NPC’s circumstances, traits, history, and relationship with the player. Return an outcome such as **accepted, declined, postponed, or unavailable**. The calling feature uses that result instead of guessing success from a stat change.

For example, offering to visit a friend could lead to three different outcomes:

- They accept because they’re free and you’ve stayed in touch.
- They suggest another time because they’re studying for an exam. The relationship doesn’t drop.
- They decline because you broke a recent promise. Apologizing and following through later does more than repeatedly inviting them out.

### Expand relationships in layers

1. **Friendship:** Shared interests, favors, invitations, drifting apart, reconciliation, and long-distance contact.
2. **Family:** Different dynamics for parents, siblings, children, and extended family. Add caregiving, mentorship, family disagreements, and showing up for important events. Keep family interactions non-romantic.
3. **Romance:** Friendship and attraction aren’t the same thing. Add flirting, dates, exclusivity, commitment, and breakups as separate choices, with outcomes that respect eligibility and the NPC’s response. The previously planned *Make Love* option stays non-explicit and dialogue-only, for eligible adult partners, and must use the actual game outcome rather than inventing acceptance.
4. **Exes and reconciliation:** An ex is still the same person with a history. Some move on; some remain friends; some don’t want contact. Reconciliation shouldn’t erase why you broke up.
5. **NPC initiative:** Once those rules work, NPCs can reach out, invite you somewhere, turn down requests, change jobs, move, or start relationships on their own. Start with notable NPCs rather than simulating everyone equally.

**Done when:** Two friends respond differently to the same invitation for understandable reasons, a broken promise matters later, and a declined action never produces a success reward.

## Phase 4 — Turn school into an actual life stage

First get the previously planned Academics, clubs, and leagues reachable and functional. Then connect them into a school life where choices compete and progress carries forward.

### Academics

- Add subject marks and yearly snapshots. Preserve the existing overall grade, with a clear rule for how the detailed marks feed into it.
- Let **Study Harder** target a subject. Studying math should improve math preparation, not quietly hand out equal gains in every subject.
- Make assessments depend on preparation, aptitude, and circumstances. A single tough year shouldn’t make recovery impossible.
- Give marks a purpose after graduation: course access, scholarships, apprenticeships, or alternative entry routes. Not every path should reward the same grades.

### Clubs, leadership, and social life

Start clubs with a purpose and a progression: join, contribute, take responsibility, then compete for a leadership role. A debate club can develop speaking and make a future interview easier. A school newspaper can produce writing samples. Leadership should mean making decisions and handling problems, not just collecting a title.

Link classmates to the NPC system. If a teammate defends you during a school event, that should be the same person who can become your friend later—not a disposable character with the same name.

### Sports seasons

Verify the existing eight-game season plan before expanding it. Persist the team, schedule, results, and player role. Make training affect match performance; let excessive commitments produce fatigue instead of rewarding unlimited practice. Let players participate or simulate a match, with both paths writing to the same season record. Add rivalries, captaincy, and finals once scheduling and standings are reliable.

### Graduation and further education

Offer several worthwhile exits: university, apprenticeship, work, a gap year, or trying again after improving qualifications. A student who struggled academically but built practical skills and a good reputation should still have a viable future.

**Done when:** A student can study one subject, finish a sports season, graduate, and see those choices create different opportunities after graduation. All results survive reload.

## Phase 5 — Make work a career, not just a salary

Start with three end-to-end paths that play differently: **a skilled trade, a professional track, and a creative or public-facing track**. Branch them before adding dozens of job titles. A great mechanic, an exhausted office manager, and a struggling performer should face different decisions.

### Career progression

- **Entry:** Use qualifications, practical skills, references, or experience as appropriate to the role. Make alternative routes possible where the world rules allow them.
- **On the job:** Present decisions about training, workload, mistakes, colleagues, overtime, and difficult customers or managers.
- **Promotion:** Consider performance, reliability, available roles, and whether you even want the next job. A strong individual contributor shouldn’t have to become a manager to progress.
- **Setbacks:** Include layoffs, burnout, stalled promotions, and returning after a break. Give the player options: retrain, negotiate, change employers, go part-time, or take a less prestigious but more stable job.
- **Reputation:** Keep it contextual. A dependable employee can be unknown outside their workplace. Someone with public fame can still have a bad reputation with collaborators.

Build self-employment later. A first business should have customers, costs, and cash-flow risk before it gets employees, branches, or an industry simulation.

**Done when:** Two players in the same starting job can plausibly end up in different careers because of their choices—not because one pressed “Work Harder” more times.

## Phase 6 — Connect stores, money, and ownership

Keep money moving through the existing transaction logic. The catalog decides what is available; the purchase handler decides whether the sale succeeds. Don’t give one copy of an asset to the store system and another to the save system.

### Build the economy in layers

1. **Purchases:** Pick a small catalog and verify availability, price, balance deduction, ownership, resale, and persistence. A rejected purchase changes nothing.
2. **Practical assets:** Give housing, transportation, and work tools concrete effects. A cheaper house might make finances easier but lengthen a commute. Better tools might open jobs without guaranteeing more income.
3. **Ongoing costs:** Add maintenance and recurring expenses. Show their impact in the yearly finances so players can tell what they can afford to keep, not just what they can afford to buy.
4. **Debt and recovery:** Add financing where the game can handle it coherently. Track repayment and outstanding balance, and give struggling players recovery paths like downsizing or restructuring expenses. Don’t make one bad purchase an unavoidable end to the entire life.
5. **Inheritance:** Decide which assets, debts, and keepsakes transfer. Integrate with the game’s existing succession rules rather than creating a second inheritance outcome.

A house is a useful first test because it touches almost everything: affordability, location, family needs, expenses, ownership, and succession. Get one category working across two eras before expanding the catalog.

**Done when:** Players can buy, maintain, sell, and potentially pass on an asset without duplicated charges or ownership, and keeping it has an actual gameplay tradeoff.

## Phase 7 — Give everyday life weight without turning it into chores

This phase ties together home, health, and responsibilities. The point isn’t to force players to press *Sleep* every year. It’s to make choices like taking on overtime while raising children come with consequences the player can respond to.

- **Household:** Move out, move in with a partner, share expenses, support relatives, and handle separations. Household changes should update real membership and expenses.
- **Parenting:** Let players give children time, stability, and opportunities without controlling every outcome. Children should have traits and interests of their own.
- **Caregiving:** Support an injured friend, help an aging relative, or arrange help when work conflicts. Make taking on care a meaningful choice rather than a permanent punishment.
- **Health and stress:** Use existing health stats where possible. Add temporary conditions, recovery, and meaningful tradeoffs before considering a large health simulation. A difficult year should create decisions, not just stack penalties.
- **Pets:** Give them needs and milestones appropriate to the pet. Adoption, care, training, companionship, and rehoming should matter without requiring daily maintenance.

**Done when:** Caring for someone changes a year in a meaningful way, the player has more than one viable response, and the game doesn’t drown them in upkeep actions.

## Phase 8 — Add activities worth playing

Minigames should sit on top of the same rules as their simulated alternatives. A strong character should still have an advantage when you simulate; a skilled player should be able to improve an outcome by playing, without turning a minigame into an unlimited source of money or relationship points.

| Activity | Playable version | What should matter |
|---|---|---|
| Sports match | A few tactical or timing decisions at key moments | Training, role, fatigue, team quality, opponent |
| Date or hangout | Choose an activity and respond to the other person’s preferences | Shared interests, budget, mood, previous experiences |
| Exam or qualification | Short challenge built around preparation and choices | Subject knowledge, preparation, pressure |
| Job interview | Pick examples from your own history and answer situational questions | Experience, skills, references, fit |
| Hobby or creative project | Choose a goal, solve a setback, decide when to finish | Practice, materials, ambition, time |
| Family gathering | Decide whom to invite, how to handle tension, and how much to spend | Family history, budget, outstanding conflicts |

For every activity, decide upfront what happens if the player cancels, quits halfway through, reloads, or chooses to simulate. Settle the result only once. Start with sports because it already has a planned season structure. Then build one social activity to test whether the same outcome rules work outside competition.

**Done when:** You can play or simulate an activity, neither path breaks progression, and replaying or reloading it doesn’t duplicate rewards.

## Phase 9 — Build stories that unfold over years

Once the individual systems work, connect them with events that remember prior decisions. Don’t start with hundreds of disconnected pop-ups. Start with a few event chains whose endings depend on what the player actually did.

### Three first event chains

1. **The friend who moved away.** A school friend leaves town. You can stay in touch, drift apart, or promise a visit. What’s practical depends on the era and your budget. Years later, the relationship may lead to a reunion, a job referral, or an awkward encounter. It shouldn’t end identically for everyone.
2. **The family trade.** A relative offers to teach you their work. You can learn it, pursue your own path, or return years later when circumstances change. The family relationship, your skills, and the local economy determine whether taking over is an opportunity or a liability.
3. **The teammate turned rival.** Club or sports choices establish a rivalry. It can become mutual respect, a lasting grudge, or a professional connection. Which way it goes depends on sportsmanship and decisions made long before the payoff.

### World events and legacy

Give world events a reason to reach a character. A downturn might hit an industry, alter a family’s plans, and make retraining valuable. Another household could barely feel it. Track whether an event is pending, resolved, or no longer eligible so it doesn’t repeat by accident.

For the previously discussed celebrity name-change event, **locate the original by its text or event ID before changing it**. Keep it as a separate investigation, not a dependency for the rest of the world-event system.

Legacy should carry forward more than money: important family relationships, milestones, debts where appropriate, and notable keepsakes. Keep the existing succession behavior intact until the transfer rules pass tests on older saves.

**Done when:** A late-life event can refer back to a real earlier choice, and a successor inherits a coherent family history rather than a collection of unrelated flags.

## Phase 10 — Balance whole lives, then expand the content

Test full playthroughs before adding more of everything. A feature can work perfectly on its own and still damage another part of the game twenty years later.

### Test these lives end to end

- A student who excels academically but ignores extracurriculars.
- A student who struggles in school, learns a trade, and builds a stable career.
- An athlete who trains, finishes a season, and eventually leaves competitive sports.
- A player who spends heavily, takes on debt, and recovers without restarting.
- A caregiver balancing work and family responsibilities.
- A life that starts in an early era and crosses a major era transition.
- A long-lived character with a large extended family, exes, assets, and a successor.
- An old save brought into the current build midway through school, a career, or a relationship.

Look for dead ends, dominant strategies, repeatable rewards, contradictory events, missing data, and consequences that arrive without explanation. Then expand the content where there’s already depth: more school events after school progression works, more career tracks after the job system supports different paths, and more world stories after event chains can be trusted to resolve correctly.

## What I’d build first on `main`

The first milestone should be **one connected stretch of life**, not a little bit of every phase:

1. Verify School and Relationships actions on an existing save.
2. Make subject-specific study update the correct mark and persist.
3. Make one friendship action produce a real outcome and one meaningful NPC memory.
4. Run an age-up that preserves both, resolves one school event, and records the year’s progress.
5. Let the student graduate into a training or job opportunity shaped by what they did.
6. Replay that stretch from an old save and from two different eras.

That slice proves the hardest part of the project: the old engine, new gameplay, and existing saves can all work together. Once it’s reliable, every new career, friend, asset, or event can build on something the game already does well.