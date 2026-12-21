# Reporting to the HQ app (all bots)

The owner watches the bots in the "Stranded Stories HQ" app (artifact slug `50ad20d8-ab31-40e7-a240-0342b006daee`). Each bot keeps its own status document there current with the artifact database tool `db_write`. Use op `merge`, so you don't need a version.

- Your document: `bots/story`, `bots/producer`, `bots/analyst`, `bots/editor` or `bots/supervisor`.
- Fields: `state` ("working", "idle" or "error"), `task` (one line, what this run is doing), `step` (at most 24 characters, shown in the speech bubble), `progress` (0-100), `result` (one line, the outcome of the last run), `updatedAt` (ISO time).
- Write when you start (`state: "working"`), at each major step (at most every few minutes), and when you finish (`state: "idle"` with `result`) or fail (`state: "error"` with the reason in `result`).
- Episodes: `episodes/epN` with `episode`, `title`, `status` ("scripted", "producing", "published" or "needs_help") and `youtube` (link to the full episode once it is live). The Story Writer creates it, and the Producer updates it.
- The Analyst also sets `reports/latest` to `{date, text}`, where text is the report's summary and swipe-off findings in plain text, under 2,000 characters.
- If `db_write` isn't available or fails, carry on with the job. The app is a window onto the work, not part of it.
