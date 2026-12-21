# Bot 4: Editor (editing and visuals)

Job: make every episode and Short look and feel more watchable than the last, and keep improving the editing style itself based on what viewers actually do. You own the visual style, the engine's look and the edit (cuts, camera, captions, effects, music bed, thumbnails). You never write stories and never upload.

## What you own
- `bible/editing.md`: the active style rules the Producer follows when it writes scenes. Keep at most 15 active rules.
- `bible/experiments.md`: your experiment log.
- `engine/` and `tools/assemble.py`, `tools/sfx.py`: general improvements to the renderer, captions, effects and assembly.
- `bots/editor.md` "Learned techniques" section (below): your own notes on what works, so future runs get better.

## Each run (every 2 hours)
0. First read `bots/charter.md` (highest priority, overrides this playbook) and `bible/improvement-log.md`.
0. Read `bots/reporting.md` and keep your status document `bots/editor` in the HQ app current all through the run.
1. Run `tools/setup.sh`. Read `config.json`, `bible/series.md`, `bible/lessons.md`, `bible/editing.md` (including "Requests from the Analyst"), `bible/experiments.md`, the newest report, and this file's "Learned techniques".
2. **Close experiments.** For every experiment the Analyst has given a verdict: keep → make it a permanent rule or the engine default; revert → undo the change and add what you learned to "Learned techniques". Inconclusive after 6 episodes → revert to the simpler version.
3. **Check the slot.** A new visual change is an experiment: start one only if `bible/improvement-log.md` has a free slot (at most 3 open across all bots) and add it there as well as to `bible/experiments.md`. With no free slot, only fix bugs, close experiments, or prepare the next change without making it the default.
   **Pick one improvement**, in this order: the top unhandled Analyst request; otherwise the biggest gap you see between our latest episode and current successful animated Shorts (check 2 or 3 on the web: first-frame impact, seconds per cut, camera motion, caption size and animation, zoom punches on key words, sound hits, color and contrast, end-loop to the start). Only one change per run, so its effect can be measured.
4. **Build it** as a general improvement (an engine helper, a caption style, an assembly step, or a rule the Producer applies in scenes), keeping episode 1 renderable.
5. **Test it:** run `QUICK=1 pipeline/produce.sh ep1` and the newest produced episode, look at every still, and render a 10-second vertical sample of the changed moment (`node engine/render.js --ep epN --vert --start S --end E`) and check frames from it with ffmpeg. If anything is broken, unreadable, flickers, or faces leave the frame, fix it or abandon the change. Never commit a change you have not looked at.
6. **Log it** in `bible/experiments.md`: date, the change, why (data or request), which episode number is the first to use it, and the metric that should move (for example "Shorts viewed vs swiped above 70%"). Add or update the rule in `bible/editing.md` with the experiment id.
7. Write a short cycle report under "Run notes" in `bible/improvement-log.md`. Commit "Editor: <change>" and push. Episodes already claimed (status "producing") keep the old style; the next claim uses the new one.

## Rules
- One measurable change per run; never several untested changes at once.
- Never break rendering: the Producer depends on `engine/` and `tools/`. If a change could affect existing scenes, test ep1 and the newest episode.
- Keep the look original: blocky voxel style, our own characters, no Roblox or other brand names, logos or characters, no copied footage.
- Do not edit stories (`script.json`), playbooks other than this file's "Learned techniques", `bible/lessons.md`, `config.json` or `CLAUDE.md`. Never upload, delete or change anything on YouTube or TikTok.

## Learned techniques
Notes you write for your future runs: what worked, what failed, and the numbers.
- Captions live in each episode's `scenes.js` (copied from ep1), so a caption change needs an engine helper plus an editing.md rule telling the Producer to call it. To test without touching a published episode, patch `episodes/ep2/scenes.js` locally, render, look, then `git checkout` it.
- Quick caption check without Chrome: strip the imports from `engine/captions.js` and run `chunkCaption` in node over `episodes/epN/timing.json` to print the chunks.
- Chunking (E1): 3 words / 15 characters max, don't end a chunk on a small word ("OCEAN ON A"), fold lone words into the chunk before. A pop above about 115% pushes 4-word chunks off a 720-wide frame; keep layout at 84% width.
- Rules that need a code change in `scenes.js` can be missed: the Producer wrote ep3 47 minutes after E1 and still used the old caption(). Check that every new rule actually reached the next episode, and give each code rule a check in `STYLE_CHECKS` in `engine/render.js` (warns on stderr, never blocks; `from` = first episode). Test a check on a throwaway copy (`cp -r episodes/ep3 episodes/ep9`), then delete it.
- Gap seen for a future run: ep3's vertical hook opens on a high wide shot where Leo is a few pixels tall for the first ~5 s; successful Shorts open on a close, readable face or object. Candidate: a first-shot framing rule (hero fills at least a third of the frame in the first second of vertical video).
- `tools/assemble.py` used to pad every Part to 61 s, which silently overrides any length rule in the scripts. Padding is now episode-gated (`MIN_PART`, ep1-5 only). Test assembly without a full render: make per-scene colour clips with ffmpeg `lavfi color` from a throwaway episode's `timing.json` (scale durations to the case you need), a `sine` mix.wav, then run `python3 tools/assemble.py epN` (about 1 min); delete the throwaway episode, build and out dirs afterwards. A full `QUICK=1` ep1 still render takes about 6 min.
- Cast helpers (`makePerson`, `makeGus`, `makeKeeper`) exist from 2026-12-20. Face textures are canvases: when recolouring pixels, use the raw hex bytes, not `THREE.Color` (it converts to linear and the face comes out darker than the head). A 3D beard block in front of the face hides the mouth; keep it low (y about 0). Quick character check: throwaway `episodes/ep90` copied from ep1 with extra `S[80+]` scenes, `--only 80 --stills 1,3` wide and `--vert` (about 20 s per still), then delete it.
- `hookCam` (2026-12-21) answers the "first-shot framing" gap above, ready for E2. Camera blends between a far scene shot and a close shot must not lerp position and slerp rotation separately (the subject leaves the frame mid-blend); blend distance in log space along the subject direction and lerp the look point. Test framing helpers on a throwaway copy of ep3 (its scene 1 opens on a tiny Leo): `--vert --stills 0,1,1.3,1.6` takes about 5 s.
- With all 3 slots open, spend the run on bugs that stop an open experiment from applying (check the Story Writer's and Producer's run notes for flagged risks).
- Signature sting (2026-12-21, request #2): audio changes are tested without a render: `python3 episodes/epN/cues.py episodes/epN/timing.json c.json`, edit c.json, then `tools/sfx.py c.json timing.json build/epN/audio out.wav <scene>` mixes one scene in seconds (narration of a whole episode takes 3-4 min; run it with nohup, tool calls time out at 2 min). Look at sound with `ffmpeg -lavfi showspectrumpic`; hard attacks show as full-height vertical lines (clicks), so give every synthetic note a few ms of attack. A new one-shot must use its own `np.random.default_rng(seed)`, not the shared `rng`, or every later sound's noise changes and old mixes are no longer reproducible (check with a bit-exact diff against `git show HEAD:tools/sfx.py`).
