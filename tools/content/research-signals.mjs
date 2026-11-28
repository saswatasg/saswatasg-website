// Daily demand and trend signals for the content engine. Free sources only:
//   - Google autocomplete for every cluster seed (US and India), with
//     question modifiers: what people type around a topic.
//   - Hacker News stories from the last 7 days that match the clusters.
//   - Reddit r/ProductManagement top posts of the week (skipped if blocked).
// Writes .content-engine/signals/<date>.json and prints a short summary.
// Volumes and difficulty come later, from a keyword tool, for the few
// candidates worth checking.
import { readFileSync, writeFileSync, mkdirSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import matter from 'gray-matter';

const root = process.cwd();
const engine = JSON.parse(readFileSync(resolve(root, 'content/seo/engine.json'), 'utf8'));
const today = new Date().toLocaleDateString('en-CA');
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) content-research/1.0';
const MODIFIERS = ['', ' how', ' what', ' why', ' vs', ' example', ' framework', ' for'];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function getJson(url) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
    if (!res.ok) return { error: res.status };
    return await res.json();
  } catch (e) {
    return { error: String(e.message || e) };
  }
}

// Phrases already covered by a post, so the summary can mark them.
const covered = readdirSync(resolve(root, 'content/blog'))
  .filter((f) => f.endsWith('.mdx'))
  .flatMap((f) => {
    const { data } = matter(readFileSync(resolve(root, 'content/blog', f), 'utf8'));
    return [data.targetKeyword, ...(data.secondaryKeywords || [])].filter(Boolean).map((k) => k.toLowerCase());
  });

const autocomplete = {};
for (const [cluster, def] of Object.entries(engine.clusters)) {
  const found = new Set();
  for (const seed of def.seeds) {
    for (const gl of ['us', 'in']) {
      for (const mod of MODIFIERS) {
        const q = encodeURIComponent(`${seed}${mod}`);
        const data = await getJson(`https://suggestqueries.google.com/complete/search?client=firefox&hl=en&gl=${gl}&q=${q}`);
        if (Array.isArray(data) && Array.isArray(data[1])) data[1].forEach((s) => found.add(s.toLowerCase()));
        await sleep(120);
      }
    }
  }
  autocomplete[cluster] = [...found].sort();
}

const weekAgo = Math.floor(Date.now() / 1000) - 7 * 86400;
const HN_QUERIES = ['product manager', 'product management', 'AI agents', 'agentic', 'LLM evaluation', 'conversion rate', 'product discovery', 'lead scoring', 'MCP'];
const hn = [];
for (const q of HN_QUERIES) {
  const data = await getJson(
    `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(q)}&tags=story&numericFilters=created_at_i>${weekAgo},points>20&hitsPerPage=10`,
  );
  for (const h of data.hits || []) hn.push({ query: q, title: h.title, points: h.points, url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}` });
}
const hnTop = [...new Map(hn.map((h) => [h.title, h])).values()].sort((a, b) => b.points - a.points).slice(0, 25);

const redditData = await getJson('https://www.reddit.com/r/ProductManagement/top.json?t=week&limit=25');
const reddit = redditData.error
  ? { error: redditData.error }
  : (redditData.data?.children || []).map((c) => ({ title: c.data.title, score: c.data.score, comments: c.data.num_comments }));

const out = { date: today, autocomplete, hackerNews: hnTop, reddit };
mkdirSync(resolve(root, '.content-engine/signals'), { recursive: true });
const path = resolve(root, `.content-engine/signals/${today}.json`);
writeFileSync(path, JSON.stringify(out, null, 2));

// Summary: per cluster, the phrases not already covered by a post.
console.log(`[research] ${today}: signals saved to ${path.replace(`${root}/`, '')}`);
for (const [cluster, phrases] of Object.entries(autocomplete)) {
  const fresh = phrases.filter((p) => !covered.includes(p));
  console.log(`\n## ${cluster}: ${phrases.length} suggestions, ${fresh.length} uncovered`);
  console.log(fresh.slice(0, 40).map((p) => `- ${p}`).join('\n'));
}
console.log('\n## Hacker News, last 7 days');
console.log(hnTop.slice(0, 12).map((h) => `- (${h.points}) ${h.title}`).join('\n') || '- none');
console.log('\n## r/ProductManagement, top this week');
console.log(Array.isArray(reddit) ? reddit.slice(0, 12).map((r) => `- (${r.score}) ${r.title}`).join('\n') : `- unavailable (${reddit.error})`);
