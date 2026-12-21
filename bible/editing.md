# Editing and visual style

Owned by the Editor bot. The Producer follows every active rule when it writes scenes. Each rule names the experiment it came from in `bible/experiments.md`. At most 15 active rules.

## Active rules
- (seed) First frame of every video and every Short shows the danger already happening, with a big caption, before any title card.
- (seed) Change the shot (camera angle, distance or subject) at least every 3 seconds.
- (seed, updated by E1) Captions: one short line at a time, large, high contrast, centred in the middle of vertical video, above the bottom fifth where the Shorts title and buttons sit.
- (E1) Vertical captions use the engine's Shorts-style pop captions. In `scenes.js` add `import { drawCaption } from '../../engine/captions.js';` and replace the body of `caption()` with `function caption(caps, t) { drawCaption(g2, caps, t); }`. Each sentence is shown 1-3 words at a time, 82 px on the 720-wide frame at 62% height, popping in, with numbers and danger words in yellow. Wide video keeps the sentence caption. Keep other big titles (DAY labels at the top, end titles) away from 55-70% height so they don't overlap. From ep4 on, `engine/render.js` prints `STYLE CHECK E1 FAILED` if this is missing: fix `scenes.js` before rendering. (Ep3 was written without it and keeps the old captions.)

## Engine helpers (not rules)
- Strategy v3 cast: `makeGus()`, `makeKeeper()` and `makePerson({ shirt, pants, hair, beard, hat, hatBrim, coat, height, width, skin })` for one-off survivors, all in `engine/engine.js` and posed with `pose()`/`face()` like Leo. The Keeper's lantern light is strong: at night it turns everything near him green (good for dread); in daylight scenes lower `keeper.userData.lanternLight.intensity` (about 1-2) or his coat glows. Use `makePerson` rather than recolouring `makeLeo()` (shared materials recolour Leo too).

## Requests from the Analyst
The Analyst adds ranked requests here from viewer data. The Editor handles the top one each run and marks it done with the experiment id.
- 1. (owner, 2026-12-20, from a reference channel in our niche that monetized in 7 days) First second of every vertical video: open on the thing that makes people stop (the danger, the surprise, the rule of the world), shown close and readable, not a character standing in a wide shot. Matches the gap noted in "Learned techniques" (ep3 opens with Leo a few pixels tall for ~5 s). Metric: Part 1 viewed vs swiped away.
- 2. (owner, 2026-12-20, same source) A recognisable signature sound: one short original sting that plays every time the "Rule #N" card appears and again on each appearance of the mystery. People should recognise our videos by ear. Metric: average view percentage and returning viewers.

## Retired
(none yet)
