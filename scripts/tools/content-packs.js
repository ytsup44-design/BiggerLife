/* NaBlooLife Content Packs (content-packs.js)
 *
 * Cargado desde game.html despues de mod-switch.js. No usa mods.js.
 * Each entry in MODS is { id, name, icon, src, desc, deps? }; `deps` load before `src`.
 * The mod files live in mod/content-packs/. Paths are relative to unsorted/ (the <base>). To add a mod, add an entry: game.html needs no change.
 * Choices are saved in localStorage["modloader-enabled"] (mods are on by default).
 */
(() => {
  "use strict";

  if (window.CONTENT_PACKS) return;

  const MODS = [
    {
      id: "black-market",
      name: "Black Market",
      icon: "blackmarket/bm-07-oni-mask.png",
      src: "../mod/content-packs/blackmarket.js?v=1",
      desc: "Activities, Black Market (18+): an Antique Peddler, Arms Dealer, Art Thief and Jewel Fencer sell katanas, watches, chains, crowns, masks and more. Dealers have an attitude (prices, haggling), goods can be fakes until you pay for an appraisal, you can sell to a fence, and the police can raid you.",
    },
    {
      id: "rich-life",
      name: "Rich Life",
      icon: "emoji/1f4b8.png",
      src: "../mod/content-packs/rich-life.js?v=3",
      desc: "What comes with money: family and friends asking for loans (say no and they get angry), paparazzi headlines when you buy a mansion or a supercar, scams and break-ins, police heat, fans and critics, and a yearly tax season with audits if you cheat.",
    },
    {
      id: "chess-career",
      name: "Chess Career",
      icon: "emoji/265f-fe0f.png",
      src: "../mod/content-packs/chess.js?v=7",
      deps: ["../mod/content-packs/chess-engine.js?v=2", "../mod/content-packs/chess-puzzles.js?v=2", "../mod/content-packs/chess-events.js?v=2"],
      desc: "Play chess from childhood to the World Championship: FIDE rating, titles from CM to GM, norms, tournaments, coaches, lessons, puzzles and the Pawnder site. Find it in Occupation, Special Careers.",
    },
    {
      id: "gang-bang",
      name: "Gang Bang",
      icon: "emoji/1f465.png",
      src: "../mod/content-packs/gang.js?v=16",
      desc: "Join a street gang, rise from Prospect to Boss, hustle, fight for turf and keep the police heat down. Find it in Occupation, Special Careers.",
    },
    {
      id: "drift-boy",
      name: "Drift Boy",
      icon: "emoji/1f3c1.png",
      src: "../mod/content-packs/drift.js?v=13",
      deps: ["../mod/content-packs/drift-track.js?v=12"],
      desc: "A new special career: from illegal street runs to the pro league. Tandem battles (you lead, you chase, the judges score Angle, Speed and Line), tuning, a mechanic who may scam you, sponsors, a team and trips to Tokyo, Hakone and Fuji. You can also drive the track yourself in a drift minigame from the Drift Boy menu. Find it in Occupation, Special Careers.",
    },
    {
      id: "jdm-mods",
      name: "JDM Mods",
      icon: "cars/jdm-13.png",
      src: "../mod/content-packs/jdmmods.js?v=2",
      deps: ["../mod/content-packs/jdmmods-data.js?v=1"],
      desc: "A new Shopping store: drift cars (60 JDM models, new and used, a new random selection every year) and 105 performance parts. Parts add rating that Drift Boy counts; a roll cage and a harness make crashes cheaper. Find it in Shopping.",
    },
    {
      id: "femboy",
      name: "Femboy Journey",
      icon: "emoji/1f485.png",
      src: "../mod/content-packs/femboy.js?v=3",
      desc: "Help an adult male friend explore his feminine side: clothes, a new name, coming out, transition, and a few very direct attempts to seduce you. Find it on an adult male friend in Relationships.",
    },
    {
      id: "special-life",
      name: "Special Life: Racer, Judge & Artist",
      icon: "emoji/1f3ce-fe0f.png",
      src: "../mod/content-packs/special-life.js?v=6",
      desc: "Three special careers: illegal street racer with nationwide police heat and an underground exotic-car auction, judge with evidence, sentences, bribes and revenge, and artist with a real drawing canvas whose pieces persist in localStorage.",
    },
    {
      id: "political-career",
      name: "Political Career",
      icon: "emoji/1f3db-fe0f.png",
      src: "../mod/content-packs/politician.js?v=7",
      desc: "Run for office from School Board to President: ranks, powers, campaigns, elections and scandals. Find it in Occupation, Special Careers.",
    },
    {
      id: "astronaut",
      name: "Astronaut Career",
      icon: "emoji/1f680.png",
      src: "../mod/content-packs/astronaut-ui.js?v=2",
      deps: ["../mod/content-packs/astronaut-data.js?v=1", "../mod/content-packs/astronaut.js?v=1"],
      desc: "Full Space Agency astronaut career in Occupation, Special Careers: apply with a university degree, Smarts 60+ and Health 65+, train three times a year in eight drills, fly eleven missions from suborbital hops to Moon and Mars landings with pre-flight and in-flight decisions, earn mission patches, medals, fame and prestige, ask the promotion board for five ranks from Astronaut Cadet to Astronaut General, do public appearances and leave, and retire with a pension after 5 years.",
    },
    {
      id: "nk",
      name: "North Korea Events",
      icon: "emoji/1f575-fe0f.png",
      src: "../mod/content-packs/nk.js?v=1",
      desc: "Country-specific life events for characters born in North Korea: a songbun social class at birth, food rationing, mandatory ideology sessions, the risk of being reported by an informant, and a rare, high-risk chance to attempt leaving the country. Only activates when your country is North Korea.",
    },
    {
      id: "custom-teams",
      name: "Custom Teams",
      icon: "emoji/26bd.png",
      src: "../mod/content-packs/custom-teams.js?v=1",
      deps: ["../mod/content-packs/futbol-data.js?v=1"],
      desc: "Applies your edited and added football clubs (name, reputation, league) on top of the Football Career data before it starts. It only reads clubs saved in localStorage[\"freelife-custom-teams\"]; you create that data in Main Menu, Custom.",
    },
    {
      id: "football-career",
      name: "Football Career",
      icon: "emoji/26bd.png",
      src: "../mod/content-packs/futbol.js?v=37",
      deps: ["../mod/content-packs/futbol-data.js?v=1", "../mod/content-packs/futbol-events.js?v=2", "../mod/content-packs/futbol-events-life.js?v=2", "../mod/content-packs/futbol-squads.js?v=1"],
      desc: "A full BitLife-style football life: high-school team, academy, first team, league/cup/continental/national-team competitions, key match decisions, transfers, loans, contracts and a permanent trophy cabinet. Find it in Occupation, Special Careers. Real 2026/27 squads for the big clubs age and transfer between seasons, elite ratings produce elite numbers, and one season ranking decides the individual awards.",
    },
    {
      id: "auction-house",
      name: "Auction House",
      icon: "emoji/1f528.png",
      src: "../mod/content-packs/auctions.js?v=3",
      desc: "Auctions at the end of Shopping: a new catalogue every year with collectible hypercars, exotic cars, watches and chains. Bid live against named rivals with private limits and memories, jump-bid to scare them off, and pay a 10% buyer's premium when you win.",
    },
    {
      id: "licenses",
      name: "Licenses",
      icon: "cars/ui-license.png",
      src: "../mod/content-packs/licenses.js?v=3",
      desc: "License Office in Activities: car, motorcycle, commercial (CDL), boat, private pilot, helicopter and firearm licenses, each with a written exam and a practical test. They unlock sport bikes, boats, planes, helicopters, legal guns and driver jobs.",
    },
    {
      id: "nba-career",
      name: "NBA Career",
      icon: "bball/ball.png",
      src: "../mod/content-packs/nba.js?v=8",
      deps: ["../mod/content-packs/nba-data.js?v=1"],
      desc: "A full NBA life with all 30 teams, coaches, rosters and logos: high school, college offers, the draft lottery, rookie scale and free-agent contracts, playoffs, awards (All-Star, All-NBA, MVP, DPOY, ROY, Finals MVP), sneaker deals, trades, injuries, 25+ events, retirement and the Hall of Fame. Find it in Occupation, Special Careers, Pro Athlete.",
    },
    {
      id: "nfl-career",
      name: "NFL Career",
      icon: "sports/nfl/leagues/nfl.png",
      src: "../mod/content-packs/nfl.js?v=7",
      deps: ["../mod/content-packs/nfl-data.js?v=1", "../mod/content-packs/nfl-events.js?v=1"],
      desc: "A full NFL life with all 32 teams and logos: pick one of 13 positions (your body decides what fits), high school, college and the portal, the combine, the 7-round draft or undrafted free agency, rookie deals, fifth-year options, extensions, the franchise tag and free agency under the salary cap. The real 17-game schedule formula, a 14-team playoff bracket and the Super Bowl (play the final drive), awards (MVP, OPOY, DPOY, rookies, All-Pro, Pro Bowl), injuries by weeks, the concussion protocol, 40+ events, position drills as training minigames, retirement and a Hall of Fame vote five years later.",
    },
    {
      id: "track-career",
      name: "Track & Field",
      icon: "emoji/1f3c3.png",
      src: "../mod/content-packs/track.js?v=27",
      deps: ["../mod/content-packs/track-data.js?v=4", "../mod/content-packs/track-events.js?v=1", "../mod/content-packs/track-mini.js?v=9"],
      desc: "A track and field life: pick up to three of 20 events (100m to the marathon, hurdles, jumps, throws, decathlon / heptathlon). High school regionals and state, college conference and NCAA, then the pro circuit: Diamond League, National Championships or Olympic Trials, national team selection, World Championships and the Olympic Games. Real marks anchored on the world records, personal bests, national and world records, world rankings, rivals, sponsors, a pro contract, 10 career ranks from High School Athlete to Track & Field Legend, event minigames, retirement and the Hall of Fame.",
    },
    {
      id: "xc-career",
      name: "Cross Country",
      icon: "emoji/1f3c3.png",
      src: "../mod/content-packs/xc.js?v=2",
      desc: "A cross country life: JV and varsity, invitationals (Bob Firman, Woodbridge, Great American XC Festival, Brooks, RunningLane) by invitation, District, Regional, State, NXR and NXN with real team scoring, college recruiting (D-I, D-II, D-III, NAIA, NJCAA, visits, scholarships), conference and NCAA championships, All-American honors, then a pro club, sponsors and the World Cross Country Championships.",
    },
    {
      id: "celebrity-world",
      name: "Celebrity World",
      icon: "emoji/1f31f.png",
      src: "../mod/content-packs/celebrity-world.js?v=3",
      desc: "A living entertainment industry from 1800 to today. More than a hundred simulated celebrities in music, film, fashion, sport, creators, business, comedy, journalism and food: they age, release projects, win awards, date, marry, break up, feud, retire and come back. Paparazzi, photo agencies and press outlets (fictional, with real founding eras) chase them; rumours carry a status that moves between unverified, disputed, substantiated and debunked; controversies bring sponsorships, apologies and slow recovery; social platforms arrive with their era; awards seasons, red carpets, diss tracks, leaks, viral moments, private parties and fanbase wars run on their own. Read the news archive, meet famous people, attend galas, hire a press office (publicist, manager, crisis consultant, lawyer), issue statements, sue over privacy, or go into show business yourself and build fame across regions.",
    },
    {
      id: "combat-sports",
      name: "Combat Sports",
      icon: "emoji/1f94a.png",
      src: "../mod/content-packs/combat-sports.js?v=5",
      deps: ["../mod/content-packs/combat-data.js?v=2"],
      desc: "A fighting life outside boxing and MMA (those stay in the Fighter career): kickboxing, Muay Thai, pro wrestling, amateur wrestling, judo, karate, taekwondo, BJJ, sambo and fencing, in men's and women's divisions with separate rankings and champions. Pick a sport, join a gym (ten kinds, from a local boxing gym to a high-performance center), train nine attributes, hire an NPC manager who negotiates bigger purses for a cut, sign with a promotion, fight cards with rounds and judges (decisions, stoppages, submissions, DQs, no contests), climb rankings, win regional, national and world belts, take sponsors, media and a pay-per-view share, sell your own merchandise line, then retire into coaching, management, promotion ownership, a media career or business. Gyms, promotions and merch earn money every year, NPC fighters live their own careers, families keep the name through generations of fighters, and every sport, promotion, venue and medium only exists from its real start year (1800s bare-knuckle world to 2026 streaming).",
    },
    {
      id: "life-1800s",
      name: "1800s Life",
      icon: "emoji/1f3a9.png",
      src: "../mod/content-packs/life-1800s.js?v=1",
      deps: ["../mod/content-packs/timeline.js?v=1", "../mod/content-packs/history-news-data.js?v=1"],
      desc: "The historical era gets a social background (family trade, upbringing, parents' literacy, land, business or debts you inherit), schooling or child labor and literacy, Society & Leisure (pubs, theatre, fairs, newspapers, libraries, letters, balls), clubs and societies, moving town by coach, rail or steamer, cholera years, panics, railway mania, strikes, the workhouse, and real world news for 1800-1989.",
    },
    {
      id: "career-events-pro",
      name: "Special Career Events",
      icon: "emoji/1f4bc.png",
      src: "../mod/content-packs/career-events-pro.js?v=2",
      deps: ["../mod/content-packs/career-events-pro-data.js?v=1", "../mod/content-packs/career-events-pro-data2.js?v=1"],
      desc: "Yearly events of their own for Law Career, Movie Director, Drift, Racer, Judge, Artist, Politician and Zookeeper: real dilemmas of each job that move your money, mood and the career's reputation.",
    },
    {
      id: "sports-dock",
      name: "Sports in Occupation",
      icon: "emoji/1f3c3.png",
      src: "../mod/content-packs/sports-dock.js?v=1",
      desc: "Your active sports career (NFL, NBA, Track & Field, Footballer) shows up under Special Career in Occupation, even in high school or college before you have a job. Tap it to open the career.",
    },
    {
      id: "commodities",
      name: "Metals & Minerals",
      icon: "mining/gold-bars.png",
      src: "../mod/content-packs/commodities.js?v=2",
      desc: "Assets > Metals & Minerals: buy and sell gold, silver, platinum, palladium, copper, lithium and uranium. Past prices follow real yearly averages; after 2026 they are simulated with a long-run upward drift, news and market shocks, and the same prices feed the old bullion Vault.",
    },
    {
      id: "zookeeper",
      name: "Zookeeper",
      icon: "emoji/1f981.png",
      src: "../mod/content-packs/zoo.js?v=7",
      desc: "A zoo career from volunteer to director: care for named animals, run shows, breed viral babies, and handle escapes, bites, a child in the gorilla enclosure, activists and inspections. Dark side: animal trafficking, a private big-cat collection and budget cuts. Also exotic pets at home, plus your own zoo: Assets, Zoo. Buy every species (with its art), build enclosures, set staff and tickets, breed viral babies. The career is in Occupation, Special Careers.",
    },
    {
      id: "bank-heist",
      name: "Bank Heist",
      icon: "emoji/1f3e6.png",
      src: "../mod/content-packs/bank-heist.js?v=26",
      desc: "Replaces the quick Bank Robbery in Crimes with a playable heist: a bank with a main hall, tellers, vault room, offices, roof and service tunnels. Recruit a crew, bring gear, get past guards and cameras, take hostages, face the police standoff and negotiations, then escape. Not available in old eras.",
    },
    {
      id: "armed-cops",
      name: "Armed Cops",
      icon: "emoji/1f46e.png",
      src: "../mod/content-packs/armed-cops.js?v=1",
      desc: "When the police come to arrest you and you are carrying a gun, you can shoot your way out. It is a real fight: your firepower comes from the gun you carry and the number of officers grows with your notoriety and wanted level. Lose and you are shot, disarmed and charged with the gun; win and you become a fugitive, and the courts get harsher. Notoriety drops when you change how you look or your identity. Also used by Bank Heist.",
    },
    {
      id: "body-genes",
      name: "Body Genes",
      icon: "emoji/1f9ec.png",
      src: "../mod/content-packs/body-genes.js?v=4",
      desc: "Height, weight and wingspan are inherited from the family. Every person gets a stable genetic potential, grows into it year by year, and the adult body helps or hurts you in sports. Adds yearly everyday moments about your body and passes your traits on to your children.",
    },
    {
      id: "local-currency",
      name: "Local Currency",
      icon: "emoji/1f4b8.png",
      src: "../mod/content-packs/currency-fx.js?v=1",
      desc: "Every price, salary and balance is still kept in US dollars, but it is shown in the money of the country you live in at an approximate exchange rate, so a $2 car in the Dominican Republic reads RD$118. Switching it off shows plain dollars again straight away.",
    },
    {
      id: "arms-events",
      name: "Arms Events",
      icon: "emoji/1f52b.png",
      src: "../mod/content-packs/arms-events.js?v=2",
      desc: "A yearly chance of an event about the guns you own (28 events), and when you carry a gun, Armed Robbery, Mugging, Home Invasion and the pistol jewel-robbery events gain a \"Pull your gun\" option. Needs the new Gun Dealers.",
    },
    {
      id: "gun-crime",
      name: "Gun Crimes",
      icon: "emoji/1f52b.png",
      src: "../mod/content-packs/gun-crime.js?v=1",
      desc: "Use the gun you carry inside Burglary, Art Theft, Jewel Heist and Bank Heist: shoot guards, cops, owners or bystanders to get out, and the people you drop add up to your charge when you are caught. Claim self-defense in court or take the stacked sentence.",
    },
    {
      id: "crime-update",
      name: "Crime Update",
      icon: "emoji/1f576-fe0f.png",
      src: "../mod/content-packs/crime-update-prison-ui.js?v=1",
      deps: [
        "../mod/content-packs/crime-update-crimes.js?v=1",
        "../mod/content-packs/crime-update-events-a.js?v=1",
        "../mod/content-packs/crime-update-events-b.js?v=1",
        "../mod/content-packs/crime-update-options.js?v=1",
        "../mod/content-packs/crime-update-prison-data.js?v=1",
        "../mod/content-packs/crime-update-prison-events.js?v=1",
        "../mod/content-packs/crime-update.js?v=2",
        "../mod/content-packs/crime-update-ui.js?v=2",
        "../mod/content-packs/crime-update-prison.js?v=1",
      ],
      desc: "Expands Gang Bang, My Cartel and Mafia with 36 organized crime jobs (12 per path), each with requirements, preparation, a during-job situation and delayed consequences. 50 shared events across Police, Rivals, Organization and Luck, full faction option lists for Gang Bang, Cartel, Mafia and Police, safe house upgrades for the existing My Cartel houses, and an expanded prison: respect rewards, entry based on crime/rank/Evidence, cellmates and hiding spots, cigarettes and favors, contraband routes, corrupt/strict/grudge guards, changing warden rules, injuries and illness, contact limits, outside organization activity with wiretap risk, new prison events, and six exit paths including a staged tunnel, armed rescue and bought judge.",
    },
    {
      id: "gang-wars",
      name: "Gang Wars",
      icon: "emoji/1f465.png",
      src: "../mod/content-packs/gangwars.js?v=5",
      desc: "A war layer for the Gang Bang career: two big alliances plus independent cliques, a relationship with every gang that spreads through the network, blocks of territory with owners, spins that raise your body count, reputation and heat and usually bring retaliation, diss tracks, truces and injunctions or federal cases against bosses. Needs the Gang Bang pack.",
    },
    {
      id: "gang-sets",
      name: "Gang Sets",
      icon: "emoji/1f465.png",
      src: "../mod/content-packs/gang-sets.js?v=7",
      deps: ["../mod/content-packs/gang-sets-data.js?v=2", "../mod/content-packs/gang-own.js?v=4", "../mod/content-packs/gang-turf.js?v=9", "../mod/content-packs/gang-scenes.js?v=1", "../mod/content-packs/gang-life.js?v=1"],
      desc: "About 1,900 real-style street sets from Los Angeles and New York, listed by city (Crips, Bloods, Sureños, 18th Street and NYC crews). Browse the sets in your city, join one, show respect or rep it. Relations between sets are worked out by rules instead of being saved, so saves stay small. Also adds the LA-area cities to the US city list. Found your own gang from age 10 (start alone, 4 members join per year) with types by country, businesses, police heat, rivals that remember, alliances, branches, undercover mode and witness protection. Live territory maps for country, state and city. Needs Gang Bang (Gang Wars adds the menu rows). Find it in Occupation, Special Careers, Gang Bang.",
    },
    {
      id: "movie-director",
      name: "Movie Director",
      icon: "emoji/1f3ac.png",
      src: "../mod/content-packs/director.js?v=14",
      deps: ["../mod/content-packs/director-data.js?v=2"],
      desc: "Special Careers, Movie Director (18+). Write, finance, cast, shoot and release your own films. Pick genre, theme, plot twist and story; fix script problems; get a studio like Sony or Warner to fund and publicize you (or pay for it yourself); hire real actors who age with the years; survive casting, direction and budget problems; then watch Rotten Tomatoes, IMDb, Metacritic, Letterboxd, CinemaScore and the box office rate you. Viral combos, awards, sequels and a rank from Film Student to Hollywood Legend.",
    },
    {
      id: "my-cartel",
      name: "My Cartel",
      icon: "cars/cartel-01.png",
      src: "../mod/content-packs/mycartel.js?v=9",
      desc: "Found your own cartel in Activities: pick a name and a crest PNG from your device, invent your own drugs (the lab rolls the purity and the street price, and you can pay to clean a batch up), recruit lookouts, mules, cooks, sicarios and lieutenants, buy guns and gear for them, and buy the armored cartel trucks (cartel-01 to cartel-12) for your fleet. Move the product with camellos on the corners and with tunnels under the border into the US, where it sells for two to three times as much. 40+ cartel events every year, from rival convoys and DEA planes to snitches, raids, betrayals and people who recognize you in the street. Its income is dirty money and goes through Money Laundering when that mod is on.",
    },
    {
      id: "money-laundering",
      name: "Money Laundering",
      icon: "emoji/1f9fc.png",
      src: "../mod/content-packs/laundering.js?v=4",
      desc: "Dirty money is not spendable money. Proceeds from stolen art, fences and cartel business go to a dirty pool, and you launder them in Crime, Money Laundering through fronts: car wash, laundromat, bar, construction firm, casino, offshore shell company and a crypto mixer, each with its own cut, yearly capacity and audit risk. A legit special career can also front for you. Every dirty payment leaves a paper trail, and investigators may reopen old cases years later. If you switch it off, money already in the dirty pool stays there.",
    },
    {
      id: "lawyers",
      name: "Lawyers",
      icon: "emoji/2696-fe0f.png",
      src: "../mod/content-packs/lawyers.js?v=1",
      desc: "Activities, Lawyers: five local firms from cheap to elite. Keep one on retainer (paid every year when you age up) and they join your Criminal Charges case for free, improve your odds of a not-guilty verdict, shorten your sentence and help in civil lawsuits.",
    },
    {
      id: "law-career",
      name: "Law Career",
      icon: "prison/gavel.png",
      src: "../mod/content-packs/law-career.js?v=2",
      desc: "Occupation, Legal Career: from Law Student through Associate, Partner and Managing Partner to Judge. Each year you get up to three case files built from random parts, choose how to argue them (lean on your evidence, discredit theirs, settle or call a surprise witness), win fees and reputation, appeal losses, open your own firm and, as a Senior Partner, accept a judgeship.",
    },
    {
      id: "perks",
      name: "Perks",
      icon: "emoji/1f381.png",
      src: "../mod/content-packs/perks.js?v=3",
      desc: "Gives the premium marketplace items real effects: a resume or diploma means you are never rejected for a job, the Golden Pacifier lets you pick your baby's sex, the potion blocks STDs, the wrench makes car upkeep free, the blade makes murder always succeed, plus yearly bonuses like interest on your cash, extra Looks and family goodwill. Each perk can be paused from Settings, Perks.",
    },
    {
      id: "living-world",
      name: "Living World",
      icon: "emoji/1f310.png",
      src: "../mod/content-packs/living-world/lw-social.js?v=1",
      deps: ["../mod/content-packs/living-world/lw-core.js?v=1", "../mod/content-packs/living-world/lw-lives.js?v=1", "../mod/content-packs/living-world/lw-contact.js?v=3"],
      desc: "Your family, partner and friends live on their own: every birthday you hear about their jobs, businesses, moves abroad, weddings, babies, school and crushes, trips, fame, money trouble, feuds and reconciliations. They also reach out to you (calls, visits, dinners, favors, dates, arguments, apologies, weddings, reunions, trips, help from a famous relative's name) depending on personality, mood and the memories you share. Spend Time All now plans a real outing (dinner, movie night, picnic, road trip, camping...) with a story that depends on who comes. Main Menu > Life Journal keeps everything that happened, plus a list of famous relatives.",
    },
    {
      id: "supernatural-life",
      name: "Supernatural Life",
      icon: "emoji/1f319.png",
      src: "../mod/content-packs/living-world/lw-super.js?v=1",
      deps: ["../mod/content-packs/living-world/lw-core.js?v=1", "../mod/content-packs/living-world/lw-lives.js?v=1"],
      desc: "Supernatural blood that matters: witches and werewolves awaken in your teens (far more often if it runs in the family), vampires and animal-hybrid species get abilities and weaknesses, children inherit bloodlines (hybrids and Tribrids), ancient families turn up, and you can join or found a pack, coven or clan with ranks, rivals, missions and leadership duels. Your relatives live supernatural lives too. Main Menu > Supernatural.",
    },
    {
      id: "demographics",
      name: "Demographics",
      icon: "emoji/1f4ca.png",
      src: "../mod/content-packs/demographics.js?v=1",
      desc: "Every country gets its own population mix, and each group has its own skin, eye and hair colour odds, so 13% of the people you meet in the United States are black, about half have brown eyes and green eyes are around 9%. Family blends their parents' looks.",
    },
    {
      id: "private-islands",
      name: "Private Islands",
      icon: "islands/island-01-modern-villa.png",
      src: "../mod/content-packs/private-islands.js?v=1",
      desc: "Islands with a real size: every year Archipelago Estates lists a handful of islands of 1,000 to 65,000 acres with a price that follows the size ($100M to $10B). Size also sets the number of guests and the yearly upkeep (about 1% of the price).",
    },
    {
      id: "luxury",
      name: "Luxury",
      icon: "mkt/luxury.png",
      src: "../mod/content-packs/luxury.js?v=3",
      deps: [
        "../mod/content-packs/offroad-data.js?v=1",
        "../mod/content-packs/offroad.js?v=3",
        "../mod/content-packs/island-estate.js?v=3",
        "../mod/content-packs/luxury-extras.js?v=5",
      ],
      desc: "Activities, Premium Activities, Luxury: one place for what money buys, instead of a row in Activities and another in Assets. Off-Road has its own store (37 ATVs, buggies, 4x4s and pickups from $600), one trip a year per vehicle, 24 trail scenarios with decisions, damage, repairs and resale. Private Island lets you buy one of the 24 islands, move in and build it up: glass dome, lighthouse, nightclub, national park, sauna, artificial lake, marina, helipad, airstrip, golf, observatory, vineyard, casino, spa, amphitheatre, aquarium, safari reserve and resort, each with its own income and upkeep. Luxury Spa has 12 rooms with their own price and effects (one booking a year each). Charity shows two organisations a year and pays Karma by reputation. Six exotic watches can be collected and worn, and each one goes into your jewelry as a real piece. Exclusive parties (Monaco rooftop, Ibiza yacht, Art Basel, the gala afterparty, F1 paddock, fashion week, a private concert, a charity gala) are a full night: three moves from nine options (work the room, VIP lounge, the stage, a story, a deal, bottle service, photographers, the inner circle, leave early), seven spontaneous events, a bar tab you settle at the end, tabloids, a venue ban if you go too far, scene reputation, and famous people who can become friends. Car customization fits paint, forged wheels, tint, interior, body kit, lights, sound and an engine tune to any car you own, including the Off-Road garage, raising its value.",
    },
    {
      id: "go-live",
      name: "Go Live",
      icon: "emoji/1f4f1.png",
      src: "../mod/content-packs/golive.js?v=4",
      desc: "A live-streaming minigame: pick a platform, answer chat and viewer events for a few seconds each, and watch your viewers, gifts, followers, reputation and police heat move. Roasting a rival gang can get you banned, give away your location or bring retaliation. Used by Gang Wars.",
    },
    {
      id: "zoo-trip",
      name: "Zoo Trip",
      icon: "emoji/1f981.png",
      src: "../mod/content-packs/zoo-trip.js?v=2",
      desc: "Activities > Zoo Trip, once a year: 17 random events (escapes, a monkey bite, a panda birth, a keeper's tour, a viral sloth photo, a heat wave and more) with choices that change happiness, health, smarts, looks, money and relationships.",
    },
    {
      id: "trophies-410",
      name: "Hard Achievements",
      icon: "emoji/1f3c6.png",
      src: "../mod/content-packs/trophies-410.js?v=2",
      desc: "Only the hard achievements: no more Turn 11 or Owned 1 Car. Long lives, billions, huge collections, and the sports careers (Super Bowl dynasties, Olympic gold, world records, NBA rings). Open them from Main Menu > Achievements.",
    },
    {
      id: "game-features-v2",
      name: "Game Features v2",
      icon: "emoji/1f91d.png",
      src: "../mod/content-packs/game-features-v2.js?v=5",
      desc: "Nine life additions in one pack. Exes: call, gift or have a booty call, with consequences (your partner can find out, and there is a pregnancy risk), and rekindle old relationships. Make Friends at school and after work. Email your family and get contextual replies. Celebrity Life in Activities: write a book (from age 10), TV interviews, commercials and photoshoots, with pay that follows your fame. Currency Exchange in Activities. Visit a Country in Activities: travel abroad for a while without moving, with time off depending on your job. A 2020-2022 pandemic with lockdowns, virtual classes, remote work and closed venues. Armed self-defense when you carry a firearm and get attacked. Country-based skin, eye and hair looks (better with Demographics on).",
    },
    {
      id: "shooter-minigame",
      name: "Shooter Minigame",
      icon: "emoji/1f52b.png",
      src: "../mod/content-packs/minigame-shooter.js?v=2",
      desc: "A top-down pixel-art shooting game with waves of enemies, allies, bosses and three maps (street, warehouse, park), drawn entirely by code. Your gun's power comes from the Gun Dealers. Gang Wars uses it for gang fights; without it those fights are skipped.",
    },
    {
      id: "military-expanded",
      name: "Military Expanded",
      icon: "mil/x-combat-helmet.png",
      flags: ["militaryExpanded", "battleScars", "warReunion", "showMedals"],
      desc: "MOS careers (sniper, medic, pilot and more), Special Forces selection, wars, real medals and rank insignia, battle scars and war reunions. It used to need the code 06061944; now it is just a switch. The Special Forces World pack builds on this one.",
    },
    {
      id: "special-forces-world",
      name: "Special Forces World",
      icon: "mil/sf-sas.png",
      src: "../mod/content-packs/special-forces-world.js?v=6",
      desc: "13 foreign elite units (SAS, SBS, Spetsnaz, Sayeret Matkal, Foreign Legion, GIGN and more), each with its own way in (survivability tests, loyalty score, intelligence rating...), missions only that unit does, and a political layer: work for Israel and then Iran and it will catch up with you; the Legion covers your identity under France. Needs Military Expanded.",
    },
    {
      id: "sfw-more-units",
      name: "SF World: More Units",
      icon: "mil/x-trident.png",
      src: "../mod/content-packs/sfw-more-units.js?v=3",
      desc: "Five more elite units as data: Shayetet 13, KSK, JTF2, SASR and Russian Naval Spetsnaz, each with its own selection and named missions. Needs Special Forces World.",
    },
    {
      id: "sfw-ops",
      name: "SF World: Operations",
      icon: "mil/x-bullseye.png",
      src: "../mod/content-packs/sfw-ops.js?v=3",
      desc: "Named missions play out in steps (planning, approach, entry, clearing): every choice changes noise, hostage risk, intel and casualties, so the same operation can end clean, costly or failed. Needs Special Forces World.",
    },
    {
      id: "sfw-campaigns",
      name: "SF World: Campaigns",
      icon: "mil/x-map.png",
      src: "../mod/content-packs/sfw-campaigns.js?v=2",
      deps: ["../mod/content-packs/sfw-campaigns-data.js?v=2"],
      desc: "30 three-year campaigns based on real operations (a patrol behind the lines, a held outpost, a hostage rescue, a deep-cover agent...). They are not tied to a year, so they can happen in any life. What you choose in year one opens or closes options in years two and three. Needs Special Forces World and SF World: Operations.",
    },
    {
      id: "sfw-veterans",
      name: "SF World: Veterans & Consequences",
      icon: "mil/tombstone.png",
      src: "../mod/content-packs/sfw-veterans.js?v=1",
      desc: "After service: unit reunions, nightmares tied to what you lived, private contracts, books and NDAs, a veteran in trouble, memorials. And consequences: boards of inquiry, blackmail if you sold secrets, retaliation from countries that burned you. Needs Special Forces World.",
    },
    {
      id: "dexter",
      name: "Dexter (Serial Killer expansion)",
      icon: "serial/magnifier.png",
      src: "../mod/content-packs/dexter.js?v=4",
      desc: "Only when you are on the Serial Killer career. The Code (rules and discipline), hunt other killers instead of the innocent, a cover job as a blood spatter analyst or in the police to steer investigations, a boat you name to get rid of evidence at sea, a kill room, a sympathetic cop who may let you go, and juries that may find you not guilty. Fictional and serious in tone, nothing explicit.",
    },
    {
      id: "dexter-plus",
      name: "Dexter+ (Dark Passenger)",
      icon: "emoji/1f5a4.png",
      src: "../mod/content-packs/dexter-plus.js?v=1",
      deps: ["../mod/content-packs/dexter.js?v=4"],
      desc: "More Dexter for the Serial Killer career: a Dark Passenger menu with taunts to the police and to victims' families, leaking that the police hide evidence, planting evidence and anonymous tips, getting close to killers for keepsakes, and a final talk with the photos of their victims. Vengeful families, police protection, task forces whose detective gets thrown off the case, killers in the headlines who watch you back, an old disabled killer, the Killers' Circle (invitation only, with a host and a vault), protégés and a small cult, dating another killer, teaching your adult child the Code, and origin stories: a teen who learns the Code and a veteran whose urges will not stop. Everything violent is for adults.",
    },
    {
      id: "horse-farm",
      name: "Horse Farm",
      icon: "emoji/1f3c7.png",
      src: "../mod/content-packs/horse-farm.js?v=3",
      desc: "Assets > Horse Farm and Occupation > Special Careers > Horse Trainer: buy a farm, buy, breed and train horses, hire a trainer and a jockey, race from Maiden to the Triple Crown, or train client horses for a fee plus a share of the prizes.",
    },
    {
      id: "dragon-ball-z",
      name: "Dragon Ball Z",
      icon: "dbz/items/item-03.png",
      src: "../mod/content-packs/dbz/dbz.js?v=2",
      deps: [
        "../mod/content-packs/newlife-extras.js?v=1",
        "../mod/content-packs/dbz/dbz-world.js?v=1",
        "../mod/content-packs/dbz/dbz-events.js?v=1",
        "../mod/content-packs/dbz/dbz-skill-events.js?v=1",
        "../mod/content-packs/dbz/dbz-life-events.js?v=1",
        "../mod/content-packs/dbz/dbz-fight-events.js?v=1",
        "../mod/content-packs/dbz/dbz-extra-fight-events.js?v=1",
        "../mod/content-packs/dbz/dbz-attack-events.js?v=1",
        "../mod/content-packs/dbz/dbz-sfx.js?v=1",
        "../mod/content-packs/dbz/dbz-newlife.js?v=1",
      ],
      desc: "New Life > Start Dragon Ball Z: pick Saiyan, Earthling, Namekian or Frost Demon, be born on your race's planet with a family of your race, and live as a Ki Warrior (Activities > Ki Warrior): training, fights from Raditz to Kid Buu, transformations that change your hair, skills, tournaments, raids, Shenron and a Dragon Ball shop.",
    },
    {
      id: "start-at-18",
      name: "Start at 18",
      icon: "emoji/1f393.png",
      src: "../mod/content-packs/start-at-18.js?v=1",
      deps: ["../mod/content-packs/newlife-extras.js?v=1"],
      desc: "New Life > Start at 18: you answer five questions about your childhood (school, passions, friends, trouble, home) and the game lives your first 18 years for you with the normal Age up, events included, choosing as you would (a model kid avoids shady options, a troublemaker does not). You arrive at 18 with what really happened. There is always a Stop button.",
    },
    {
      id: "war-front",
      name: "War Front",
      icon: "mil/x-fire.png",
      src: "../mod/content-packs/war-front/war-front.js?v=1",
      deps: ["../mod/content-packs/war-front/war-front-data.js?v=1"],
      desc: "Rebuilds the combat tour in Military > War. Battles play out in steps (terrain, approach, contact, fall-back). You have a squad with names, traits and bonds that carries over between tours. Every war has a front, morale and supplies that move each year. Officers make command calls, soldiers handle orders. Moral dilemmas, boards of inquiry, leave and homecoming, trauma, and medical retirement after serious wounds.",
    },
    {
      id: "peacetime-draft",
      name: "Peacetime Draft",
      icon: "mil/x-flag-us.png",
      src: "../mod/content-packs/draft-peace.js?v=1",
      deps: ["../mod/content-packs/conscription.js?v=1"],
      desc: "Compulsory military service outside the world wars, by country and year (France, Korea, Israel and more). At call-up age you pick: serve, claim an exemption, conscientious objector, or run.",
    },
    {
      id: "settings-hub",
      name: "Save & System Settings",
      icon: "ui/gear.png",
      src: "../mod/content-packs/settings-hub.js?v=5",
      desc: "Main Menu > Save & System: manual save, autosave on/off and frequency, save slots, rename, backup, export/import JSON, delete with confirmation, reset settings, storage info, performance and appearance options.",
    },
    {
      id: "luxury-properties",
      name: "Luxury Properties",
      icon: "islands/island-01-modern-villa.png",
      src: "../mod/content-packs/luxury-properties.js?v=5",
      desc: "Activities > Luxury Properties: 11 luxury categories with their own sellers, random yearly listings (max 10 per category), included amenities, renovations and multi-property ownership plans.",
    },
    {
      id: "luxury-living",
      name: "Luxury Living",
      icon: "emoji/1f37e.png",
      src: "../mod/content-packs/luxury-living.js?v=5",
      desc: "Activities > Luxury Living: nightlife and experiences, travel, memberships, personal staff, collectibles, status and rankings, elite events, social posting boosts and the yearly costs of a rich life.",
    },
    {
      id: "luxury-social",
      name: "Luxury Social (Instagram, TikTok, Snapchat & Facebook)",
      icon: "emoji/1f4f8.png",
      src: "../mod/content-packs/luxury-social.js?v=14",
      desc: "Activities > Luxury Social: flexing system with photo, carousel, story, video, reel, live, check-in and achievement posts; Instagram, TikTok, Snapchat and Facebook style feeds, profiles, stories, snaps, live, likes, comments, reposts, saves and notifications.",
    },
    {
      id: "car-rental",
      name: "Car Rental System",
      icon: "cars/ui-car-side.png",
      src: "../mod/content-packs/car-rental.js?v=1",
      desc: "Activities > Car Rental: rent economy, SUV, sedan, sports and luxury cars by day, week or month in different cities and countries. Pay fees and deposits, extend, refuel, return early or late, and see every rented car in your garage marked as RENTED.",
    },
    {
      id: "ww2-roles",
      name: "WW2 Roles",
      icon: "mil/x-crossed-swords.png",
      src: "../mod/content-packs/ww-roles.js?v=1",
      deps: ["../mod/content-packs/ww2-data.js?v=1"],
      desc: "In World War II you live the war as Allied, Axis, occupied, neutral or colonial, depending on country and year, with role events (resistance, refugee, prisoner, home front, bombing).",
    },
    {
      id: "road-to-power",
      defaultOn: false, // career entera, sin probar en navegador: se enciende a mano
      name: "Road to Power",
      icon: "emoji/1f3db-fe0f.png",
      src: "../mod/content-packs/dictator.js?v=1",
      deps: [
        "../mod/content-packs/leaders.js?v=1",
        "../mod/content-packs/timeline.js?v=1",
        "../mod/content-packs/ww2-data.js?v=1",
        "../mod/content-packs/dictator-data.js?v=1",
        "../mod/content-packs/dictator-rules.js?v=1",
      ],
      desc: "Special career: take power by coup, party, legal route, dynasty or as a puppet, then rule year by year with decrees, laws and military orders. You are always a fictional character.",
    },
    {
      id: "bball-leagues",
      name: "Basketball Leagues",
      icon: "bball/ball.png",
      src: "../mod/content-packs/bball-leagues.js?v=1",
      deps: ["../mod/content-packs/nba.js?v=11"],
      desc: "Extra basketball leagues and international play: G-League, Euro-style leagues, WNBA route, and Olympics/FIBA tournaments tied to NBA careers.",
    },
    {
      id: "bball-after",
      name: "Basketball After Career",
      icon: "bball/ball.png",
      src: "../mod/content-packs/bball-after.js?v=3",
      deps: ["../mod/content-packs/nba.js?v=11"],
      desc: "Life after basketball: coach, GM, franchise owner, TV analyst, or academy owner.",
    },
    {
      id: "creative-core",
      name: "Creative Careers Core",
      icon: "emoji/1f3a8.png",
      src: "../mod/content-packs/creative-core.js?v=8",
      deps: [
        "../mod/content-packs/creative-sc-common.js?v=1",
        "../mod/content-packs/creative-sc-indie-a.js?v=1",
        "../mod/content-packs/creative-sc-indie-b.js?v=1",
        "../mod/content-packs/creative-sc-prod-a.js?v=1",
        "../mod/content-packs/creative-sc-prod-b.js?v=1",
        "../mod/content-packs/creative-sc-model-a.js?v=1",
        "../mod/content-packs/creative-sc-model-b.js?v=1",
        "../mod/content-packs/creative-world.js?v=1",
        "../mod/content-packs/creative-events.js?v=1",
      ],
      desc: "The shared engine for Indie Artist, Music Producer and Model: fame, followers, career box, team, three-choice scenes, a living world of NPC artists, labels, agencies and brands, and yearly events. Keep it on if you use any of those careers.",
    },
    {
      id: "indie-music",
      name: "Indie Artist",
      icon: "emoji/1f3a4.png",
      src: "../mod/content-packs/indie-music.js?v=6",
      deps: ["../mod/content-packs/creative-core.js?v=8", "../mod/content-packs/creative-sc-real.js?v=1", "../mod/content-packs/creative-real-music.js?v=1", "../mod/content-packs/creative-real-prod.js?v=1", "../mod/content-packs/creative-real-models.js?v=1", "../mod/content-packs/creative-real.js?v=2"],
      desc: "Be your own label. Write, record and release songs, perform, promote, tour, take label offers or start your own label. Streams pay royalties every year. Find it in Occupation, Special Careers.",
    },
    {
      id: "music-producer",
      name: "Music Producer",
      icon: "emoji/1f3b9.png",
      src: "../mod/content-packs/music-producer.js?v=5",
      deps: ["../mod/content-packs/creative-core.js?v=8", "../mod/content-packs/creative-sc-real.js?v=1", "../mod/content-packs/creative-real-music.js?v=1", "../mod/content-packs/creative-real-prod.js?v=1", "../mod/content-packs/creative-real-models.js?v=1", "../mod/content-packs/creative-real.js?v=2"],
      desc: "Make beats, sell them, work with artists for a fee and points, upgrade your studio and build a label. Find it in Occupation, Special Careers.",
    },
    {
      id: "modeling",
      name: "Model",
      icon: "emoji/1f457.png",
      src: "../mod/content-packs/modeling.js?v=7",
      deps: ["../mod/content-packs/creative-core.js?v=8", "../mod/content-packs/creative-sc-real.js?v=1", "../mod/content-packs/creative-real-music.js?v=1", "../mod/content-packs/creative-real-prod.js?v=1", "../mod/content-packs/creative-real-models.js?v=1", "../mod/content-packs/creative-real.js?v=2"],
      desc: "Castings, shoots, runway seasons, covers, brand deals and agencies. From 14 with a guardian. Find it in Occupation, Special Careers.",
    },
    {
      id: "wall-street",
      name: "Wall Street & Conglomerate",
      icon: "emoji/1f4c8.png",
      src: "../mod/content-packs/wall-street.js?v=3",
      deps: ["../mod/content-packs/ws-news.js?v=1", "../mod/content-packs/ws-assets.js?v=1", "../mod/content-packs/ws-corporate.js?v=3"],
      desc: "A deeper stock market with made-up companies: profiles, financial statements, news, inflation, interest rates, crashes and recoveries. Short selling, margin, stop-loss, loans against your stocks, fees and taxes, plus commodities, REITs, entertainment deals, IPOs, pre-IPO and startups. Build a stake, win a board seat, vote, run activist campaigns, launch hostile takeovers and run a holding company. Find it in Occupation, Special Careers.",
    },
    {
      id: "land-development",
      name: "Land & Development",
      icon: "emoji/1f3d7-fe0f.png",
      src: "../mod/content-packs/land-development.js?v=10",
      desc: "Buy undeveloped land, get permits, plan and build houses, offices, malls, hotels, farms, stadiums and more, then rent or sell them. Hire contractors or found your own construction company, take land and construction loans, start a holding company and compete with NPC developers while the city grows from 1970 to 2026. Find it in Occupation > Special Careers.",
    },
    {
      id: "school-life",
      name: "School Life",
      icon: "emoji/1f3eb.png",
      src: "../mod/content-packs/school-life.js?v=3",
      desc: "Awards, student council elections, clubs, academic competitions, popularity rankings and an honour roll that keeps past students. Adds a School Life row to School. Also the school calendar (opening ceremony, awards, exhibitions, sports day, homecoming, inter-school championships, yearly rankings), prefects and their duties, social life with circles and rivals, the school paper and yearbook, and a ranking of schools by reputation. NPC students compete with you.",
    },
    {
      id: "cps-foster",
      name: "Child Welfare & Foster Care",
      icon: "emoji/1f46a.png",
      src: "../mod/content-packs/cps-foster.js?v=1",
      desc: "Child protective services, foster families and the care system. Reports from teachers, neighbours and doctors, investigations, family support, monitoring, kinship care with relatives, foster homes, children's homes, sibling placement and visits, reunification with your parents, adoption and aging out at 18. Your home and school can change because of how your parents are doing. Name of the agency, placements and programmes change with the country and the year. Adds a Home & Case File row to Family.",
    },
    {
      id: "restaurant",
      name: "Restaurateur",
      icon: "emoji/1f373.png",
      src: "../mod/content-packs/restaurant.js?v=3",
      deps: ["../mod/content-packs/restaurant-data.js?v=1"],
      desc: "A restaurant empire pack: cooking classes from age 10, and from 18 open cafés, bars and restaurants. Pick one of 16 cuisines (433 dishes) and a 3-ingredient concept, build the menu from the Recipe Book (levels 1-3), hire a chef and a front-of-house manager, sign suppliers for 5 years, add amenities, expand, rebrand and follow the foodie trend every 2 years. Up to 5 venues (the 5th is a Destination Restaurant). Style bonuses, Michelin stars, Pinnacle Awards and Golden Beans, health inspections, critics, inheritance to your eldest child, and no bars where alcohol is illegal. Find it in Occupation, Special Careers.",
    },
    {
      id: "magic-mode",
      name: "Magic Mode",
      icon: "emoji/1f52e.png",
      src: "../mod/content-packs/magic-mode.js?v=2",
      desc: "BitLife's Magic Mode: 32 spells cast on every person you know (family, friends, lovers, spouse, boss, coworkers) and their marks play out next year. Adopt a familiar that forages ingredients, and brew 15 potions in three tiers to drink or test on others. Join a Good or Evil coven (3 of each) and pass its yearly trial or get expelled. Ranks Normie -> Adept -> Supreme set your casts and unlocked tiers. Your Tome passes to your eldest child when you die. Find it in Occupation, Special Careers.",
    },
    {
      id: "striker-hunt",
      name: "Soccer Striker Scavenger Hunt",
      icon: "emoji/26bd.png",
      src: "../mod/content-packs/striker-hunt.js?v=2",
      desc: "BitLife's World Cup 2026 live event: 11 badges hidden across everyday life choices (Football Captain, Messi, Charity, Posh, Centerfold, Pumping Iron, Barcelona, Football Influencer, Poker, Ronaldo, High Ball). Live the life that earns each one and collect all 11 for the Golden Striker profile frame.",
    },
  ];

  // ---------------------------------------------------------------- on/off por mod
  const STORE_KEY = "modloader-enabled";
  const readState = () => {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY) || "{}");
      return s && typeof s === "object" ? s : {};
    } catch {
      return {};
    }
  };
  const writeState = (s) => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(s));
    } catch {}
  };
  const isOn = (m) => {
    const s = readState();
    if (typeof s[m.id] === "boolean") return s[m.id];
    if (typeof s[m.src] === "boolean") return s[m.src]; // formato viejo, por src
    return m.defaultOn !== false; // por defecto: encendido (salvo defaultOn:false)
  };
  const setOn = (m, on) => {
    const s = readState();
    (s[m.id] = on), writeState(s);
  };

  // ---------------------------------------------------------------- carga de scripts
  const loaded = new Set();
  const order = [];
  const addScript = (src, done) => {
    const s = document.createElement("script");
    (s.src = src), (s.async = !1); // async=false keeps the order the tags were added in
    if (done) {
      s.onload = done;
      s.onerror = () => {
        // a pack file that fails to load used to look like a success; now it is recorded and the player is told
        (window.FL_PACKFAIL = window.FL_PACKFAIL || []).push(src);
        console.warn("[content-packs] could not load", src);
        try { window.FL_QOL && FL_QOL.toast("A mod file did not load: " + String(src).split("/").pop().split("?")[0]); } catch {}
        done();
      };
    }
    document.head.append(s);
  };
  function inject(src, id) {
    if (!src || loaded.has(src)) return;
    loaded.add(src);
    order.push(src);
    try {
      MOD_SWITCH.watch(new URL(src, document.baseURI).href, id);
      // runs just before the mod's file, to note the game's functions as they are
      const marker = URL.createObjectURL(new Blob([`MOD_SWITCH.begin(${JSON.stringify(id)})`], { type: "text/javascript" }));
      addScript(marker, () => URL.revokeObjectURL(marker));
      addScript(src, () => {
        MOD_SWITCH.end(id);
        // currency and other packs may change how amounts are displayed: refresh the bar once they load
        setTimeout(() => {
          try { if (typeof renderStats === "function") renderStats(); } catch (e) {}
        }, 0);
      });
      console.log(`[content-packs] loaded "${src}"`);
    } catch (e) {
      console.warn("[content-packs] failed to load", src, e);
    }
  }
  function loadOne(m) {
    if (m && m.flags && isOn(m) && window.MOD_FLAGS) MOD_FLAGS.set(m.flags, true);
    if (!m || !m.src || !isOn(m)) return false;
    [...(m.deps || []), m.src].forEach((s) => inject(s, m.id));
    return true;
  }
  const loadAll = () => MODS.forEach(loadOne);
  // switch a mod on or off now, without a reload
  function toggle(m, on) {
    setOn(m, on);
    MOD_SWITCH.set(m.id, on);
    if (m.flags && window.MOD_FLAGS) MOD_FLAGS.set(m.flags, on);
    if (on) loadOne(m);
  }

  // ---------------------------------------------------------------- filas con alto flexible
  (() => {
    const css = document.createElement("style");
    css.textContent =
      "[data-cp]{height:auto;min-height:76px;padding:10px 14px;align-items:flex-start}" +
      "[data-cp] img{margin-top:2px}" +
      "[data-cp] .ck{margin-top:2px}";
    document.head.append(css);
  })();

  // ---------------------------------------------------------------- pantalla del loader (standalone, no toca el Workshop)
  function openModLoader() {
    typeof play === "function" && play("choice");
    sList.innerHTML = "";
    (sTitle.textContent = "CONTENT PACKS"), (sSub.style.display = "none");
    (sBack.innerHTML = typeof BACK_ICON !== "undefined" ? BACK_ICON : "&larr;"),
      (sBack.onclick = () => (typeof openMainMenu === "function" ? openMainMenu() : screen.classList.remove("open")));

    const row = (attr, m, on) =>
      `<div class="row" ${attr}><img src="${m.icon || "ui/gear.png"}" style="object-fit:contain"><div class="t"><b>${m.name || m.src}</b>` +
      `<span>${on ? "Enabled" : "Disabled"}${m.desc ? ` · ${m.desc}` : ""}</span></div>` +
      `<img class="ck" src="${modBox(on)}"></div>`;
    sList.innerHTML =
      '<div class="mm-foot" style="padding:8px 14px; text-align:left">Switch mods on or off. It takes effect straight away.</div>' +
      '<div class="sec">Content Packs</div>' +
      MODS.map((m) => row(`data-cp="${m.id}" data-mlr="1"`, m, isOn(m))).join("");
    const click = (el, fn) =>
      (el.onclick = () => {
        typeof play === "function" && play("choice");
        fn();
      });

    sList.querySelectorAll("[data-cp]").forEach((el) => {
      click(el, () => {
        const m = MODS.find((x) => x.id === el.getAttribute("data-cp")),
          nowOn = !isOn(m);
        toggle(m, nowOn);
        el.querySelector(".ck").src = modBox(nowOn);
        const sub = el.querySelector(".t span");
        if (sub) sub.textContent = `${nowOn ? "Enabled" : "Disabled"}${m.desc ? ` · ${m.desc}` : ""}`;
        typeof notice === "function" &&
          notice(
            nowOn ? "Mod Enabled" : "Mod Disabled",
            nowOn
              ? `${m.name || m.src} is on.`
              : `${m.name || m.src} is off. Changes it already made to your life, save or things on screen may stay until you reload.`,
            null,
            !0,
          );
      });
    });
    sList.scrollTop = 0;
  }

  // ---------------------------------------------------------------- menú principal + arranque
  let hooked = false;
  function hookMenu() {
    if (hooked) return;
    hooked = true;
    const orig = openMainMenu;
    openMainMenu = function () {
      const r = orig.apply(this, arguments);
      try {
        MOD_SWITCH.menuRow("cpRow", 2, "Content Packs", "Careers, events and extra content", openModLoader, "ui/ws-content.png");
      } catch (e) {
        console.warn("[content-packs] menu", e);
      }
      return r;
    };
  }

  function ready() {
    return (
      !!window.MOD_SWITCH &&
      typeof openMainMenu === "function" &&
      typeof sList !== "undefined" &&
      !!sList &&
      typeof modBox === "function" &&
      !!document.querySelector(".phone")
    );
  }
  function boot() {
    if (!ready()) return setTimeout(boot, 60);
    // the game's "Mods" setting (Mod Workshop) turns this whole screen off
    if (typeof mods !== "undefined" && mods && mods.modLoader === false) return;
    hookMenu();
    loadAll();
  }

  window.CONTENT_PACKS = {
    MODS,
    load: loadOne,
    reload: loadAll,
    open: openModLoader,
    loaded: () => order.slice(),
    isOn,
    setOn,
    toggle,
  };
  // loaded from game.html: wait for the rest of the page's scripts first
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
