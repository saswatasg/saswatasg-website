# Fieldnotes V3.2 · Vercel pilot

14 December 2026 • [Public study](https://saswatasg.com/research/beverage-study/) • [Released source](https://github.com/saswatasg/saswatasg-website/commit/ee814da)

## Release evidence

The prior deployment dpl_BfEDoWyxBCUrfMK9cicDnhh5RWTY matched main 2c1bad6. The design refresh 2013a44 added an original SVG illustration, progress transitions, sticky controls, selection feedback and a brief celebration. The first production release served the robots meta directive but the wildcard header missed the directory. Commit ee814da added both URL forms. Final production deployment dpl_BwE1PqyL11PSot4SybgPUbxGhQuy used the same Vite project and serverless Node function. No DNS or unrelated application edits.

The protected preview dpl_3bH1zY2cgbvKX2W8ounWNYpph96a was tested using the Vercel CLI with synthetic POSTs and each request's actual origin. All three payloads and generated fields matched private readback. Two concurrent identical choice POSTs returned 200 for one row. A modified comment with the same UUID returned 409. Preview dpl_H8cX6Psd8cwy34dsLFVFDBaHgJSo passed the scoped directory header check.

Chrome used touch emulation at 390 × 844 for a full production journey with the reserved QA source. HTTP 200 returned the submitted UUID, with the confirmation visible after reload and no second POST. Confetti appeared once. The explicit test label routed the production write to test_responses. This checks the deployed handler and actual workbook without inserting a participant record. The participant tab has deliberately not received a test submission.

| Environment | Module | Verified synthetic ID |
|---|---|---|
| Preview | choice | 1dd26c4a-c4a0-421f-a71d-96d1f11e0e2e |
| Preview | motivation | f50e15ab-a5c0-4d01-a463-d3305f19135b |
| Preview | pricing | da9fa16b-f3f1-4ffd-9e1d-0274c3c7dff7 |
| Production | choice | 715d9e78-b92a-4875-8ce8-f49f59c557cb |

All four test records were read back and compared against their submitted JSON including module, assigned fields and answers, then cleared by matching the exact synthetic IDs in the test tab. Headers retained. Drive permission check showed owner-only access. No publicly readable responses.

The survey and three module assets returned 200 over HTTPS with noindex. Home, /work and /about matched their earlier page titles and response lengths on the first release. GitHub CI reproduced the pre-existing portfolio chat failure at tests/portfolio-chat.test.js line 121. The Vercel production build succeeded separately.

## Executed checks

| Check | Expected | Observed |
|---|---|---|
| Archive recovery and original node survey/test-logic.cjs | SHA-256 match, 17/18/15 screens | Matched 635795a1ee7de7547f894f1288decb15f4a5b70b2cf4535656a893686ac99958 after restoring Markdown fences. All baseline paths passed. |
| V3.2 questions and timing sums | At most 18 and 3–5 minutes estimated | Choice 17 / 287 s, motivation 18 / 190 s, pricing 15 / 200 s. No purchase removes two screens and 21 s. Estimates only. |
| node fieldnotes/browser.mjs | Correct full routes, refusal and recovery with intercepted requests | Chrome, 360 px choice, 390 pricing and 1280 motivation passed. Confirmed question count, representative brands, multi caps/exclusives, Most/Least conflict, preserved assignment on reload, back edit, focus by keyboard on consent, reduced motion setting, no horizontal overflow on checked questions, optional blank/text, repeated submit, 400 ms delayed failure then identical retry and confirmation. Nonbuyer at 360 with storage blocked completed 16 motivation screens. Decline, outside India and reset made zero POSTs. |
| node fieldnotes/check.mjs | Valid assignments and rejected invalid data | Last 20,000 draws yielded 8,887 choice, 6,026 motivation, 5,087 pricing, all 72 half-blocks. Rejected bad method, origin, content type, malformed JSON, size, consent, region, version, source, time, item codes, assignment permutations, module mixing, unsupported prices, MaxDiff, formula prefix, excess text and unknown keys. Missing configuration, negative upstream JSON, network error and throttle failed closed. |
| node fieldnotes/storage.mjs | Local HMAC verification, replay protection and duplicate handling | Actual Code.gs in a Node VM with in-memory service doubles. Bad signature and replay rejected, loss after append retried, paired duplicate calls returned success, material change returned 409. Three module rows in memory. The mock serializes local script execution. Real locks and durable writes remain unverified. |
| python fieldnotes/audit.py ORIGINAL_TOOLKIT | CSV matches JS, identifiable pooled estimation tasks | All 864 profiles matched after preserving literal None. Linear price rank 13/13, condition 29.92. Categorical 16/16, condition 5.36. Null information determinant relative to its diagonal bound 70.4% and 75.9% using respective coding. No identical alternatives or training copy of the holdout set. Two pairs differ only by price. All 12 MaxDiff items appear five times and all 66 pairs occur. |
| python fieldnotes/analyze.py CSV --out FRESH_DIRECTORY | Reject empty and synthetic-only exports | Both reported “No valid responses.” Three QA rows excluded. No inference run on fixtures or respondents. |
| npm run lint and npm run build | No errors or existing page regressions | Passed. Prerender verified 39 routes plus 404. Survey assets present in dist. |
| npm test | Compare with untouched baseline | 114/115 on both. Same existing tests/portfolio-chat.test.js line 121 failure around Meldstead follow-up ranking. Unrelated code left intact. |
| Offline preview | Browser completion with no HTTP requests | Corrected a bundling alias, then completed the file in Chrome at 390 px with no page errors or HTTP requests. |


## Limitations and fieldwork

The tests used browser emulation. Physical phone and screen reader sessions, human completion times, large-scale load and inference on real observations are outstanding. A lost confirmation was simulated locally. The script serializes per-ID checks and writes but cannot enforce one response per human. Collection is for personal, noncommercial research. The 12-month limit requires manual removal of responses and private exports. No recurring job or participant invitation has been created. Pilot with 40–60 consenting adults and recalibrate duration before wider use. See DATA_DICTIONARY.md for analysis thresholds. This document supersedes the earlier pre-release QA snapshot.
