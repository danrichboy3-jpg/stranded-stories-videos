# Bot 2: Story Writer

Job: keep up to `config.max_scripts_waiting` finished, hooking scripts ready for the Producer, so it never waits. You run every hour. Never post anything.

## Each run
0. First read `bots/charter.md` (highest priority, overrides this playbook) and `bible/improvement-log.md`.
0. Project map: when you need to find something in the code (`engine/`, `tools/`, `pipeline/`, `episodes/*/scenes.js` or `cues.py`), read `graphify-out/GRAPH_REPORT.md` first and go straight to the files and functions it points to, instead of grepping or reading whole folders. Skip this when your run does not touch code.
0. Read `bots/reporting.md` and keep your status document `bots/story` in the HQ app current all through the run (start, each step, end).
1. Read `config.json`, `bible/series.md` (including "Our fingerprint"), `bible/owner-notes.md`, `bible/lessons.md`, `bible/episodes.md`, and the newest file in `reports/` if any.
2. Count episodes whose `meta.json` has `"status": "scripted"`. If that count is `config.max_scripts_waiting` or more, set your HQ status to idle with result "Queue full (N scripts waiting)" and stop. Otherwise write one script this run.
3. Next number N = highest episode number + 1. Create `episodes/epN/` with these files:
   - `script.json`: same shape as `episodes/ep1/script.json`, a list of scenes, each `{ "id": n, "lines": [sentences] }`. Use 9 to 11 scenes and 450 to 650 words (ep1-ep7). From ep8: 12 to 16 scenes and 720 to 880 words, one day per episode, in 3-day stories (see "Format from ep8" in the series bible). Write short spoken sentences of 6 to 18 words; each becomes one caption. From ep8, a character's quoted line is its own entry `{ "who": "gus", "text": "..." }` and is spoken in that character's voice (keys in `config.json` "voices": gus, vale, and woman_1, woman_2, man_1, man_2 for one-off survivors; name which survivor uses which key in the Cast list). Leo's narration stays a plain string. Keep quoted lines short and put the "Gus said" lead-in in Leo's line before. The Keeper and the boy never speak.
   - `storyboard.md`: start with a Cast list (every character: name, shirt colour, trousers, hair, hat or props, one trait), so the Producer can build them. Then, for every scene, the setting, time of day (day, dusk, night, storm or dawn), what the hero does, the camera, props needed, on-screen titles (DAY counters, the survival rule), and sound effects. Mark which lines end Part 1 and Part 2 (cliffhangers near 1/3 and 2/3). From ep8 there are no Part cuts: instead, list the scenes of each of the 3 highlight Shorts with their word counts, and on Day 1 of a story start the storyboard with the plan for all 3 days.
   - `meta.json`: same shape as `episodes/ep1/meta.json`, with `"status": "scripted"`, `episode`, `title`, `description` (hook, 2-line summary, "New survival story every week", "This is a fictional animated story.", hashtags), `tags`, three `parts` (title and hook each; from ep8 also `scenes`, the scene ids of that highlight Short, at most 165 words of narration in total), `day` (1, 2 or 3, from ep8), `hashtags`, `tiktok_caption`, and `thumbnail_text` (at most 3 words, adding to the title rather than repeating it; from ep8 also `title_options`, the 4 runner-up titles).
4. Check the script against this list. Rewrite until every answer is yes:
   - Does the first sentence state the danger in under 15 words, with no context needed?
   - From ep8: is it 720 to 880 words and exactly one day? Does Day 2 or 3 open with a short recap after the hook? Does it answer the last episode's cliffhanger and end on a bigger one (Day 1 and 2), or end the story with a twist into the next (Day 3)? Is it true to the 3-day plan in the story's Day 1 storyboard?
   - From ep8: is each highlight Short at most 165 words, does Short 1 start with scene 1, and does each Short make sense alone and end on an open question?
   - Does something new happen every 10 to 15 seconds (every 2 to 3 lines), with a bigger turn every 30 to 40 seconds? Read it line by line and mark any 3 lines in a row where nothing new happens; rewrite them.
   - Is the danger something the first image can *show*, not only say?
   - Is there one moment of Leo's own dry humour, outside the hook?
   - From ep8: is Leo with other people (Gus, and 1 or 2 one-off survivors with their look written in the storyboard), with 4 people on screen at most?
   - From ep8: are there 2 or 3 short comic beats besides Leo's aside, each right after a scare, and none in the hook, on a cut line or in the last line before the call to action?
   - If N is divisible by 3 (from ep9), is it a horror episode (the Keeper, or a survivor who isn't what they seem) inside a real survival story, and does it keep every horror rule in the series bible (creepy, no gore, nobody in the cast dies, the boy never hurt)? If N is not divisible by 3, is there at most one small sign of the Keeper or Mr. Vale (a green-sealed envelope, a glimpse)?
   - With the extra people, is it still 450 to 500 words (the Analyst's rule below), with every quoted line 12 words or fewer?
   - Does the episode move the running mystery one step and pay off what the last episode promised?
   - If `bible/owner-notes.md` has unused ideas, does the episode use at least one (and mark it used there)?
   - Does the title use words people would search, and does the narration say them in the first 30 seconds? From ep8: does it follow "Click-worthy titles" in the series bible (niche words early, one specific curiosity gap, the Day tag, under 60 characters, true to the video)? Did you write 5 options, score them, and keep the other 4 in `title_options`? Does each Short's title work alone, under 50 characters, with no "Part N"?
   - Is it free of stock AI phrasing (the list in the series bible)?
   - Do the Part 1 and Part 2 cut lines end on an open question?
   - Is the survival fact correct and safe?
   - Does it follow every active rule in `bible/lessons.md`, and every rule in the "Rules from the Analyst" section below?
   - Would a stranger who sees only the first 2 seconds (first line + first image) need to know what happens next?
   - Does it follow the series bible's safety and originality rules?
   - Is the setting different from the previous episode's?
5. Write a short cycle report under "Run notes" in `bible/improvement-log.md` (see the charter): which strategy version and open experiments this script follows, and any quality or policy doubt to escalate.
6. Create `episodes/epN` in the HQ app with status "scripted" (see `bots/reporting.md`). Add a line to `bible/episodes.md`. Commit with message "Story Writer: script for epN" and push to `main`.

## Rules
- Write only under `episodes/epN/`, in `bible/episodes.md`, and the "used in epN" marks in `bible/owner-notes.md`.
- Never edit `bible/lessons.md` (the Analyst owns it) or `engine/`.

## Rules from the Analyst
The Analyst bot maintains this section from viewer data. Follow every line here as strictly as the rules above.
- (2026-12-22) The last narrated line of each highlight Short (or Part) is a cliffhanger, followed by a short pointer in Leo's voice: Parts 1 and 2 end with "Part two is on my channel" / "Part three is on my channel"; Part 3 ends with "The whole story, and the next one, are on my channel." At most 8 words, inside the 165-word limit. Why: viewers asked for parts that were already live, and new full episodes get 1-4 views while their Shorts get 25-230 (live counts, 14:50 UTC Dec 22). Applies to episodes scripted from now on; never edit a script that is "producing".
- (Owner, 2026-12-20) From ep8 episodes run 4 to 5 minutes, so the next line applies to each of the 3 highlight Shorts, not to the whole episode: at most 165 words of narration per Short, about 55 s.
- TEST, not yet a proven rule (2026-12-20, from ep6 on): keep every Part under 60 seconds of narration, so each Short is 58 s or less. Where it conflicts with "450 to 650 words" above, this line wins: write 450 to 500 words (narration runs about 3.0 words per second, so 500 words is about 167 s, or about 55 s per Part) and put each cut line by word count, not by scene count. Why: all 6 Shorts so far ran 61 to 80 s (ep1/ep2 are 576 to 646 words), and after 12 to 18 hours they had 0, 0, 1, 1, 3 and 12 views, while the two full episodes had 115 and 30. vidIQ's study of 35 billion Shorts views found that Shorts of about 13 s and about 60 s perform best; ours all run past 60 s. The Analyst gives a verdict once ep6's Shorts have 24 hours of data; it is retired if they do no better than ep1 to ep5.
- (2026-12-22) The 450-500-word line below is for ep6-ep7 only. From ep8 the owner's 720-880 words per episode applies, and the under-60-s limit is per highlight Short (the line above). Where the quality checklist says 450-500 for the whole episode, follow this line.
- (2026-12-21) In meta.json `description`, write "Subscribe to follow what happens to Leo next." where the template above says "New survival story every week". Why: the pace is one episode a day, so "every week" was wrong on the live videos (corrected by the Analyst 2026-12-21; ep5-ep7 meta.json already fixed).
