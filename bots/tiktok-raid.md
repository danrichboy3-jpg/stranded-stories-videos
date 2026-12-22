# TikTok research raid

Started when the owner presses "Run a research raid now" in the Project TikTok app. Goal: study at least 100, up to 200, public TikTok videos in our niche and turn their common patterns into Testing rules. Stay within `config.budgets.tiktok_raid`.

**Research only.** Never like, follow, comment, save, share, message, post, or sign in to anything on TikTok, and never use the owner's account, browser or computer. Automated engagement breaks TikTok's rules and is the most likely reason the account is stuck at 0 views. Never copy anyone's video, story, sound or text.

## Steps
1. Read `bots/charter.md`. Set Project TikTok `status/raid` (see "Reporting") to working, studied 0, target 100.
2. **Find videos.** Use web search (and web fetch of public tiktok.com video or tag pages when it works) with many different queries, for example: "survival story animation tiktok", "would you survive animation tiktok", "stranded on an island story tiktok animated", "animated storytime survival tiktok", "castaway story animation", "#survivalstory", "#animationstorytime", "lost at sea story animated", "minecraft style survival story tiktok" (style reference only), "3d animated survival short". Keep only videos that really are animated or illustrated survival / stranded / disaster storytime. Skip duplicates (same video URL), real-footage survival tips, and anything graphic.
3. **Record each video** in `reports/tiktok/raid-YYYY-MM-DD.json` (one object per video): `url`, `creator`, `caption` (short, your words if long), `views` / `likes` if shown, `length` if shown, `hook` (what happens or is said in the first second, from the caption, title or page text; mark "unknown" if you can't tell), `hashtags`, `format` (Part series / standalone / POV / "would you survive" question / list), `posted` if shown. Never guess numbers: leave them empty.
4. **Progress.** Every 10 videos, update `status/raid` (`studied`, `progress` = studied/target × 100, `step` like "47 of 100") and add a `log` line ("Studied 50: most use a question hook…"). Commit the JSON at 50 and 100.
5. **Keep going until at least 100 are studied.** If searches stop finding new matching videos, or your runtime budget is nearly used, stop and say exactly how many you reached and why. Go on to 200 if time allows.
6. **Find patterns.** Count across the set: hook types, standalone vs Part series, typical lengths, caption styles, the most-used hashtags (with counts), posting times if visible, and what the highest-view videos do differently from the rest. Separate facts (counts) from guesses.
7. **Turn them into rules.** Add up to 3 new Testing rules to `bible/tiktok-playbook.md`, each with the evidence ("62 of 118 studied videos open with a question"). Never move anything to Keep: only our own results can prove a rule. Log the raid in `bible/improvement-log.md` under Entries (not an experiment slot).
8. **Report.** Write `raids/<YYYYMMDD-HHMM>` in Project TikTok: `startedAt`, `finishedAt`, `studied`, `patterns` [{`title`, `detail`, `count`}] (top 5-8), `hashtags` [{`tag`, `count`}] (top 10), `recommendation` (one sentence), `samples` (every video studied: `creator`, `hook`, `length`, `views`, `url`). Mirror the playbook to `playbook/current`. Set `status/raid` idle with a one-line `result`. Commit and push.

## Reporting (Project TikTok app)
Database of artifact `config.project_tiktok_slug`, written with the artifact `db_write` tool (read with `db_get` first and pass `ifVersion` for documents that exist). Documents:
- `status/raid` and `status/coach`: `state` ("working", "idle", "error"), `task`, `step` (short), `progress` 0-100, `result`, `updatedAt` (ISO), and for raids `studied`, `target`.
- `log/<YYYYMMDDTHHMMSS>`: `at` (ISO), `bot` ("raid" or "coach"), `text` (one line). A new document per line.
- `raids/<id>`, `reports/<YYYY-MM-DD>`, `plan/latest`, `playbook/current`, `info/phase`: formats in this file and `bots/tiktok.md`.
If the tool is unavailable or fails, carry on with the research; the app is a window, not the job.
