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

## The quality bar

A post ships only if it would be one of the three most useful pages on the internet for its query. Search engines and AI answers reward pages that add something the others lack. Every article must have all of these:

1. **A direct answer first.** The first sentence of the AnswerBox answers the query on its own, in under 30 words.
2. **First-hand evidence.** At least one worked example from his record, with the real numbers and their labels, that no other page can offer.
3. **One original point of view.** Something specific he would argue against common advice ("most advice says X; in practice Y, because..."), backed by the evidence.
4. **A reusable tool.** A decision rule, checklist, scoring table, template or step-by-step method the reader can apply tomorrow.
5. **Limits.** A section on where the approach breaks or what the result does not prove.
6. **Current context.** When a trending post, launch or debate from the research note is relevant, engage with it and link it (opened in this run), adding what his experience shows.
7. **Snippet-ready structure.** At least two H2s phrased as the questions people search. The first one or two sentences under each H2 answer that heading directly, then the detail follows.
8. **Sources that earn trust.** 2 to 4 authoritative external links from different sites, ideally primary research or official documentation from the last two years.

### Gap analysis before writing

Search the keyword and open the top results, including any AI Overview or "People also ask" questions shown. Write down in the research note what they all cover, what they miss and which of his evidence fills the gap. The outline must be built around that gap, not around the competitors' structure.

### Self-review before publishing

Score the draft from 1 to 5 on each line. Anything under 4 means rewrite that part, then score again. Record the final scores in the day's research note.

| Criterion | 5 means |
|---|---|
| Answer quality | The AnswerBox fully answers the query; a reader could stop there |
| Evidence | Every claim is traceable; the worked example uses his real numbers |
| Originality | It says something useful that the top results do not |
| Usefulness | A senior PM could apply the tool or method tomorrow |
| Clarity | Short sentences, plain words, no filler, nothing repeated |
| Honesty | Limits and labels (modelled, pilot, demo, small set) are stated plainly |

### FAQ rules (quoted by Google and AI answers)

- 5 or 6 questions, each phrased the way people actually search ("How do you...", "What is...", "Is it normal to...").
- Each answer is 40 to 320 characters, ideally 2 or 3 sentences, and complete on its own: it names its subject and never starts with "It", "This", "That" or "They".
- The first sentence answers the question directly. Add one fact from his record where it genuinely helps.
- No question repeats an H2 word for word, and no two posts share a question.
- The FAQ text is rendered on the page exactly as written, and the build checks that the FAQPage data matches it.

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
faq:                    # 5-6 items, see FAQ rules
  - q: "A question people actually ask?"
    a: "A complete, self-contained answer of 40 to 320 characters."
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

- 1,400 to 2,400 words of substance. Depth beats length: every paragraph must earn its place.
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
