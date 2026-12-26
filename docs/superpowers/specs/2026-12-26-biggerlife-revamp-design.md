# BiggerLife revamp, stage 1: Home, Life History, People

Date: 2026-12-26. Status: draft for the owner's approval.

## Intent

Revamp NaBlooLife into BiggerLife: keep its identity (a year-by-year life sim with
deep careers, crime, school and relationships) but let the player see their life
as places and people instead of lists of menus. The owner says the NaBlooLife
developers have given permission. The owner supplied two concept screens:
a Home room with a computer window for Life History, and a yard called "Your People".
See [Home](concepts/home.png) and [People](concepts/people.png).

## Goals

1. An upright-phone Home screen, a Life History window and a People yard that
   follow the two concepts.
2. Every existing feature stays reachable and existing saves keep loading.
3. The game stays playable after every step.
4. A look that later screens (Town, Work) can reuse.

## Non-goals (this stage)

- Town map, redesigned Work screen, new careers or game systems.
- Changing game rules, numbers or events.
- A separate landscape or desktop layout. Wide windows show the phone layout centered.

## Anti-goals

- Old menus with new colors and backgrounds only.
- Faces too small to tap, or a yard that needs zooming.
- Any lost feature or broken save.

## Constraints

- Plain HTML, CSS and JavaScript with no build step, as the game is now.
- Game entry is `game.html`, with `<base href="unsorted/">`. Core logic is in
  `scripts/core/`, feature packs in `unsorted/` and `scripts/tools/`.
- Also ships as Android, iOS and desktop apps with an offline bundle
  (`.github/workflows/`, `scripts/tools/gen-offline-manifest.js`). New files must be included.
- Base width 390px. Must work from 320px up, with safe areas respected.
- New text goes through the existing translation layer (`unsorted/i18n.js`).
  English is required; other languages may fall back to English.

## Approaches

- **A. New screens on the existing game (chosen by the owner).** New screens call
  the same functions the old menus do. Always playable, all features keep working.
  Some old-style menus remain for now, and old code limits some new ideas.
  `scripts/core/34-v2-ui.js` already does this for the School screen.
- **B. Rebuild from scratch.** Clean and free, but a very long time before it matches
  the current game (over 80,000 lines in `scripts/core` alone).
- Reskinning colors and backgrounds was ruled out: it cannot produce the concepts.

## Screens

### Shared frame
- Bottom tabs: **Home, People, Work, Town**. Until redesigned, Work opens the
  existing job/school screen and Town opens the existing Activities list.
- Existing Assets and main menu stay reachable: Assets from the money chips,
  main menu from the top-right button.

### Home
- Top: name card (flag, name, job or school, age) opening the existing profile.
  Below it, Bank Balance and Cash chips. News ticker above.
- Middle: the player's full body standing in a room. The room changes with life
  situation, at least: child bedroom, modest home, comfortable home, mansion, prison cell.
- Bottom, above the tabs: a short Life History card with the latest line; five stat
  bars (Happiness, Health, Smarts, Looks, Fame when famous); a large **Next year**
  button with **1 week** and **Back** beside it. These run the existing actions.
- Other things the old main screen shows (popups, badges, baby card, supernatural
  indicators and so on) must still appear or stay reachable.

### Life History
- Pulling up or tapping the card opens a full-height window styled as the concept's
  computer browser ("Life History" tab, address bar, close button).
- Shows the existing story log, newest at the bottom, grouped by year, scrolled to newest.

### People ("Your People")
- A yard that scrolls sideways. Living parents, family, partners, exes and
  friends appear as full bodies with name and relationship bar, including those
  abroad or in prison (tagged). Pets and coworkers stay in the list (builder check call).
- "You" starts in view, closest relationships nearest and in front. Exes stand at
  the back with an "Ex" tag. About 6 people in view at once; tap targets at least 44px.
- Top: hanging portraits of deceased relatives with birth and death years, and a
  Family Tree sign opening the existing tree.
- Filters: Everyone, Family, Love, Friends.
- Tapping a person opens the existing actions for that person.
- Buttons: Make Friends, Memories, Spend Time With All.
- A list button opens the old Relationships list, so nothing is unreachable
  (pets, coworkers and other special sections).
- One status line, for example "13 people. Zawaha has not seen you in years.",
  from the existing last-seen value on each person.

## Name and branding
- New screens say BiggerLife. "BitLife" text on screens the player sees is replaced.
- The window title and new screens say BiggerLife. App packaging names, icons and
  splash art change in a later stage. App IDs and save keys do not change.
- Art that belongs to others is not used in the new screens: clothes with brand
  logos are shown as plain versions (the saved outfit is not altered), and new
  screens use their own icons instead of Apple emoji. NaBlooLife's own art,
  including faces, is covered by the developers' permission.

## Art
- The owner has no separate art files. The builder draws rooms, yard and
  characters as original vector art in code, in the warm illustrated style of the
  concepts. It will be simpler than the concepts.
- Each room and yard background is one swappable picture file, separate from the
  buttons, text and characters, so painted art can replace it without code changes.
- Characters improve on the current code-drawn body and keep the player's face,
  hair and outfit.

## Done means
- A new life and an existing save can both be played from birth through several
  years using only the new Home and People screens plus the old menus they open.
- Checked in a real browser at 320, 390 and 430px widths, with no page errors.
- People yard checked with 0, 1, 13 and 50 living relationships.

## Left to the builder
File layout, how scenes are drawn and cached, animations, exact colors and type,
ordering rules inside the yard, which old function each button calls.
