# School part 1: plan
Spec: ../specs/2026-12-27-school-design.md (approved 2026-12-27). Executed inline.
1. Art: cafeteria, gym, field, library, artroom, lab, principal, roof, playground, detention.
2. scripts/bl/school-games.js: BL.schoolGames[subject](host, level, stop) -> 0..1 for the six subjects.
3. scripts/bl/school-data.js: encounters and follow-ups (choices only), quiz bank.
4. scripts/bl/school.js: the page, rooms, moments, effects shown as chips, exams, report card, teachers, trouble, office.
5. People: classmates and teachers open in the close-up (kinds mate and staff, never romantic for pupils).
6. Old add-ons: school-life.js keeps only its events; school-menu.js and school-plus.js removed; leagues reachable from Gym and Club room.
7. tests/bl/test_school.py; update test_academics.py.
