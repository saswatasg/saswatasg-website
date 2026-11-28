# Content engine

A daily research and publishing loop for saswatasg.com.

| File | Purpose |
|---|---|
| `engine.json` | Switches and limits: `enabled`, `autoPublish`, `maxPostsPerWeek` (3), `publishDays` (Mon, Wed, Fri), `minScoreToDraft` (65), clusters and seed phrases. |
| `strategy.md` | Positioning, audiences, clusters with their evidence, the keyword map, the scoring rubric and what never to write. |
| `writing-guide.md` | Voice, truth rules, article structure and the figure style. |
| `RUNBOOK.md` | The exact steps the scheduled task follows each day. |
| `backlog.json` | Scored topic ideas and their status. |
| `research/` | One short research note per day. |

Tools in `tools/content/`:

- `status.mjs`: what the engine may do today.
- `research-signals.mjs`: Google autocomplete (US and India), Hacker News and Reddit signals into `.content-engine/signals/`.
- `check-post.mjs <slug> [--new]`: the publishing gate (truth checks on every figure, wording, links, keyword placement, readability, font coverage, overlap with older posts).
- `publish.mjs <slug> [--new] [--dry-run]`: gate, build, pull request, Vercel preview, merge, IndexNow, dev sync.

## Controls

- **Pause everything**: set `"enabled": false` in `engine.json` and push it.
- **Review before publishing**: set `"autoPublish": false`. Articles then wait as open pull requests on saswatasg/saswatasg-website.
- **Change cadence**: edit `maxPostsPerWeek` or `publishDays`.
- **Steer topics**: add an item to `backlog.json` with status `ready`, or mark one `rejected`.
- **Unpublish**: revert the article's merge commit on the live repo, or delete the `.mdx` file and push.

## Setup

`tools/content/setup-engine.sh` creates the engine's clone at `/Users/saswata/Desktop/Opencode/saswatasg-content-engine` and installs dependencies. The scheduled task "saswatasg content engine" runs daily at 07:30 while the Claude app is open. A run that is due while the app is closed starts at the next launch.
