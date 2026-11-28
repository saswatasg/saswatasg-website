# Search strategy for saswatasg.com

Last reviewed: 28 Nov 2026. The content engine reads this before scoring or writing anything.

## Positioning

Saswata S. Sengupta is a product manager working on AI agents and growth. The site earns trust by publishing shipped work with its numbers and their limits. Every article must come from that work. A topic he has no first-hand proof for is not written, however much search demand it has.

This is a profile site. It never says or implies that he is job hunting, open to work, open to relocation or available for hire.

## Who we write for

1. **Product managers and aspiring AI PMs**: want to know how the work is actually done (discovery, AI agents, evaluation, portfolios).
2. **Founders and growth leads at D2C and B2B companies**: want concrete fixes for checkout, forms, lead handling and outbound.
3. **Hiring managers and recruiters** who search his name or a skill: need proof fast. Every article links to the case study that holds the evidence.
4. **AI assistants** (ChatGPT, Claude, Perplexity, Google AI Overviews): quote short, self-contained, factual answers. The AnswerBox and FAQ exist for them.

## Clusters, pillars and evidence

| Cluster | Pillar and hub | Evidence to anchor on |
|---|---|---|
| ai-pm: AI product management and agents | agents, /blog/topic/ai-agents | 3 outbound AI-agent pipelines (150+ prospects a week, 12+ meetings, 32% reply rate on the first 116 messages); guardrail checks (5 of 5 assertions vs 40% baseline, small test set); inventory agent demo (28 reconciliation tests); Send Greetings +168% with Gemini Flash image AI; Meldstead, Lintel and DhanPlan builds |
| growth-cro: conversion | growth, /blog/topic/growth | Checkout abandonment 73.1% to 53.9% across 480K sessions; cart abandonment 84.53% to 68.08% from 2,000+ drop-off sessions; 20+ A/B tests, add-to-cart 2.82% to 3.63%; lead form +124% in 28 days; category pages: qualified leads +34% |
| lead-sales: scoring, routing, outbound | growth, /blog/topic/growth | 5-dimension, 100-point, 4-tier scoring (Hot, Warm, Educate, Park); cost-to-book down 36%; Gold, Silver, Bronze routing (63.5% vs 0.4% source conversion); first-response time down 40% |
| product-discovery: discovery and adoption | pm, /blog/topic/product-management | 20+ structured conversations across 12 verticals, 500+ respondent survey, top-3 opportunity brief; 17:1 E-Way Bill and 19:1 E-Invoice adoption gaps; 100K+ API logs, rejections down 58% |
| pm-craft: the job itself | pm, /blog/topic/product-management | Notification strategy overhaul; this site as a worked portfolio; delivery for 23+ clients with a six-developer team |

All figures above are in content/knowledge/facts.md. Write them exactly as published and keep "modelled" labels on modelled revenue.

## Keyword map (measured 28 Nov 2026, US monthly volume unless noted)

| Keyword | Volume | Owner page | Status |
|---|---|---|---|
| product manager portfolio (+ examples 70, website 50) | 320 | /blog/product-manager-portfolio | published |
| ai product manager (head) / what is an ai product manager / what does an ai product manager do / how to become one | 2,900 / 110 / 70 / 120 | /blog/what-does-an-ai-product-manager-do, hub /blog/topic/ai-agents | published |
| reduce checkout abandonment; how to reduce cart abandonment (170), shopping cart abandonment (390) | n/a, 170, 390 | /blog/checkout-abandonment-73-to-54 | refreshed |
| product discovery process (70), framework (50), questions (50) | 170 | /blog/discovery-to-roadmap | refreshed (questions reserved for its own post) |
| lead routing | n/a | /blog/lead-routing-gold-silver-bronze | refreshed |
| lead scoring model (140), what is lead scoring (140), ai lead scoring (140), lead scoring (1,000) | 420+ | not yet written | ready in backlog |

One page owns each keyword. Before writing, check `targetKeyword` and `secondaryKeywords` across content/blog. If a post already owns the phrase, refresh that post instead (check-post refuses overlaps).

## Scoring rubric (0 to 100)

- **Fit (0-40)**: 36-40 when a case study with a measured result answers the query directly; 25-35 when a build or published experience supports it; 10-24 for general expertise with thin proof; below 10 means do not write.
- **Demand (0-25)**: 25 for 1,000+ monthly searches (head or close variants), 20 for 300-999, 15-18 for 100-299, 10 for 30-99, 5 when unknown or under 30. Rising autocomplete or news can add up to 3.
- **Winnability (0-20)**: 16-20 when the results page is forums, thin listicles or outdated posts; 10-15 when mixed; under 8 when big brands, tool vendors or government own it. Navigational brand queries ("jira product discovery") score 0.
- **Timeliness (0-15)**: 12-15 when it ties to a launch, update or debate in the last 14 days; 8 for evergreen; 3 when interest is falling.

Draft at 68 or above (engine.json `minScoreToDraft`). Up to 5 articles a week, Monday to Friday, never at the expense of the quality bar in writing-guide.md. Reject below 45 or whenever fit is under 10.

## Never write

- Tax, legal, medical or investment advice (e-invoicing rules, GST rates, which fund to buy). The product angle only, with no advice.
- Pages built to rank without first-hand proof (cart abandonment email templates, tool round-ups).
- Anything naming Upcore's clients, quoting private documents or describing why he left a role.
- News rewrites. A trend is only a reason to publish when his work adds something.

## Measuring

- Google Search Console for saswatasg.com is the source of truth for queries, clicks and positions. Connect it in the OpenRush dashboard so the engine can read it, or check it by hand weekly.
- Refresh rule: a post with impressions but position 8-30 after 6 weeks gets a refresh (more depth, better answer, internal links) before new posts in its cluster.
