# Content engine runbook

The scheduled task runs this once a day on Saswata's Mac, in the engine's own clone of the live repo:
`/Users/saswata/Desktop/Opencode/saswatasg-content-engine` (remote `origin` = saswatasg/saswatasg-website, remote `dev` = saswatasg/saswatasg-website-dev).

Follow the steps in order. Stop and report at the first thing that does not go as described. Never work around a failure.

## Hard rules

- Edit only `content/**` and `public/blog-assets/**`. Never touch code, config, `content/seo/engine.json` or this runbook. `publish.mjs` refuses anything else.
- Never invent experience, clients, quotes or numbers. Follow content/seo/writing-guide.md "Truth rules".
- Never mention job seeking, relocation or availability.
- Never force-push, never skip hooks, never merge by hand, never publish a post the gate failed.
- At most one article per run (up to 5 a week, Monday to Friday). Publish only when `status.mjs` says `canDraftToday: true`.
- Quality over quota: if no ready topic clears the bar in the writing guide, publish nothing that day and say why.

## 0. Preflight

```bash
cd /Users/saswata/Desktop/Opencode/saswatasg-content-engine
git checkout main
git pull --rebase origin main      # keeps research notes committed on earlier days
[ package-lock.json -nt node_modules/.package-lock.json ] && npm ci
node tools/content/status.mjs
```

If the pull fails (conflict, auth), run `git rebase --abort` if needed, stop and report. If `enabled` is false, stop and report "engine disabled".

## 1. Research (every day, about 15 minutes)

1. `node tools/content/research-signals.mjs` and read its summary: autocomplete demand, Hacker News, and recent posts from the blogs in engine.json `trendFeeds` (Lenny's Newsletter, Product Talk, SVPG, Simon Willison, Latent Space, OpenAI, Google Search Central, Nielsen Norman Group and others). Open the 3 to 5 most relevant trending posts and note what each argues. They are signals and candidate sources, never text to copy.
2. Use web search for news from the last 7 days in each cluster of engine.json (3 to 5 searches in all), for example: AI agent launches and evaluation debates, product management practice, ecommerce conversion, Google search updates. Note anything his work can genuinely add to.
3. Pick at most 6 candidate phrases that (a) appear in the signals or news, (b) map to a cluster's evidence in strategy.md, and (c) no post already targets (check `targetKeyword` and `secondaryKeywords` in content/blog).
4. If keyword tools are available (for example OpenRush `research_keywords` with mode "suggestions" and `min_volume`, or `inspect_serp`), check volume for up to 5 candidates and look at the live results page for the best one. Note which tool gave which number. Without tools, mark volume unknown.
5. Score each candidate with the rubric in strategy.md. Add or update items in content/seo/backlog.json:
   - unique kebab-case `id`; fields as in the existing items; `found` is today;
   - status `ready` (65+ and evidence clear), `idea` (promising, needs a better angle), `needs-research`, or `rejected` (with the reason in `notes`);
   - never delete published or covered items; keep at most 60 items by dropping the oldest rejected ones.
6. Write `content/seo/research/<YYYY-MM-DD>.md` (under 40 lines): signals worth noting, backlog changes with scores, today's decision.
7. If `canDraftToday` is false, commit locally and finish:

```bash
git add content/seo && git commit -m "Research notes <YYYY-MM-DD>"
```

Do not push on research-only days. The notes go out with the next published article.

## 2. Write (publish days only)

1. Choose the highest-scoring `ready` item. If its keyword overlaps an existing post, refresh that post instead (step 2b).
2. Read before writing: content/seo/writing-guide.md, content/knowledge/facts.md and core.md, the case study pages listed in the item's `proof`, and two existing posts in the same pillar for voice.
3. Gap analysis (writing guide, "Gap analysis before writing"): search the keyword, open the top results and any AI Overview or "People also ask" questions, and write down what they cover, what they miss and which of his evidence fills the gap. Build the outline around that gap. Never copy wording or structure.
4. Write `content/blog/<slug>.mdx` per the guide, with today's date for `date` and `updated`. Draw the figure at `public/blog-assets/<slug>/<name>.svg`. Add the `cover` frontmatter, then run `node tools/regenerate-blog-artwork.mjs`.
5. Run `node tools/content/check-post.mjs <slug> --new`. Fix every failure by improving the writing, never by weakening a claim's label or adding a source you have not read. Up to 3 rounds.
6. If it still fails: delete the new files (`git checkout -- content/blog && git clean -fd content/blog public/blog-assets`), set the item's status to `blocked` with the gate output in `notes`, commit the research notes locally and stop.
7. Self-review: score the draft on the six criteria in the writing guide ("Self-review before publishing"). Rewrite every part that scores under 4 and score again. Then reread it as a sceptical senior product manager and cut anything that is filler, repeated or reads like marketing. Record the final scores and the gap you filled in the day's research note.
8. Set the backlog item to `status: "published"` and `slug: "<slug>"`, then run:

```bash
node tools/content/publish.mjs <slug> --new
```

It runs the gate and the production build, opens a pull request on the live repo, waits for the Vercel preview, merges it (autoPublish), waits for production, pings IndexNow and fast-forwards the dev repo. If it stops, report its last line and leave things as they are.

### 2b. Refresh instead of a new post

Rewrite and extend the existing post (keep its slug and `date`, set `updated` to today, keep every true figure and label). Then run `node tools/content/check-post.mjs <slug>` and `node tools/content/publish.mjs <slug>` (no `--new`).

## 3. Report

End with a short summary: research highlights, backlog changes with scores, what was published (URL) or why nothing was, and anything that needs Saswata (a failed step, a fact the article needed that is not in facts.md).
