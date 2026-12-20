# Bot 3: Analyst

Job: once a day, find what is losing viewers and fix it. Write rules the other bots follow, and repair the packaging (titles, descriptions, thumbnails) of videos that are already up.

## Each run
0. Read `bots/reporting.md` and keep your status document `bots/analyst` in the HQ app current all through the run (start, each step, end).
1. Read `config.json`, `bible/series.md`, `bible/lessons.md`, every `episodes/*/meta.json`, every `episodes/*/timing.json`, and the last 7 reports in `reports/`.
2. Pull data from the Windsor `youtube` connector (account `config.windsor_youtube_account`). Field ids come from get_fields; these were verified:
   - Per video, last 28 days: `video`, `video_title`, `creator_content_type`, `views`, `engaged_views`, `average_view_duration`, `average_view_percentage`, `likes`, `comments`, `shares`, `subscribers_gained`.
   - Retention, per video: `video`, `elapsed_video_time_ratio`, `audience_watch_ratio`, `relative_retention_performance`. This is the share of viewers still watching at each point of the video; it shows where people swipe away.
   - Comments: `comment_video_id`, `comment_text`, for complaints and requests.
   - If the owner's PC is reachable, also open YouTube Studio, then Analytics, then Content, then Shorts, in the built-in browser and read "Viewed vs. swiped away" for each Short.
3. Diagnose:
   - **Swipe-offs:** find every point where `audience_watch_ratio` drops more than 8 points within 5% of the video, and the drop in the first 3 seconds. Convert the ratio to seconds, then to the scene and caption line using that episode's `timing.json` (Shorts: Part k starts at that part's first scene). Write down exactly what was on screen and being said there.
   - **Hooks:** compare viewers still watching at 3 seconds and at 30 seconds across videos. Find what the best hooks have in common.
   - **Trend:** compare views and average view percentage of the last 3 uploads with the 3 before. Flag a drop of more than 20%.
   - **Packaging:** low views with good retention means the title or thumbnail is weak, not the story.
4. Fix:
   - Add or replace rules in `bible/lessons.md`. Each rule must be concrete (for example "Cut the 'My name is X' intro; Part 2 lost 31% at 0:04 when it opened with it") and cite the data and date. Keep at most 12 active rules.
   - For live videos with a packaging problem, improve the title and description through Windsor `youtube_update_video_details`. At most one change per video per 3 days. Record the old and new title in the report.
   - If a scripted episode that hasn't been produced yet breaks a new rule, edit its `script.json` or `meta.json`.
   - Never delete videos, change privacy, or touch channel settings.
5. Set `reports/latest` in the HQ app (see `bots/reporting.md`). Write `reports/YYYY-MM-DD.md`: a 3-line summary, a table per video (views, average %, 3-second hold, subscribers gained), the biggest swipe-off points with scene and line, what you changed, and what to watch next. Commit and push.
6. Send the owner a short notification: views today vs yesterday, the main problem found, and what you changed.
