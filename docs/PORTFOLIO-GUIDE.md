# Career timeline and portfolio guide

The Experience page has six chronological chapters, a selectable evidence panel, keyboard navigation, role anchors and optional 4-second playback with a continuous per-frame countdown and timeline fill. Consulting is explicitly marked as overlapping Sierra Living Concepts. Experience cards show three achievement points by default, with expandable remaining points. How I Work rotates its four stages every 4.5 seconds while visible, with a matching countdown and pause control. Manual selection pauses the cycle. Reduced-motion preferences disable playback and decorative invitations.

The rectangular site navigation holds the home link, page links and the booking button. Navbar height remains 68 px on desktop and 64 px on mobile.

The freestanding gold chat character has no surrounding button tile, border or label. A transparent cutout of the supplied artwork floats gently, greets visitors on hover and uses the supplied 14-pose sprite sheet for idle, attention, listening, thinking and answer animations. The same artwork appears in the chat header and processing indicator. Reduced-motion preferences keep a static pose. The launcher opens a nonmodal AI guide on every page. Two brief, dismissible hints per browser session can appear after 18 seconds and 90 seconds; no provider requests happen until the visitor submits a question. Conversations remain in React memory, disappear on reload, and are sent to Groq for inference. The application does not email or persist transcripts. The interface labels the assistant as AI and offers source links; personal topics point to the Outside work note on About.

## Knowledge

The guide answers only from reviewed, public knowledge. `content/knowledge/core.md` (a ~550-token profile with contact details and the list of unpublished topics) is sent with every question. `content/knowledge/facts.md` holds detailed facts from the published resume and the Experience and About pages, one retrievable section per `##` heading. `npm run build` combines them with case studies, builds, credentials, MBA projects and articles into `server/portfolio-knowledge.json` (about 180 chunks of up to 700 characters). See `content/knowledge/README.md` for editing rules.

`server/retrieval.js` ranks chunks with BM25 over title, keywords and text, with query synonyms, a small preference for reviewed facts and the previous turn as context for follow-ups. Up to six chunks (4,800 characters) are numbered as sources; the model must tag each sentence with its source, and the tags pick the links shown under the answer.

## Guardrails

Before any model call (`server/guardrails.js`):

- Salary, job-search status and availability, notice period, location or relocation preferences, home address and private life get fixed, polite replies that point to Saswata directly. These never reach the model.
- Instruction-override and prompt-extraction attempts are refused by pattern, then by Meta's Prompt Guard 2 classifier on Groq (score 0.9 or above). Earlier turns are untrusted: only the last four, shortened, are kept and manipulative turns are dropped.

In the prompt: answer only from PROFILE and SOURCES, copy figures exactly, keep modelled figures and demos labelled, keep Meldstead, DhanPlan and Lintel separate from employer work, third person, plain text, decline unrelated tasks.

After the model answers, every figure, phone number, email and web address must appear in the supplied profile, sources or question, and the guide must not speak as Saswata. A failed check gets one corrective retry; if it still fails, the visitor sees a safe "couldn't verify" reply with links instead of an unverified answer.

## Configuration

Set `GROQ_API_KEY` in the server environment. `GROQ_MODEL` defaults to `openai/gpt-oss-120b`; when it is rate-limited the guide falls back to `GROQ_FALLBACK_MODEL` (default `openai/gpt-oss-20b`), which has its own quota. If both are limited, the visitor gets a clear "busy" reply with source links. On Groq's free tier each model allows 8,000 tokens a minute and an answer uses roughly 3–4K, so expect about two answers a minute per model. Identical first questions (such as the suggested ones) are cached for six hours per server instance. Local development reads ignored `.env.local`; Vercel needs the same variables in its project settings. Never use a `VITE_` prefix for credentials.

POST `/api/chat` validates question length, history roles and body size, checks browser origin, and limits requests per instance (8/IP/minute and 80 total/minute). These in-memory limits are not shared across serverless instances. Provider errors return a visible retry state rather than invented answers. Messages are rendered as text and source URLs come from public knowledge.

## Verification

`npm test` covers request limits, sensitive-topic and injection screens, answer verification, model fallback, busy and unverified replies, caching, knowledge-file rules (no unpublished personal details, valid page links, profile size, generated file up to date) and 25 retrieval cases. `node scripts/eval-chat.mjs` asks the real models 17 questions (facts, follow-ups, Bengali, declines, off-topic, manipulation) and checks each answer; it uses part of the free tier's daily quota. Production build verifies 41 prerendered routes plus 404. Local Groq responses verified the Upcore client scope. Desktop/mobile UI checks cover timeline keyboard selection, swipe, chat and a 320 px viewport without document overflow. The actual key has zero matches in tracked files or the browser build.
