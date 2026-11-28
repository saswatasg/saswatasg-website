// The publishing gate for a new or refreshed article. Posts publish without a
// human read, so this is strict: a post that fails any check does not ship.
//
//   node tools/content/check-post.mjs <slug> [--new]
//
// --new adds the checks for a first publication (dates are today, minimum
// length, no keyword overlap with older posts). Runs on top of
// tools/validate-posts.mjs, which every build already enforces.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import matter from 'gray-matter';

const root = process.cwd();
const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
const isNew = args.includes('--new');
if (!slug) {
  console.error('usage: node tools/content/check-post.mjs <slug> [--new]');
  process.exit(2);
}

const BLOG = resolve(root, 'content/blog');
const file = resolve(BLOG, `${slug}.mdx`);
if (!existsSync(file)) {
  console.error(`[check-post] content/blog/${slug}.mdx not found`);
  process.exit(2);
}

const errors = [];
const warnings = [];
const { data: fm, content } = matter(readFileSync(file, 'utf8'));

// ---------- text helpers ----------
const prose = content
  .replace(/```[\s\S]*?```/g, ' ')
  .replace(/^import .*$/gm, ' ')
  .replace(/<Figure[\s\S]*?\/>/g, ' ')
  .replace(/<FAQ[^>]*\/>/g, ' ')
  .replace(/<\/?[A-Za-z][^>]*>/g, ' ');
const plain = prose
  .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
  .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  .replace(/[#>*_`|]/g, ' ')
  .replace(/\s+/g, ' ')
  .trim();
const words = plain.split(' ').filter(Boolean);
const lower = (s) => String(s || '').toLowerCase();
const faqText = (fm.faq || []).map((f) => `${f.q} ${f.a}`).join(' ');
const allVisible = `${fm.title} ${fm.description} ${plain} ${faqText}`;

// ---------- 1. house rules on wording ----------
const BANNED = [
  // Policy: this is a profile site, never a job hunt.
  /open to (?:work|relocat\w*|new (?:roles|opportunities))/i,
  /\bhire me\b/i,
  /available for (?:hire|work)/i,
  /looking for (?:a |my )?(?:new )?(?:role|job|opportunit)/i,
  /\bjob search\b/i,
  // Filler that reads as machine-written.
  /in today'?s (?:fast-paced|digital|ever-changing)/i,
  /\bdelve\b/i, /\btapestry\b/i, /\bgame[- ]chang/i, /\bunlock(?:s|ing)? the (?:power|potential)/i,
  /\bharness(?:ing)? the power\b/i, /\bever-evolving\b/i, /\bseamless(?:ly)?\b/i, /\brevolutioni[sz]e/i,
  /\bcutting-edge\b/i, /\bin conclusion\b/i, /\bit'?s (?:important|worth) (?:to note|noting)\b/i,
  /\bnavigat(?:e|ing) the (?:complex|landscape|world)/i, /\blandscape of\b/i, /\bembark\b/i,
  /\belevate your\b/i, /\bsupercharge\b/i, /\bbest-in-class\b/i, /\bsynerg/i, /\bparadigm\b/i,
  /\bat the end of the day\b/i, /\bdeep dive into\b/i, /\bthe realm of\b/i,
];
for (const re of BANNED) {
  const m = allVisible.match(re);
  if (m) errors.push(`banned wording: "${m[0]}"`);
}
if (/—/.test(allVisible)) errors.push('em dash found: house style uses commas, colons or full stops instead');

// ---------- 2. characters the subset fonts can draw ----------
// Mirrors tools/subset-fonts.sh. Anything else falls back to a system font
// mid-word. The rupee sign exists only in Inter, never in headings.
const ALLOWED = [
  [0x20, 0x7e], [0xa0, 0xa0], [0xa9, 0xa9], [0xae, 0xae], [0xb0, 0xb0], [0xb7, 0xb7], [0xd7, 0xd7],
  [0x2013, 0x2014], [0x2018, 0x201a], [0x201c, 0x201e], [0x2022, 0x2022], [0x2026, 0x2026],
  [0x20ac, 0x20ac], [0x2122, 0x2122], [0x2190, 0x2199], [0x21b3, 0x21b3], [0x2212, 0x2212],
  [0x2264, 0x2265], [0x2500, 0x2500], [0x2514, 0x2514], [0x251c, 0x251c], [0x20b9, 0x20b9],
];
const allowedChar = (cp) => cp === 0x0a || cp === 0x09 || ALLOWED.some(([a, b]) => cp >= a && cp <= b);
const bad = new Set();
for (const ch of `${fm.title}${fm.description}${content}${faqText}`) {
  if (!allowedChar(ch.codePointAt(0))) bad.add(ch);
}
if (bad.size) errors.push(`characters outside the font subset: ${[...bad].map((c) => `"${c}" U+${c.codePointAt(0).toString(16).toUpperCase()}`).join(', ')}`);
const headingLines = [fm.title, ...[...content.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1])].join(' ');
if (headingLines.includes('₹')) errors.push('the rupee sign cannot appear in the title or headings (Satoshi has no glyph); write INR');

// ---------- 3. every figure must be published fact or cited ----------
const corpus = [
  ...readdirSync(resolve(root, 'content/knowledge')).map((f) => readFileSync(resolve(root, 'content/knowledge', f), 'utf8')),
  readFileSync(resolve(root, 'src/data/caseStudies.js'), 'utf8'),
  ...readdirSync(resolve(root, 'src/pages/case-studies'))
    .filter((f) => f.endsWith('.jsx'))
    .map((f) => readFileSync(resolve(root, 'src/pages/case-studies', f), 'utf8')),
  ...readdirSync(BLOG)
    .filter((f) => f.endsWith('.mdx') && f !== `${slug}.mdx`)
    .map((f) => readFileSync(resolve(BLOG, f), 'utf8')),
].join('\n');
const norm = (s) => s.replace(/,/g, '').replace(/\s+/g, '').toLowerCase();
const corpusNorm = norm(corpus);
const FIGURE = /(?:[$€]|INR\s?|₹\s?)?\d[\d,]*(?:\.\d+)?(?:\s?(?:%|x\b|X\b|K\b|M\b|L\b|lakh\b)|\+|:\d+)/g;
const blocks = `${content}\n\n${(fm.faq || []).map((f) => f.a).join('\n\n')}`
  .replace(/```[\s\S]*?```/g, '')
  .split(/\n\s*\n/);
for (const block of blocks) {
  if (/^import /.test(block.trim()) || /<Figure/.test(block)) continue;
  const cited = /\]\(https?:\/\//.test(block);
  for (const m of block.matchAll(FIGURE)) {
    const fig = m[0].trim();
    if (/^\d{4}$/.test(fig)) continue;
    if (!corpusNorm.includes(norm(fig)) && !cited) {
      errors.push(`unverified figure "${fig}": not in content/knowledge, case studies or earlier posts, and its paragraph cites no source`);
    }
  }
}

// ---------- 4. links ----------
const internal = [...content.matchAll(/\]\((\/[^)\s]+)\)/g)].map((m) => m[1]);
const external = [...new Set([...content.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]))];
if (internal.length < 3) errors.push(`only ${internal.length} internal links (need 3+: case studies, related posts, /work or /builds)`);
if (!internal.some((h) => h.startsWith('/case-studies/') || h.startsWith('/builds'))) errors.push('no link to a case study or build: every post must point at its evidence');
if (external.length < 2) errors.push(`only ${external.length} external sources (need 2+ authoritative links)`);
for (const url of external) {
  if (/saswatasg\.com/.test(url)) errors.push(`use a relative link instead of ${url}`);
}

// ---------- 5. figures and cover ----------
for (const m of content.matchAll(/<Figure[^>]*src="([^"]+)"/g)) {
  if (!existsSync(resolve(root, 'public', m[1].replace(/^\//, '')))) errors.push(`figure file missing: public${m[1]}`);
}
for (const m of content.matchAll(/<Figure([^>]*)\/?>/g)) {
  if (!/alt="[^"]{12,}"/.test(m[1])) errors.push('every <Figure> needs a descriptive alt (12+ characters)');
}
if (!existsSync(resolve(root, `public/blog-assets/editorial/${slug}.svg`))) {
  errors.push(`cover missing: public/blog-assets/editorial/${slug}.svg (add cover fields and run tools/regenerate-blog-artwork.mjs)`);
}

// ---------- 6. search basics ----------
const kw = lower(fm.targetKeyword);
if (fm.description && (fm.description.length < 110 || fm.description.length > 155)) {
  errors.push(`description is ${fm.description.length} chars (110-155)`);
}
if (fm.title && fm.title.length < 30) errors.push(`title is ${fm.title.length} chars (30-60)`);
if (kw && !lower(fm.title).includes(kw) && !lower(fm.description).includes(kw)) {
  errors.push(`target keyword "${fm.targetKeyword}" is in neither the title nor the description`);
}
if (kw && !lower(words.slice(0, 160).join(' ')).includes(kw)) {
  errors.push(`target keyword "${fm.targetKeyword}" does not appear in the first 160 words`);
}
const h2s = [...content.matchAll(/^##\s+(.+)$/gm)].map((m) => lower(m[1]));
const kwTerms = kw.split(/\s+/).filter((t) => t.length > 3);
if (kw && !h2s.some((h) => h.includes(kw) || kwTerms.every((t) => h.includes(t)))) {
  errors.push(`no H2 carries the target keyword "${fm.targetKeyword}"`);
}
if (h2s.length < 4) errors.push(`only ${h2s.length} H2 sections (need 4+ for a useful contents list)`);

// ---------- 7. readability ----------
const sentences = plain.split(/(?<=[.!?])\s+/).filter((s) => s.split(' ').length > 2);
const avg = sentences.length ? words.length / sentences.length : 0;
if (avg > 24) errors.push(`average sentence is ${avg.toFixed(1)} words (keep it under 24)`);
// Lists are checked item by item: a list block is not one paragraph.
const longParas = prose
  .split(/\n\s*\n/)
  .flatMap((block) => block.split(/\n(?=\s*(?:[-*]|\d+\.)\s)/))
  .map((p) => p.replace(/\s+/g, ' ').trim())
  .filter((p) => p && !p.startsWith('|') && p.split(' ').length > 110);
if (longParas.length) errors.push(`${longParas.length} paragraph(s) over 110 words: split them`);

// ---------- 8. first publication ----------
if (isNew) {
  if (words.length < 1400) errors.push(`${words.length} words (a new article needs 1,400+ of substance)`);

  // Snippet-ready structure: headings phrased as the questions people search.
  const questionH2 = h2s.filter((h) => h.endsWith('?') || /^(how|what|why|when|which|who|is|are|do|does|can|should)\b/.test(h));
  if (questionH2.length < 2) errors.push(`only ${questionH2.length} H2s phrased as questions (need 2+)`);

  // A reusable tool: a table or a numbered method.
  const hasTable = /^\|.+\|\s*\n\|[\s:|-]+\|/m.test(content);
  const hasSteps = (content.match(/^\d+\.\s/gm) || []).length >= 3;
  if (!hasTable && !hasSteps) errors.push('no table and no numbered method (3+ steps): give the reader a tool');

  // Sources from more than one site.
  const domains = new Set(external.map((u) => new URL(u).host.replace(/^www\./, '')));
  if (domains.size < 2) errors.push(`external sources come from ${domains.size} site(s) (need 2+ different sites)`);

  // FAQ questions are unique across the blog and do not repeat a heading.
  const ownQuestions = (fm.faq || []).map((f) => lower(f.q).trim());
  for (const q of ownQuestions) {
    if (h2s.includes(q)) errors.push(`FAQ question repeats an H2: "${q}"`);
  }
  const today = new Date().toLocaleDateString('en-CA');
  const iso = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10));
  if (iso(fm.date) !== today) errors.push(`date is ${iso(fm.date)}, expected today (${today})`);
  if (iso(fm.updated) !== today) errors.push(`updated is ${iso(fm.updated)}, expected today (${today})`);

  const others = readdirSync(BLOG)
    .filter((f) => f.endsWith('.mdx') && f !== `${slug}.mdx`)
    .map((f) => matter(readFileSync(resolve(BLOG, f), 'utf8')).data);
  const tokens = (s) => new Set(lower(s).split(/[^a-z0-9]+/).filter((t) => t.length > 2));
  for (const o of others) {
    for (const f of o.faq || []) {
      if (ownQuestions.includes(lower(f.q).trim())) errors.push(`FAQ question already used by /blog/${o.slug}: "${f.q}"`);
    }
    const theirs = [o.targetKeyword, ...(o.secondaryKeywords || [])].map(lower);
    if (theirs.includes(kw)) errors.push(`keyword overlap: "${fm.targetKeyword}" is already targeted by /blog/${o.slug}; refresh that post instead`);
    const a = tokens(fm.title);
    const b = tokens(o.title);
    const jac = [...a].filter((t) => b.has(t)).length / (new Set([...a, ...b]).size || 1);
    if (jac >= 0.5) errors.push(`title too close to /blog/${o.slug} ("${o.title}")`);
  }
}

// ---------- result ----------
const summary = `${words.length} words, ${internal.length} internal / ${external.length} external links, avg sentence ${avg.toFixed(1)} words`;
for (const w of warnings) console.warn(`  ! ${w}`);
if (errors.length) {
  console.error(`[check-post] ${slug}: FAILED (${errors.length}) — ${summary}`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log(`[check-post] ${slug}: OK — ${summary}`);
