# Fieldnotes V3.3 • 14 December 2026

New choice sessions use priority0 and priority1. Each maps the five assigned features to integers from 1 (low priority) to 5 (top priority). Ties are allowed. The same feature can appear twice. Budget 24 seconds per screen, 299 seconds for the choice route. Treat these as ordinal ratings. Use priority_v33.csv for these results. Only resumed V3.2 sessions retain the most/least tasks. Never combine scores across instruments.

The private contacts tab holds signup_id (independent UUID), date_utc (day), email, first_name (optional), project_updates and sampling_invites (separate permissions), consent_version (contact-1) and test_flag. Use test_contacts for marked tests only. Provision both tabs with those eight headers before deployment. Exclude both from survey exports. Never join signups to responses. Review for duplicate and unverified emails before any outreach. Honour withdrawals and remove details within 12 months of signup. No automatic mailing or deletion runs.

## V3.2 baseline and shared setup

# V3.2 codebook and analysis decisions • 14 December 2026

The existing workbook title and README refer to v2. Keep them intact. Use the eight existing columns and version-specific JSON, with no rewrite of historical rows.

| Column | Meaning |
|---|---|
| response_id | UUIDv4, generated only on agreement. Use to match deletion requests and deduplicate. |
| received_at_utc | Server receipt, ISO UTC |
| version | v3.2 or v3.3 |
| module | choice, motivation or pricing |
| status | complete only |
| source | Unverified short campaign tag. direct by default. fieldnotesQA reserved. |
| duration_seconds | Rounded client elapsed milliseconds divided by 1000. Includes pauses and resume. |
| payload_json | Canonically sorted survey object plus environment and boolean test_flag. Only production and false are eligible. |

The payload repeats id, version, module, status and source. started and completed are epoch milliseconds. consentVersion is 2026-12-14 and designVersion is v1.0. probability is 0.45, 0.30 or 0.25 respectively. Only assigned fields exist. Missing modules are structurally unobserved. The shared schema.js defines the complete allowed strings. Machine labels remain frozen when brand examples or explanatory copy change. Fixed option order follows the schema arrays. No option rotations on the common questions during this pilot, to preserve comparability and avoid reordering the long mobile lists.

| IDs in answers | Coding |
|---|---|
| consent, region, age, frequency, last, lastprice | One canonical string per question. Outside India and refusal excluded. No purchase sets lastprice to NA and why to a one-element Not applicable array. Distinguish recall failure from this skip. |
| occasion, why, barriers, channel | Distinct arrays of up to 3, 2, 3, 2. Final option is exclusive. Denominators are eligible respondents. |
| cbc0–cbc3 | 0-based canonical alternative, 3 for usual/none. block 0–35 and half 0–1 select task 4 × half + suffix. positions[task][display index] gives canonical index. |
| cbc4 | Common holdout, same mapping, never train on it. |
| md0, md1 | best and worst strings from distinct options in set (md + 2 × suffix) modulo 12. |
| f0–f7 | Strings 1–5 from strongly disagree to strongly agree. factorOrder records presentation. Items 0–3 cover nutrition and ingredients, 4–7 price. |
| wtp | Five ordered labels from definitely would to definitely would not. concept and price identify the randomized cell. |
| shelf | Original canonical shelf string with price. arm 0 omits middle, 1 adds ₹99, 2 adds ₹109. shelfOrder indexes the arm-specific products. Usual/none is last. |
| sweetener, milk | Single category. No inference about medical conditions. |
| unmet | Optional trimmed text up to 280 characters. Blank means missing. Review redaction manually before coding. |

## Proposed decision rules before main data

Start with 40–60 adults. At 50 the expected counts are 22.5, 15 and 12.5. Review misunderstanding, actual mobile time and burden by route. Pause for simplification if a route median exceeds five minutes or the 90th percentile suggests substantial difficulty. Recheck any write failures. Reassess sample size using pilot effect sizes and simulation before seeking 1,500–2,000 usable completions. At 2,000 expect 900, 600 and 500. A pricing cell averages 33.3. Recruit across age, geography, use and channel, and disclose Kolkata oversampling. No dropout rate can be inferred from completed records alone.

Primary measures are experienced barrier shares, held-out log loss against uniform log(4), net most-minus-least per exposure, top-two stated intent by price and premium share contrasts for each extended shelf against control. Display all prespecified results even when unfavorable. Use respondent-level Wilson or bootstrap intervals as within-sample uncertainty. The two premium comparisons use 97.5% intervals each. Treat remaining comparisons as exploratory. No national margin of error. Never merge different modules at person level.

Review duration below 60 seconds with and without those rows. Never exclude automatically for speed. Inspect source and assignment mix, missing text, module anchor differences and price/arm balance. Suppress public small cells and never release microdata. Basket revenue assigns zero to opt-out. Demand scenarios use hypothetical 15%/30% margins, 5%/40% taxes and ₹20/40/60 unit costs. Shelf contribution uses 30%, 40% and ₹40. No supplier or tax validation. Do not extrapolate beyond ₹125.

CBC uses a purchase intercept relative to zero opt-out and first-level dummy references. Check 200+ choice respondents, full rank, convergence and coefficient instability, then compare categorical price against linear at 5%. Price is per ₹10. Bootstrap 500 respondents-with-replacement samples with at least 450 successful fits. Withhold WTP for nonlinear or unstable price. Use grid-only portfolio examples because the 8 and 12 g shelf levels are outside CBC support. Check the two price-dominance tasks in sensitivity work before product decisions. Preference is not sales. MaxDiff requires 30 exposures per attribute. No individual scores.

At 200+ motivation rows inspect item frequencies, KMO ≥0.6, Bartlett p below .05, Pearson parallel analysis against the 95th percentile of 500 independent permutations, and oblique loadings. Check pairwise polychoric sensitivity if margins support it. Require three loadings ≥.4 per factor without a second ≥.3 and alpha ≥.7. Clustering additionally requires substantive validation and 300+ rows. Review 2–5 clusters with held-out silhouette ≥.35, bootstrap, alternative algorithm and item-feature adjusted Rand ≥.7 and at least 10% per group. Review reachability before reporting. These are provisional screening thresholds.

For qualitative coding first remove names, locations and other identifying details privately. Automatic email, URL and number removal is incomplete. Use one response as the unit. Record each explicit theme once per response and polarity separately as positive, negative, mixed, neutral or unclear. Keep novel suggestions in a separate field. Double-code a sample before publishing counts. Report the text response denominator. Do not quote without specific consent.
