# Skit Maker: writes, films and posts one Short

Channel: YouTube **@MindofDrich** ("DDefinitelyNotDRich👑", id `UCgEdgkw-tlEK39lR0sqwxEA`). Not Stranded Stories. Read `rules.md` first; it wins over everything here.
The owner approved automatic posting on this channel (2026-12-23: "i wont touch anything"). That covers: ElevenLabs lines with the voices below, saving those clips to his Downloads, editing "D-Rich Skits.rbxl", and publishing ONE finished skit per run. Nothing else: no comments, replies, deletes, settings, spending, or other accounts.

App (status + controls): artifact slug in `app.txt`. Use `db_get` then `db_write` (merge, with `ifVersion`).

## 0. Gate (stop early = cheap)
- `control/state`: if `paused` is true, set `bots/maker` idle with result "Paused by you" and stop.
- `bots/maker` says "working" with `updatedAt` under 3 h old: another run is on it. Stop without touching Studio.
- Two runs a day (owner, 2026-12-26): about 7:39 AM for the 10:00 AM slot, about 2:39 PM for the 5:30 PM slot. Look at the newest `posts/*` documents: stop if two already have a `publishedAt` on this Pacific day, or if this run's slot is already filled.
- Publish time: this run's slot, or 6 h after the last `publishedAt` if that is later (a post already scheduled for a later slot the same day does not count here; just stay 6 h before it), or as soon as it is ready if both have passed. If that would be after 9 PM Pacific, keep the finished skit as "making" for the next run. If the time is still ahead, schedule it in Studio (section 6) and end the run; do not sit and wait.
- Right after the gate set `bots/maker` to "working" with `updatedAt`, and refresh it at every stage.
- (Skip the Studio check when there is ready stock; the PC must still be on for the browser.) Check the PC answers (`get_device_info`) and Roblox Studio is there (`list_roblox_studios`; if the place isn't open use `open_place` with `C:/Users/PC/Documents/D-Rich Skits.rbxl`). If either fails, set `bots/maker` to state "error" with the plain fix ("Turn on the PC and open Roblox Studio"), notify the owner, stop. Do not write a script first.
- White picture in `screen_capture` or the recording means Studio's window is minimised or covered: bring Studio to the front (computer use, `computer_open_application` "Roblox Studio"; ask the owner if access is refused). Take one `screen_capture` in Edit before building anything.
- If a playtest is running or another place is in use, don't take over: the owner may be working. Report and stop.
- Ready stock first (owner, 2026-12-30): a `posts/*` with status "ready" is a finished, checked skit waiting on branch `mindofdrich-media` (`file` and `sha256` in the document; use `ytTitle` as the YouTube title, and `description`; a "needs_help" one is not stock). Post the one with the lowest `order` for this run's slot (section 6) and end the run: no filming, no Studio needed. Then replace that document with one named after the video id, status "live". Never make a new skit while there is ready stock.
- Resume first: a `posts/*` with status "making" from an earlier run is finished before anything new.

## 1. Pick and write
- Take the `ideas/*` doc with status "next", else the oldest "idea" of the other type than the last post (`kind:"story"` = a part of the running story, anything else = a quick skit). Keep at least 6 unused ideas on the list: if there are fewer, add original ones after posting, and the next story part. Ideas added by the owner (`by:"you"`) go first. Skip `kind:"long"` (long videos, made only with the owner in chat); they don't count toward the 6. If none are left, write new ones first and use the best.
- Original jokes only. Never copy another creator's video, lines or beat. No real people, brands or known characters (no SpongeBob, no logos). No jokes about race or skin tone. Swearing: none. Keep it fine for teens; it is not "made for kids".
- Everyday situations everyone knows, pushed to something absurd. D-Rich is confident and wrong. One twist near the end; last line loops into the first.
- 7-9 shots, 9-13 short lines, about 55-70 spoken words. Read it aloud at speed: if it can't fit 27 s, cut lines.
- Write the first frame down in one sentence. If it could be the thumbnail of any other skit, choose a stranger picture.

## 2. Voices (ElevenLabs, model `eleven_v4`, flow `bbIfitcOR6tEQb3u9XQN`, 1 take each)
- D-Rich `N9FUisbATyuTSnJJzDrQ` ("drich", the owner's own voice). Chris `iP95p4xoKVk53GoZ742B` (never add effects to Chris). Narrator Desmond `2cW6cjkWenOhW7QrnJbJ`. Mom `ttT1aKNcSNj2AQl3tOWf` (DEE). Captain Pigeon `laTmoAT4stwoPzthxjZT`. The Rot Father `RO2BvjCY3XHTRsIYByXn`.
- One call per speaker, all their lines, `[long pause]` between lines, a short direction tag before each. Around 200 credits a clip; stop if `account_get_usage` shows under 2,000 left and tell the owner.
- Get the clips: `creative_get_flow_run_status` gives `media[].url` and exact word times. In the built-in browser: `preview_start` that `url`, wait 5 s, then run JS: fetch(location.href) -> blob -> `<a download="skit-<slug>-drich.mp3">` click. It lands in `C:\Users\PC\Downloads`; stage it with `device_stage_files`. (The attachment link does not save. The workspace shell cannot reach ElevenLabs.)

## 3. Cut
`cp -r skits/way skits/<slug>`, put `d.mp3`/`c.mp3` there, `ffmpeg` to 24 kHz mono wav, edit `W` (line start/end from the word times, +-0.05 s), `P` (lines per shot and lead-in) and `T` (tail) in `cut.py`, run it. It prints `LEN`, `LN`, `END` for Studio and writes `tl.json`. Keep gaps short: 0.05-0.2 s, one longer comic pause at most.

## 4. Build in Roblox Studio (place "D-Rich Skits.rbxl")
- `ServerStorage.SkitKit` holds everything. Read `Skit7Part` and `Build7` first: that is the pattern. Make `Skit<N>Part` + `Build<N>` (same helpers: box, part, gui, txt, ball, npc, add, dress, rig, face, sh). Script name `Skit<N>_<Slug>`. Run the build in Edit with `require(...:Clone())()`.
- `HQLook` is the lighting; `sh(pos,look,fov,roll,focus,blur)` is the camera. Faces must be readable on a phone: head at least a quarter of frame height in talking shots.
- Before filming, in Edit: `game.Lighting.LightingStyle=Enum.LightingStyle.Realistic` and `settings().Rendering.QualityLevel=Enum.QualityLevel.Level21`. Afterwards set them back to `Soft` and `Automatic`.
- Real Roblox look, rolled camera (portrait lies sideways), D-Rich and Chris from `workspace.Cast`.
- Check pass: play, set attribute `Freeze` to about 26 moments 0.5 s apart while `video_capture` runs, stage the mp4, `still.sh <folder prefix> 26`, look at the sheets. Fix: hands, phones or props over mouths; cropped heads; dark faces; hidden signs. `get_console_output` must be empty. One or two rounds.
- Film: `workspace.CurrentCamera.ViewportSize` on the Client must be about 1919 x 1079 (Studio's Device Simulator is left on "HD 1080"). If it isn't, film anyway at what is there only if the height is at least 850, and say so in the report. Warm up with a Freeze sweep, then set `From`/`To`/`Freeze`, start `video_capture` (30 s maximum per take), set `Go`=true, wait until it clears, stop. `save_place` at the end.

## 5. Finish
- `town/grab.sh <prefix>` finds the start (magenta frames), `mix.py` (sound effects and original music; keep it light, the owner disliked a trap beat), `caps.py` (D-Rich white/yellow, Chris blue/yellow; never over a mouth or an important sign), `enc.sh` (set frame counts, pop-up time and length). Edit these for the new timing.
- Checks, all must pass: 20-30 s long; first words by 0.3 s; `elixir/scan.py` shows no pink frames; loudness -14 LUFS +-1; every caption matches its line; 12+ stills looked at, including the first frame and the pop-up.
- Honest self-review: would a stranger laugh in the first 2 seconds, and is it clearly different from the last three skits? If not, fix it. If it still fails, don't post: set the post to "needs_help", send the owner the file, stop. A skipped day beats a weak Short.

## 6. Post
- Copy the mp4 to branch `mindofdrich-media` at `mindofdrich/<slug>.mp4` (clone it with `--depth 1 --filter=blob:none --sparse`), commit, push, note the commit.
- Built-in browser: `preview_start` `https://studio.youtube.com/channel/UCgEdgkw-tlEK39lR0sqwxEA?authuser=1`. **`#entity-name` must read "DDefinitelyNotDRich👑"**; if it shows Stranded Stories or a sign-in page, stop, set state "error", ask the owner to sign in. Never type a password.
- Fetch the file inside the page from `api.github.com/repos/danrichboy3-jpg/stranded-stories-videos/contents/mindofdrich/<slug>.mp4?ref=<commit>` with `Accept: application/vnd.github.raw+json` (keep it under 95 MB), check its SHA-256, click `#upload-icon`, put it in `ytcp-uploads-file-picker input[type=file]` with DataTransfer. Keep each JS call under 45 s.
- Title: 4-8 words + 💀 or 😭 + `#shorts #roblox`. Description: one line that invites a comment or tag, then `#roblox #funny #shorts #robloxanimation #skit`. Set with innerText + InputEvent. `VIDEO_MADE_FOR_KIDS_NOT_MFK`; `#toggle-button`; `VIDEO_HAS_ALTERED_CONTENT_NO` (cartoon, nothing realistic; if a skit ever looks realistic answer truthfully).
- Next x3, `PUBLIC`, wait for "Checks complete. No issues found." (a few minutes), then Publish at the dialog's `#done-button`. If checks find an issue: leave it private, report, stop.
- To schedule instead: on the Visibility step click `#second-container-expand-button`; `#datepicker-trigger`, then the day in `ytcp-scrollable-calendar .calendar-day` FIRST (picking a day resets the time); then select the time box, type the time with real key presses and press Enter. Press Schedule with a real mouse click at its place in a screenshot: a scripted click on `#done-button` does nothing while the time box has focus. Then reload Content: the row must say "Scheduled", not "Draft".
- Confirm public with the oembed URL from a youtube.com tab. (For a scheduled video, the Content row is the confirmation; write the planned time as `publishedAt`.)

## 7. Report
`posts/<slug>`: title, status "live", url, seconds, publishedAt, idea, firstFrame. The idea doc: status "done". Mark the next idea "next". `bots/maker`: idle + one-line result. Commit the skit folder (scripts only, no mp3/wav/mp4) to branch `mindofdrich`. Final message to the owner: title, link, length, two lines at most.

Save as you go (posts doc "making", commits) so a run cut off by the usage limit can be resumed. A "usage limit reached" stop is a pause, not an error.
