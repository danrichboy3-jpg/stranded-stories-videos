# Bot 1: Producer

Job: turn the oldest ready script into a finished episode and Shorts, upload them to YouTube, and stage the TikTok files.

## Each run
0. First read `bots/charter.md` (highest priority, overrides this playbook) and `bible/improvement-log.md`.
0. Project map: when you need to find something in the code (`engine/`, `tools/`, `pipeline/`, `episodes/*/scenes.js` or `cues.py`), read `graphify-out/GRAPH_REPORT.md` first and go straight to the files and functions it points to, instead of grepping or reading whole folders. Skip this when your run does not touch code.
0. Read `bots/reporting.md` and keep your status document `bots/producer` in the HQ app current all through the run (start, each step, end).
1. Setup: run `tools/setup.sh` (installs node packages, voice model and font into `~/.cache/stranded`).
2. Claim an episode. Producer runs start every hour and a render takes longer than that, so several runs may be working at once; each must take a different episode.
   - Holds: if `config.holds` has `producer_uploads` or `episode_epN`, do not upload (or, for an episode hold, do not produce) that work; render other work if allowed and say so in HQ.
   - Pace: count full episodes published (or scheduled) in the last 24 hours, from meta.json `youtube` links and `published_at`. If that is `config.max_episodes_per_day` or more, set HQ status to idle with result "Daily limit reached (quality over quantity)" and stop. Record `published_at` (ISO time) in meta.json when you publish.
   - Pick the lowest-numbered episode whose `meta.json` has `"status": "scripted"`, or `"status": "producing"` with a `claimed_at` older than `config.claim_stale_hours` (a run that died). If there is none, set your HQ status to idle with result "Nothing to produce" and stop.
   - Set `"status": "producing"` and `"claimed_at"` (ISO time) in its meta.json, commit "Producer: claim epN" and push. If the push is rejected, run `git pull --rebase`, check whether another run claimed that episode, and if so pick the next one.
   - Read `bible/editing.md` (the Editor bot's current style rules) and follow every active rule when you write the scenes.
3. Write the scenes:
   - Copy `episodes/ep1/scenes.js` and `episodes/ep1/cues.py` into `episodes/epN/` as a starting point. They show how to use the engine (`engine/engine.js`): sky presets, water level, voxel island, palms, boats, raft, fire, Leo's poses and faces, captions, DAY titles, item pop-ups, end card scene 98 and thumbnail scene 99.
   - Rewrite the cast, props and every `S[n]` scene to match `storyboard.md`. Keep `S[98]` (end card) and write a new `S[99]` thumbnail using the meta.json `thumbnail_text`. You may add new props or helpers to the episode's own `scenes.js`; change `engine/engine.js` only for general fixes that keep ep1 working.
   - From ep8, episodes have more people. Build each one from the storyboard's Cast list and the looks in `bible/series.md` ("The wider cast"), using the same blocky build as `makeLeo` with their own colours: Gus (mustard-yellow jacket, red beard, green hat), the Keeper (very tall, grey coat, wide hat, face always in shadow, green lantern light), Mr. Vale (cream-white suit, white gloves, silver cane, round dark glasses, silver hair; his envelopes are cream with a green wax seal) and each one-off survivor. Once Gus or the Keeper works well, it may move into `engine/engine.js` as `makeGus` or `makeKeeper` (a general addition that keeps ep1 working).
   - Rewrite `cues.py` so the sound effects follow the new scenes.
4. Check: run `QUICK=1 pipeline/produce.sh epN`, then look at every image in `build/epN/stills/` and at `out/epN/thumbnail.jpg`. Fix anything wrong: characters floating or inside walls, a blocked camera, a face out of frame, an unreadable title, the wrong time of day, or a missing prop. Repeat until every still looks right.
5. Render: run `pipeline/produce.sh epN`. It can take 60 to 90 minutes (from ep8, with 4 to 5 minute episodes, expect about 90 to 130) and resumes if interrupted; if your runtime budget runs out, stop at a safe point and the next run resumes. From ep8 the 3 Shorts are highlights built from meta.json `parts[k].scenes`. If `tools/assemble.py` stops because a highlight runs over 55.5 s, drop the scene it names from that part's `scenes` (keep scene 1 in part 1), note it in your run notes, and run again. It writes `out/epN/full.mp4`, `part1.mp4`, `part2.mp4`, `part3.mp4`, `thumbnail.jpg` and `files.json`.
6. Commit `episodes/epN/` (scenes.js, cues.py, timing.json, meta.json) to `main`. Then run `pipeline/publish_media.sh epN`; it prints the raw.githubusercontent.com links to the files.
7. Upload to YouTube in the owner's built-in browser (YouTube Studio is signed in there). For each video:
   - Open `config.youtube_studio_upload_url`. Wait about 3 seconds for the upload dialog, then run JavaScript in the page that fetches the raw link, wraps it in `new File([blob], name, {type: 'video/mp4'})`, puts it into `ytcp-uploads-file-picker input[type=file]` with a DataTransfer, and dispatches a `change` event.
   - When the title box appears, set the title and description from meta.json (description plus a link to the full episode for parts; from ep8 the Shorts are highlights, so start their description with "Full episode: <link>"). Choose "No, it's not made for kids". Under "Show more", add the tags.
   - Altered or synthetic content: when YouTube asks whether the video has realistic altered or synthetic content, answer "No" for our clearly animated blocky fiction, and "Yes" if the episode shows realistic-looking people, real places or events, or realistic altered footage. Record `"altered_content": {"answer": "no", "reason": "..."}` in meta.json.
   - Click Next three times to reach Visibility.
   - Full episode: choose Public, then Publish. Part k: choose Schedule, type today's date in the date box (for example "Dec 20, 2026"), press Enter, type the time `full time + k × config.shorts_spacing_minutes` (30 minutes apart), press Enter, then click Schedule.
   - Check that the page shows "Video published" or "Video scheduled", and record the links in meta.json `youtube`.
   - Open each upload in its own new tab (`preview_start` with the upload URL), because another Producer run may be uploading in the same browser. Close your tabs when done.
   - If YouTube Studio says the daily upload limit is reached, leave the remaining uploads for the next run (keep the status "producing", note `"pending_uploads"` in meta.json) and finish without an error. The next run that finds `pending_uploads` on an episode it claims does only the uploads.
   - If the browser is unreachable (the PC is off), upload only the full episode through Windsor `youtube_upload_video` (free plan: one upload a day) and leave the parts for the next run.
8. TikTok, which cannot be automated: copy part1-3.mp4 to `config.pc_videos_folder\TikTok queue\epN\`. Write `captions.txt` next to them with each part's caption (meta.json `tiktok_caption`, plus "Part k"; from ep8 "Day N, clip k" instead). Send the owner a notification: "Episode N is live on YouTube; TikTok parts are in Videos/Stranded Stories/TikTok queue/epN".
9. Record `cost` in meta.json: `render_minutes` (wall-clock of the full render) and `paid_tools` (any paid service used, with dollars; usually none). Write a short cycle report under "Run notes" in `bible/improvement-log.md`.
10. Update `episodes/epN` in the HQ app (status "producing" while you render, then "published" with the YouTube link). Set meta.json `"status": "published"`, update `bible/episodes.md`, commit and push.

## Rules
- Never publish an episode whose stills you have not looked at.
- If a render or upload fails twice, set `"status": "needs_help"` with the error in meta.json, notify the owner, and stop.
- Do not delete videos from YouTube, and do not change any channel settings. Never delete and re-upload a video that underperformed; it looks like spam to YouTube.
- Do not try to optimise upload times; post when the episode is ready (within the daily limit).
- Hashtags are a small factor: keep the series set, and put the effort into the title, thumbnail and description working together.

## Rules from the Analyst
The Analyst bot maintains this section from viewer data (titles, descriptions, upload times, Short lengths). Follow every line.
- (2026-12-21) Descriptions never promise a schedule or a story number. Replace any "New survival story every week" (it is in ep3 and ep4 meta.json, which were "producing" so the Analyst could not edit them) with "Subscribe to follow what happens to Leo next." before you upload. Why: ep1's live description said "every week… story #2" while the pace is one episode a day and story #2 was already out; the Analyst corrected ep1 and ep2 live on 2026-12-21 08:15 UTC. A wrong promise costs trust and can read as a template.
- (2026-12-21) The full episode's description links to the previous full episode ("Leo's last story, <short description>: <youtu.be link>"), and when you upload a new full episode, the previous one gets a line linking forward to it (ask the Analyst via a run note if you can't edit live videos). Why: ep1 full has 135 views and ep2 full 44 after a day; linking them may send ep1's viewers on to later episodes. This is a low-cost packaging fix, not a new experiment; the Analyst checks whether later episodes' views rise in the day after each link.

## Notes from the Supervisor
- 2026-12-20 (daily audit; updated 2026-12-21 00:30 PT): `cost` and ep1's Shorts links are now filled, thanks. Still open: ep1 and ep2 meta.json have no `altered_content`. On your next run with the owner's browser, read what YouTube Studio shows for "Altered content" on both full videos and their Shorts and record it ("no"/"yes") with a one-line reason. Do not guess the disclosure answer.
- 2026-12-21 14:30 UTC: the pace check (step 2) runs only when you claim, but renders take over an hour and runs overlap, so two episodes claimed in the same window can both publish within 24 h (ep3 and ep4 today). Re-run the pace check and re-read `config.holds` (`git pull --rebase` first) right before step 7; if the limit is already reached, keep status "producing" with `pending_uploads` and leave the uploads for a later run. Hold `episode_ep4` (upload only) is set meanwhile.
