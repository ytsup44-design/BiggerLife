# School phase: design

Status: waiting for the owner's approval. Date: 2026-12-27.

## Intent
School should feel like years you lived. Today it is a set of lists you tap through before 18. The owner's words: "Add choices, don't just add writing."

**Main rule: every moment is a decision or a small game.** A scene may show at most two lines before the player acts. Every choice changes something you can see (a mark, a person, a group, your energy, your record) and at least one in three comes back later. No choice is only flavor.

## Goals
- Walk into your own school, choose where to spend ten free moments a year, and never have time for everything.
- Classmates and teachers are lasting people: friend, rival, bully, crush, mentor.
- Clubs and teams are played, not joined.
- School choices follow you into work, love and friendships.

## Non-goals
- University (phase E). Sports beyond soccer, basketball, American football, baseball, swimming and track.
- Day-by-day timetable. Online play.

## Anti-goals (failure even if it works)
- Long texts, repeated dialogue, choices without results.
- A year of school taking more than about four minutes, or being forced on someone who only wants to age up.
- Romance under 18 beyond innocent crushes: notes, blushing, asking someone to the dance, a dance, holding hands. No kissing scenes added here, no Make Love, no adults with pupils, ever.

## Constraints
- Upright phone first, plain JavaScript, new files under scripts/bl, old saves keep working, English only.
- Keep the game's own school data (state.school: name, type, level, grades, popularity, faculty, classmates, club) and subject marks (academics.js). New data is optional and starts with bl.
- Reuse: cinema.js scenes and mini-games, closeup.js, clothes (school setting), bonds memory, messages.
- scripts/tools already has text-only club leadership and an eight-game league (school-life.js, school-leagues.js, school-plus.js). Their progress (state.clubsPlus, state.leagues) moves into the new clubs and season; their old pages go away.
- The 1800s get a one-room schoolhouse with fewer rooms and no modern things.
- Tests cover each part; the full test run happens once, at the end of the phase.

## Approaches considered
1. **School as a place with a few moments a year. Chosen by the owner.** Choices compete, and it is quick.
2. Story scenes only: fast to play, but little control.
3. Every school day: most detail, but twelve years would get slow.

## Your school
Opens from the Work tab, which already says School. A drawn building with rooms to tap and the free moments left this year (ten at every age; the owner found three and five too few, 27 December).

| Room | What you choose |
|---|---|
| Classroom | A lesson game, group project, pass a note, sleep, cheat |
| Cafeteria | Whose table you sit at, food fight, trade lunch |
| Hallway | Talk, lockers, rumors, stand up to someone, dance posters |
| Gym, field, locker room | Practice, tryouts, matches, team talks |
| Library | Study alone, study group, tutor someone |
| Art, music and science rooms | Club activities, projects |
| Principal and nurse | Get called in, tell the truth or lie, skip class, get help |
| Secret spot | Found by exploring or shown by a friend: hide, talk, plan pranks |

Each room shows who is there now, so where you go decides who you meet.

**By age**
- Elementary: playground games (tag, hide and seek, marbles), show and tell, best friend, birthday parties.
- Middle: new school, groups form, first crush, the bully.
- High school: exams, teams, dances, part-time job, plans for life after.

## Lessons, exams and teachers
- One short game per subject, 20 to 40 seconds: Math race, Science mixing, English word building, History put in order, Arts draw or copy a rhythm, PE timing.
- Harder with age; better with past marks. A skip gives a fair average result.
- Exams once a year: choose two of study, tutor, study group, sleep, cheat. Then a five-question quiz on real general knowledge for that age. Preparation removes wrong answers and adds time.
- Cheating: note, copy, or stolen paper. Chance of being caught depends on the teacher and on who you trust. Caught: fail, detention, or blame someone else.
- Report card: parents react by their character. You explain, promise, hide it or change a mark.
- Teachers have one character each: strict, funny, tired, inspiring, unfair. One may become a mentor and open a path (a contest, a scholarship, a first job). One dislikes you, and that can be repaired or made worse.

## People and groups
- Four groups: Popular and athletes, Smart kids and gamers, Artists (music and theater), Rebels and outsiders. Every classmate belongs to one or to none.
- Join through a test that is a choice, not a roll: a dare, a favor, a contest, keeping or betraying a secret.
- Switching costs friends in the old group. You can start your own (name, rule, first members) or bring two rival groups together over several years.
- The bully is one lasting classmate with a reason (home, fear, jealousy). Answers: joke, talk, ignore, stand up, get friends, tell a teacher. Learning the reason opens another way. They can become a friend, or return at work later.
- You can bully too: popularity now, lost trust, trouble with the school, and people who remember it as adults.
- Crushes: notes, nervous talks, asking to the dance, two friends who like the same person. They are ordinary classmates you can meet again as adults.

## Trouble
Skipping class, detention (its own small scene with its own people), pranks and food fights, fights, suspension, expulsion. A school record holds what stuck. Expulsion means a new school and a new start.

## Clubs
- A club is a yearly activity you play: debate (choose arguments against theirs), drama (learn a part, perform), band (rhythm), robotics and science (build from parts), newspaper (choose the story, risk the truth), art, chess-like puzzles, outdoors. Every existing club maps to one of these games.
- Rise by doing: member, helper, captain or president. Leading brings decisions: money, a member who does not show up, a rival club.
- One contest a year against another school. Start your own club with a purpose and three members.

## Sports and the league
- Soccer, basketball, American football, baseball first; then swimming and track.
- Tryouts are played. Pick a position; it decides your moments in a match.
- A season is eight games, then playoffs. Table, schedule, your statistics, awards, trophies, one rival school with history.
- A match is three to five key moments of a few seconds (aim, time the shot, choose the pass, read the pitch), about a minute. It can be simulated; both use the same record.
- Training uses a free moment and raises a skill. A third training in one year makes you tired: worse timing and a chance of injury, shown before you choose. Captain vote, coach with a character, one locker room problem a season.
- Scouts from high school on: scholarships and a start in the game's sport careers.

## Real school names
- About 20 countries, looked up from public lists when we build this part, at least ten schools per level where possible. My choice: United Arab Emirates, United Kingdom, United States, Canada, Australia, India, Pakistan, Philippines, Egypt, Saudi Arabia, France, Germany, Spain, Italy, Brazil, Mexico, Japan, South Korea, Nigeria, South Africa. All other countries keep the game's own names.
- Names only: no logos, and every teacher and pupil is invented.
- Because bad things can happen in stories, a school named in a scandal (expulsion, unfair teacher) is called "my school" in the text.

## Outside school
Birthday parties and sleepovers, the walk or bus home, part-time job and pocket money (from the game's age rules), group chat in Messages. Parents set rules, check homework, ground you and come to parent-teacher evening.

## School types
Public, private (fee), boarding (friends all week, family on visits), sports school, arts school. You or your parents ask to change; sports and arts need a tryout. Each changes rooms, people and chances.

## Big moments (played)
School dance or prom (outfit from the Closet, who you go with, the dance game), talent show and school play, sports day and the final, graduation (speech built from choices, yearbook with your real moments, hats).

## Later life
- Skills from school (speaking, teamwork, craft, computers, performing, leading) help in job interviews and at work.
- Old friends offer jobs, favors and introductions. Reputation comes back with people who knew you.
- Reunions at 28, 38 and 58 with the same people and how their lives went.

## Building order: each part is pushed so it can be played
1. The school building, rooms, free moments, lesson games, exams, teachers, report card, trouble.
2. Groups, bully, crushes, outside school, parents.
3. Clubs, contests, big moments, school types.
4. Sports, league, real school names.
5. Later life: skills, old friends, reunions. Then the full test run and fixes.

## My calls, for the owner to check
- A game can always be skipped for an average result.
- Real quiz questions in exams.
- Real schools are never named in a scandal.
- The 20 countries above.
- Boarding school hides the family from daily life except visits and messages.

## Left to the builder
Exact numbers, names of rooms and clubs, art details, which old school buttons move into which room. Every existing school action must stay reachable.
