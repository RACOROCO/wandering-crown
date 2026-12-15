# WANDERING CROWN — Patch Notes

## v0.1.2 — 2026-12-15 · Home-screen install (PWA)
- The game can now be **installed as an app** from the phone browser like the other games: `manifest.json` (fullscreen, landscape), service worker `sw.js` (offline play, network-first updates), crown icons 192/512.
- Title screen shows an **⤓ Install App** button when the browser allows installing (Android Chrome); on iPhone it shows "Share ▸ Add to Home Screen".
- Inline crown favicon.

## v0.1.1 — 2026-12-15 · Operator feedback round 1
- Prince healing moved from SHIFT to **Q** (hold). Mending and striking now work at the same time; the prince still cannot move while mending.
- Enemy units now **march out from the GOAL line** (the frontier). The standing garrison that waited near the frontier was removed: those units now leave the line one by one in the first seconds, and chapter bosses march out at 6 s. No enemy can stand or be knocked behind the goal line, so ranged foes can no longer shoot from a safe zone.
- Bot sim (no upgrades, 40 stages): same curve as v0.1.0 — stages 1–25 won, the late chapter IV wall remains, no timeouts.
- New dev dashboard `dashboard/Dashboard_방랑의 왕관_(ver …).html` with collapsible patch notes.

## v0.1.0 — 2026-12-15 · First playable build
- New game: **WANDERING CROWN — The Prince's Odyssey** (방랑의 왕관 : 황야의 왕자), inspired by the Flash action-defense game "Prince of War 2". All names, art, music and stages are original.
- Prince: WASD / arrow movement, SPACE = 5 random sword arts (Crescent Cut, Heaven Cleave, Piercing Thrust, Rising Moon, Whirlwind), hold SHIFT = mend (cannot move or strike), 12% critical hits, revives after 8 s.
- 15 mercenaries from 30 G (Militia) to 300 G (Aurelian Dragon), each with 3 custom attack motions (45 in total); 12 enemy types + 4 bosses.
- 40 stages in 4 chapters, each with its own summon range (Lo–Hi), a standing frontier garrison, and a boss guard on stages 10/20/30/40.
- Win: one soldier crosses the enemy frontier. Lose: one enemy crosses the Last Stand.
- Card hover tooltip with ATTACK / DEFENSE / SPEED shown as 10 stars; sealed cards explain the stage's range.
- 3-star rating → Crown Shards → Royal Armory (6 upgrades × 5 ranks). Codex for all units. Auto-save.
- Procedural Web Audio soundtrack: drone + wind + lone duduk-style lead + lyre (dorian/phrygian per chapter); frame drums rise in battle. All SFX synthesized.
- All UI text in English with the Gungsuh typeface.
- Mobile: virtual stick + STRIKE / MEND buttons, auto-fit screen.
- Test harness: `?sim=1&from=1&to=40&up=0` (bot sim), `?stage=N&bot=1` (watch the bot), `?stage=N` (jump to a stage).
