# Graph Report - stranded-stories-videos  (2026-12-22)

## Corpus Check
- 102 files · ~229,004 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 1864 nodes · 2918 edges · 123 communities (89 shown, 34 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 42 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `63421d0c`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ep3/scenes.js
- ep4/scenes.js
- ep2/scenes.js
- sfx.py
- engine.js
- ep1/scenes.js
- drawCaption
- render.js
- box
- Analyst report: 2026-12-20
- setSky
- Stranded Stories: series bible
- ep7/scenes.js
- Episode 2: I Was Stranded on Ice That Was Breaking Apart
- Episode 3: I Was Stranded in a Desert With One Bottle of Water
- Episode 4: I Was Trapped in a Cave That Was Flooding
- Episode 5: I Was Snowed In at a Cabin Something Kept Circling
- Episode 6: My Cable Car Stopped 300 Feet Above a Frozen River
- Episode 7: I Was Trapped Below Deck on a Sinking Ship
- Supervisor daily audit: 2026-12-20 (run 21:23 PT, Sunday)
- ep6/scenes.js
- Video notes: what is doing well, what is doing badly, and why
- groundH
- groundH
- Bot 3: Analyst
- Bot 5: Supervisor
- groundH
- hud
- strokeText
- ep5/scenes.js
- colH
- Owner's notes: the human fingerprint
- frameAt
- ep8/scenes.js
- Bot 2: Story Writer
- makeArrow
- Lessons from viewer data
- Operating charter: highest priority (set by the owner, 2026-12-20)
- setFlash
- pose
- crackX
- frameAt
- Stranded Stories: automated channel
- Weekly scorecard
- episodes.md
- strategy-versions.md
- reporting.md
- CLAUDE.md
- crayonPage
- camLerp
- camLerp
- stuckTruck
- produce.sh
- publish_media.sh
- baseline.md
- escalations.md
- live.md
- setup.sh
- drawFrost
- helpSet
- clamp
- Episode 8: I Was Stranded on an Island Missing From Every Map (Day 1)
- lerp
- Analyst report: 2026-12-21 (daily deep run, 18:50 PT = 02:50 UTC Dec 22)
- Supervisor daily audit: 2026-12-21 (run 18:23 PT, Monday)
- pose
- camG
- TikTok playbook (kept by the TikTok Coach, `bots/tiktok.md`)
- frameAt
- frameAt
- frameAt
- ruleCard
- putI
- fit
- phoneCard
- Bot 6: TikTok Coach
- TikTok research raid
- cam
- colTop
- look
- station
- rnd
- makeBottle
- makeTower
- footageFX
- sitLeo
- rnd
- coatOn
- ep10/scenes.js
- ep9/scenes.js
- Episode 10: I Was Stranded on an Island and Someone Lived There (Day 3)
- Episode 9: Something Knocked on Our Lighthouse Door at Night (Day 2)
- rnd
- pose
- frameAt
- animFire
- makePerson
- put
- face
- cam
- cam
- Engine helpers (not rules)
- gy
- Bot 4: Editor (editing and visuals)
- Bot 1: Producer
- setWater
- look
- look
- cs
- stepPos
- hud
- rnd
- cs
- stepPos
- eyeW
- radioOn
- ropeLine
- sbX
- hud
- addHelmet
- camLerp
- radioOn
- sbX

## God Nodes (most connected - your core abstractions)
1. `clamp()` - 59 edges
2. `lerp()` - 50 edges
3. `box()` - 47 edges
4. `ease()` - 41 edges
5. `mat()` - 41 edges
6. `prog()` - 39 edges
7. `pose()` - 31 edges
8. `setSky()` - 28 edges
9. `t_()` - 27 edges
10. `face()` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Engine helpers (not rules)` --references--> `dur()`  [INFERRED]
  bible/editing.md → tools/assemble.py
- `Fixes (no new experiment)` --references--> `makeGus()`  [INFERRED]
  bible/experiments.md → engine/engine.js
- `Fixes (no new experiment)` --references--> `signature()`  [INFERRED]
  bible/experiments.md → tools/sfx.py
- `Run notes` --references--> `drawCaption()`  [INFERRED]
  bible/improvement-log.md → engine/captions.js
- `Run notes` --references--> `punchCam()`  [INFERRED]
  bible/improvement-log.md → engine/captions.js

## Import Cycles
- None detected.

## Communities (123 total, 34 thin omitted)

### Community 0 - "ep3/scenes.js"
Cohesion: 0.02
Nodes (79): ALL, beam, beamGeo, blanket, BOOT, bootM, bootPrints, boss (+71 more)

### Community 1 - "ep4/scenes.js"
Cohesion: 0.03
Nodes (56): ALL, arrowM, arrowTex, beam, beamGeo, blanket, bootM, boy (+48 more)

### Community 2 - "ep2/scenes.js"
Cohesion: 0.03
Nodes (54): _a, ALL, _b, bag, bagM, bars, beam, beamGeo (+46 more)

### Community 3 - "sfx.py"
Cohesion: 0.05
Nodes (42): concat(), dur(), norm(), part_start(), run(), speaker(), bigwave(), bp() (+34 more)

### Community 4 - "engine.js"
Cohesion: 0.05
Nodes (35): _c, _c2, c3d, clouds, FACES, faceSet(), _faceSets, faceTex() (+27 more)

### Community 5 - "ep1/scenes.js"
Cohesion: 0.05
Nodes (46): setClouds(), ALL, beam, bigWave, boat, bulb, cam(), camLerp() (+38 more)

### Community 6 - "drawCaption"
Cohesion: 0.13
Nodes (21): Learned techniques, bare(), _cache, CAPTION_STYLE, chunkCaption(), drawCaption(), isHot(), layout() (+13 more)

### Community 7 - "render.js"
Cohesion: 0.08
Nodes (21): args, av, fs, http, path, puppeteer, ROOT, { spawn } (+13 more)

### Community 8 - "box"
Cohesion: 0.12
Nodes (30): box(), makeBoat(), makeFire(), makeFish(), makeFishingBoat(), makePlatform(), makeRaft(), makeStick() (+22 more)

### Community 9 - "Analyst report: 2026-12-20"
Cohesion: 0.12
Nodes (16): Analyst report: 2026-12-20, Benchmark, Changes made, Daily deep report: 18:50 PT (02:50 UTC Dec 21), Data limits, Per video (live counts from the YouTube Data API via Windsor, 16:15 UTC), Per video (live Data API counts via Windsor cache; analytics fields all empty), Summary (+8 more)

### Community 10 - "setSky"
Cohesion: 0.29
Nodes (8): mixHex(), setSky(), cave(), fogR(), frameAt(), heldOff(), lampSet(), outside()

### Community 11 - "Stranded Stories: series bible"
Cohesion: 0.14
Nodes (13): Click-worthy titles (owner's direction, 2026-12-20, from ep8), Format from ep8: one day per episode, 3-day stories (owner's direction, 2026-12-20), Format of one episode (ep1 to ep7), Horror twist episodes (owner's direction, 2026-12-20), Narrator and cast, Our fingerprint (why we are not AI slop), Pace and posting, Settings to rotate (+5 more)

### Community 12 - "ep7/scenes.js"
Cohesion: 0.02
Nodes (93): _a, ALL, APT, aptLight, _b, beaconLight, beaconM, blanketL (+85 more)

### Community 13 - "Episode 2: I Was Stranded on Ice That Was Breaking Apart"
Cohesion: 0.15
Nodes (12): Episode 2: I Was Stranded on Ice That Was Breaking Apart, Scene 10: Rescue (night, fog), Scene 11: The twist and call to action (night, on board), Scene 1: Hook (night, flashing to dawn), Scene 2: How it started (day, then fog), Scene 3: Taking stock (day), Scene 4: The wall (dusk into night) — END OF PART 1, Scene 5: The seal (dawn) (+4 more)

### Community 14 - "Episode 3: I Was Stranded in a Desert With One Bottle of Water"
Cohesion: 0.17
Nodes (11): Episode 3: I Was Stranded in a Desert With One Bottle of Water, Scene 10: The twist and call to action (day, mining camp), Scene 1: Hook (dawn), Scene 2: How it started (day, then sandstorm), Scene 3: Taking stock (day, midday), Scene 4: The cold night (night) — END OF PART 1, Scene 5: Following the tracks (day), Scene 6: Signals (day into evening) (+3 more)

### Community 15 - "Episode 4: I Was Trapped in a Cave That Was Flooding"
Cohesion: 0.17
Nodes (11): Episode 4: I Was Trapped in a Cave That Was Flooding, Scene 10: The twist and call to action (day, then flashback dawn), Scene 1: Hook (night), Scene 2: How it started (day, then storm), Scene 3: Taking stock (day), Scene 4: The dark (night) — END OF PART 1, Scene 5: Following the prints (night), Scene 6: Losing ground (day) (+3 more)

### Community 16 - "Episode 5: I Was Snowed In at a Cabin Something Kept Circling"
Cohesion: 0.17
Nodes (11): Episode 5: I Was Snowed In at a Cabin Something Kept Circling, Scene 10: The guestbook (day), Scene 1: Hook (dawn), Scene 2: How it started (day, then storm), Scene 3: The cabin (dusk), Scene 4: Footsteps (night, then morning) — END OF PART 1, Scene 5: Buried (storm), Scene 6: The boy (dusk) (+3 more)

### Community 17 - "Episode 6: My Cable Car Stopped 300 Feet Above a Frozen River"
Cohesion: 0.17
Nodes (11): Episode 6: My Cable Car Stopped 300 Feet Above a Frozen River, Note for the Producer, Scene 1: Hook (night, storm), Scene 2: How it started (dusk), Scene 3: The call (night) — END OF PART 1, Scene 4: The handprint (night), Scene 5: Stay dry (night), Scene 6: Footprints on the roof (midnight) — END OF PART 2 (+3 more)

### Community 18 - "Episode 7: I Was Trapped Below Deck on a Sinking Ship"
Cohesion: 0.17
Nodes (11): Episode 7: I Was Trapped Below Deck on a Sinking Ship, Note for the Producer, Scene 1: Hook (night, storm-dark below deck), Scene 2: How it started (dusk), Scene 3: Fog and the crash (night) — END OF PART 1, Scene 4: Stuck (night), Scene 5: Lift (night), Scene 6: Face to face (night) — END OF PART 2 (+3 more)

### Community 19 - "Supervisor daily audit: 2026-12-20 (run 21:23 PT, Sunday)"
Cohesion: 0.20
Nodes (9): Budget use per bot (last run), Holds, Open escalations, Other observations, Quality and policy spot-check (ep7, newest script), Result, Safeguards, Supervisor daily audit: 2026-12-20 (run 21:23 PT, Sunday) (+1 more)

### Community 20 - "ep6/scenes.js"
Cohesion: 0.02
Nodes (86): _a, ALL, _b, benchM, body, botSt, boy, cable (+78 more)

### Community 21 - "Video notes: what is doing well, what is doing badly, and why"
Cohesion: 0.20
Nodes (9): 2026-12-21 08:05 UTC (live Data API counts; YouTube Analytics has only reported up to Dec 18, so no retention, average %, traffic sources or viewed-vs-swiped exist yet for any of our videos), 2026-12-22 02:50 UTC (live counts; analytics refused: read quota used up), 2026-12-22 14:50 UTC (quick check, live counts), Current standings (newest first), Next look, Patterns and why (facts first, then hypotheses), Settled, Video notes: what is doing well, what is doing badly, and why (+1 more)

### Community 22 - "groundH"
Cohesion: 0.29
Nodes (7): DTOP, groundH(), inCab(), printIM(), rawH(), smooth(), stand()

### Community 23 - "groundH"
Cohesion: 0.29
Nodes (7): extH(), extRaw(), groundH(), place(), printIM(), smooth(), stand()

### Community 24 - "Bot 3: Analyst"
Cohesion: 0.33
Nodes (5): Bot 3: Analyst, Each run, Honesty, How to read the numbers (from the owner, 2026-12-20), Notes from the Supervisor

### Community 25 - "Bot 5: Supervisor"
Cohesion: 0.33
Nodes (5): Bot 5: Supervisor, Each run, Notes from the Supervisor, Rules, Safeguards you enforce (set by the owner, 2026-12-20)

### Community 26 - "groundH"
Cohesion: 0.25
Nodes (8): groundH(), palm(), rnd(), place(), platY(), shoreR(), showPlatform(), walk()

### Community 28 - "strokeText"
Cohesion: 0.40
Nodes (5): desertInset(), fit(), handwriting(), hud(), strokeText()

### Community 29 - "ep5/scenes.js"
Cohesion: 0.02
Nodes (79): ALL, AWAY, awayPrints, bagBack, bark, blanket, boardM, boards (+71 more)

### Community 30 - "colH"
Cohesion: 0.22
Nodes (10): baseRaw(), colH(), driftK(), fogR(), groundH(), inside(), plantPines(), printIM() (+2 more)

### Community 31 - "Owner's notes: the human fingerprint"
Cohesion: 0.40
Nodes (4): How the mystery should go, Ideas, jokes and lines, Owner's notes: the human fingerprint, Things never to do

### Community 32 - "frameAt"
Cohesion: 0.33
Nodes (6): frameAt(), heldOff(), openHatch(), smokeSet(), stoveSet(), woodCount()

### Community 33 - "ep8/scenes.js"
Cohesion: 0.02
Nodes (79): ALL, APT, aptDoor, aptLight, bag3, bilge, boardM, boil (+71 more)

### Community 34 - "Bot 2: Story Writer"
Cohesion: 0.40
Nodes (4): Bot 2: Story Writer, Each run, Rules, Rules from the Analyst

### Community 35 - "makeArrow"
Cohesion: 0.40
Nodes (5): cell(), chimneyArrows, makeArrow(), wallArrows, wallAt()

### Community 36 - "Lessons from viewer data"
Cohesion: 0.50
Nodes (3): Active rules, Lessons from viewer data, Retired

### Community 37 - "Operating charter: highest priority (set by the owner, 2026-12-20)"
Cohesion: 0.50
Nodes (3): How this applies in this repository, Operating charter: highest priority (set by the owner, 2026-12-20), The owner's instructions (verbatim)

### Community 38 - "setFlash"
Cohesion: 0.40
Nodes (6): setFlash(), setRain(), fogR(), frameAt(), heldOff(), frameAt()

### Community 39 - "pose"
Cohesion: 0.40
Nodes (5): cam(), camLerp(), face2(), stand(), woodShot()

### Community 40 - "crackX"
Cohesion: 0.50
Nodes (4): crackX(), onB(), setFloe(), showWall()

### Community 41 - "frameAt"
Cohesion: 0.50
Nodes (4): blink(), fogR(), frameAt(), heldOff()

### Community 60 - "clamp"
Cohesion: 0.07
Nodes (54): clamp(), ease(), prog(), endCard(), endCard10(), fade(), fit(), hud() (+46 more)

### Community 61 - "Episode 8: I Was Stranded on an Island Missing From Every Map (Day 1)"
Cohesion: 0.11
Nodes (18): Cast, Episode 8: I Was Stranded on an Island Missing From Every Map (Day 1), Highlight Shorts (meta.json `parts[k].scenes`), Scene 10: Nobody lit it (day, getting late) — midpoint reversal, Scene 11: The tank (dusk), Scene 12: Kevin (dusk into night), Scene 13: The envelope (night, 3 a.m.), Scene 14: Don't trust (night) — cliffhanger and call to action (+10 more)

### Community 62 - "lerp"
Cohesion: 0.13
Nodes (18): lerp(), pathAt(), shoreT(), ropeLine(), hangTarp(), photoTex, setFlood(), cam() (+10 more)

### Community 63 - "Analyst report: 2026-12-21 (daily deep run, 18:50 PT = 02:50 UTC Dec 22)"
Cohesion: 0.17
Nodes (11): Analyst report: 2026-12-21 (daily deep run, 18:50 PT = 02:50 UTC Dec 22), Benchmark, Changes made, Comments (all 7 readable), Cycle report (charter), Monetization progress, Per video (live YouTube Data API counts via Windsor, 02:50 UTC Dec 22; no cache age), Summary (+3 more)

### Community 64 - "Supervisor daily audit: 2026-12-21 (run 18:23 PT, Monday)"
Cohesion: 0.20
Nodes (9): Budget use per bot (last run), Holds, Open escalations, Other observations, Quality and policy spot-check, Result, Safeguards, Supervisor daily audit: 2026-12-21 (run 18:23 PT, Monday) (+1 more)

### Community 65 - "pose"
Cohesion: 0.20
Nodes (10): circle(), fireOn(), gy(), put(), putG(), sbX(), skiffAground(), sleepers() (+2 more)

### Community 66 - "camG"
Cohesion: 0.25
Nodes (8): cam(), camA(), camF(), camG(), camI(), camILerp(), camLerp(), camR()

### Community 67 - "TikTok playbook (kept by the TikTok Coach, `bots/tiktok.md`)"
Cohesion: 0.29
Nodes (6): Diagnosis that started this file (2026-12-21), Dropped, Keep, Phase plan, Testing, TikTok playbook (kept by the TikTok Coach, `bots/tiktok.md`)

### Community 68 - "frameAt"
Cohesion: 0.67
Nodes (3): fogR(), frameAt(), island_()

### Community 69 - "frameAt"
Cohesion: 0.33
Nodes (6): drawCrack(), drawHand(), fogR(), frameAt(), heldOff(), world()

### Community 70 - "frameAt"
Cohesion: 0.33
Nodes (7): cabinLights(), fogR(), frameAt(), interior(), sea(), setFlood(), setTilt()

### Community 71 - "ruleCard"
Cohesion: 0.67
Nodes (4): fit(), hud(), phoneCard(), strokeText()

### Community 72 - "putI"
Cohesion: 0.40
Nodes (5): atDoor(), backToDoor(), put(), putF(), putI()

### Community 73 - "fit"
Cohesion: 0.47
Nodes (6): fit(), hud(), phoneCard(), ruleCard(), strokeText(), vestIcon()

### Community 74 - "phoneCard"
Cohesion: 0.40
Nodes (5): anchorIcon(), boilAnim(), bubble(), phoneCard(), rnd()

### Community 75 - "Bot 6: TikTok Coach"
Cohesion: 0.50
Nodes (3): Bot 6: TikTok Coach, Each run (daily, 7:00 PM Pacific), Rules

### Community 76 - "TikTok research raid"
Cohesion: 0.50
Nodes (3): Reporting (Project TikTok app), Steps, TikTok research raid

### Community 77 - "cam"
Cohesion: 0.50
Nodes (4): cam(), camIn(), camInLerp(), camLerp()

### Community 78 - "colTop"
Cohesion: 0.50
Nodes (4): colTop(), groundH(), hRaw(), stand()

### Community 79 - "look"
Cohesion: 0.50
Nodes (4): coatOn(), leoWet(), look(), ruthBin()

### Community 80 - "station"
Cohesion: 0.67
Nodes (3): cableY(), placeCar(), station()

### Community 81 - "rnd"
Cohesion: 0.67
Nodes (3): gushSet(), pipeBurst(), rnd()

### Community 88 - "ep10/scenes.js"
Cohesion: 0.01
Nodes (132): ALL, B13, bare, bareM, beam, bilge, blanketM, boardM (+124 more)

### Community 89 - "ep9/scenes.js"
Cohesion: 0.02
Nodes (96): ALL, bilge, boardM, bootM, boy, boyGlow, BOYW, bubbles (+88 more)

### Community 90 - "Episode 10: I Was Stranded on an Island and Someone Lived There (Day 3)"
Cohesion: 0.10
Nodes (20): Cast, Episode 10: I Was Stranded on an Island and Someone Lived There (Day 3), Highlight Shorts (meta.json `parts[k].scenes`), How this day follows the 3-day plan, Notes for the Producer, Scene 10: The last match (dusk), Scene 11: Gloria (dusk), Scene 12: The bigger emergency (dusk) — the hook pays off (+12 more)

### Community 91 - "Episode 9: Something Knocked on Our Lighthouse Door at Night (Day 2)"
Cohesion: 0.12
Nodes (16): Episode 9: Something Knocked on Our Lighthouse Door at Night (Day 2), Highlight Shorts (meta.json `parts[k].scenes`), Scene 10: Binoculars (dusk), Scene 11: Rain (dusk into night), Scene 12: Ticking (night, midnight), Scene 13: Nobody opens the door (night) — comic beat, Scene 14: Good evening, Leo (night) — cliffhanger and call to action, Scene 1: Hook (night, inside the lighthouse) (+8 more)

### Community 92 - "rnd"
Cohesion: 0.13
Nodes (16): bubble(), chartCard(), chimW(), flareOn(), glTip(), hand(), logCard(), noteCard() (+8 more)

### Community 93 - "pose"
Cohesion: 0.16
Nodes (15): pose(), walkP(), faceTo(), file4(), firesOn(), in4(), NH(), nsW() (+7 more)

### Community 94 - "frameAt"
Cohesion: 0.13
Nodes (15): blanketsOn(), boatAt(), boatNight(), bw_(), camB(), deck4(), fogR(), frameAt() (+7 more)

### Community 95 - "animFire"
Cohesion: 0.16
Nodes (14): animFire(), ashFire(), camN(), camNLerp(), fireOn(), firesOn(), gs(), gy() (+6 more)

### Community 96 - "makePerson"
Cohesion: 0.22
Nodes (10): Closed experiments, Entries, Improvement log, Open experiments (at most 3), Run notes, makeGus(), makePerson(), crew (+2 more)

### Community 97 - "put"
Cohesion: 0.20
Nodes (10): faceTo(), hill4(), in4(), put(), putG(), putI(), putN(), putR() (+2 more)

### Community 98 - "face"
Cohesion: 0.25
Nodes (8): Editing experiments, Fixes (no new experiment), Each run, face(), makeKeeper(), makeLeo(), Cast, Notes for the Producer

### Community 99 - "cam"
Cohesion: 0.22
Nodes (9): behindCam(), cam(), camI(), camILerp(), camLerp(), camO(), faceCam(), faceFov() (+1 more)

### Community 100 - "cam"
Cohesion: 0.25
Nodes (8): cam(), camLerp(), camN(), camNLerp(), camO(), faceCam(), faceFov(), nsS()

### Community 101 - "Engine helpers (not rules)"
Cohesion: 0.33
Nodes (6): Active rules, Editing and visual style, Engine helpers (not rules), Requests from the Analyst, Retired, hookCam()

### Community 102 - "gy"
Cohesion: 0.29
Nodes (7): ashFire(), camI(), camILerp(), fireOn(), gs(), gy(), IH()

### Community 103 - "Bot 4: Editor (editing and visuals)"
Cohesion: 0.40
Nodes (4): Bot 4: Editor (editing and visuals), Each run (every 2 hours), Rules, What you own

### Community 104 - "Bot 1: Producer"
Cohesion: 0.40
Nodes (4): Bot 1: Producer, Notes from the Supervisor, Rules, Rules from the Analyst

### Community 105 - "setWater"
Cohesion: 0.50
Nodes (5): setWater(), fogR(), inside(), island_(), north_()

### Community 106 - "look"
Cohesion: 0.50
Nodes (4): coatOn(), leoWet(), look(), ruthBin()

### Community 107 - "look"
Cohesion: 0.50
Nodes (4): coatOn(), leoWet(), look(), ruthBin()

### Community 108 - "cs"
Cohesion: 0.67
Nodes (3): cs(), knocks1(), knocks12()

### Community 109 - "stepPos"
Cohesion: 0.67
Nodes (3): stepPos(), stepTh(), stepY()

### Community 110 - "hud"
Cohesion: 0.67
Nodes (3): fit(), hud(), woodHud()

### Community 111 - "rnd"
Cohesion: 0.67
Nodes (3): bubble(), rnd(), smokeAnim()

### Community 112 - "cs"
Cohesion: 0.67
Nodes (3): cs(), knocks1(), knocks12()

### Community 113 - "stepPos"
Cohesion: 0.67
Nodes (3): stepPos(), stepTh(), stepY()

## Knowledge Gaps
- **34 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `clamp()` connect `clamp` to `ep3/scenes.js`, `ep4/scenes.js`, `ep2/scenes.js`, `engine.js`, `ep1/scenes.js`, `drawCaption`, `setSky`, `ep7/scenes.js`, `ep6/scenes.js`, `groundH`, `groundH`, `hud`, `strokeText`, `ep5/scenes.js`, `frameAt`, `ep8/scenes.js`, `crayonPage`, `lerp`, `frameAt`, `ruleCard`, `fit`, `ep10/scenes.js`, `ep9/scenes.js`, `rnd`, `Engine helpers (not rules)`, `hud`, `hud`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `ep3/scenes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.019801980198019802 - nodes in this community are weakly interconnected._
- **Why does `lerp()` connect `lerp` to `ep3/scenes.js`, `ep4/scenes.js`, `ep2/scenes.js`, `engine.js`, `ep1/scenes.js`, `setSky`, `ep7/scenes.js`, `ep6/scenes.js`, `groundH`, `ep5/scenes.js`, `frameAt`, `ep8/scenes.js`, `pose`, `camLerp`, `camLerp`, `camG`, `cam`, `colTop`, `ep10/scenes.js`, `ep9/scenes.js`, `animFire`, `cam`, `cam`, `Engine helpers (not rules)`, `gy`, `camLerp`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `ep4/scenes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.027777777777777776 - nodes in this community are weakly interconnected._
- **Why does `Engine helpers (not rules)` connect `Engine helpers (not rules)` to `sfx.py`, `drawCaption`, `pose`, `makePerson`, `face`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `ep2/scenes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.029850746268656716 - nodes in this community are weakly interconnected._
- **Should `sfx.py` be split into smaller, more focused modules?**
  _Cohesion score 0.05306217858812529 - nodes in this community are weakly interconnected._