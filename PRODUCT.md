# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Casual sandbox players who want to live out a life in a simulation for fun, usually in short sessions in a browser. Mobile web on phones is the main case the game is built around. Secondary audiences are not confirmed.

## Product Purpose
A life simulation game (NaBlooLife, also titled YOURLIFE in the update log) served at www.nabloolife.com. The player builds a life year by year. Success for the player means a life that feels varied and alive. Success for the product is not yet confirmed.

## Positioning
One sim covers many life paths in a shared engine: careers (including an astronaut career), crime (Gang Bang, My Cartel, Mafia), school, relationships, prison, sports and more. The breadth of paths in one game is the claim.

## Operating Context
- Played in a browser. The iOS and Android apps are webview shells around the same web app (`webview-ios`, `webview-app`).
- The game shows a phone-frame interface that detects the device viewport width and adjusts the frame to match.
- Players can export and import saves as JSON.
- Content packs and mods (`mod/`) extend the game.
- Themes include crime, prison, addiction, and sex and relationships, so content is mature.

## Capabilities and Constraints
- Life events, stats, jobs, relationships, crime, prison, sports and career paths, with a save and load system.
- Offline support through a service worker (`sw.js`) and an offline bundle.
- Desktop build through Electron (`desktop/`).
- Database support through Neon (`neon/`).
- Open decisions: whether any constraints beyond these need recording.

## Brand Commitments
- Name: NaBlooLife, with YOURLIFE used in the update log. Which name is the public brand is an open decision.
- The existing visual look is not confirmed as a commitment. Any redesign is a separate decision for the new-work step.

## Evidence on Hand
- QA reports in `qa-report/` (summary and issue files).
- Tests in `tests/` and end-to-end scripts in `neon/`.
- Update log in `UPDATE-LOG.md`.
- No press, testimonials, usage data or case studies were found. Do not invent them.

## Product Principles
- Breadth of life paths over depth in any single path (from the confirmed positioning).
- Open decision: further principles, to be confirmed with the product owner.

## Accessibility & Inclusion
Not established. Open decision: is there a required standard (for example WCAG level) for the game?
