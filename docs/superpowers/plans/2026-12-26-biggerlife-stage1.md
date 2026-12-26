# BiggerLife Stage 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox syntax.

**Goal:** Upright-phone Home, Life History and People screens on top of the existing game.

**Architecture:** Reshape the existing main screen (keep #log, #stats, #ageBtn, #weekBtn, .profile and their listeners) and add one People view. New code in scripts/bl/, style in style/bl.css, scene pictures in unsorted/bl/.

**Tech Stack:** plain JS/CSS/SVG, no build step; tests are pytest + Playwright.

**Spec:** docs/superpowers/specs/2026-12-26-biggerlife-revamp-design.md

## Global Constraints
- 320px minimum, 390px base, wide windows show the phone layout centered; tap targets >= 44px.
- No game rule changes. Save keys and app IDs unchanged. Existing features stay reachable.
- New UI says BiggerLife; no Apple emoji images in new UI; branded-logo clothes drawn plain.
- Each room/yard background is one swappable picture file.

## Review Focus
1. Death, then new life or continuing as a child: screens refresh, nothing stale covers the death screen.
2. Loading an old save: Home and People show that life.
3. Very long or hostile names (markup characters): shown as text, never break layout.
4. Back from a person's menu returns to the yard, not the old list.
5. Prison, 1800s era, infant: a sensible room, no errors.

## Tasks (each: failing test in tests/bl/, implement, pass, commit)

### Task 1: Frame and tabs
Files: scripts/bl/frame.js, style/bl.css, game.html; tests/bl/conftest.py, tests/bl/test_frame.py
Produces: window.BL = {tab(name:'home'|'people'), current():string, onChange(fn)}; #blTabs with [data-bl=home|people|work|town].
- test_tabs_present_and_old_nav_hidden; test_title_is_biggerlife; test_work_and_town_open_old_screens (#sTitle text); test_money_opens_assets; test_wide_window_stays_phone (no html.pc, .phone width <= 440)

### Task 2: Scenes and character
Files: scripts/bl/figure.js, unsorted/bl/{room-child,room-modest,room-comfy,room-mansion,room-prison,yard}.svg; tests/bl/test_figure.py
Produces: BL.roomKey(state):'child'|'modest'|'comfy'|'mansion'|'prison'; BL.figure(person:{look,g,age,outfit?,seed}):HTMLCanvasElement (360x720); BL.plainOutfit(wardrobe):{top,bottom,shoes}
- test_room_key (age<13 child; state.prison prison; money>=5e6 mansion; >=2e5 comfy; else modest); test_brand_clothes_drawn_plain; test_figure_draws_pixels

### Task 3: Home
Files: scripts/bl/home.js, style/bl.css; tests/bl/test_home.py
Produces: #blRoom[data-room], #blCard (latest log line)
- test_room_and_character_visible; test_next_year_ages_one; test_card_shows_latest_line_as_text; test_no_overflow at 320/390/430

### Task 4: Life History window
Files: scripts/bl/history.js; tests/bl/test_history.py
Produces: BL.history.open()/close(); #blHistory containing the original #log
- test_card_opens_window_scrolled_to_newest; test_new_entries_appear; test_close

### Task 5: People yard
Files: scripts/bl/people.js, scripts/tools/core-exports.js (drop relations-hall); tests/bl/test_people.py
Produces: BL.people.list():[{key,kind,obj,name,rel,age,tag}]; #blPeople with .bl-person[data-key], .bl-portrait, filters [data-f]
- test_yard_counts 0/1/13/50; test_you_in_view; test_ex_tagged_back; test_dead_become_portraits; test_tap_opens_menu_and_back_returns; test_filters; test_list_button_opens_classic; test_status_line; test_name_with_markup_is_text

### Task 6: Whole-game check
Files: tests/bl/test_play.py
- test_live_60_years_no_page_errors; test_death_screen_not_covered; test_save_reload_keeps_life
- node scripts/tools/gen-offline-manifest.js lists the new files (check only; CI regenerates)
