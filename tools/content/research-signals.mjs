// Daily demand and trend signals for the content engine. Free sources only:
//   - Recent posts from the blogs this audience reads (engine.json trendFeeds).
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

// Trending posts from the blogs this audience reads (engine.json trendFeeds),
// last 14 days only. Used to spot what people are discussing and as candidate
// sources to open and cite; never to copy wording or structure.
const decode = (t) =>
  String(t || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&#8217;|&rsquo;|&#x27;|&#39;/g, "'")
    .replace(/&#8220;|&#8221;|&quot;/g, '"')
    .replace(/&#8211;|&#8212;/g, '-')
    .trim();
const pick = (block, tag) => decode((block.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`)) || [])[1]);
const since = Date.now() - 14 * 86400000;
// Distinctive terms per cluster (engine.json clusters.*.terms), matched as
// whole words so generic words like "product" do not tag everything.
const escape = (t) => t.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
const clusterTerms = Object.entries(engine.clusters).map(([id, def]) => [
  id,
  new RegExp(`\\b(${(def.terms || def.seeds).map(escape).join('|')})\\b`, 'i'),
]);
const trending = [];
for (const [source, url] of Object.entries(engine.trendFeeds || {})) {
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA }, signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const xml = await res.text();
    const blocks = [...xml.matchAll(/<(item|entry)[\s>][\s\S]*?<\/\1>/g)].map((m) => m[0]).slice(0, 40);
    for (const b of blocks) {
      const title = pick(b, 'title');
      const link = pick(b, 'link') || (b.match(/<link[^>]*href="([^"]+)"/) || [])[1] || '';
      const when = new Date(pick(b, 'pubDate') || pick(b, 'published') || pick(b, 'updated') || pick(b, 'dc:date'));
      if (!title || Number.isNaN(when.getTime()) || when.getTime() < since) continue;
      const text = `${title} ${pick(b, 'description').slice(0, 400)}`.toLowerCase();
      const clusters = clusterTerms.filter(([, re]) => re.test(text)).map(([id]) => id);
      trending.push({ source, title, link, date: when.toISOString().slice(0, 10), clusters });
    }
  } catch (e) {
    trending.push({ source, error: String(e.message || e) });
  }
}

const out = { date: today, autocomplete, hackerNews: hnTop, reddit, trending };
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
console.log('\n## Trending posts from tracked blogs, last 14 days (cluster matches first)');
const fresh = trending.filter((t) => !t.error).sort((a, b) => b.clusters.length - a.clusters.length || b.date.localeCompare(a.date));
console.log(fresh.slice(0, 30).map((t) => `- [${t.date}] ${t.source}: ${t.title}${t.clusters.length ? ` (${t.clusters.join(', ')})` : ''} ${t.link}`).join('\n') || '- none');
const failed = trending.filter((t) => t.error);
if (failed.length) console.log(`- unavailable: ${failed.map((t) => `${t.source} (${t.error})`).join('; ')}`);
console.log('\n## r/ProductManagement, top this week');
console.log(Array.isArray(reddit) ? reddit.slice(0, 12).map((r) => `- (${r.score}) ${r.title}`).join('\n') : `- unavailable (${reddit.error})`);
