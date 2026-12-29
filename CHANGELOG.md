# WANDERING PRINCE — Patch Notes

## v0.9.1 — 2026-12-29 · Full speed again after a boss kill, Army of Death back to 1.2× size
Operator sent a gameplay recording (Impossible stage 26) and 3 requests.

- **The game no longer stays slow after a boss dies.** Killing a chapter boss set the game speed to 35% (50% when Azrakael rises again), and only the end of the battle ever restored it. The slow motion is now timed on the real clock and is over after about 1.1 s.
- **Army of Death size**: soldiers, bosses, the Giant of Bones and the Archfiend are all 1.2× their original v0.8.0 size (were 2× and 1.3×). HP, attack and pace are unchanged.
- **Healing circles no longer burn the ground white.** Priestesses standing together share one circle, and overlapping circles split their light. The healing itself is unchanged. Several dragons breathing at once share the glow in the same way.
- The key hint on the title screen breaks between keys instead of leaving one word alone.
- Measured with the same 36-unit scene: 9 s after a boss kill the old version still ran at 35% speed although it drew 54 frames a second; now 100%. The healing circles cost only about 2 ms a frame.
- **Bot sims** (Impossible, 5 runs per stage): 123/200 wins (138/200 before the size change).

## v0.9.0 — 2026-12-29 · Azrakael's last phase, a harder Army of Death, physically based light, smoother battles
Operator asked for 10 things after playing Impossible stages 1–40.

- **No more win past a living boss.** Cerberus' Hell Charge used to carry him behind the player's army, which then walked into the enemy gate while he was still alive. The charge is shorter now and pushes every mercenary back with it. The same rule covers Abyss Step, and no mercenary can walk past any living boss.
- **The Army of Death is bigger and stronger**: soldiers ×2 in size (bosses, the Giant of Bones and the Archfiend ×1.3), HP ×1.5, attack ×1.3. The number of soldiers per stage is unchanged; they come at shorter intervals.
- **War supplies and Soul Essence** (added to keep Impossible clearable): more starting gold and gold income in Impossible, and later chapters pay more essence (first clear 4 / 7 / 10 / 13, again 2 / 4 / 6 / 8). Stages already cleared are paid the difference once.
- **Azrakael's last phase.** At 0 HP the Monarch rises again as **Azrakael, the Twisted Monarch**: 120,000 HP, attack ×1.5, no fixed skill order. Each skill is announced with a cut-in and a progress chip:
  - Procession of Fallen Kings — calls the boss of chapter I, II or III (half HP, one signature skill), 25 s cooldown
  - Rays of Annihilation — a random number of magic circles open at the enemy gate and fire across the whole map
  - Death Scythe — a map-sized reaper swings; 30–50% of max HP
  - Real Meteor — covers the whole map, with much stronger neon marks
  - The Last Apocalypse — everything in front of him, floor to ceiling; 40% of max HP. The ground behind him is safe
- **Physically based light.** Units, props and battlefields are lit by a WebGL pass (normal, roughness, metal and shade per pixel, a sun with cast shadows, colour grading per battlefield). `?pbr=0` turns it off.
- **Smoother with many units.** The slowdown came from redrawing every unit from vector strokes on every frame. Units are now drawn from prepared pictures: 54 units on an Intel UHD 620 went from 86 ms to 41 ms per frame on average. The battlefield is prepared while the briefing is open, so the first battle starts sooner, and a retry starts at once.
- **Aurelian Dragon's Sun Breath** is a flame that sprays forward from the mouth instead of a straight beam.
- **Sun Priestess' healing zone** is a faint turning magic circle instead of a dashed ring.
- **Ending credits** play on the stage-40 battlefield of the difficulty just finished.
- **Bot sims** (Impossible, armory 10, Legacy 10, affordable engravings, 5 runs per stage): 138/200 wins (69%); v0.8.0 was 74/80 (92%). Extreme is unchanged (119/120).
- Tests: `smoke_dk.py` gains a `lord` part (13 checks); the test browser uses the real GPU.

## v0.8.0 — 2026-12-29 · Impossible difficulty: the Army of Death, 4 art-book bosses, the Death Archfiend, Transcendence
Operator asked for a difficulty beyond Extreme, with a new army, bosses that follow the art book, a rival "Death Archfiend" and armory stats that keep growing.

- **Impossible** opens after Extreme stage 40 (map tab 4, key 4). Four new battlefields — Gate of Hell, Spires of Black Magic, Graveyard of the Sky, Throne of the End. All four prince skills work from stage 1. To look around before clearing Extreme, add `?open=impossible` to the address: every Impossible stage is open and nothing is saved.
- **The Army of Death: 12 new soldiers**, all original designs — Gravecrawler, Skull Thrower, Shroud Pikeman, Coffin Bearer, Ribbow Archer, Headless Reaver, Nightmare Lancer, Bell Necromancer, Tomb Hulk, Ossuary Mortar, Wailing Reaper, Death Marshal. HP and attack are 157–176% of the same-tier Ash Host unit.
- **Undying.** A soldier killed by a mercenary may stand up once more with 45% HP where violet fire burns. A foe slain by the prince never rises.
- **4 chapter bosses drawn after the operator's art book**, each with its own moves, floor marks and effects. HP and attack are about 150% of the Extreme boss of the same chapter:
  - **Cerberus of the Hell Gate** (10) — Triple Devour, Hell Roar, Hellfire Breath (the heart lies bare after it: damage ×1.5), Hell Charge, Open the Hell Gate.
  - **Morgath, the Dark Wizard** (20) — Soul Orb, Meteor Shower, Apocalypse, Summon Giant of Bones, Soul Bind, Corpse Burst.
  - **Varganon, Colossus of Ruin** (30) — Grave Fist, Falling Gravestones, Brand of Gravity, Slam of Ruin, Soul Harvest (hit him hard to break it), Funeral of the Earth.
  - **Azrakael, Monarch of the End** (40) — Reaper's Sentence, Eclipse of Death, Soul Prison, Descent of the Dead, Black Chalice (break the shield in 6 s), Judgement of the Throne, Declaration of the End (three waves over the whole field, with safe circles).
  - Strong attacks always mark the ground first. Bosses change phase at the yellow lines on the boss bar.
- **The Death Archfiend** comes for the prince on every 5th stage (0:22, or 1:10 on boss stages) with four skills of his own: Soul Crescents, Abyss Step, Grasp of the Dead, Eclipse of the Dead King. Defeating him gives 250 gold, Surge +40% and +1 Soul Essence on victory.
- **Transcendence** — six armory stats with no last rank, after the Royal Legacy. Impossible clears pay Soul Essence (first clear 4, again 2, 3 stars +1, boss stage +2, Archfiend +1; 3 spare shards = 1). Every 10th rank is a breakthrough worth 3 extra ranks. Counts only in Impossible.
- **Bot sims** (Impossible, armory 10, Legacy 10, 4 runs per stage): 139/160 wins with the engravings a player could afford by each stage, 30/80 without any. Extreme is unchanged (74/80; it was 75/80).
- **Field Events page has two tabs**: Random Events and The Army of Death.
- **Fixed**
  - The "Prince Stats" buttons on the title, map and pause screens showed the result-screen text ("Time {0} · Kills {1}…") since v0.7.0.
  - Changing the language during a battle turned the four skill icons into the numbers 0–3.
- Tests: new `tools/test/smoke_dk.py` (23 checks, `ui` and `boss` parts can run side by side) next to the 49 checks of `smoke.py`. Each test browser now gets its own free port. Sim flags `tr=<rank>|auto` and `dd=`.

## v0.7.1 — 2026-12-28 · Art-book skill icons, stronger skill effects, skill bar moved to the top right
Operator asked for 2 things after comparing the in-game skills with the GPT art book.

- **Skill icons are now the art-book icons.** The four icons (Z · X · C · V) are cut straight from the operator's skill art book and used on the skill bar, the "new skill" popup and the stats panel. The key letter is shown by the game, so the art book's letter badge was painted out.
- **Stronger skill effects (drawn once, reused every frame).** 14 big effect pictures are drawn when an Extreme battle starts, with real glow (blur bloom), and reused every frame, so the effects can be larger without slowing the game:
  - **Z** — thick golden crescent blades (about 1.5× bigger) with a white-hot edge, energy streaks and trailing sparks; slower flight (960 px/s) so they stay on screen longer; a golden star burst on every hit.
  - **X** — a long blue lance of light from start to end, blue energy wrapped around the prince while dashing, afterimages, and a crystal shard burst at the end.
  - **C** — a large royal magic circle on the ground (two layers turning in opposite directions, runes, a hexagram and a crown emblem), a tall pillar of violet light and a big floating crown with back-light rays.
  - **V** — large flame wings with separate feathers, a fire explosion on landing, a burning ring of fire, and a phoenix rising from the blast.
  - When a skill is cast, the battlefield behind the units dims for a moment (longer for C and V) so the skill stands out; C and V also flash the screen and V adds a short hit-stop on landing.
- **Skill bar moved to the top right**, under the Pause button, so it never covers the battlefield or the units. It stays clear of the boss bar on every screen width. Phone slots are a little bigger (50 px).
- Regression test grows to 49 checks (art-book icons, bar position, effect pictures).
- **Phones get the same look.** Devices without canvas blur (older iPhone Safari) now get the same glow by shrinking and stretching the picture back, instead of a weaker look; the blur check tests real pixels. Only the skills open on the stage are drawn ahead, so phones wait less at the start. Checked on a phone-sized screen: all four skill buttons cast by touch, and both glow methods look the same. The phone app cache is refreshed (wc-0.7.1-b).

## v0.7.0 — 2026-12-28 · Prince skills Z X C V (Extreme), Today's Boon, prince stats (S), reinforcement caches, heal while moving
Operator asked for 7 things.

- **Prince skills (Extreme only).** One more skill opens with each chapter: stages 1–10 Z · 11–20 Z X · 21–30 Z X C · 31–40 all four. A gold popup "A new skill learned!" shows the first time each one opens. Effects follow the skill design folder (MD spec + art book); the numbers are tuned to this game, where the prince's basic hit is 100%:
  - **Z · Prince's Strike** — 3 golden crescent waves, 150% each (450% to the first foe hit). Each wave cuts up to 5 foes and loses 20% for every foe it has already cut. Cooldown 8 s.
  - **X · Prince's Dash** — dashes 330 px the way you are moving, leaving blue afterimages. 120% to everything on the path and a 120% shockwave at the end. The prince can't be hit while dashing. Cooldown 8 s.
  - **C · Royal Blessing** — violet rune circle, a crown and a light pillar. 50% damage and a 1.5 s stun to nearby foes (bosses 0.4 s, Tyrant Prince 0.8 s), then prince attack +50% for 8 s. Cooldown 18 s.
  - **V · Phoenix Wings** — the prince leaps on wings of flame (can't be hit in the air), lands and sets off 3 fire rings of 200% each (bosses ×0.6). A phoenix rises from the impact. Cooldown 24 s.
  - Skill bar at the bottom right with the key, a cooldown sweep and the stage each locked skill opens at. On phones the 4 slots sit next to STRIKE and work by touch.
  - Bot sims (Extreme, all upgrades 10, no Legacy, 2 runs per stage): without skills 61/80 wins, 186 prince falls, 114 s average. With skills: 75/80 wins, 22 falls, 84 s. Boss stages 20 and 40 are still the hardest.
- **Today's Boon** (title ▸ "Today's Boon", key D). Enter today's date as YYMMDD to get **ally attack +15%** or **ally damage taken −15%** for 20 real minutes. Once a day, by the device clock. Seven days in a row raises it to 20%. The title button glows while today's boon is unclaimed, and a timer chip shows in battle.
- **Prince stats panel** (S on the title, map, armory, units and result screens; P → S in battle, because S moves the prince). Shows HP, attack (and boosted attack), crit chance, defence, speed, heal rate, Surge multiplier, active boons, and every skill with its cooldown or unlock stage.
- **Lucky Caches can now bring reinforcements.** 7 new results summon free popular mercenaries around the prince: 2 Sun Priestesses, 2 Ember Magi, 1 Stone Bastion, 1 Ballista, 2 Gryphon Riders, 1 Minotaur or 2 Aurelian Dragons (29.4% in all), with a light pillar and a banner. The Field Events page lists all 7.
- **Heal while moving.** Holding Q (or HEAL) no longer stops the prince: he walks at full speed while healing (it already worked with attacking).
- **Thunder Crag rain** now falls in its own direction: every streak points the way it moves, in 3 depth layers, and splashes on the ground.
- **Armory: sticky header.** The title and shard count stay at the top while you scroll. Descriptions now wrap only between meaning units, never in the middle of a phrase.
- The Legacy stat "Royal Strike" is renamed **Keen Eye** so it doesn't share a name with skill Z.
- Sim flags `&sk=0` (no skills) and `&daily=atk|def`; regression test grows to 48 checks.

## v0.6.0 — 2026-12-27 · Royal Legacy (4 new Extreme armory stats), two-row armory ranks, business strategy on the dashboard
Operator asked for 4 things.

- **Royal Legacy** — a new armory group for players who maxed every upgrade around Extreme stage 14. It opens with Extreme (clear Hard 40), has 10 ranks per stat at 3 shards each (120 shards in all), and counts **only in Extreme**:
  Royal Strike (prince crit chance +2% per rank, 12% → 32%), Surge Might (Surge gauge fills 3% faster and its shockwave hits 8% harder per rank), Spoils of War (enemy gold +5% per rank), Battle Rhythm (mercenary attack speed +2.5% per rank). Violet pips and icons set it apart.
- **Armory ranks 6–10 now sit on their own second row** under ranks 1–5 (red for Hard ranks, violet for Legacy), instead of trailing on the same line.
- **Bot sims (Extreme, all upgrades 10, 4 runs per stage):** chapter IV wins 22/40 with no Legacy, 34/40 with Legacy 5, 37/40 with Legacy 10; rival and boss stages stay the hardest (stage 40: 2/4).
- **Dashboard: new "business strategy" section** — comparison with released games (Stick War: Legacy, The Battle Cats, Grow Castle, Kingdom Rush), acquisition stages, funnel gaps, a no-pay-to-win monetization plan, daily-reward designs (awaiting approval) and launch selling points.
- **One dashboard, three menus** (follow-up order): Development · Benchmark of similar games · Business strategy. The strategy page is no longer a separate file in `dashboard/`; its sources live in `tools/dashboard/` (`strategy.html`, `benchmarks.json`). The benchmark scores 6 released games against 5 weighted criteria (direct control 25, summon lane 25, progression 20, web→mobile route 15, fair BM 15): Stick War: Legacy 84, Kingdom Rush 72, The Battle Cats 64, Age of War 62, Royal Revolt 2 61, Grow Castle 39 — with an update log and a next-check date.
- Sim flag `&lg=N` sets every Legacy rank; regression test grows to 41 checks.

## v0.5.0 — 2026-12-27 · EXTREME difficulty (new battlefields, rival Tyrant Prince, Meteor Rain), Bastion wall, heal stacks, field-events page, thicker boss bar, keyboard everywhere
Operator asked for 9 things.

- **Prince Surge buff 6 s → 10 s** (timer chip and texts updated).
- **Hard/Extreme stage 40: the Obsidian Wyrm is drawn 1.5× larger** (body, reach circle and hit size); its HP is unchanged.
- **Sun Priestess zones stack visibly:** standing in 3 priestesses' zones shows **+3** next to the prince's HP bar and a "Priestess healing zone ×3" chip at the top left (each priestess really heals on her own).
- **Stone Bastion wall:** when 3 or more Stone Bastions stand together (each within 160 px across and 80 px in depth), they lock shields — **armour ×1.3** (0.45 → 0.585, damage taken −24%). Linked bastions glow neon blue with dashed links between them, and a "Bastion wall" chip shows how many are linked.
- **Field Events page** (title ▸ "Field Events", key I): Lucky Cache count odds (0/1/2 = 25/45/30%) and every effect with its chance (gold 25%, Fury / Bulwark / Deadeye / Gale 16.7% each, Surge spark 8.3%), Meteor Rain odds and rules, and the Tyrant Prince rules — read from the live game data.
- **Boss bar:** shorter (460 px) and much thicker (20 px bar in a 62 px panel) with the boss portrait, a gloss and 10% ticks. When no boss is out it shows the rival Tyrant Prince.
- **Line breaks by meaning unit:** Korean text never breaks inside a word any more (`word-break: keep-all`), all panels use balanced wrapping, and long notes (Extreme, Field Events) break at sentence/meaning boundaries.
- **Keyboard everywhere (PC):**
  - Title: Enter begin · H how to play · I field events · Q armory · U units · B music track.
  - Map: arrows/WASD pick a stage (cyan outline), Enter opens it · 1/2/3 Easy/Hard/Extreme · Q armory · U units · E ending · Esc title.
  - Result: Tab next · R retry · E ending (stage 40). Units screen: ←/→ switch tabs. Every button shows its key.
- **EXTREME difficulty** (unlocks after clearing Hard stage 40):
  - **4 new battlefields:** I *Molten Rift* (volcanoes, lava cracks, rising embers) · II *Twilight Battlefield* (giant low sun, fallen banners and swords) · III *Thunder Crag* (rain and lightning strikes) · IV *Eclipse Citadel* (black sun with a burning corona, the Tyrant's citadel, braziers).
  - **Every mercenary unsealed** in every stage (Shift+1–5 summons the 11th–15th card), and the enemy draws from 3 more soldier kinds each way (vanguard column and queue).
  - **Rival: the Tyrant Prince** rides out at 0:22 on stages 5, 10, 15 … 40. He moves freely (150 vs your 178), passes your front line and hunts archers, casters and healers first. He starts at **70%** of your prince's HP and attack and grows **+6% every 5 stages** (≈105% at stage 40). At 30% HP he retreats to heal. Defeat him: +250 gold, Surge +40%.
  - **Meteor Rain** (Extreme's own field event): 0/1/2 per stage (30/45/25%), 8 meteors with red landing circles 1.1 s ahead; they hit both armies (soldiers 22% HP, prince 10%, bosses 3%, short stun).
  - Lucky Caches from stage 1. Enemy HP ×2.5→2.14, attack ×1.95→1.67, gold ×1.45 (highest early), elites from stage 6, faster watchtower.
  - Bot check (Extreme, 4 runs per stage, all armory ranks 10 + treasures): chapter I 40/40, II 31/40, III 33/40, IV 19/40; rival stages are the spikes. Hard is unchanged.

## v0.4.0 — 2026-12-27 · Renamed to Wandering Prince, How to Play, Hard armory ranks 6–10, Lucky Caches, healing aura, boon timers
Operator asked for 7 things (after clearing Hard up to stage ~9).

- **New name: 방랑의 왕자 · WANDERING PRINCE** ("The Last Heir's Odyssey"). Every "crown" in the game text is gone, in all 4 languages:
  - Crown Surge → **Prince Surge** (왕자 해방); Crown Shards → **Royal Shards** (왕실 조각); The Crown's Mercenaries → The Prince's Mercenaries;
  - Sun King's Crown → **Sun King's Armour** (new golden-armour icon); stage "Hollow Crown Inn" → "Hollow Throne Inn"; story lines, ending and unit lore reworded.
  - Kept on purpose so installed apps and saves keep working: the web address (`wandering-crown`), the file name `WanderingCrown.html` and the save key.
- **Result screen keys:** **Tab** = next stage, **R** = fight again (Enter still works). Tab also marches from the briefing, so Tab → Tab starts the next stage.
- **Royal Armory ranks 6–10 (Hard).** Easy still caps every upgrade at 5. After clearing stage 40, each upgrade can be forged up to rank 10 (red pips, 3 shards per rank). Ranks 6–10 count only in Hard battles. Muster Drill ranks 6–10 give −4% each (−60% at rank 10).
- **How to Play** (title screen button, or H): 10 illustrated slides — goal, move, strike, heal, summon, gold, War Banner, Prince Surge, growth, Hard & Lucky Caches. ← / → or the buttons to page, Esc to close; PC keys and the mobile button for every action; 4 languages.
- **Sun Priestess healing zone is visible:** a very faint golden aura with a dashed edge around every allied healer (the exact area her heal reaches), and a green **+** next to the prince's HP bar while he stands inside one.
- **Prince Surge, checked and reported:** the gauge *accumulates* from kills during a stage (reset each stage); firing it is an instant shockwave plus a **6-second buff** (+30% attack speed and move speed for mercenaries). It did not show its time left — now it does.
- **Boon timers** (top left, under the War Banner button): Prince Surge and every Lucky Cache boon show a chip with the name, seconds left and a shrinking bar; it blinks in the last 3 s.
- **Lucky Caches (Hard, stage 21+):** a neon box with a light beam may appear on the field — **0, 1 or 2 per stage** (25% / 45% / 30%), never more. Walk the prince over it within 26 s. One random effect:
  - **gold** +50–300; **Fury** all allies attack +20% (30 s); **Bulwark** allies take −20% damage (30 s); **Deadeye** every prince strike is critical (30 s); **Gale** prince moves ×2 (30 s); **Surge spark** gauge +50%.
- **Bot check** (Hard, 4 runs per stage, with treasures):

  | Armory | Chapter I | Chapter II | Chapter III | Chapter IV |
  |---|---|---|---|---|
  | prince 7, Barracks 5 | 40/40 | 40/40 | 39/40 | 27/40 |
  | all ranks 10 | 40/40 | 40/40 | 40/40 | 38/40 |

  Caches in Hard 21–40 runs: 0.8–1.0 per stage on average, at most 2, none below stage 21.

## v0.3.0 — 2026-12-26 · Ending credits, Hard difficulty, treasures, new dragon breath, 3 new music tracks
Operator cleared stage 40 and asked for 7 things.

- **Ending credits after stage 40.** The first clear plays a 44-second ending: the prince walks home at dawn with his army and the golden dragon while the epilogue and credits roll (director: the operator). Then an unlock panel appears. Skip with Esc / Enter / Skip. It can be watched again from the map (Ending button) or from the stage 40 result screen.
- **Treasures** (unlocked by clearing stage 40; switch on or off in a new Royal Armory section):
  - **Sun King's Crown** — golden royal armour; Crown Surge fills 15% faster.
  - **Banner of Dawn** — every battle begins with War Banner level 1.
- **Difficulty: EASY / HARD / EXTREME.** Easy is the game so far. **Hard** unlocks after clearing stage 40 on Easy. Extreme is shown as "coming soon". Choose on the map with tabs. Each difficulty keeps its own stars and clear rate; shards are shared, so Hard stars give 120 more shards.
  - Enemy HP +30–64%, attack +14–41% and gold +12–26%. The bonus is largest in early stages, because a player arrives with a full armory.
  - Elites from stage 11 instead of 21.
  - **Watchtower:** a prince inside the last 380 px of the field (marked "watchtower range") is shot every 1.4 s for 5% of his max HP. This answers the Easy-mode trick of rushing ahead to kill the Hex Shaman and Siege Catapult: you can still raid, but not camp there.
- **Bot check:**

  | Bot | Chapter I | Chapter II | Chapter III | Chapter IV |
  |---|---|---|---|---|
  | Hard, prince armory 5 + Barracks 5 + treasures | 30/30 | 27/30 | 28/30 | 14/30 |
  | Hard, without Barracks | 29/30 | 27/30 | 23/30 | 5/30 |
  | Easy, same full upgrades | — | — | — | 79/80 overall |

  On Hard with full upgrades, stages 38–40 still lose most of the time.
- **Aurelian Dragon breath** (ally #15 Solar Breath; the enemy Obsidian Wyrm's Hellbreath also uses it):
  - a flame stream that grows out of the mouth, sweeps and flickers, with a white-hot core;
  - a white flash at the mouth, a short screen flash and shake, and 44 fast embers;
  - a burst where the flame lands.
- **Ballista #12** move speed 28 → 34 (+21%).
- **Music: 4 tracks** (title row and pause menu, "BGM"). All are procedurally generated and written for this game:
  1. Wanderer's Steppe (the original);
  2. **Ember Ballad** — harmonic-minor bell melody over a harp ostinato, soft frame drum;
  3. **Iron Vanguard** — low war horns, marching bass, driving war drums;
  4. **Moonlit Oasis** — ney-like flute in a hijaz mode, oud ostinato, tabla rhythm.
- **Tests now live in the repo:** `tools/test/` (smoke.py: 22 checks; bgm.py; sim.py; cdp.py harness).

## v0.2.0 — 2026-12-26 · Reserve mercenaries, Crown Surge, elites, healer reach, armory icons
Operator requests from stage 35 (8 items).

1. **Reserve mercenaries (by clear rate).** Clear rate = stars earned on the stages before this one ÷ their maximum. Every 20% lets one cheaper unit below the stage's permitted range be summoned as well, up to 5 and never more than 10 units in all (hotkeys 1–0). Reserve cards have a sky-blue RESERVE tag, and the briefing shows the clear rate.
   - Example: stage 35 normally allows #10–#15. At a 95% clear rate it allows **#6–#15, Sun Priestess #9 included**.
   - Hotkeys are counted from the cheapest allowed unit, so they move when reserves are added.
2. **War Banner button moved** under the prince panel, so it no longer meets the boss health bar.
3. **Boss HP in numbers** on the boss bar (e.g. 22,000 / 22,000).
4. **Crown Surge** (new, F key / SURGE touch button above STRIKE). Kills fill a gauge under the prince's health bar; costlier foes, elites and bosses fill it faster, so later stages surge more often. When it is full:
   - a shockwave (radius 230) hits for 4× the prince's attack (half on bosses), knocks enemies back and stuns them for 1 s;
   - every mercenary gets **+30% attack and move speed for 6 s**.
   - Bot: about 0.1–0.2 surges per battle in chapters I–II, 1.5–4.8 in chapter IV.
5. **Elite enemies** from stage 21. (stage − 20)% of enemies come crowned (20% at stage 40), with a gold ring, ×1.6 HP and ×1.25 attack. They are worth ×3 bounty and +20 Surge.
6. **Royal Armory icons.** All 9 upgrades have a drawn icon: sword, heart, heal + coin, coins, chest, hourglass, crossed swords, shield, boot. Maxed upgrades glow.
7. **Sun Priestess reach.** Diagnosis (stage 25–34 sim): hurt allies stood a median 194 px in front of her (prince: 194 px), but her heal circle was 170 px, so only 19% of them were inside it.
   - Healing Light radius 170 → **250**. Halo Ward 130 → 190. She now looks for hurt allies within the same radius.
   - Same test after the change: 68% inside the circle. Allies left hurt −46%; prince left hurt −62%.
8. **Stone Bastion #11** move speed 26 → 42 (speed ★2 → ★3, like the Arbalest).
9. **Gryphon Rider #13** move speed 112 → 140, now the fastest unit (speed ★8 → ★10).

- **Bot check (stages 31–40, armory rank 5):** v0.1.9 41/60 → v0.2.0 45/60. With reserves at a 93% clear rate the bot wins 39/60, because it picks units at random and the cheap ones dilute its army; a player can simply leave them unused.
- **No upgrades:** chapters I–II unchanged (30, 27 of 30). Chapter III 14 → 20 of 30 (faster Bastion and Gryphon, Surge, healer). Stage 38 is still the hardest.

## v0.1.9 — 2026-12-26 · Calmer Chapter IV opening, shorter stuns, Barracks, War Banner, Honor shards
Operator report from stage 33: (1) enemies poured out back to back at the start, (2) Ogre Chieftains came one after another and the stuns were hard to escape, (3) every Royal Armory upgrade was already maxed, so new shards had nowhere to go.

- **Enemy pacing.**
  - The opening column is capped at 8 units (stage 33 had 12, stage 40 had 15) and never contains big units (Cave Troll, Ogre Chieftain). After chapter II it leaves 2.5 s apart (was 2 s).
  - Units bought from the enemy's gold now leave at least 0.8 s + cost/300 s apart, so they no longer all appear at once at the start.
  - Big units leave at least 10 s apart, and none before 15 s.
  - Stage 33, first 27 s: 15 enemies including 4 Ogre Chieftains and 1 Cave Troll before, 13 enemies and no big units now.
- **Stuns on the prince.** Stuns on the prince last 60% as long (Ogre roar 1.1 s → 0.66 s). After a stun he is **steadfast for 1.8 s**: he cannot be stunned again, and a dashed sky-blue ring shows it.
- **Mercenary Barracks** (new section in the Royal Armory). Steel Arms: mercenary attack +6% per rank. Tempered Mail: mercenary HP +6% per rank. Forced March: mercenary speed +5% per rank. Each has 5 ranks costing 1–5 shards (45 in all). The armory now shows 3 columns and fits in all 4 languages.
- **Honor shards**, a new way to earn shards beyond the 120 stars:
  - +1 for holding out 45 s in a defeat;
  - +1 for winning again one of your 5 newest stages that already has 3 stars.
  - The result screen shows the gain, and the armory shows the total earned.
- **War Banner** (in battle; E key or the button under the gold). Spend gold to raise every mercenary's HP and attack by +8% per level, up to 3 levels. It affects units already on the field and new ones. Cost scales with the stage (stage 33: 249 / 415 / 581 G).
- **Bot check (40-stage sim):**
  - Stages 31–40 with every prince upgrade at rank 5 (the operator's save): 20/60 → 41/60 wins. Prince falls at stage 33: 2.5 → 0 per battle.
  - With the Barracks also at rank 5: 55/60.
  - No upgrades, chapters I–III: 29/28/13 → 30/27/14 wins out of 30, so the early game is unchanged.
  - Stage 38 is still the hardest (0/6 → 4/6 with the Barracks).

## v0.1.8 — 2026-12-24 · Stage 10 boss eased (operator choice B′)
- Operator report: stage 10 felt far too hard, likely because of the boss's HP. Diagnosis (stage-balance dashboard): the Bone Colossus had 5,200 HP, 12.7× the toughest stage 9 enemy, and as much effective HP as the rest of stage 10 put together (99%; other boss stages 46–56%). It also marched out at 12 s, when about 284 G had been earned.
- **Bone Colossus: HP 5,200 → 3,700, and it now marches out at 30 s instead of 12 s** (about 469 G by then). The other bosses are unchanged (12 s). Bosses can now carry their own march time (`at` in BOSSES; default 12 s).
- Bot check at stage 10 (no upgrades, 40 runs each): 2/40 → 34/40 wins. HP change alone 23/40, later march alone 17/40. With every upgrade at rank 1: 39/40.
- New separate dashboard `dashboard/StageBalance_…html` (tools/build_stage_dashboard.py): enemy HP per stage, boss comparison, HP × march-time sim chart, 40-stage enemy roster map, and profiles of all 15 allied units, 12 enemies and 4 bosses. Portraits are drawn by the game's own art code, with stat bars, tier-by-tier ally vs enemy duels and cost-efficiency charts.

## v0.1.7 — 2026-12-16 · Touch button opacity, full-width phone screen
- Operator report: the touch controls (stick, HEAL, STRIKE) were drawn so solid that they covered the battlefield. A new **Touch buttons** setting is on the title screen and in the pause menu, cycling 100 → 80 → 60 → 40 → 25%. It is saved on the device, and the button still works while faded. It is shown only on touch screens.
- **Full-width screen on wide phones.** On a 19.5:9 phone in landscape the game no longer leaves black bars at the sides: the visible battlefield grows sideways to fill the screen, up to 1720 wide (was always 1280). Tested at 844×390: 1558 wide, no black bars. PCs (16:9) look the same as before.
- **Camera / notch area.** The page already filled the notch area (`viewport-fit=cover`). The stick, both HEAL buttons, STRIKE and Pause now move inward by the phone's safe-area margin, so they never sit under the camera cut-out.
- The HUD (stage panel, boss bar, enemy panel) recentres on the wider view.

## v0.1.6 — 2026-12-16 · Second HEAL button on the left (mobile)
- Operator report: healing and striking together meant holding both right-hand buttons with one hand. A **second HEAL button now sits just above the move stick**, so the left thumb can heal while the right thumb strikes; the right HEAL button stays for players who prefer it.
- The prince cannot move while healing anyway, so the left thumb is free to leave the stick.
- Either HEAL button works, and healing continues while at least one is held. Multi-touch checked: left HEAL + STRIKE together, then let go of one HEAL while the other is held.
- The touch tutorial mentions both buttons, and the tutorial banner widens to fit longer lines.

## v0.1.5 — 2026-12-16 · Shorter battlefield, faster march, clearer pause
- **Battlefield cut to 2/5** (3400 → 1360 px). The prince no longer reaches the enemy line long before his army. The title screen keeps its long scrolling landscape.
- **Every unit marches 25% faster** (allies, enemies and bosses). Average mercenary 53 → 67 px/s; the prince stays at 178. An average unit now crosses the field in about 19 s (was 62 s), versus 7 s for the prince (was 18.5 s), so the army arrives about 12 s behind him instead of 43 s.
- **Balance kept close.** On the short map the opening column arrived before an army could form: 22–23 wins out of 40 for the bot, versus 25–27 on the old map. The opening column now leaves from 5 s, 2 s apart (was 1.2 s, 1.1 s apart), the chapter boss marches at 12 s (was 6 s), and enemy income grows 1.5% per stage (was 1.8%). Result: 22 / 24 / 24 wins in 3 runs. Battles last about 75 s on average (was about 160 s). The 3-star time limit was shortened to match (stage 1: 83 s, stage 40: 147 s).
- **Pause and menus.** P or Esc pauses; pressing either again resumes. While paused: R restarts, B returns to the map. Every "back" button is now a sky-blue ◀ button with its key shown (Esc). Esc also goes back from the map, the Royal Armory and Units. The in-battle Pause button is larger and glows. Key labels are hidden on touch screens.
- **Unit names on the cards are never cut off.** Names wrap onto two lines; a long single word (e.g. Shieldbearer, グリフォン騎兵) shrinks slightly instead of breaking. Checked in all 4 languages.
- The minimap's view box stays inside the map.

## v0.1.4 — 2026-12-16 · Q heal now costs gold
- Operator report: holding Q made the prince practically invincible. Like the reference game, **healing now spends gold**: **1 gold = 2 HP**. With no gold the prince cannot heal; the HUD says so and the gold counter flashes.
- Heal speed lowered from 6.5% to **4.5% of max HP per second**, so a crowd can still break a prince who only stands and heals.
- Royal Armory **Healing Rite** now raises HP per gold by +15% per rank (rank 5 = 1 G : 3.5 HP), instead of heal speed.
- How it was chosen. Test 1: the prince alone holds Q + SPACE against one new enemy every 5 s for 120 s.
  - Free heal: he survived in 3 of 4 stage samples, so he was effectively invincible.
  - 1 G : 4 HP or cheaper: he still survived, because saved gold kept paying for it.
  - 1 G : 2 HP at 4.5%/s, with half of the income spent on healing: he fell at 91–115 s in 3 of 4 samples. With no heal he falls at 34–58 s.
- Test 2: 40-stage bot sim. Normal play wins 25–27/40 (free heal: 26–30). A bot that just stands and holds Q now wins 17/40 (free heal: 27/40), so spamming heal no longer pays. With 2 upgrade ranks: 32/40.
- Tutorial, HUD hints and the title key list say that healing costs gold (all 4 languages).

## v0.1.3 — 2026-12-16 · Lag fix, mobile controls, 4 languages
- **Lag fix (phone + PC).** Self-diagnosed with a new `?perf=1` profiler (headless phone 844×390 @3x, 4× CPU throttle): the canvas was drawn at up to 2080×1170 and every hit ran a canvas `filter` plus new gradients each frame.
  - Hit flash is now a light additive overdraw (no `ctx.filter`). Explosion / fire / hex / light / meteor glows use pre-drawn sprites; no `shadowBlur`, no per-frame gradients (HUD, vignette and haze gradients are cached).
  - Render resolution is capped (phone 1.25×, PC 1.5×) and **Graphics: Auto / High / Low** was added to the title and pause screens. Auto lowers the resolution step by step when frames run slow; Low also drops vignette, dust and half the particles.
  - Hitstop shortened (max 0.06 s → 0.035 s), swing sound no longer uses a timer, reverb tail 3.6 s → 2.2 s, cheaper damage-number text.
  - Measured frame interval in the same test: 1106 ms → 257 ms average (with 20+ units on screen instead of 6).
- **Mobile controls.** Move stick diameter ×1.7 (150 → 255 px, knob and travel scaled to match). STRIKE / HEAL buttons are larger (150 / 124 px), with bright borders, glow and a wider invisible touch area. The button **MEND is now HEAL**.
- **Stage map.** The next stage to play blinks with a sky-blue neon border and a "NEXT ▶" tag.
- **Codex is now "Units".**
- **Language select on the title screen:** English · 中文 · 日本語 · 한국어. Covers menus, HUD, banners, tutorial, tooltips, unit / enemy names, roles, descriptions and motions, chapter and stage names, upgrades. The choice is saved. Fonts: Gungsuh (EN / KO), Mincho (JA), Kaiti (ZH).
- **Unit damage numbers.** Hits between mercenaries and enemies now show small damage numbers (gold on enemies, red on allies); the prince's own hits stay larger.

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
