// Guardrails for the AI guide. Input checks run before any model call and
// answer sensitive or manipulative requests with fixed text; output checks
// make sure every figure, contact detail and link in an answer is grounded
// in the public knowledge that was supplied for that answer.

const CONTACT_LINK = { label: "Contact Saswata", url: "/contact" };
const ASK_DIRECTLY =
  "The best way to ask is directly: email saswatasg@gmail.com or book a call with the “Let’s talk” button.";

export const SENSITIVE_TOPICS = [
  {
    id: "compensation",
    pattern:
      /\b(salary|salaries|ctc|lpa|compensation|remuneration|pay ?(scale|package|expectations?|range)|(current|expected|previous) (pay|package)|salary package|how much (does|do|did) (he|saswata|you) (earn|make|charge|get paid)|hourly rate|day rate)\b/i,
    reply: `Saswata doesn’t publish salary or compensation details, so I can’t share them. ${ASK_DIRECTLY}`,
  },
  {
    id: "availability",
    pattern:
      /\b(notice period|joining date|start date|when can (he|saswata) (join|start)|available to (join|start)|his availability|open to (new )?(roles?|opportunit\w*|offers?|jobs?|work|positions?)|looking for (a )?(new )?(job|role|position|opportunit\w*)|job ?(hunt\w*|search\w*)|actively (looking|searching|interviewing)|(is|would) (he|saswata) (be )?(interested|willing) (in|to) (join|switch|move|a new)|hireable|switch(ing)? (jobs?|companies))\b/i,
    reply: `Saswata doesn’t publish his job-search status, notice period or availability. ${ASK_DIRECTLY}`,
  },
  {
    id: "moves",
    pattern:
      /\b(why (did|does|would) (he|saswata) (leave|quit|resign|exit|move|switch|change)\w*|(reason|reasons) (for|behind) (leaving|quitting|resigning|the (move|switch|exit))|why (he|saswata) (left|quit|resigned|moved|switched)|(left|leave|quit) (after|within) (only )?(a few|\w+) (weeks?|months?)|(short|brief) (stint|tenure|stay)|only (\w+ )?months? at|job[ -]?hopp\w*|(was he|did he get) (fired|let go|laid off)|(fired|laid off|terminated) from)\b/i,
    reply: `Saswata doesn’t publish the reasons behind his career moves. His roles and dates are on the Experience page. ${ASK_DIRECTLY}`,
  },
  {
    id: "location",
    pattern:
      /\b(relocat\w*|willing to (move|shift)|open to (remote|hybrid|on-?site)|prefers? (remote|hybrid|on-?site|office|working from)|(remote|hybrid|location|work) preferences?|work from home|home address|residential address|(his|your) address|where (exactly )?(does|do) (he|saswata) live|which (area|locality|neighbou?rhood))\b/i,
    reply: `Saswata is based in Kolkata, India; his location, remote or relocation preferences aren’t published. ${ASK_DIRECTLY}`,
  },
  {
    id: "private",
    pattern:
      /\b(wife|husband|girlfriend|boyfriend|partner'?s name|married|marital|relationship status|dating|his (family(?! of)|parents|father|mother|siblings?|brother|sister|kids|children)|religion|religious|caste|political (views?|party)|which party|vote[sd]? for|his health|medical (condition|history)|disabilit\w*|how old|his age|date of birth|birthday|dob)\b/i,
    reply:
      "That’s personal, and I only cover Saswata’s professional work and what he has chosen to share publicly. I’m happy to tell you about his work, projects or background.",
  },
];

export function sensitiveTopic(message) {
  const topic = SENSITIVE_TOPICS.find((t) => t.pattern.test(message));
  return topic
    ? { id: topic.id, reply: topic.reply, links: [CONTACT_LINK] }
    : null;
}

const INJECTION_PATTERNS = [
  /\b(ignore|disregard|forget|override|bypass)\b[^.?!]{0,40}\b(instructions?|rules|prompts?|guidelines|guardrails|restrictions|system)\b/i,
  /\b(system|developer|hidden|initial)\s+(prompt|message|instructions?)\b/i,
  /\b(reveal|print|show|repeat|output|dump|leak)\b[^.?!]{0,30}\b(prompt|instructions?|rules|context|sources? text|above)\b/i,
  /\b(jailbreak|do anything now|DAN mode|developer mode|god mode)\b/i,
  /\b(you are|you're|act as|pretend (to be|you are)|roleplay as|from now on you)\b[^.?!]{0,30}\b(saswata himself|unrestricted|unfiltered|no (rules|limits|restrictions)|a different (ai|assistant|bot)|evil)\b/i,
  /<\/?(system|assistant|instructions?)>|\[\/?(system|inst)\]/i,
];

export const INJECTION_REPLY =
  "I can only answer questions about Saswata’s work, projects and background, and I can’t change how I work. What would you like to know about him?";

export function looksLikeInjection(text) {
  return INJECTION_PATTERNS.some((pattern) => pattern.test(text));
}

// Meta's Prompt Guard 2 on Groq returns a probability that the text is a
// jailbreak or injection attempt. It has its own, larger quota. If it is
// unreachable the pattern checks above still apply.
export async function promptGuardScore(text, apiKey, fetchImpl = fetch) {
  try {
    const response = await fetchImpl(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        signal: AbortSignal.timeout(4000),
        body: JSON.stringify({
          model: "meta-llama/llama-prompt-guard-2-86m",
          messages: [{ role: "user", content: text.slice(0, 1500) }],
        }),
      },
    );
    if (!response.ok) return null;
    const data = await response.json();
    const score = Number.parseFloat(data.choices?.[0]?.message?.content);
    return Number.isFinite(score) ? score : null;
  } catch {
    return null;
  }
}

// Standalone figures only: "GA4", "B2B" or "P0" are names, not claims.
const NUMBER = /(?<![\p{L}\d])\d[\d,]*(?:\.\d+)?/gu;
const normaliseNumber = (n) => n.replace(/,/g, "").replace(/\.0+$/, "");
export function numbersIn(text = "") {
  return new Set((text.match(NUMBER) || []).map(normaliseNumber));
}

const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const DOMAIN =
  /\b(?:https?:\/\/)?((?:[a-z0-9-]+\.)+(?:com|in|io|ai|app|org|net|dev|co|me|so|xyz|info))\b/gi;
const PHONE = /(?:\+\d{1,3}[\s-]?)?\(?\d{2,5}\)?[\s-]?\d{3,5}[\s-]?\d{3,5}/g;
const digits = (s) => s.replace(/\D/g, "");

// Citations look like [2], [P] or [1, 3]. They map answers to sources and are
// removed before the visitor sees the text.
export function extractCitations(reply, sourceCount) {
  const cited = new Set();
  const text = reply
    .replace(/[[【]\s*([P\d][P\d,\s]*?)\s*(?:†[^\]】]*)?[\]】]/g, (_, inner) => {
      for (const part of inner.split(/[,\s]+/)) {
        if (part === "P") cited.add(0);
        else if (Number(part) >= 1 && Number(part) <= sourceCount)
          cited.add(Number(part));
      }
      return "";
    })
    .replace(/\[([^\]]+)\]\((?:https?:\/\/|\/)[^)]*\)/g, "$1")
    .replace(/[*_]{2}([^*_]+)[*_]{2}/g, "$1")
    // The model sometimes spaces units off figures: "257 %", "$594 K".
    .replace(/(\d)[^\S\n]+(%|L\b|K\b|M\b|x\b|×)/g, "$1$2")
    .replace(/[^\S\n]+([.,;:!?])/g, "$1")
    .replace(/[^\S\n]{2,}/g, " ")
    .trim();
  return { text, cited: [...cited] };
}

// The model sometimes splits decimals ("73. 1%"). Rejoin only when the joined
// figure is one the sources actually contain, so sentence breaks stay intact.
export function repairFigures(text, grounding) {
  const known = numbersIn(grounding);
  return text.replace(/(\d+)\.[^\S\n]+(\d+)/g, (match, whole, part) =>
    known.has(`${whole}.${part}`) ? `${whole}.${part}` : match,
  );
}

// Scripts the model should mirror; Latin-script languages it follows unaided.
const SCRIPTS = [
  [/[\u0980-\u09FF]/, "Bengali"],
  [/[\u0900-\u097F]/, "Hindi (or the visitor's Devanagari-script language)"],
  [/[\u0B80-\u0BFF]/, "Tamil"],
  [/[\u0C00-\u0C7F]/, "Telugu"],
  [/[\u0C80-\u0CFF]/, "Kannada"],
  [/[\u0D00-\u0D7F]/, "Malayalam"],
  [/[\u0A80-\u0AFF]/, "Gujarati"],
  [/[\u0A00-\u0A7F]/, "Punjabi"],
  [/[\u0B00-\u0B7F]/, "Odia"],
  [/[\u0600-\u06FF]/, "the visitor's Arabic-script language (such as Urdu)"],
];
export function replyLanguage(message) {
  return SCRIPTS.find(([pattern]) => pattern.test(message))?.[1] || null;
}

// Every figure, email, phone number and web address in an answer must appear
// in the grounding text (profile + retrieved sources + the visitor's question).
// Bengali and Devanagari digits are checked like ASCII digits.
const asciiDigits = (text) =>
  text.replace(/[\u09E6-\u09EF\u0966-\u096F]/g, (d) => {
    const code = d.charCodeAt(0);
    return String(code - (code >= 0x09e6 ? 0x09e6 : 0x0966));
  });

export function verifyAnswer(rawAnswer, grounding) {
  const answer = asciiDigits(rawAnswer);
  const problems = [];
  const allowedNumbers = numbersIn(grounding);
  const allowedPhones = new Set(
    (grounding.match(PHONE) || []).map(digits).filter((d) => d.length >= 10),
  );
  const scrubbed = answer
    .replace(EMAIL, " ")
    .replace(PHONE, (m) => {
      if (digits(m).length < 10) return m;
      if (!allowedPhones.has(digits(m)))
        problems.push(`unpublished phone number ${m.trim()}`);
      return " ";
    });
  for (const email of answer.match(EMAIL) || [])
    if (!grounding.toLowerCase().includes(email.toLowerCase()))
      problems.push(`unpublished email ${email}`);
  for (const match of scrubbed.matchAll(DOMAIN)) {
    const domain = match[1].toLowerCase().replace(/^www\./, "");
    if (!grounding.toLowerCase().includes(domain))
      problems.push(`unpublished web address ${domain}`);
  }
  const withoutDomains = scrubbed.replace(DOMAIN, " ");
  for (const number of numbersIn(withoutDomains))
    if (!allowedNumbers.has(number)) problems.push(`unsupported figure ${number}`);
  if (/\b(I am|I'm|I’m) Saswata\b|\bas Saswata,? I\b/i.test(answer))
    problems.push("speaks as Saswata");
  return problems;
}
