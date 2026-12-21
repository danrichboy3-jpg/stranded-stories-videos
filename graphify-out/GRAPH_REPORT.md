# Graph Report - stranded-stories-videos  (2026-12-21)

## Corpus Check
- 67 files · ~86,729 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 2 file(s) not represented in the graph (top: (none) 2)

## Summary
- 762 nodes · 1191 edges · 58 communities (42 shown, 16 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 32 edges (avg confidence: 0.95)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `cb01efca`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- ep3/scenes.js
- ep4/scenes.js
- ep2/scenes.js
- sfx.py
- engine.js
- ep1/scenes.js
- clamp
- render.js
- box
- Analyst report: 2026-12-20
- lerp
- Stranded Stories: series bible
- face
- Episode 2: I Was Stranded on Ice That Was Breaking Apart
- Episode 3: I Was Stranded in a Desert With One Bottle of Water
- Episode 4: I Was Trapped in a Cave That Was Flooding
- Episode 5: I Was Snowed In at a Cabin Something Kept Circling
- Episode 6: My Cable Car Stopped 300 Feet Above a Frozen River
- Episode 7: I Was Trapped Below Deck on a Sinking Ship
- Supervisor daily audit: 2026-12-20 (run 21:23 PT, Sunday)
- assemble.py
- Video notes: what is doing well, what is doing badly, and why
- groundH
- groundH
- Bot 3: Analyst
- Bot 5: Supervisor
- groundH
- caption
- strokeText
- Editing and visual style
- Improvement log
- Owner's notes: the human fingerprint
- Bot 4: Editor (editing and visuals)
- Bot 1: Producer
- Bot 2: Story Writer
- makeArrow
- Lessons from viewer data
- Operating charter: highest priority (set by the owner, 2026-12-20)
- setClouds
- setRain
- crackX
- frameAt
- Stranded Stories: automated channel
- Weekly scorecard
- episodes.md
- strategy-versions.md
- reporting.md
- CLAUDE.md
- camLerp
- camLerp
- camLerp
- stuckTruck
- produce.sh
- publish_media.sh
- baseline.md
- escalations.md
- live.md
- setup.sh

## God Nodes (most connected - your core abstractions)
1. `mat()` - 28 edges
2. `box()` - 28 edges
3. `t_()` - 27 edges
4. `norm()` - 25 edges
5. `clamp()` - 21 edges
6. `ease()` - 18 edges
7. `prog()` - 18 edges
8. `lerp()` - 17 edges
9. `lp()` - 13 edges
10. `drawCaption()` - 12 edges

## Surprising Connections (you probably didn't know these)
- `Learned techniques` --references--> `chunkCaption()`  [INFERRED]
  bots/editor.md → engine/captions.js
- `Run notes` --references--> `drawCaption()`  [INFERRED]
  bible/improvement-log.md → engine/captions.js
- `Learned techniques` --references--> `drawCaption()`  [INFERRED]
  bots/editor.md → engine/captions.js
- `Engine helpers (not rules)` --references--> `pose()`  [INFERRED]
  bible/editing.md → engine/engine.js
- `Requests from the Analyst` --references--> `hookCam()`  [INFERRED]
  bible/editing.md → engine/engine.js

## Import Cycles
- None detected.

## Communities (58 total, 16 thin omitted)

### Community 0 - "ep3/scenes.js"
Cohesion: 0.02
Nodes (79): ALL, beam, beamGeo, blanket, BOOT, bootM, bootPrints, boss (+71 more)

### Community 1 - "ep4/scenes.js"
Cohesion: 0.03
Nodes (55): ALL, arrowM, arrowTex, beam, beamGeo, blanket, bootM, boy (+47 more)

### Community 2 - "ep2/scenes.js"
Cohesion: 0.03
Nodes (53): _a, ALL, _b, bag, bagM, bars, beam, beamGeo (+45 more)

### Community 3 - "sfx.py"
Cohesion: 0.10
Nodes (37): speaker(), bigwave(), bp(), cheer(), creak(), crickets(), dig(), ding() (+29 more)

### Community 4 - "engine.js"
Cohesion: 0.05
Nodes (39): animFire(), _c, _c2, c3d, clouds, FACES, faceSet(), _faceSets (+31 more)

### Community 5 - "ep1/scenes.js"
Cohesion: 0.05
Nodes (37): camera, pose(), ALL, beam, bigWave, boat, bulb, camT (+29 more)

### Community 6 - "clamp"
Cohesion: 0.10
Nodes (32): bare(), _cache, CAPTION_STYLE, chunkCaption(), drawCaption(), isHot(), layout(), stroke() (+24 more)

### Community 7 - "render.js"
Cohesion: 0.08
Nodes (21): args, av, fs, http, path, puppeteer, ROOT, { spawn } (+13 more)

### Community 8 - "box"
Cohesion: 0.15
Nodes (24): box(), makeBoat(), makeFire(), makeFish(), makeFishingBoat(), makePlatform(), makeRaft(), makeStick() (+16 more)

### Community 9 - "Analyst report: 2026-12-20"
Cohesion: 0.12
Nodes (16): Analyst report: 2026-12-20, Benchmark, Changes made, Daily deep report: 18:50 PT (02:50 UTC Dec 21), Data limits, Per video (live counts from the YouTube Data API via Windsor, 16:15 UTC), Per video (live Data API counts via Windsor cache; analytics fields all empty), Summary (+8 more)

### Community 10 - "lerp"
Cohesion: 0.14
Nodes (16): lerp(), mixHex(), setFlash(), setSky(), ropeLine(), hangTarp(), photoTex, cam() (+8 more)

### Community 11 - "Stranded Stories: series bible"
Cohesion: 0.14
Nodes (13): Click-worthy titles (owner's direction, 2026-12-20, from ep8), Format from ep8: one day per episode, 3-day stories (owner's direction, 2026-12-20), Format of one episode (ep1 to ep7), Horror twist episodes (owner's direction, 2026-12-20), Narrator and cast, Our fingerprint (why we are not AI slop), Pace and posting, Settings to rotate (+5 more)

### Community 12 - "face"
Cohesion: 0.32
Nodes (12): Engine helpers (not rules), Editing experiments, Fixes (no new experiment), Run notes, Learned techniques, Each run, face(), hookCam() (+4 more)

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

### Community 20 - "assemble.py"
Cohesion: 0.36
Nodes (3): concat(), dur(), run()

### Community 21 - "Video notes: what is doing well, what is doing badly, and why"
Cohesion: 0.25
Nodes (7): 2026-12-21 08:05 UTC (live Data API counts; YouTube Analytics has only reported up to Dec 18, so no retention, average %, traffic sources or viewed-vs-swiped exist yet for any of our videos), Current standings (newest first), Next look, Patterns and why (facts first, then hypotheses), Settled, Video notes: what is doing well, what is doing badly, and why, What was changed because of these notes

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
Cohesion: 0.33
Nodes (6): groundH(), place(), platY(), shoreR(), showPlatform(), walk()

### Community 27 - "caption"
Cohesion: 0.33
Nodes (6): caption(), fit(), hud(), popItem(), strokeText(), wrap()

### Community 28 - "strokeText"
Cohesion: 0.33
Nodes (6): desertInset(), fit(), handwriting(), hud(), popItem(), strokeText()

### Community 29 - "Editing and visual style"
Cohesion: 0.40
Nodes (4): Active rules, Editing and visual style, Requests from the Analyst, Retired

### Community 30 - "Improvement log"
Cohesion: 0.40
Nodes (4): Closed experiments, Entries, Improvement log, Open experiments (at most 3)

### Community 31 - "Owner's notes: the human fingerprint"
Cohesion: 0.40
Nodes (4): How the mystery should go, Ideas, jokes and lines, Owner's notes: the human fingerprint, Things never to do

### Community 32 - "Bot 4: Editor (editing and visuals)"
Cohesion: 0.40
Nodes (4): Bot 4: Editor (editing and visuals), Each run (every 2 hours), Rules, What you own

### Community 33 - "Bot 1: Producer"
Cohesion: 0.40
Nodes (4): Bot 1: Producer, Notes from the Supervisor, Rules, Rules from the Analyst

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

### Community 39 - "setRain"
Cohesion: 0.50
Nodes (4): setRain(), frameAt(), heldOff(), islandSink()

### Community 40 - "crackX"
Cohesion: 0.50
Nodes (4): crackX(), onB(), setFloe(), showWall()

### Community 41 - "frameAt"
Cohesion: 0.50
Nodes (4): blink(), fogR(), frameAt(), heldOff()

## Knowledge Gaps
- **16 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Engine helpers (not rules)` connect `face` to `sfx.py`, `ep1/scenes.js`, `Editing and visual style`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Should `ep3/scenes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.019801980198019802 - nodes in this community are weakly interconnected._
- **Why does `signature()` connect `sfx.py` to `face`, `Editing and visual style`?**
  _High betweenness centrality (0.073) - this node is a cross-community bridge._
- **Should `ep4/scenes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.028169014084507043 - nodes in this community are weakly interconnected._
- **Why does `makeLeo()` connect `face` to `ep3/scenes.js`, `ep4/scenes.js`, `ep2/scenes.js`, `engine.js`, `ep1/scenes.js`, `box`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Should `ep2/scenes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.030303030303030304 - nodes in this community are weakly interconnected._
- **Should `sfx.py` be split into smaller, more focused modules?**
  _Cohesion score 0.10112994350282486 - nodes in this community are weakly interconnected._