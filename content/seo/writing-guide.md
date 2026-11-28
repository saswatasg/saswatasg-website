# Writing guide for engine-written articles

Every article publishes under Saswata's name without a human read. It has to be worth reading, true to his record and correct in every detail. `tools/content/check-post.mjs` enforces the mechanical parts. The rest is on the writer.

## Voice

- First person, plain and specific. "I joined 1.1M BigQuery events with 376 in-session intercepts" beats "data-driven insights".
- Short sentences (average under 20 words). One idea per paragraph, 2-4 sentences.
- British-leaning spelling as on the site (optimisation, prioritise) except inside quoted keywords.
- No em dashes. Use commas, colons or full stops.
- Never hype. Say what was measured, what was modelled and what is still unknown. Admitting a limit is part of the voice.
- Banned: delve, tapestry, game-changer, unlock the power, seamless, cutting-edge, ever-evolving, revolutionise, in today's fast-paced, it's important to note, in conclusion, navigate the landscape, embark, supercharge, synergy, paradigm, best-in-class.

## Truth rules (non-negotiable)

1. Experience claims come only from content/knowledge/facts.md, core.md and the case study pages in src/pages/case-studies. Do not invent projects, clients, quotes, meetings, team sizes or anecdotes.
2. Every figure (percentages, ratios, money, counts with K, M or +) must appear in those sources or in an earlier post. Otherwise its paragraph must link the external source it comes from. The gate checks this.
3. Keep labels: "modelled", "pilot target", "client demo", "small evaluation set". Never add modelled figures together.
4. Name only the companies named in facts.md. Upcore's clients are never named.
5. External sources must be primary or clearly authoritative (research firms such as Baymard or Nielsen Norman Group, official docs, HBR, standards bodies, original papers). Link the specific page. Never cite a page you have not opened in this run.
6. No advice on tax, law, health or investments.
7. Nothing about job seeking, relocation or availability.

## Structure (MDX)

```mdx
---
title: "..."            # 30-60 chars, carries the target keyword
description: "..."      # 110-155 chars, carries the keyword, says what the reader gets
slug: "..."             # kebab-case, matches the file name, short
date: YYYY-MM-DD        # today
updated: YYYY-MM-DD     # today
pillar: agents | growth | pm
persona: career-pm | cro-operator | founder | engineer
targetKeyword: "..."    # one phrase, unique across posts
secondaryKeywords:
  - "..."               # 2-4 close variants that no other post targets
anchorProject: <case-study slug or project id>
cover:
  caption: "Six words that frame the idea"
  type: checkout | discovery | research | finance | film | voice | outreach | form | category | routing | notifications | greeting | report | invoice | weekly
faq:
  - q: "A question people actually ask"
    a: "A complete answer in 155 characters or fewer."
---

import AnswerBox from "@/components/blog/AnswerBox";
import FAQ from "@/components/blog/FAQ";
import Figure from "@/components/blog/Figure";

<AnswerBox>
  3-5 lines that fully answer the target keyword in the first sentence, then
  ground it in one piece of first-hand evidence. AI answers quote this.
</AnswerBox>

<Figure src="/blog-assets/<slug>/<name>.svg" alt="What the diagram shows, in a sentence" caption="One-line takeaway." />

## H2 that carries the target keyword
...4 to 7 H2 sections in total, each a question or a claim, not a label...

## A section that shows the method with his real numbers

## Where this breaks or what it does not prove

<FAQ items={frontmatter.faq} />
```

- 1,100 to 2,000 words of substance. Depth beats length: a checklist, a decision rule or a worked example in every article.
- Tables for comparisons, numbered lists for steps. Bold sparingly.
- Internal links: at least 3, including the anchoring case study, one related post and one hub or /work. Use descriptive anchor text, never "click here".
- External links: at least 2 authoritative sources.

## Figures

Every article needs one diagram at `public/blog-assets/<slug>/<name>.svg`, drawn by hand in SVG:

- `viewBox="0 0 1000 600"`, background `#f7f4eb`, ink `#252820`, accents `#f2c85b` (gold), `#cfe9dc` (sage), `#d9e8f3` (blue), `#efd3c5` (clay).
- Boxes: `rx="20"`, stroke ink, `stroke-width="3"`. Lines: stroke-width 4, round caps.
- Text: `font-family="Inter,Arial,sans-serif"`, 18-28px, weight 600. At most 40 words in the whole figure. Only characters from the font subset (plain ASCII is safest).
- It must explain something (a flow, a funnel, a scoring table, a before/after), not decorate.
- Give `<Figure>` a descriptive `alt` (what it shows) and a one-line `caption`.

The cover at `public/blog-assets/editorial/<slug>.svg` is generated from the `cover` frontmatter by `node tools/regenerate-blog-artwork.mjs`.

## Before publishing, reread for

- Does the first sentence of the AnswerBox answer the query on its own?
- Would a senior PM learn something they could use tomorrow?
- Is every number traceable? Is every limit stated?
- Does any sentence sound like marketing? Cut it.
