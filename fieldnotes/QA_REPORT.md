# Fieldnotes V3.2 · release held
14 December 2026 · feat/fieldnotes-beverage-study · implementation 6e0c1ce4ec7c8c4d4ba0961095cb71672a74f45f

The existing production deployment dpl_BfEDoWyxBCUrfMK9cicDnhh5RWTY matches main 2c1bad68e70c45eb26ae08bfaf56642e7027eb9f. The project is saswatasg-website, Vite with Vercel Node handlers. No production changes or new Vercel deployment. The preview HTML runs offline, has no fetch call and cannot collect responses.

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

## Outstanding gates

Drive metadata and Sheets readback showed one owner, no sharing, one eight-cell response header, no response rows and the existing README. Created and saved the bound script. Google displayed an unverified-app warning during initialization. No authorization grant, web app deployment, server secret transfer, synthetic Sheet writes, cleanup or participant collection confirmed. Test IDs in Google are therefore absent. No public pilot, preview deployment or real API evidence. Keep the release on hold until the authorization, hosting purpose and retention questions are resolved.

After approval, run the release sequence in README. Include real simultaneous duplicate requests, changed payload, confirmation after timeout, preview and controlled production readback, then clean only verified test IDs. Recheck HTTPS headers, exact route, assets, unrelated routes and private permissions. Physical phones, assistive technology sessions, human completion times, broad recruitment, production load and analysis of real observations remain untested. The current assignment is client-generated and unsigned. Screen count and timing require a 40–60 adult pilot before wider distribution.
