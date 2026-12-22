# Graph Report - stranded-stories-videos  (2026-12-21)

## Corpus Check
- 88 files · ~167,309 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 1372 nodes · 2126 edges · 88 communities (63 shown, 25 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 39 edges (avg confidence: 0.94)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `9aaec5d4`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ep3/scenes.js
- ep4/scenes.js
- ep2/scenes.js
- sfx.py
- engine.js
- ep1/scenes.js
- captions.js
- render.js
- box
- Analyst report: 2026-12-20
- lerp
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
- setClouds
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
- cam
- Analyst report: 2026-12-21 (daily deep run, 18:50 PT = 02:50 UTC Dec 22)
- Supervisor daily audit: 2026-12-21 (run 18:23 PT, Monday)
- pose
- camG
- TikTok playbook (kept by the TikTok Coach, `bots/tiktok.md`)
- setFlash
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

## God Nodes (most connected - your core abstractions)
1. `clamp()` - 41 edges
2. `box()` - 38 edges
3. `mat()` - 35 edges
4. `lerp()` - 33 edges
5. `ease()` - 31 edges
6. `prog()` - 29 edges
7. `t_()` - 27 edges
8. `norm()` - 25 edges
9. `face()` - 21 edges
10. `drawCaption()` - 21 edges

## Surprising Connections (you probably didn't know these)
- `Engine helpers (not rules)` --references--> `dur()`  [INFERRED]
  bible/editing.md → tools/assemble.py
- `Engine helpers (not rules)` --references--> `pose()`  [INFERRED]
  bible/editing.md → engine/engine.js
- `Engine helpers (not rules)` --references--> `signature()`  [INFERRED]
  bible/editing.md → tools/sfx.py
- `Engine helpers (not rules)` --references--> `sting()`  [INFERRED]
  bible/editing.md → tools/sfx.py
- `Requests from the Analyst` --references--> `signature()`  [INFERRED]
  bible/editing.md → tools/sfx.py

## Import Cycles
- None detected.

## Communities (88 total, 25 thin omitted)

### Community 0 - "ep3/scenes.js"
Cohesion: 0.02
Nodes (79): ALL, beam, beamGeo, blanket, BOOT, bootM, bootPrints, boss (+71 more)

### Community 1 - "ep4/scenes.js"
Cohesion: 0.03
Nodes (56): ALL, arrowM, arrowTex, beam, beamGeo, blanket, bootM, boy (+48 more)

### Community 2 - "ep2/scenes.js"
Cohesion: 0.03
Nodes (53): _a, ALL, _b, bag, bagM, bars, beam, beamGeo (+45 more)

### Community 3 - "sfx.py"
Cohesion: 0.06
Nodes (42): concat(), dur(), norm(), part_start(), run(), speaker(), bigwave(), bp() (+34 more)

### Community 4 - "engine.js"
Cohesion: 0.05
Nodes (35): _c, _c2, c3d, clouds, FACES, faceSet(), _faceSets, faceTex() (+27 more)

### Community 5 - "ep1/scenes.js"
Cohesion: 0.05
Nodes (42): setRain(), ALL, beam, bigWave, boat, bulb, cam(), camLerp() (+34 more)

### Community 6 - "captions.js"
Cohesion: 0.06
Nodes (49): Active rules, Editing and visual style, Engine helpers (not rules), Requests from the Analyst, Retired, Editing experiments, Fixes (no new experiment), Closed experiments (+41 more)

### Community 7 - "render.js"
Cohesion: 0.08
Nodes (21): args, av, fs, http, path, puppeteer, ROOT, { spawn } (+13 more)

### Community 8 - "box"
Cohesion: 0.14
Nodes (25): box(), makeBoat(), makeFire(), makeFish(), makeFishingBoat(), makePlatform(), makeRaft(), makeStick() (+17 more)

### Community 9 - "Analyst report: 2026-12-20"
Cohesion: 0.12
Nodes (16): Analyst report: 2026-12-20, Benchmark, Changes made, Daily deep report: 18:50 PT (02:50 UTC Dec 21), Data limits, Per video (live counts from the YouTube Data API via Windsor, 16:15 UTC), Per video (live Data API counts via Windsor cache; analytics fields all empty), Summary (+8 more)

### Community 10 - "lerp"
Cohesion: 0.14
Nodes (16): lerp(), mixHex(), setSky(), ropeLine(), hangTarp(), photoTex, cam(), camLerp() (+8 more)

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
Cohesion: 0.22
Nodes (8): 2026-12-21 08:05 UTC (live Data API counts; YouTube Analytics has only reported up to Dec 18, so no retention, average %, traffic sources or viewed-vs-swiped exist yet for any of our videos), 2026-12-22 02:50 UTC (live counts; analytics refused: read quota used up), Current standings (newest first), Next look, Patterns and why (facts first, then hypotheses), Settled, Video notes: what is doing well, what is doing badly, and why, What was changed because of these notes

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

### Community 38 - "setClouds"
Cohesion: 0.50
Nodes (4): setClouds(), fogR(), frameAt(), heldOff()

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
Cohesion: 0.08
Nodes (43): clamp(), ease(), prog(), caption(), fade(), hud(), popItem(), strokeText() (+35 more)

### Community 61 - "Episode 8: I Was Stranded on an Island Missing From Every Map (Day 1)"
Cohesion: 0.11
Nodes (18): Cast, Episode 8: I Was Stranded on an Island Missing From Every Map (Day 1), Highlight Shorts (meta.json `parts[k].scenes`), Scene 10: Nobody lit it (day, getting late) — midpoint reversal, Scene 11: The tank (dusk), Scene 12: Kevin (dusk into night), Scene 13: The envelope (night, 3 a.m.), Scene 14: Don't trust (night) — cliffhanger and call to action (+10 more)

### Community 62 - "cam"
Cohesion: 0.17
Nodes (12): animFire(), cam(), camI(), camILerp(), camLerp(), camO(), faceCam(), faceFov() (+4 more)

### Community 63 - "Analyst report: 2026-12-21 (daily deep run, 18:50 PT = 02:50 UTC Dec 22)"
Cohesion: 0.17
Nodes (11): Analyst report: 2026-12-21 (daily deep run, 18:50 PT = 02:50 UTC Dec 22), Benchmark, Changes made, Comments (all 7 readable), Cycle report (charter), Monetization progress, Per video (live YouTube Data API counts via Windsor, 02:50 UTC Dec 22; no cache age), Summary (+3 more)

### Community 64 - "Supervisor daily audit: 2026-12-21 (run 18:23 PT, Monday)"
Cohesion: 0.20
Nodes (9): Budget use per bot (last run), Holds, Open escalations, Other observations, Quality and policy spot-check, Result, Safeguards, Supervisor daily audit: 2026-12-21 (run 18:23 PT, Monday) (+1 more)

### Community 65 - "pose"
Cohesion: 0.28
Nodes (9): pose(), circle(), put(), putG(), sbX(), skiffAground(), sleepers(), waders() (+1 more)

### Community 66 - "camG"
Cohesion: 0.25
Nodes (8): cam(), camA(), camF(), camG(), camI(), camILerp(), camLerp(), camR()

### Community 67 - "TikTok playbook (kept by the TikTok Coach, `bots/tiktok.md`)"
Cohesion: 0.29
Nodes (6): Diagnosis that started this file (2026-12-21), Dropped, Keep, Phase plan, Testing, TikTok playbook (kept by the TikTok Coach, `bots/tiktok.md`)

### Community 68 - "setFlash"
Cohesion: 0.33
Nodes (6): setFlash(), setWater(), sea(), fogR(), frameAt(), island_()

### Community 69 - "frameAt"
Cohesion: 0.33
Nodes (6): drawCrack(), drawHand(), fogR(), frameAt(), heldOff(), world()

### Community 70 - "frameAt"
Cohesion: 0.40
Nodes (6): cabinLights(), fogR(), frameAt(), interior(), setFlood(), setTilt()

### Community 71 - "ruleCard"
Cohesion: 0.60
Nodes (5): fit(), hud(), phoneCard(), ruleCard(), strokeText()

### Community 72 - "putI"
Cohesion: 0.40
Nodes (5): atDoor(), backToDoor(), put(), putF(), putI()

### Community 73 - "fit"
Cohesion: 0.50
Nodes (5): fit(), hud(), phoneCard(), strokeText(), vestIcon()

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

## Knowledge Gaps
- **25 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Engine helpers (not rules)` connect `captions.js` to `sfx.py`, `pose`?**
  _High betweenness centrality (0.078) - this node is a cross-community bridge._
- **Should `ep3/scenes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.019801980198019802 - nodes in this community are weakly interconnected._
- **Why does `signature()` connect `sfx.py` to `captions.js`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `ep4/scenes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.027777777777777776 - nodes in this community are weakly interconnected._
- **Why does `face()` connect `captions.js` to `ep3/scenes.js`, `ep4/scenes.js`, `ep2/scenes.js`, `engine.js`, `ep1/scenes.js`, `lerp`, `ep7/scenes.js`, `ep6/scenes.js`, `ep5/scenes.js`, `frameAt`, `ep8/scenes.js`, `setClouds`, `pose`, `frameAt`, `pose`, `setFlash`, `frameAt`, `frameAt`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `ep2/scenes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.030303030303030304 - nodes in this community are weakly interconnected._
- **Should `sfx.py` be split into smaller, more focused modules?**
  _Cohesion score 0.060784313725490195 - nodes in this community are weakly interconnected._