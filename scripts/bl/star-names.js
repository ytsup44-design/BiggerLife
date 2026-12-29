/* =====================================================================================================================
   ALL THE REAL NAMES IN THE STAR CAREERS ARE IN THIS ONE FILE. You can change every one of them.

   How it works:
   - Clubs, teams, shows and films are simple lists: ONE PER LINE. Change a line, add a line, or delete a line. That's all.
   - Clubs and teams have a number at the end: how strong they are, from 40 (weak) to 99 (the best in the world).
   - Shows, films and games start with the years:  1994-2004 Friends
   - Your own pictures: put a picture into the folder  unsorted/my-logos/  and write it down at the very bottom, under LOGOS.
     Without a picture the game draws its own small badge. Its colors are in the list COLORS, just above LOGOS.
   - Please keep the ` signs and the commas at the end of a list where they are.
   After changing something, open game.html, search for "star-names.js?v=" and make the number one bigger, so that phones notice it.
   ===================================================================================================================== */
window.BL_STAR_NAMES = {
  /* ------------------------------------------------ SOCCER ------------------------------------------------ */
  soccer: {
    leagues: {
      gb: { league: "Premier League", cup: "FA Cup", big: "Champions League", small: "Europa League", second: "EFL Championship", clubs: `
        Manchester City 97
        Liverpool 95
        Arsenal 94
        Chelsea 94
        Manchester United 93
        Fulham 90
        Nottingham Forest 90
        Brentford 88
        Hull City 88
        Tottenham 88
        Leeds United 87
        Coventry City 86
        Sunderland 85
        Everton 84
        Crystal Palace 83
        Ipswich 81
        Aston Villa 80
        Brighton 79
        Newcastle 79
        Bournemouth 77`,
        lower: `
        Leicester City 72
        Norwich City 70
        Sheffield Wednesday 66
        Millwall 66
        Preston 64
        Queens Park Rangers 65
        Portsmouth 63
        Blackpool 58` },
      es: { league: "La Liga", cup: "Copa del Rey", big: "Champions League", small: "Europa League", second: "LaLiga 2", clubs: `
        Real Madrid 99
        Barcelona 98
        Atlético Madrid 92
        Elche 89
        Levante 89
        Celta 88
        Sevilla 88
        Athletic Club 87
        Getafe 87
        Real Sociedad 87
        Deportivo Alaves 83
        Osasuna 81
        Rayo Vallecano 81
        Deportivo La Coruna 79
        Valencia 78
        Villarreal 78
        Espanyol 77
        Malaga 77
        Real Betis 77
        Racing 76`,
        lower: `
        Deportivo La Coruña 71
        Sporting Gijón 68
        Real Zaragoza 67
        Cádiz 66
        Málaga 66
        Racing Santander 67
        Eibar 64
        Albacete 60` },
      it: { league: "Serie A", cup: "Coppa Italia", big: "Champions League", small: "Europa League", second: "Serie B", clubs: `
        Juventus 93
        Inter 92
        Napoli 90
        Parma 87
        Frosinone 85
        Genoa 85
        Monza 83
        Roma 83
        Milan 82
        Udinese 82
        Bologna 80
        Torino 80
        Atalanta 79
        Venezia 78
        Fiorentina 77
        Lazio 76
        Sassuolo 76
        Cagliari 74
        Lecce 74
        Como 1907 73`,
        lower: `
        Palermo 71
        Sampdoria 70
        Bari 65
        Spezia 66
        Modena 63
        Venezia 68
        Catanzaro 62
        Avellino 60` },
      de: { league: "Bundesliga", cup: "DFB-Pokal", big: "Champions League", small: "Europa League", second: "2. Bundesliga", clubs: `
        Bayern Munchen 97
        Borussia Dortmund 91
        Koln 88
        Mainz 05 88
        Eintracht Frankfurt 87
        Freiburg 87
        Hoffenheim 87
        SV Elversberg 87
        Schalke 04 86
        Augsburg 85
        Bayer Leverkusen 85
        Paderborn 85
        RB Leipzig 84
        Union Berlin 84
        Werder Bremen 83
        Hamburger SV 79
        VFB Stuttgart 79
        Borussia Monchengladbach 78`,
        lower: `
        Schalke 04 71
        Hertha BSC 70
        Fortuna Düsseldorf 68
        1. FC Nürnberg 67
        Hannover 96 68
        1. FC Kaiserslautern 66
        Karlsruher SC 64
        Dynamo Dresden 61` },
      fr: { league: "Ligue 1", cup: "Coupe de France", big: "Champions League", small: "Europa League", second: "Ligue 2", clubs: `
        Paris Saint-Germain 96
        Le Havre AC 84
        RC Lens 84
        Lorient 83
        AS Monaco 82
        Troyes 81
        Lille 80
        Brest 79
        Marseille 79
        RC Strasbourg Alsace 79
        Rennes 79
        Paris FC 78
        Toulouse 78
        Angers 77
        Auxerre 71
        Le Mans 71
        Lyon 70
        Nice 70`,
        lower: `
        AS Saint-Étienne 70
        Montpellier 68
        Stade de Reims 67
        Guingamp 63
        SC Bastia 62
        Troyes 63
        Grenoble 60
        Amiens 59` },
      sa: { league: "Saudi Pro League", cup: "King's Cup", big: "AFC Champions League", small: "AFC Champions League Two", second: "First Division League", clubs: `
        Al-Hilal 82
        Al-Nassr 81
        Al-Ittihad 80
        Al-Ahli 80
        Al-Qadsiah 73
        Al-Shabab 70
        Al-Ettifaq 69
        Al-Taawoun 67
        Al-Fateh 63
        Al-Fayha 62
        Al-Khaleej 62
        Al-Riyadh 60
        Damac 60
        Al-Raed 59
        Al-Okhdood 58
        Al-Wehda 58` },
      ae: { league: "UAE Pro League", cup: "President's Cup", big: "AFC Champions League", small: "AFC Champions League Two", second: "First Division", clubs: `
        Al Ain 74
        Shabab Al Ahli 73
        Al Wahda 70
        Sharjah 70
        Al Wasl 69
        Al Jazira 68
        Al Nasr 64
        Baniyas 59
        Ajman 58
        Khor Fakkan 57
        Kalba 57
        Al Bataeh 54
        Dibba Al Hisn 50
        Al Urooba 50` },
      qa: { league: "Qatar Stars League", cup: "Emir Cup", big: "AFC Champions League", small: "AFC Champions League Two", second: "Second Division", clubs: `
        Al Sadd 74
        Al Duhail 72
        Al Rayyan 69
        Al Gharafa 68
        Al Arabi 65
        Al Wakrah 64
        Qatar SC 60
        Al Ahli Doha 59
        Umm Salal 58
        Al Shamal 57
        Al Khor 53
        Al Shahania 52` },
      br: { league: "Brasileirão Série A", cup: "Copa do Brasil", big: "Copa Libertadores", small: "Copa Sudamericana", second: "Série B", clubs: `
        Flamengo 89
        Palmeiras 88
        Sao Paulo 85
        Santos 84
        Coritiba 82
        Fluminense 81
        Atletico Mineiro 80
        Chapecoense 78
        Internacional 76
        Mirassol 76
        RB Bragantino 76
        Athletico Paranaense 75
        Bahia 75
        Corinthians 75
        Cruzeiro 74
        Gremio 73
        Vitoria 73
        Botafogo 70
        Clube Do Remo 70
        Vasco Da Gama 69` },
      ar: { league: "Liga Profesional", cup: "Copa Argentina", big: "Copa Libertadores", small: "Copa Sudamericana", second: "Primera Nacional", clubs: `
        River Plate 89
        Boca Juniors 88
        CA Huracan 80
        Gimnasia Y Esgrima 80
        Independiente 80
        Racing Club 80
        Estudiantes De Rio Cuarto 79
        Velez Sarsfield 77
        Barracas Central 76
        Gimnasia Lp 76
        Independiente Rivadavia 76
        San Lorenzo De Almagro 76
        Atletico Tucuman 74
        Deportivo Riestra 74
        Talleres 73
        Tigre 73
        Argentinos Juniors 72
        Banfield 72
        Platense 72
        Belgrano 70` },
      mx: { league: "Liga MX", cup: "Copa MX", big: "CONCACAF Champions Cup", small: "Leagues Cup", second: "Liga de Expansión MX", clubs: `
        Club América 82
        Monterrey 82
        Atletico De San Luis 74
        Pachuca 74
        Santos Laguna 74
        Club Leon 72
        Puebla 72
        FC Juarez 71
        Unam Pumas 71
        Queretaro FC 68
        Atlas 67
        Atlante 66
        Toluca 66
        Club Tijuana 65
        Tigres Uanl 65
        Cruz Azul 63
        CD Guadalajara 61
        Necaxa 60` },
      us: { league: "Major League Soccer", cup: "U.S. Open Cup", big: "CONCACAF Champions Cup", small: "Leagues Cup", second: "USL Championship", clubs: `
        LA Galaxy 76
        Atlanta United 70
        Los Angeles FC 70
        New York City FC 69
        Vancouver Whitecaps FC 69
        Colorado Rapids 68
        Minnesota United FC 68
        San Jose Earthquakes 67
        CF Montreal 66
        Seattle Sounders FC 66
        New York Red Bulls 65
        Inter Miami CF 77
        St Louis City SC 64
        Austins FC 63
        Orlando City 63
        Dc United 62
        FC Dallas 61
        Real Salt Lake 61
        Charlotte FC 60
        Chicago Fire FC 59` },
      pt: { league: "Primeira Liga", cup: "Taça de Portugal", big: "Champions League", small: "Europa League", second: "Liga Portugal 2", clubs: `
        Benfica 89
        Sporting CP 88
        Nacional Da Madeira 80
        Famalicao 78
        Rio Ave 77
        Estoril 76
        Arouca 75
        Estrela Da Amadora 75
        FC Porto 83
        Academico De Viseu 72
        Alverca 72
        Vitoria De Guimaraes 72
        Gil Vicente 71
        Maritimo 70
        Moreirense 70
        Santa Clara 70
        SC Braga 69
        Casa Pia AC 66` },
      nl: { league: "Eredivisie", cup: "KNVB Cup", big: "Champions League", small: "Europa League", second: "Eerste Divisie", clubs: `
        Ajax 87
        Feyenoord 84
        PSV 84
        Az Alkmaar 78
        Go Ahead Eagles 78
        Nec Nijmegen 78
        Sparta Rotterdam 77
        SC Cambuur 76
        FC Utrecht 73
        Pec Zwolle 73
        Ado Den Haag 72
        Excelsior Rotterdam 72
        Telstar 71
        Fortuna Sittard 70
        SC Heerenveen 68
        Twente 68
        Willem Ii 68
        FC Groningen 64` },
      tr: { league: "Süper Lig", cup: "Turkish Cup", big: "Champions League", small: "Europa League", second: "1. Lig", clubs: `
        Fenerbahce 84
        Galatasaray 84
        Corum 74
        Besiktas 73
        Rizespor 73
        Gaziantep 71
        Basaksehir 70
        Erzurumspor 69
        Kocaelispor 67
        Konyaspor 67
        Samsunspor 67
        Alanyaspor 65
        Trabzonspor 65
        Eyupspor 64
        Genclerbirligi 64
        Kasimpasa 64
        Amed 62
        Goztepe Izmir 62` },
    },
    /* countries play for these. The year decides which one is on */
    nations: { world: "World Cup", europe: "European Championship", america: "Copa América", africa: "Africa Cup of Nations", asia: "Asian Cup", north: "Gold Cup" },
    /* national teams and how strong they are. The letters at the end say where they play: E Europe, S South America, N North America, A Africa, M Middle East and Asia */
    countries: `
      Argentina 93 S
      France 93 E
      Spain 93 E
      England 91 E
      Brazil 91 S
      Portugal 90 E
      Germany 89 E
      Netherlands 88 E
      Italy 87 E
      Belgium 85 E
      Croatia 84 E
      Uruguay 84 S
      Colombia 84 S
      Morocco 85 A
      Senegal 81 A
      Egypt 79 A
      Nigeria 79 A
      Algeria 79 A
      Ivory Coast 79 A
      Cameroon 77 A
      Ghana 76 A
      Tunisia 75 A
      Japan 82 M
      South Korea 79 M
      Iran 78 M
      Saudi Arabia 74 M
      Qatar 72 M
      United Arab Emirates 71 M
      Iraq 71 M
      Jordan 71 M
      Australia 77 M
      Lebanon 60 M
      Mexico 81 N
      United States 80 N
      Canada 78 N
      Costa Rica 72 N
      Turkey 82 E
      Switzerland 82 E
      Denmark 82 E
      Austria 81 E
      Norway 82 E
      Poland 78 E
      Sweden 78 E
      Greece 76 E
      Scotland 76 E
      Ireland 72 E
      Ecuador 80 S
      Chile 75 S
      Peru 74 S
      Paraguay 76 S`,
    awards: { best: "Ballon d'Or", goals: "Golden Boot", young: "Golden Boy", keeper: "Golden Glove" },
  },

  /* ------------------------------------------------ BASKETBALL ------------------------------------------------ */
  basketball: {
    leagues: {
      nba: { league: "NBA", cup: "NBA Cup", big: "NBA Finals", clubs: `
        Boston Celtics 90
        Denver Nuggets 90
        Oklahoma City Thunder 93
        Minnesota Timberwolves 86
        Los Angeles Lakers 88
        Golden State Warriors 86
        Milwaukee Bucks 85
        New York Knicks 88
        Cleveland Cavaliers 88
        Dallas Mavericks 85
        Phoenix Suns 82
        Philadelphia 76ers 82
        Miami Heat 83
        Los Angeles Clippers 83
        Houston Rockets 86
        San Antonio Spurs 86
        Orlando Magic 84
        Indiana Pacers 84
        Memphis Grizzlies 80
        Sacramento Kings 78
        Atlanta Hawks 80
        Chicago Bulls 77
        Toronto Raptors 78
        Detroit Pistons 84
        New Orleans Pelicans 76
        Portland Trail Blazers 76
        Brooklyn Nets 73
        Utah Jazz 73
        Charlotte Hornets 74
        Washington Wizards 71` },
      euro: { league: "EuroLeague", cup: "National Cup", big: "Final Four", clubs: `
        Real Madrid 79
        FC Barcelona 77
        Panathinaikos 80
        Olympiacos 80
        Fenerbahçe 80
        Anadolu Efes 76
        Žalgiris Kaunas 72
        Monaco 77
        Partizan Belgrade 74
        Crvena Zvezda 73
        Maccabi Tel Aviv 71
        Olimpia Milano 73
        Virtus Bologna 71
        Bayern Munich 72
        Baskonia 70
        ASVEL 67
        Paris 71
        Valencia 71` },
    },
    awards: { best: "MVP", goals: "Top Scorer", young: "Rookie of the Year" }, nations: "Olympic Games",
  },

  /* ------------------------------------------------ TENNIS ------------------------------------------------ */
  tennis: {
    slams: ["Australian Open", "Roland Garros", "Wimbledon", "US Open"],
    big: ["Indian Wells", "Miami", "Monte Carlo", "Madrid", "Rome", "Cincinnati", "Shanghai", "Paris"],
    small: ["Dubai", "Doha", "Halle", "Barcelona", "Basel", "Tokyo", "Acapulco", "Rotterdam"], final: "ATP Finals", finalF: "WTA Finals", nations: "Olympic Games",
  },

  /* ------------------------------------------------ FIGHTING ------------------------------------------------
     [name, how strong the fighters are, since which year, what the belt is called] */
  fight: {
    local: ["Friday Night Fists", "Garage Brawl", "The Community Hall Cup", "Harbor Fight Night"],
    mma: [["PFL", 58, 2018, "PFL champion"], ["Bellator", 64, 2008, "Bellator champion"], ["ONE Championship", 68, 2011, "ONE champion"], ["UFC", 80, 1993, "UFC champion"]],
    boxing: [["IBF", 66, 1983, "IBF champion"], ["WBO", 70, 1988, "WBO champion"], ["WBA", 74, 1962, "WBA champion"], ["WBC", 80, 1963, "WBC champion"]],
    show: [["AEW", 60, 2019, "AEW World Champion"], ["WWE", 72, 1953, "WWE Champion"]],
  },

  /* ------------------------------------------------ TELEVISION: years, then the name ------------------------------------------------ */
  shows: `
    1951-1957 I Love Lucy
    1955-1975 Gunsmoke
    1955-1956 The Honeymooners
    1959-1973 Bonanza
    1959-1964 The Twilight Zone
    1964-1972 Bewitched
    1964-1966 The Addams Family
    1966-1969 Star Trek
    1966-1968 Batman
    1963-1989 Doctor Who
    1971-2003 Columbo
    1972-1983 M*A*S*H
    1974-1984 Happy Days
    1976-1981 Charlie's Angels
    1978-1991 Dallas
    1981-1989 Dynasty
    1982-1993 Cheers
    1982-1986 Knight Rider
    1983-1987 The A-Team
    1984-1989 Miami Vice
    1985-1992 MacGyver
    1985-1992 The Golden Girls
    1987-1995 Full House
    1989-2001 Baywatch
    1989-1998 Seinfeld
    1990-1996 The Fresh Prince of Bel-Air
    1990-2000 Beverly Hills, 90210
    1990-1991 Twin Peaks
    1993-2002 The X-Files
    1994-2009 ER
    1994-2004 Friends
    1997-2003 Buffy the Vampire Slayer
    1998-2004 Sex and the City
    1999-2007 The Sopranos
    2001-2010 24
    2003-2007 The O.C.
    2004-2010 Lost
    2004-2012 Desperate Housewives
    2004-2012 House
    2005-2026 Grey's Anatomy
    2005-2013 The Office
    2005-2017 Prison Break
    2005-2014 How I Met Your Mother
    2007-2012 Gossip Girl
    2007-2019 The Big Bang Theory
    2008-2013 Breaking Bad
    2010-2022 The Walking Dead
    2010-2017 Sherlock
    2011-2019 Game of Thrones
    2011-2023 Black Mirror
    2013-2022 Peaky Blinders
    2016-2025 Stranger Things
    2016-2023 The Crown
    2017-2023 Riverdale
    2017-2021 Money Heist
    2019-2026 Euphoria
    2020-2026 Bridgerton
    2020-2026 Emily in Paris
    2020-2026 Ted Lasso
    2021-2026 The White Lotus
    2021-2025 Squid Game
    2022-2026 Wednesday
    2022-2026 Severance
    2022-2026 The Bear
    2023-2026 The Last of Us`,

  /* the soap operas: they never stop */
  soaps: `
    1952-2009 Guiding Light
    1960-2026 Coronation Street
    1963-2026 General Hospital
    1965-2026 Days of Our Lives
    1985-2026 EastEnders
    1987-2026 The Bold and the Beautiful`,

  /* ------------------------------------------------ KIDS' TELEVISION: years, channel: name ------------------------------------------------ */
  kids: `
    1955-1959 ABC: The Mickey Mouse Club
    1969-2026 PBS: Sesame Street
    1979-1990 Nickelodeon: You Can't Do That on Television
    1989-1995 Disney Channel: The All-New Mickey Mouse Club
    1991-1994 Nickelodeon: Clarissa Explains It All
    1994-2005 Nickelodeon: All That
    1996-2000 Nickelodeon: Kenan & Kel
    2001-2004 Disney Channel: Lizzie McGuire
    2003-2007 Disney Channel: That's So Raven
    2004-2007 Nickelodeon: Drake & Josh
    2005-2008 Nickelodeon: Zoey 101
    2005-2008 Disney Channel: The Suite Life of Zack & Cody
    2006-2011 Disney Channel: Hannah Montana
    2007-2012 Nickelodeon: iCarly
    2007-2012 Disney Channel: Wizards of Waverly Place
    2010-2013 Nickelodeon: Victorious
    2010-2014 Disney Channel: Good Luck Charlie
    2011-2015 Disney Channel: Jessie
    2013-2018 Nickelodeon: The Thundermans
    2014-2017 Disney Channel: Girl Meets World
    2014-2020 Nickelodeon: Henry Danger
    2017-2023 Disney Channel: Raven's Home
    2020-2024 Nickelodeon: Danger Force
    2024-2026 Disney Channel: Wizards Beyond Waverly Place`,
  /* cartoons: you're only a voice */
  cartoons: `
    1960-1966 ABC: The Flintstones
    1969-1970 CBS: Scooby-Doo, Where Are You!
    1981-1989 NBC: The Smurfs
    1987-1990 Disney Channel: DuckTales
    1991-2004 Nickelodeon: Rugrats
    1996-2003 Cartoon Network: Dexter's Laboratory
    1996-2004 Nickelodeon: Hey Arnold!
    1997-2004 Cartoon Network: Johnny Bravo
    1998-2005 Cartoon Network: The Powerpuff Girls
    1999-2009 Cartoon Network: Ed, Edd n Eddy
    1999-2026 Nickelodeon: SpongeBob SquarePants
    2001-2017 Nickelodeon: The Fairly OddParents
    2002-2007 Disney Channel: Kim Possible
    2005-2008 Cartoon Network: Ben 10
    2005-2008 Nickelodeon: Avatar: The Last Airbender
    2007-2015 Disney Channel: Phineas and Ferb
    2010-2018 Cartoon Network: Adventure Time
    2010-2017 Cartoon Network: Regular Show
    2011-2019 Cartoon Network: The Amazing World of Gumball
    2012-2016 Disney Channel: Gravity Falls
    2013-2026 Cartoon Network: Teen Titans Go!
    2016-2026 Nickelodeon: The Loud House`,

  /* ------------------------------------------------ FILMS: years when they're made, what kind, the name ------------------------------------------------
     kinds: hero (superhero), action, love, scary, drama, funny, space, family */
  films: `
    1950-1953 love Roman Holiday
    1950-1956 drama Rebel Without a Cause
    1957-1959 funny Some Like It Hot
    1958-1960 scary Psycho
    1960-1964 family Mary Poppins
    1960-1965 love The Sound of Music
    1962-1969 action Goldfinger
    1966-1968 space 2001: A Space Odyssey
    1970-1972 drama The Godfather
    1970-1973 scary The Exorcist
    1973-1976 action Rocky
    1974-1977 space Star Wars
    1975-1978 love Grease
    1975-1978 hero Superman
    1977-1979 space Alien
    1980-1981 action Raiders of the Lost Ark
    1980-1982 family E.T.
    1981-1984 funny Ghostbusters
    1982-1984 action The Terminator
    1983-1985 funny Back to the Future
    1983-1986 action Top Gun
    1984-1987 love Dirty Dancing
    1985-1988 action Die Hard
    1986-1989 hero Batman
    1988-1990 love Pretty Woman
    1988-1990 family Home Alone
    1990-1993 action Jurassic Park
    1991-1994 drama Forrest Gump
    1992-1994 drama Pulp Fiction
    1994-1996 scary Scream
    1995-1997 love Titanic
    1996-1999 space The Matrix
    1997-2001 family Harry Potter and the Sorcerer's Stone
    1998-2001 action The Fast and the Furious
    1998-2001 drama The Lord of the Rings
    2000-2002 hero Spider-Man
    2001-2003 action Pirates of the Caribbean
    2002-2004 love The Notebook
    2002-2004 funny Mean Girls
    2005-2008 love Twilight
    2005-2008 hero The Dark Knight
    2006-2008 hero Iron Man
    2006-2009 space Avatar
    2007-2009 funny The Hangover
    2008-2010 drama Inception
    2009-2012 hero The Avengers
    2010-2012 action The Hunger Games
    2010-2013 scary The Conjuring
    2012-2014 space Interstellar
    2013-2016 love La La Land
    2014-2016 hero Deadpool
    2015-2017 scary It
    2015-2018 hero Black Panther
    2016-2019 hero Avengers: Endgame
    2017-2019 drama Joker
    2018-2021 space Dune
    2019-2022 action Top Gun: Maverick
    2020-2022 scary Smile
    2020-2023 drama Oppenheimer
    2020-2023 funny Barbie
    2021-2023 love Anyone but You
    2021-2024 hero Deadpool & Wolverine
    2022-2024 drama Gladiator II
    2022-2024 family Wicked
    2023-2025 hero Superman
    2023-2025 space Avatar: Fire and Ash`,

  /* ------------------------------------------------ PRIZES ------------------------------------------------ */
  awards: { film: "Oscar", tv: "Emmy", globe: "Golden Globe", worst: "Golden Raspberry", music: "Grammy", video: "MTV Video Music Award", stream: "Streamy Award", adult: "AVN Award", book: "Pulitzer Prize", bookbig: "Nobel Prize", comedy: "Best Comedy Special", model: "Model of the Year", food: "Michelin star", game: "Player of the Year" },

  /* ------------------------------------------------ MUSIC: years, then the place, small to big ------------------------------------------------ */
  music: {
    small: ["The Cavern Club", "CBGB", "The Troubadour", "Whisky a Go Go"], middle: ["The Fillmore", "Paradiso", "Royal Albert Hall", "Red Rocks"], big: ["Madison Square Garden", "Wembley Stadium", "Maracanã", "Tokyo Dome", "Coca-Cola Arena Dubai"],
    festivals: ["1969-1969 Woodstock", "1970-2026 Glastonbury", "1985-2026 Rock in Rio", "1999-2026 Coachella", "2005-2026 Tomorrowland"],
    talent: ["1956-1975 The Amateur Hour", "1976-1995 Star Search", "1996-2026 The X Factor"], chart: "Billboard Hot 100", contest: "Eurovision Song Contest",
    labels: ["Capitol Records", "Atlantic Records", "Columbia Records", "Island Records"],
  },

  /* ------------------------------------------------ INTERNET: since which year ------------------------------------------------ */
  internet: { video: ["2005 YouTube", "2011 Twitch", "2017 TikTok"], photo: ["2010 Instagram"], adult: ["1953 a magazine, by mail", "1981 video tapes, by mail", "1998 your own website", "2016 OnlyFans"] },

  /* ------------------------------------------------ GAMES: years, then the name ------------------------------------------------ */
  games: `
    1978-1985 Space Invaders
    1980-1990 Pac-Man
    1981-1990 Donkey Kong
    1985-1998 Tetris
    1991-2026 Street Fighter
    1993-1999 Doom
    1996-2004 Quake
    1998-2012 StarCraft
    2000-2026 Counter-Strike
    2002-2012 Warcraft III
    2004-2014 Halo
    2009-2026 League of Legends
    2013-2026 Dota 2
    2015-2026 Rocket League
    2016-2024 Overwatch
    2017-2026 Fortnite
    2018-2026 PUBG Mobile
    2020-2026 Valorant`,
  teams: `
    T1 92
    Gen.G 90
    G2 Esports 88
    Team Vitality 88
    Natus Vincere 87
    Team Spirit 88
    FaZe Clan 85
    Fnatic 84
    Team Liquid 84
    Cloud9 80
    Team Falcons 86
    MOUZ 83
    Astralis 81
    Ninjas in Pyjamas 76
    100 Thieves 77
    Evil Geniuses 73`,

  /* ------------------------------------------------ FASHION ------------------------------------------------ */
  fashion: { houses: ["Chanel", "Dior", "Gucci", "Prada", "Versace", "Armani", "Saint Laurent", "Burberry", "Louis Vuitton", "Elie Saab"], covers: ["Cosmopolitan", "Elle", "GQ", "Harper's Bazaar", "Vogue"], weeks: ["New York Fashion Week", "London Fashion Week", "Milan Fashion Week", "Paris Fashion Week"], ads: ["Levi's", "Calvin Klein", "H&M", "L'Oréal", "Rolex"] },

  /* ------------------------------------------------ FOOD, JOKES, BOOKS ------------------------------------------------ */
  food: { shows: ["1963-1973 The French Chef", "1993-2012 Iron Chef", "2005-2026 Hell's Kitchen", "2006-2026 Top Chef", "2010-2026 MasterChef"] },
  comedy: { clubs: ["The Laugh Factory", "The Comedy Cellar", "The Comedy Store"], fringe: "Edinburgh Fringe", special: ["1975 HBO", "2013 Netflix"], tonight: ["1954 The Tonight Show"] },
  books: { list: "New York Times bestseller list", houses: ["Penguin", "HarperCollins", "Random House", "Simon & Schuster"], fair: "Frankfurt Book Fair" },
  studios: ["Universal", "Paramount", "Warner Bros.", "Columbia Pictures", "20th Century"], festivals: ["Cannes", "Venice", "Sundance", "Berlin"], shoes: ["Nike", "Adidas", "Puma", "New Balance"],

  /* the colors of the small badges: name, a colon, two colors. Whoever isn't in here gets a color by luck */
  COLORS: `
    Arsenal: red white
    Manchester City: skyblue white
    Liverpool: red gold
    Chelsea: blue white
    Manchester United: red black
    Tottenham: white navy
    Aston Villa: maroon skyblue
    Newcastle: black white
    Everton: blue white
    Real Madrid: white gold
    Barcelona: navy maroon
    Atletico Madrid: red white
    Atlético Madrid: red white
    Real Betis: green white
    Sevilla: white red
    Valencia: white orange
    Villarreal: gold navy
    Juventus: black white
    Inter: blue black
    Inter Milan: blue black
    AC Milan: red black
    Milan: red black
    Napoli: skyblue white
    Roma: maroon gold
    AS Roma: maroon gold
    Lazio: skyblue white
    Bayern Munich: red white
    Borussia Dortmund: gold black
    Bayer Leverkusen: red black
    RB Leipzig: white red
    Paris Saint-Germain: navy red
    Marseille: white skyblue
    Lyon: white blue
    Monaco: red white
    Al-Hilal: blue white
    Al-Nassr: gold blue
    Al-Ittihad: gold black
    Al-Ahli: green white
    Al Ain: purple white
    Al Wahda: maroon white
    Sharjah: white black
    Al Wasl: gold black
    Shabab Al Ahli: red green
    Al Sadd: white black
    Boca Juniors: blue gold
    River Plate: white red
    Flamengo: red black
    Palmeiras: green white
    Santos: white black
    Corinthians: white black
    Benfica: red white
    SL Benfica: red white
    FC Porto: blue white
    Sporting CP: green white
    Ajax: white red
    PSV Eindhoven: red white
    Feyenoord: red black
    Galatasaray: red gold
    Fenerbahçe: navy gold
    Beşiktaş: black white
    Inter Miami CF: pink black
    Los Angeles Lakers: purple gold
    Boston Celtics: green white
    Chicago Bulls: red black
    Golden State Warriors: blue gold
    Miami Heat: black red
    New York Knicks: orange blue
    UFC: red white
    WWE: black red
    T1: red black
    G2 Esports: black white
    Fnatic: orange black
    Cloud9: skyblue white`,

  /* ------------------------------------------------ LOGOS: your own pictures ------------------------------------------------
     Put the pictures into  unsorted/my-logos/  and write them down here, like this (without the two slashes at the front):
       // "Arsenal": "arsenal.png",
       // "UFC": "ufc.png",
     The name has to be exactly the same as in the lists above. */
  LOGOS: {
  },
};
