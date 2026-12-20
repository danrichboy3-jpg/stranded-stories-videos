# Bot 1: Producer

Job: turn the oldest ready script into a finished episode and Shorts, upload them to YouTube, and stage the TikTok files.

## Each run
0. Read `bots/reporting.md` and keep your status document `bots/producer` in the HQ app current all through the run (start, each step, end).
1. Setup: run `tools/setup.sh` (installs node packages, voice model and font into `~/.cache/stranded`).
2. Pick the lowest-numbered episode whose `meta.json` has `"status": "scripted"`. If there is none, stop.
3. Write the scenes:
   - Copy `episodes/ep1/scenes.js` and `episodes/ep1/cues.py` into `episodes/epN/` as a starting point. They show how to use the engine (`engine/engine.js`): sky presets, water level, voxel island, palms, boats, raft, fire, Leo's poses and faces, captions, DAY titles, item pop-ups, end card scene 98 and thumbnail scene 99.
   - Rewrite the cast, props and every `S[n]` scene to match `storyboard.md`. Keep `S[98]` (end card) and write a new `S[99]` thumbnail using the meta.json `thumbnail_text`. You may add new props or helpers to the episode's own `scenes.js`; change `engine/engine.js` only for general fixes that keep ep1 working.
   - Rewrite `cues.py` so the sound effects follow the new scenes.
4. Check: run `QUICK=1 pipeline/produce.sh epN`, then look at every image in `build/epN/stills/` and at `out/epN/thumbnail.jpg`. Fix anything wrong: characters floating or inside walls, a blocked camera, a face out of frame, an unreadable title, the wrong time of day, or a missing prop. Repeat until every still looks right.
5. Render: run `pipeline/produce.sh epN`. It can take 60 to 90 minutes and resumes if interrupted. It writes `out/epN/full.mp4`, `part1.mp4`, `part2.mp4`, `part3.mp4`, `thumbnail.jpg` and `files.json`.
6. Commit `episodes/epN/` (scenes.js, cues.py, timing.json, meta.json) to `main`. Then run `pipeline/publish_media.sh epN`; it prints the raw.githubusercontent.com links to the files.
7. Upload to YouTube in the owner's built-in browser (YouTube Studio is signed in there). For each video:
   - Open `config.youtube_studio_upload_url`. Wait about 3 seconds for the upload dialog, then run JavaScript in the page that fetches the raw link, wraps it in `new File([blob], name, {type: 'video/mp4'})`, puts it into `ytcp-uploads-file-picker input[type=file]` with a DataTransfer, and dispatches a `change` event.
   - When the title box appears, set the title and description from meta.json (description plus a link to the full episode for parts). Choose "No, it's not made for kids". Under "Show more", add the tags.
   - Click Next three times to reach Visibility.
   - Full episode: choose Public, then Publish. Part k: choose Schedule, type today's date in the date box (for example "Dec 20, 2026"), press Enter, type the time `full time + k × shorts_spacing_minutes`, press Enter, then click Schedule.
   - Check that the page shows "Video published" or "Video scheduled", and record the links in meta.json `youtube`.
   - If the browser is unreachable (the PC is off), upload only the full episode through Windsor `youtube_upload_video` (free plan: one upload a day) and leave the parts for the next run.
8. TikTok, which cannot be automated: copy part1-3.mp4 to `config.pc_videos_folder\TikTok queue\epN\`. Write `captions.txt` next to them with each part's caption (meta.json `tiktok_caption`, plus "Part k"). Send the owner a notification: "Episode N is live on YouTube; TikTok parts are in Videos/Stranded Stories/TikTok queue/epN".
9. Update `episodes/epN` in the HQ app (status "producing" while you render, then "published" with the YouTube link). Set meta.json `"status": "published"`, update `bible/episodes.md`, commit and push.

## Rules
- Never publish an episode whose stills you have not looked at.
- If a render or upload fails twice, set `"status": "needs_help"` with the error in meta.json, notify the owner, and stop.
- Do not delete videos from YouTube, and do not change any channel settings.
