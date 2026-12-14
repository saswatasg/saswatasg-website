# Fieldnotes V3.3 • 14 December 2026

New choice sessions use priority0 and priority1. Each maps the five assigned features to integers from 1 (low priority) to 5 (top priority). Ties are allowed. The same feature can appear twice. Budget 24 seconds per screen, 299 seconds for the choice route. Treat these as ordinal ratings. Use priority_v33.csv for these results. Only resumed V3.2 sessions retain the most/least tasks. Never combine scores across instruments.

The private contacts tab holds signup_id (independent UUID), date_utc (day), email, first_name (optional), project_updates and sampling_invites (separate permissions), consent_version (contact-1) and test_flag. Use test_contacts for marked tests only. Provision both tabs with those eight headers before deployment. Exclude both from survey exports. Never join signups to responses. Review for duplicate and unverified emails before any outreach. Honour withdrawals and remove details within 12 months of signup. No automatic mailing or deletion runs.

## V3.2 baseline and shared setup

# Fieldnotes · Indian beverage pilot V3.2

The public files under public/research/beverage-study run independently of the portfolio shell. Only the canonical production hostname can submit in the UI. All other hosts and ?preview display a rehearsal with no network writes. The server accepts only its exact preview deployment origin or the production origin. The user cannot select a module. Use only broad recruitment tags such as src=campus. Never include respondent identifiers.

## Storage and release

Use this project's existing Vercel link. Script source is in Code.gs. Its bound initialize function records the current workbook and generates a private signing secret once. It adds only test_responses with the same header. Publish the versioned web app as the owner with anonymous POST transport, record the private /exec URL as SHEETS_WEBHOOK and the matching SURVEY_SECRET in protected server settings. Restrict preview secrets to the trusted branch. Never put these in browser code, pull request logs or a public fork. Revoke unused previews and rotate both ends together if exposed. An edit to the bound script needs a new deployed version.

Before production, verify the preview API with explicit synthetic requests from its own origin and compare all eight cells and parsed payloads. Test concurrent identical submissions plus a changed-answer conflict. Recheck one controlled production submission using src=fieldnotesQA. This reserved label and all preview requests write to test_responses. Compare ID and test_flag immediately before clearing only those test cells. Reconfirm owner-only sharing and untouched participant records. Check exact slash URL, noindex, static assets, API, home, work and about. Roll back by promoting the previously verified deployment if needed.

HMAC-SHA256 authenticates the envelope with a 90-second window. The script cache is best effort. The durable duplicate check uses the tab's ID and stable JSON inside a script lock. The client freezes completion time and retries the identical payload. Authentication time and nonce are outside it. Responses and QA have separate ID namespaces. The cap is 8192 bytes before JSON parsing in the handler. There is a 40/minute per-instance burst limit and a shared signed-request budget of 60/minute under lock. Neither stops resource exhaustion or forged eligible responses. Origin and cryptographic client assignment cannot prove honest completion. Device storage can be cleared. IDs identify journeys only. Cold starts, Google quotas, script lock delays and platform logs remain relevant. Keep the webhook private and stop recruitment if writes degrade.

The contact appears in site source. Confirm the proposed retention before recruitment. Delete identifiable records and any private backups within 12 months, including prior exports and working copies. Review deletion requests by matching the reference, record only non-identifying disposition and refresh analyses. Local drafts expire on a later visit or reset. Clearing browser storage removes them. An interrupted device may retain local data. Use owner-controlled encrypted storage outside git, static files and cloud-synced public folders. No scheduled cleanup or monitoring is installed.

## Analysis

From the site root, use Node 22+ and Python 3.12. With dependencies installed, run the final line for each private responses CSV export. Use a new output directory each time.

```sh
python3.12 -m venv ../fieldnotes-venv
../fieldnotes-venv/bin/python -m pip install -r fieldnotes/requirements.txt
../fieldnotes-venv/bin/python fieldnotes/analyze.py ../private/responses.csv --out ../private/run01
```

Preserve raw input. Check quality.csv and status.txt before interpreting anything. Repeat with --exclude-fast for sensitivity. Only after factor review use --cluster. Never run inference on QA rows. Design replication uses python fieldnotes/audit.py PATH_TO_ORIGINAL_TOOLKIT. The toolkit is private and excluded from the site. The analysis code supersedes the historical script and does not pool prior surveys.

## Tests

Run npm ci, npm run lint, npm test, npm run build, node fieldnotes/check.mjs, node fieldnotes/storage.mjs and node fieldnotes/browser.mjs. Chrome must be installed. Browser tests intercept every request, including same-origin requests. Keep mock artifacts outside the site. The Google backend still needs a genuine integration test.

## Interaction revision · December 14, 2026

Design review used Damir Sokolovsky’s [Unslop](https://github.com/heydamir/unslop/tree/896748a) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The cover illustration is original inline SVG. Public Sans and Bricolage Grotesque are served locally with their SIL Open Font Licenses.

This revision changes the cover, help copy, display layout and navigation. Single choices including concept cards advance after 230 ms. Multiple selection and best/worst retain an explicit Continue. The final question always needs explicit submission. The V3.2 response schema, eligibility, assignment, profiles and existing draft keys remain unchanged. For timing and usability analyses, separate journeys started after this deployment from earlier starts. Exclude sessions crossing the release from interface comparisons. Screen duration is still modelled.

A browser with a previous receipt keeps the receipt. Append ?preview to the study URL for a separate no-write rehearsal. Never distribute rehearsal URLs as recruitment links.
