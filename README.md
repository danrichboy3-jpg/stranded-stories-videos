# Stranded Stories: automated channel

Three bots, run as scheduled Claude tasks, make and improve the Stranded Stories channel:

| Bot | Playbook | When it runs | What it does |
|---|---|---|---|
| Story Writer | `bots/story-writer.md` | every 2 hours | Writes the next hooking script, storyboard, titles and hashtags |
| Producer | `bots/producer.md` | every 2 hours, 1 hour after the Story Writer | Animates, narrates, renders the episode and 3 Shorts, uploads to YouTube, stages the TikTok files |
| Supervisor | `bots/supervisor.md` | every 3 hours; daily audit; weekly scorecard on Sunday | Audits every bot against `bots/charter.md` and the owner's safeguards; sets holds and escalates |
| Analyst | `bots/analyst.md` | daily | Finds swipe-off points and drops, writes rules in `bible/lessons.md`, fixes titles and descriptions |

Settings live in `config.json` (`new_episode_every_hours`, spacing of the Shorts, and so on).

## Layout
- `bible/`: series rules (`series.md`), lessons from data (`lessons.md`), episode log (`episodes.md`)
- `episodes/epN/`: script, storyboard, scenes, sound cues, timing, metadata
- `engine/`: blocky 3D renderer (three.js in headless Chrome)
- `tools/`: setup, narration (Adam voice), sound effects, final assembly
- `pipeline/produce.sh epN`: makes every file for an episode (`QUICK=1` makes stills only)
- `pipeline/publish_media.sh epN`: puts the finished files on the `media` branch for upload
- `reports/`: the Analyst's daily reports

TikTok can't be posted automatically, because TikTok only accepts uploads from its own approved sources. The Producer copies the parts and captions to the PC and sends a notification.
