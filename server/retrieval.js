// Ranked keyword retrieval (BM25 over title, keywords and text) for the AI
// guide. Small, dependency-free and deterministic so it can be tested offline.
const STOP = new Set(
  `a about above after again all also am an and any are as at be been before being both but by can could did do does doing done for from had has have he her here him his how i if in into is it its just like me more most my no not of on once only or other our out over own same she should so some such tell than that the their them then there these they this those through to too under up very was we were what when where which while who whom why will with would you your saswata sengupta subhra saswata's guide please know share long take takes took`.split(
    /\s+/,
  ),
);

// Query-side expansions for the ways visitors ask about the same thing.
const SYNONYMS = {
  study: ["education", "degree"],
  studied: ["education", "degree"],
  college: ["education"],
  university: ["education"],
  degree: ["education"],
  qualification: ["education"],
  school: ["education"],
  mba: ["education", "iit", "jodhpur"],
  btech: ["education", "mechanical"],
  job: ["role", "experience"],
  work: ["experience", "role"],
  worked: ["experience", "role"],
  career: ["experience", "role"],
  current: ["upcore"],
  currently: ["upcore"],
  now: ["upcore"],
  today: ["upcore"],
  employer: ["upcore", "role"],
  company: ["role"],
  livekeeping: ["indiamart"],
  indiamart: ["livekeeping"],
  sierra: ["furniture"],
  furniture: ["sierra"],
  freelance: ["consulting", "consultant"],
  consulting: ["freelance", "consultant"],
  clients: ["client", "consulting"],
  side: ["independent", "build"],
  project: ["build"],
  products: ["build", "independent"],
  built: ["build"],
  building: ["build"],
  ai: ["agent", "llm", "agentic"],
  llm: ["ai", "agent"],
  agent: ["agentic", "ai"],
  agents: ["agentic", "ai"],
  certificate: ["certifications", "credential"],
  certified: ["certifications", "credential"],
  courses: ["certifications", "credential"],
  skill: ["skills"],
  tools: ["skills", "stack"],
  stack: ["skills", "tools"],
  award: ["achievements"],
  awards: ["achievements"],
  achievement: ["achievements"],
  hobby: ["outside", "personal"],
  hobbies: ["outside", "personal"],
  interests: ["outside", "personal"],
  free: ["outside"],
  cook: ["cooking"],
  photos: ["photography", "photographer"],
  photographs: ["photography", "photographer"],
  contact: ["email", "phone", "linkedin"],
  reach: ["contact", "email", "phone"],
  email: ["contact"],
  phone: ["contact", "whatsapp"],
  number: ["phone", "contact"],
  whatsapp: ["phone", "contact"],
  revenue: ["revenue", "modelled"],
  experiments: ["experimentation", "a/b"],
  testing: ["experimentation", "test"],
  checkout: ["abandonment", "cart"],
  crm: ["zoho", "routing"],
  routing: ["lead", "crm"],
  pricing: ["pricing", "calculators"],
  dashboard: ["reporting", "kibana"],
  report: ["reporting"],
  reports: ["reporting"],
  retirement: ["dhanplan"],
  finance: ["dhanplan"],
  workspace: ["meldstead"],
  intern: ["internship"],
  internship: ["intern"],
  guardrail: ["guardrails", "evaluation"],
  evals: ["evaluation", "guardrails"],
  manage: ["team", "managed", "people"],
  managed: ["team", "people"],
  managing: ["team", "people"],
  people: ["team"],
  lead: ["team"],
  led: ["team"],
  leadership: ["team", "achievements"],
  hire: ["contact"],
  cv: ["resume", "contact"],
  resume: ["contact"],
  strongest: ["highlights"],
  best: ["highlights"],
  biggest: ["highlights"],
  proudest: ["highlights"],
  achievement: ["highlights"],
  achievements: ["highlights"],
  accomplishment: ["highlights"],
  impact: ["highlights"],
  results: ["highlights"],
  wins: ["highlights"],
};

// Reviewed fact sections are curated summaries; prefer them on near ties.
const KIND_PRIOR = { profile: 1.25 };

export function stem(word) {
  if (word.length > 4 && word.endsWith("ies")) return `${word.slice(0, -3)}y`;
  if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && word.endsWith("ed")) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss"))
    return word.slice(0, -1);
  return word;
}

export function tokenize(text = "") {
  return (text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+:/.-]*/gu) || [])
    .map((w) => w.replace(/[.:/-]+$/, ""))
    .filter((w) => w.length > 1 && !STOP.has(w))
    .map(stem);
}

const FIELD_WEIGHTS = { title: 3, keywords: 2, text: 1 };
const K1 = 1.2;
const B = 0.75;

export function buildIndex(entries) {
  const docs = entries.map((entry) => {
    const tf = new Map();
    let length = 0;
    for (const [field, weight] of Object.entries(FIELD_WEIGHTS))
      for (const token of tokenize(entry[field] || "")) {
        tf.set(token, (tf.get(token) || 0) + weight);
        length += weight;
      }
    return { entry, tf, length };
  });
  const df = new Map();
  for (const doc of docs)
    for (const token of doc.tf.keys()) df.set(token, (df.get(token) || 0) + 1);
  const avgLength =
    docs.reduce((sum, doc) => sum + doc.length, 0) / Math.max(docs.length, 1);
  return { docs, df, avgLength, size: docs.length };
}

// Weighted query terms: the current question counts most, the previous turn
// keeps follow-ups ("tell me more about that") anchored to the topic.
export function queryTerms(message, history = []) {
  const terms = new Map();
  const addText = (text, weight) => {
    for (const token of tokenize(text)) {
      terms.set(token, Math.max(terms.get(token) || 0, weight));
      for (const synonym of SYNONYMS[token] || [])
        for (const expanded of tokenize(synonym))
          terms.set(expanded, Math.max(terms.get(expanded) || 0, weight * 0.6));
    }
  };
  const previousUser = [...history].reverse().find((m) => m.role === "user");
  const previousAnswer = [...history]
    .reverse()
    .find((m) => m.role === "assistant");
  if (previousAnswer) addText(previousAnswer.content.slice(0, 400), 0.25);
  if (previousUser) addText(previousUser.content, 0.5);
  addText(message, 1);
  return terms;
}

export function search(index, message, options = {}) {
  const { history = [], page = "", limit = 6, budget = 4800 } = options;
  const terms = queryTerms(message, history);
  const scored = index.docs.map((doc) => {
    let score = 0;
    for (const [term, weight] of terms) {
      const tf = doc.tf.get(term);
      if (!tf) continue;
      const df = index.df.get(term);
      const idf = Math.log(1 + (index.size - df + 0.5) / (df + 0.5));
      score +=
        weight *
        idf *
        ((tf * (K1 + 1)) /
          (tf + K1 * (1 - B + (B * doc.length) / index.avgLength)));
    }
    if (score && page && doc.entry.url.split("#")[0] === page) score *= 1.1;
    score *= KIND_PRIOR[doc.entry.kind] || 1;
    return { entry: doc.entry, score };
  });
  scored.sort((a, b) => b.score - a.score);
  const top = scored[0]?.score || 0;
  const selected = [];
  const perTitle = new Map();
  let used = 0;
  for (const { entry, score } of scored) {
    if (!score || score < top * 0.3 || selected.length >= limit) break;
    if ((perTitle.get(entry.title) || 0) >= 2) continue;
    if (used + entry.text.length > budget) continue;
    selected.push({ ...entry, score });
    perTitle.set(entry.title, (perTitle.get(entry.title) || 0) + 1);
    used += entry.text.length;
  }
  return selected;
}
