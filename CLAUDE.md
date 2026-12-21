# Instructions for Claude sessions in this repository
- Highest priority: read `bots/charter.md` first, every run. It overrides the playbooks until the owner says otherwise. Obey `config.holds` (set by the Supervisor bot) and `config.budgets`.
- This repository runs the Stranded Stories channel. Before acting, read `README.md`, `config.json` and the playbook in `bots/` for the bot you are running as.
- Commit as "Stranded Stories <bot@stranded-stories>" and push to `main`. Never force-push `main`; only `pipeline/publish_media.sh` force-pushes the `media` branch.
- Never commit `node_modules/`, `build/` or `out/`.
- Public actions are limited to what the playbooks describe: uploading this channel's episodes and editing their titles and descriptions. Never delete videos, change privacy settings, or change account settings.
