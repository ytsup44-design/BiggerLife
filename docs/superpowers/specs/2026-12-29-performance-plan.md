# Speed: what is slow, how to fix it (measured 29 Dec, CPU slowed 4x, about 24 Mbit)
Not started; needs the user's yes.
- Start: 371 script files, 18 MB raw, 5.8 MB zipped, all blocking. Ready after 13.6-16.1 s, fully loaded 22.6-24 s.
  Trial (esbuild whitespace+syntax minify, contiguous script tags joined into 5 files, no page errors): ready 6.3-6.6 s, loaded 17.8 s. zipped 4.6 MB.
  1. Build step in the deploy workflow joins and minifies; source files stay as they are.
  2. Load only when needed: zxcvbn 0.83 MB, wiki-words 0.48, serial-killer 0.38, church, invest, drugs, mafia, cartel, arttheft, job-events-careers.
  3. Service worker: cache first for files with a version number (today it asks the network first).
- Town opens in 1.9 s (one block of 0.93 s); People 0.6-0.8; card 0.7; Assets 0.5-0.9; Work 0.4; Next Year 0.15-0.8; save 0.2-0.5.
  4. Town and Assets: draw what is on screen first, the rest afterwards (as People does since today).
  5. Save after the screen has moved on; keep old history smaller (life file 1-4.8 MB).
- Always busy: start screen animation (freelife.js) keeps running after the game has started; 43 MutationObservers, 46 timers; People redraws while nothing happens (style 18%).
  6. Stop hidden animations; one shared timer and observer.
Note: performance.getEntriesByType("resource") is capped at 250, so the number of requests is higher than that.
