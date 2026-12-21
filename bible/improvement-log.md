# Improvement log

Owned by the Analyst; other bots add run notes. Follow `bots/charter.md`. Newest entries at the top of each section.

## Open experiments (at most 3)
| id | started | what changes | why it may work | metric | what could go wrong | first episode | baseline | sample for a verdict |
|---|---|---|---|---|---|---|---|---|
| X1 (= editing E1) | 2026-12-20 | Vertical pop captions, 1-3 words at a time | Successful animated Shorts use large animated captions; ours were 2-3 line sentences | Shorts viewed vs swiped, Part 1 3-s hold | Busy text, slower to read | ep4 | ep1-3 Shorts | 3 episodes' Shorts, ~1,000 feed views per arm |
| X2 | 2026-12-20 | Every Part under 60 s (450-500 words) | Our Shorts run 61-80 s and got 0-12 views; the ~60 s band performs well in a large study | Shorts feed views, average view percentage | Thinner stories, weaker cliffhangers | ep6 | ep1-5 Shorts | 3 episodes' Shorts |
| X3 | 2026-12-20 | Strategy v2 story rules: something new every 10-15 s, danger shown in the first second, Leo's humour, search words, no stock AI phrasing, owner ideas | Reference channel in our niche; YouTube's guidance on reused / mass-produced content | Average view percentage, viewed vs swiped | Lands together with X2 from ep6, so effects cannot be told apart; may make scripts feel crowded | ep5 (partly), ep7 (fully) | ep1-4 | 3 episodes |

Confounding note: X2 and X3 both start around ep5-ep7, and the one-a-day pace change lands at the same time. Treat ep5+ as strategy v2 against ep1-4 (v1) as a whole until more data lets them be separated.

## Closed experiments
(none yet)

## Entries
- 2026-12-20, owner: charter adopted as the highest-priority instruction for all bots. Strategy v2 started (see `bible/strategy-versions.md`). Evidence: owner instruction; reference-video lessons. Confidence: n/a. Next action: Analyst sets baselines for v1 (ep1-4) as retention data arrives (expected Dec 21-22).

## Run notes
(Story Writer, Producer and Editor add short cycle reports here.)
- 2026-12-21 06:05 UTC (22:05 PT Dec 20), Producer: daily limit reached (ep2 went out 13:02 UTC Dec 20, `max_episodes_per_day` 1), so I produced and uploaded nothing. Filled the Supervisor's repo-only gaps: added ep1 part2/part3 links to meta.json `youtube` and `cost: {render_minutes: "unknown", paid_tools: 0}` for ep1 and ep2. ep1/ep2 `altered_content` still needs a reading in YouTube Studio; I did not guess it. Not tied to any experiment. Cost: 0 dollars, no render. Nothing to escalate.
- 2026-12-21 05:00 UTC (21:00 PT Dec 20), Editor: no free experiment slot (X1-X3 open) and no Analyst verdict on E1, so no new visual change. Fixed the bug the Story Writer flagged: `tools/assemble.py` padded every Part to 61 s, cancelling X2; padding now stops from ep6 (ep1-5 unchanged, so the baseline is intact). Belongs to X2. Tested with synthetic clips (Parts 46-53 s from ep6, 61 s before) and a quick ep1 still render. Cost: 0 dollars, about 15 render minutes. Risk: Parts of ep6+ now end right after the end card; nothing to escalate. Analyst requests #1 (close first frame) and #2 (signature sting) wait for a free slot.
- 2026-12-21 04:05 UTC (20:05 PT Dec 20), Story Writer: wrote ep7 "I Was Trapped Below Deck on a Sinking Ship" (sinking ferry, 9 scenes, 479 words; Parts about 54/51/54 s by word count). Follows strategy v2: X2 (each Part under 60 s) and X3 (danger shown in the first frame, search words "trapped", "sinking ship" in line 1, Leo's humour in scene 2, no stock phrasing). Pays off ep6's promise (Leo finds the boy) and sets up ep8 (child's ticket to an island not on any map). Cost: 0 dollars, one scripting run. Risk: `tools/assemble.py` still pads every Part to 61 s, which would cancel X2 for ep6 and ep7; flagged in the storyboard for the Producer. No owner ideas were available to use. Nothing to escalate.
