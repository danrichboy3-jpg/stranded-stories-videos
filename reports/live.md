# Live view log (Analyst quick checks)

Live counts are YouTube Data API view counts via Windsor (`video_view_count`). Times UTC.

Every check also pulls `subscriber_count` (channel, live) and writes it at the start of the Note as "subs N", so a gain or loss can be dated (owner's question, 2026-12-21). First reading: 4 subs on 2026-12-21, after the 14:50 check.

| Check (UTC) | ep1 full | ep1 P1 | ep1 P2 | ep1 P3 | ep2 full | ep2 P1 | ep2 P2 | ep2 P3 | Total | Note |
|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-20 16:15 | 32 | 0 | 0 | 6 | 4 | 0 | 0 | 0 | 42 | from daily report |
| 2026-12-20 16:17 | 32 | 0 | 0 | 6 | 6 | 0 | 0 | 0 | 44 | from daily report |
| 2026-12-20 16:50 | 32 | 0 | 0 | 6 | 6 | 0 | 0 | 0 | 44 | no change; retention not reported yet; no rule changes |
| 2026-12-21 02:50 | 115 | 1 | 1 | 12 | 30 | 0 | 0 | 3 | 162 | daily run; full eps rising, Shorts still near 0; retention still not reported |
| 2026-12-21 03:51 | 130 | 1 | 1 | 12 | 30 | 0 | 0 | 3 | 177 | quick check; +15 all on ep1 full (slow organic trickle, ~3/h); Shorts flat; forced refresh refused (Windsor YouTube API daily quota used up, resets midnight PT), cached-read counts used; no rule changes |
| 2026-12-21 04:50 | 130 | 3 | 4 | 15 | 33 | 0 | 0 | 3 | 188 | quick check; +11, all small (ep1 Shorts +2/+3/+3, ep2 full +3); ep1 full flat since 03:51; ep2 P1/P2 still 0 after ~12 h; cached counts (forced refresh not on plan); no viewed% or retention yet, no rule changes |
| 2026-12-21 05:50 | – | – | – | – | – | – | – | – | – | quick check; no data: Windsor YouTube API daily quota used up (both cached and forced reads refused; resets midnight PT, 08:00 UTC); last counts stand at 04:50 row; no rule changes. Note: quota has run out by ~19:50 PT two checks running, hourly pulls may be contributing |
| 2026-12-21 06:49 | – | – | – | – | – | – | – | – | – | quick check; no data: Windsor YouTube API daily quota still used up (resets midnight PT, 08:00 UTC); last counts stand at 04:50 row; no rule changes. Third check in a row without data: hourly pulls likely exhaust the quota by ~20:00 PT, suggest the daily deep report pull runs first after reset |
| 2026-12-21 07:49 | – | – | – | – | – | – | – | – | – | quick check; no data: Windsor YouTube API daily quota still used up (resets midnight PT, 08:00 UTC, ~11 min after this check); last counts stand at 04:50 row; no rule changes. Fourth check in a row without data |
| 2026-12-21 08:05 | 135 | 3 | 5 | 19 | 44 | 0 | 0 | 3 | 209 | owner-requested check after quota reset; +21 since 04:50 (ep2 full +11, ep1 P3 +4, ep1 full +5); ep2 P1/P2 still 0 after ~18 h; YouTube Analytics only reported to Dec 18, so retention, avg %, traffic sources still empty; ep1/ep2 full descriptions corrected and cross-linked; see reports/video-notes.md |
| 2026-12-21 08:48 | 141 | 3 | 5 | 19 | 46 | 0 | 0 | 3 | 217 | quick check; +8 since 08:05 (ep1 full +6, ep2 full +2); ep2 P1/P2 still 0 after ~19 h, ep2 P3 3; no viewed% or retention yet (Analytics lags), no rule changes. ep1 Shorts descriptions fixed per Supervisor note (see video-notes.md) |
| 2026-12-21 13:42 | 154 | 3 | 5 | 22 | 52 | 0 | 0 | 3 | 239 | quick check; +22 since 08:48 (ep1 full +13, ep2 full +6, ep1 P3 +3); no new uploads; ep2 P1/P2 still 0 about 24 h after upload (distribution not started for those two; under 200 views, so hypothesis only, no rule); Shorts total 33 vs full episodes 206; no viewed% or retention yet, no rule changes. Hourly checks 09:48-12:48 UTC did not run |
| 2026-12-21 13:48 | 154 | 3 | 5 | 22 | 52 | 0 | 0 | 3 | 239 | quick check; no change since 13:42 (6 min earlier); no new uploads (ep3/ep4 producing); ep2 P1/P2 still 0; no rule changes |
| 2026-12-21 14:50 | 154 | 3 | 5 | 22 | 57 | 0 | 0 | 3 | 244 | quick check; +5 since 13:48, all ep2 full; no new uploads (ep3/ep4 producing, ep4 upload on Supervisor hold); ep2 P1/P2 still 0 ~25 h after upload (hypothesis only, under 200 views); no viewed% or retention yet, no rule changes |
| 2026-12-22 02:50 | 181 | 11 | 52 | 422 | 78 | 6 | 6 | 12 | 768 | subs 4; daily run. ep3: full 4, P1 179, P2 22, P3 58; ep4 full 1 (40 min old). Channel total 1,032 (+788 since 14:50, +870 in 24 h). ep1 P3 +400 in 12 h: first Short to get a feed push (~45 h after upload). Shorts now 77% of views. Live counts (no cache age); Analytics/retention not read: Windsor read quota used up at 02:50 UTC. 7 Short descriptions + ep3 full description edited (next-part / full-episode links first) |
