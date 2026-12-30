# Comeback (long, wide 16:9, 3 parts)
Part 1 script and all outlines: https://claude.ai/artifact/7Px9MQQrjTDDMcxkhEvbm4 . The lines of Parts 2 and 3 are in `part2/shots.py` and `part3/shots.py`.
All three parts are finished (4:39, 4:18, 4:18) and wait for the owner's OK. Do not upload before he says yes. Daily Shorts runs skip this folder.

Studio: `ServerStorage.SkitKit.Comeback` in D-Rich Skits. `require(Build:Clone())(1|2|3)` makes the LocalScript for that part. Parts 2 and 3 add Cast2, Main2, Sets2/3, Scenes2/2b/3/3b, Time2/3.
Filming: takes are in `partN/takes.json`. Set Freeze to the start for 7 s so the lamps load, and set From to start + .02 (without it the pre-roll shows the shot before, and the lamps unload).

Part 1 edit order: see `part1/` (cut, grab, mix, subs, enc, check).
Parts 2 and 3, run here with the part number: cut23.py > plan.py > film > grab23.py > mix23.py (uses partN/score.py) > subs23.py > enc23.sh > check23.py (pink must be empty).
Voice timings: `voices23/words.json` (narrator timed by hand).
