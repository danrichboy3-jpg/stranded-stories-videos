# Reporting to the HQ app (all bots)

The owner watches the bots in the "Stranded Stories HQ" app (artifact slug `50ad20d8-ab31-40e7-a240-0342b006daee`). Each bot keeps its own status document there current with the artifact database tool `db_write`. Use op `merge`.

- Your document: `bots/story`, `bots/producer`, `bots/analyst`, `bots/editor` or `bots/supervisor`.
- Fields: `state` ("working", "idle" or "error"), `task` (one line, what this run is doing), `step` (at most 24 characters, shown in the speech bubble), `progress` (0-100), `result` (one line, the outcome of the last run), `updatedAt` (ISO time).
- Write when you start (`state: "working"`), at each major step (at most every few minutes), and when you finish (`state: "idle"` with `result`) or fail (`state: "error"` with the reason in `result`).
- Episodes: `episodes/epN` with `episode`, `title`, `status` ("scripted", "producing", "published" or "needs_help") and `youtube` (link to the full episode once it is live). The Story Writer creates it, and the Producer updates it.
- Ready-to-upload count (owner's request, 2026-12-21): the app adds up `ready_videos` from the `episodes/epN` documents. The Producer sets `ready_videos` to the number of finished videos not yet uploaded (full episode plus Shorts, normally 4) as soon as the render is checked and published to the `media` branch, lowers it after each upload, and sets it to 0 when all are up. If a hold or the daily limit delays the upload, also set `upload_after` (ISO time of the earliest upload).
- `db_write` refuses a change to an existing document without `ifVersion`: read it with `db_get` first and pass its version.
- The Analyst also sets `reports/latest` to `{date, text}`, where text is the report's summary and swipe-off findings in plain text, under 2,000 characters.
- If `db_write` isn't available or fails, carry on with the job. The app is a window onto the work, not part of it.
