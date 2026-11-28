import postStats from './postStats.json';
// Generated from each article's frontmatter by tools/generate-static-files.mjs,
// so listings never bundle the articles themselves.
import postIndex from './postIndex.json';

export const posts = postIndex
  .map((frontmatter) => {
    const stats = postStats[frontmatter.slug] || {};
    return {
      ...frontmatter,
      // Reading time is computed at build time from the article text.
      readingMinutes: stats.readingMinutes ?? frontmatter.readingMinutes ?? 1,
      wordCount: stats.wordCount ?? 0,
      headings: stats.headings ?? [],
    };
  })
  .filter((post) => post.title && post.date)
  .sort((a, b) => new Date(b.updated || b.date) - new Date(a.updated || a.date) || new Date(b.date) - new Date(a.date));

export const postsBySlug = Object.fromEntries(posts.map((post) => [post.slug, post]));

export function relatedPosts(post, limit = 3) {
  return posts
    .filter((p) => p.slug !== post.slug)
    .sort((a, b) => {
      const aShared = (a.pillar === post.pillar ? 1 : 0) + (a.anchorProject === post.anchorProject ? 1 : 0);
      const bShared = (b.pillar === post.pillar ? 1 : 0) + (b.anchorProject === post.anchorProject ? 1 : 0);
      return bShared - aShared;
    })
    .slice(0, limit);
}

export const PILLAR_META = {
  agents: { label: 'AI Agents', accent: 'bg-purple', text: 'text-purple' },
  growth: { label: 'Growth & CRO', accent: 'bg-coral', text: 'text-coral' },
  pm: { label: 'Product Management', accent: 'bg-lemon', text: 'text-lemon' },
};

export const PILLAR_CTA = {
  agents: {
    title: 'Want to see how these agents are wired?',
    body: 'Explore repositories, demos and implementation notes for the builds discussed here.',
    label: 'See the projects',
    href: '/builds',
  },
  growth: {
    title: 'Curious how these numbers were found?',
    body: 'Browse the case studies behind the checkout improvements, form results and routing decisions, or say hello.',
    ctas: [
      { label: "Let's talk", href: null, action: 'book' },
      { label: 'See the work', href: '/work' },
      { label: 'Connect on LinkedIn', href: 'https://www.linkedin.com/in/saswatasg/', external: true },
    ],
  },
  pm: {
    title: 'Thinking about product differently?',
    body: "Explore the decisions behind the work, discuss a product challenge, or connect on LinkedIn.",
    ctas: [
      { label: "Let's talk", href: null, action: 'book' },
      { label: 'See the work', href: '/work' },
      { label: 'Follow on LinkedIn', href: 'https://www.linkedin.com/in/saswatasg/', external: true },
    ],
  },
};

export function toIsoDate(value) {
  const d = value instanceof Date ? value : new Date(value);
  return d.toISOString().slice(0, 10);
}

export function formatDate(value) {
  const d = value instanceof Date ? value : new Date(value);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
