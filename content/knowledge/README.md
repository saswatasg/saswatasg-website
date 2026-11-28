# AI guide knowledge

These files are the reviewed, public knowledge the site's AI guide answers from.
Everything here is visible to anyone who asks the guide, so add only
professional, publicly shareable facts.

- `core.md` is sent with every question. Keep it short: who Saswata is, the
  current role, a role list, contact details and what is not published.
- `facts.md` holds detailed facts. Each `##` section becomes one searchable
  chunk; the comment under its heading sets `id`, the `url` the guide links to,
  and extra `keywords` for search.

`npm run build` (or `node tools/generate-chat-knowledge.mjs`) combines these
with the site's case studies, builds, credentials and articles into
`server/portfolio-knowledge.json`. Restart the dev server afterwards.

Rules for edits:

1. Copy figures exactly as published (resume, Experience page, case studies).
   Mark modelled or projected figures as modelled.
2. Keep independent builds (Meldstead, DhanPlan, Lintel) separate from employer work.
3. Never add salary, availability or job-search status, notice period,
   location preferences, home address, family or confidential client details.
   `tests/chat-knowledge.test.js` fails the build-time tests if such terms
   appear.
4. After changing facts, run `npm test` and, when quota allows,
   `node scripts/eval-chat.mjs` (uses the Groq key and daily token quota).
