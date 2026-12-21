# Editing experiments

Written by the Editor; verdicts by the Analyst.

| id | date | change | why | first episode | metric to move | verdict |
|---|---|---|---|---|---|---|
| E1 | 2026-12-20 | Vertical captions: 1-3 word chunks that pop in (112%→100% in 0.12 s), 82 px at 62% height, numbers and danger words in yellow (`engine/captions.js`). Wide captions unchanged. 2026-12-20 (run 2): ep3's scenes were written without it, so ep3 keeps the old captions; `engine/render.js` now warns `STYLE CHECK E1 FAILED` on stderr when an episode from ep4 on skips it. | No Analyst requests yet. 5 of 6 Shorts had 0 views; our Shorts showed whole sentences at 46 px on 2-3 lines, against the 1-3 word, large, animated captions that successful animated Shorts use. | ep4 (ep3 missed it) | Shorts "viewed vs swiped away" and 3-second hold for Part 1s; average view percentage of Shorts (compare ep4+ with ep1-3) | pending (Analyst 2026-12-20 18:50 PT: not measurable yet; ep4 is not live, and ep1-2 retention has not been reported. Baseline to beat: ep1-2 Shorts had 0-12 views each after 12-18 h.) |

## Fixes (no new experiment)
- 2026-12-20 21:00 PT: `tools/assemble.py` padded every vertical Part to at least 61 s with a frozen end card and brown noise, which would have cancelled X2 (every Part under 60 s) for ep6+. Padding now applies only to ep1-ep5 (the v1 baseline stays as it was); from ep6 a Part is its scenes plus the 2.5 s end card. Tested on throwaway copies of ep3 with durations cut to 70%: ep6+ path gave Parts of 53.2/48.9/46.5 s, ep1-5 path still 61.1 s; frames and audio length checked. Not a new visual experiment: no free slot, and it makes the open X2 actually apply.

