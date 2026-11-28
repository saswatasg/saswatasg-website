// What the content engine may do today: is it enabled, is today a publish
// day, how many posts went out in the last 7 days, and the best backlog
// items. Prints JSON for the runbook to act on.
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import matter from 'gray-matter';

const root = process.cwd();
const engine = JSON.parse(readFileSync(resolve(root, 'content/seo/engine.json'), 'utf8'));
const backlog = JSON.parse(readFileSync(resolve(root, 'content/seo/backlog.json'), 'utf8'));

const now = new Date();
const today = now.toLocaleDateString('en-CA');
const weekday = now.toLocaleDateString('en-US', { weekday: 'short' });
const weekAgo = new Date(now.getTime() - 7 * 86400000).toLocaleDateString('en-CA');

const posts = readdirSync(resolve(root, 'content/blog'))
  .filter((f) => f.endsWith('.mdx'))
  .map((f) => matter(readFileSync(resolve(root, 'content/blog', f), 'utf8')).data);
const iso = (d) => (d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10));
const recent = posts.filter((p) => iso(p.date) > weekAgo).map((p) => ({ slug: p.slug, date: iso(p.date) }));
const publishedToday = recent.some((p) => p.date === today);

const isPublishDay = engine.publishDays.includes(weekday);
const underCap = recent.length < engine.maxPostsPerWeek;
const ready = backlog.items
  .filter((i) => ['ready', 'idea'].includes(i.status) && (i.score?.total ?? 0) >= engine.minScoreToDraft)
  .sort((a, b) => (b.score?.total ?? 0) - (a.score?.total ?? 0));

const status = {
  today,
  weekday,
  enabled: engine.enabled,
  autoPublish: engine.autoPublish,
  isPublishDay,
  postsLast7Days: recent,
  maxPostsPerWeek: engine.maxPostsPerWeek,
  canDraftToday: engine.enabled && isPublishDay && underCap && !publishedToday,
  reason: !engine.enabled
    ? 'engine disabled in content/seo/engine.json'
    : !isPublishDay
      ? `research only: publish days are ${engine.publishDays.join(', ')}`
      : !underCap
        ? `weekly cap reached (${recent.length}/${engine.maxPostsPerWeek})`
        : publishedToday
          ? 'already published today'
          : ready.length
            ? 'publish day: draft the top ready item'
            : `publish day, but no backlog item scores ${engine.minScoreToDraft}+`,
  topBacklog: ready.slice(0, 5).map((i) => ({ id: i.id, keyword: i.keyword, score: i.score?.total, status: i.status })),
};
console.log(JSON.stringify(status, null, 2));
