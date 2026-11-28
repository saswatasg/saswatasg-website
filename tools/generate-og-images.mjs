// Build-time share images (1200×630) for every page, written to dist/og/ after
// `vite build`. Pages reference them as https://saswatasg.com/og/<name>.png:
//   default.png (home), about/work/experience/builds/contact/blog.png,
//   case-<slug>.png per case study and <slug>.png per blog post.
// Also writes portrait.jpg, the photo used in the Person structured data.
// The look follows the site: paper, an ink frame with a hard shadow, Satoshi
// headlines and the red pen for emphasis.
import { promises as fs } from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import satori from 'satori';
import sharp from 'sharp';
import { Resvg } from '@resvg/resvg-js';
import caseStudies from '../src/data/caseStudies.js';

const root = process.cwd();
const BLOG_DIR = path.join(root, 'content', 'blog');
const OUT_DIR = path.join(root, 'dist', 'og');
const FONT_DIR = path.join(root, 'tools', 'og', 'fonts');

const INK = '#0A0A0A';
const PAPER = '#F5F2EC';
const RED_PEN = '#A5432E';
const TONES = {
  amber: '#F2C85B',
  sage: '#E0E8D9',
  blue: '#DFE7ED',
  clay: '#EEDDD2',
  gold: '#EEE3BD',
  lilac: '#E5DEF0',
};
const PILLARS = {
  agents: { label: 'AI AGENTS', tone: TONES.lilac },
  growth: { label: 'GROWTH', tone: TONES.clay },
  pm: { label: 'PRODUCT MANAGEMENT', tone: TONES.gold },
};

const el = (type, style, children) => ({ type, props: { style, children } });
const text = (content, style) => el('div', { display: 'flex', ...style }, content);

const label = (content, tone) =>
  text(content, {
    alignSelf: 'flex-start',
    backgroundColor: tone,
    color: INK,
    border: `4px solid ${INK}`,
    padding: '8px 18px',
    fontFamily: 'Inter',
    fontSize: 22,
    fontWeight: 800,
    letterSpacing: 3,
  });

const footer = (right) =>
  el(
    'div',
    {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-end',
      borderTop: `4px solid ${INK}`,
      paddingTop: '22px',
    },
    [
      el('div', { display: 'flex', flexDirection: 'column' }, [
        text('Saswata S. Sengupta', { fontFamily: 'Satoshi', fontSize: 32, fontWeight: 900, color: INK }),
        text('saswatasg.com', { fontFamily: 'Inter', fontSize: 22, color: INK, opacity: 0.7, marginTop: 4 }),
      ]),
      text(right || '', { fontFamily: 'Inter', fontSize: 22, color: INK, opacity: 0.7 }),
    ],
  );

// The paper frame shared by every card.
const frame = (children, background = '#FFFFFF') =>
  el(
    'div',
    { width: '100%', height: '100%', display: 'flex', backgroundColor: PAPER, padding: '36px 48px 48px 36px' },
    [
      el(
        'div',
        {
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexGrow: 1,
          backgroundColor: background,
          border: `6px solid ${INK}`,
          boxShadow: `12px 12px 0 ${INK}`,
          padding: '44px 56px',
        },
        children,
      ),
    ],
  );

const headline = (content, size = 68) =>
  text(content, {
    fontFamily: 'Satoshi',
    fontSize: size,
    fontWeight: 900,
    lineHeight: 1.05,
    letterSpacing: -2,
    color: INK,
    maxWidth: '1000px',
  });

function pageCard({ badge, tone, title, emphasis, right }) {
  return frame([
    el('div', { display: 'flex' }, [label(badge, tone)]),
    el('div', { display: 'flex', flexDirection: 'column' }, [
      headline(title),
      emphasis ? text(emphasis, { fontFamily: 'Satoshi', fontSize: 68, fontWeight: 900, lineHeight: 1.05, letterSpacing: -2, color: RED_PEN }) : null,
    ].filter(Boolean)),
    footer(right),
  ]);
}

function caseCard(cs) {
  const stats = cs.stats.slice(0, 3);
  return frame([
    el('div', { display: 'flex', justifyContent: 'space-between' }, [
      label(cs.company.toUpperCase(), TONES.amber),
      text('CASE STUDY', { fontFamily: 'Inter', fontSize: 22, fontWeight: 800, letterSpacing: 3, color: INK, opacity: 0.7 }),
    ]),
    headline(cs.title, 60),
    el(
      'div',
      { display: 'flex', gap: '20px' },
      stats.map((s) =>
        el('div', { display: 'flex', flexDirection: 'column', flexGrow: 1, flexBasis: 0, border: `4px solid ${INK}`, backgroundColor: PAPER, padding: '14px 18px' }, [
          text(s.value, { fontFamily: 'Satoshi', fontSize: 40, fontWeight: 900, color: INK, letterSpacing: -1 }),
          text(s.label, { fontFamily: 'Inter', fontSize: 20, color: INK, opacity: 0.8, marginTop: 2 }),
        ]),
      ),
    ),
    footer(''),
  ]);
}

function postCard({ title, pillar, date }) {
  const badge = PILLARS[pillar] || { label: 'WRITING', tone: TONES.gold };
  return frame([el('div', { display: 'flex' }, [label(badge.label, badge.tone)]), headline(title, 64), footer(date)]);
}

function homeCard(portrait) {
  const proof = [
    ['73% → 54%', 'checkout abandonment'],
    ['17:1', 'adoption gap found'],
    ['23+', 'client deliveries'],
  ];
  return frame(
    [
      el('div', { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }, [
        el('div', { display: 'flex', flexDirection: 'column', maxWidth: '700px' }, [
          label('PRODUCT MANAGER', TONES.amber),
          text('Saswata S. Sengupta', { fontFamily: 'Satoshi', fontSize: 76, fontWeight: 900, letterSpacing: -2.5, lineHeight: 1, color: INK, marginTop: 28 }),
          text('Find the problem.', { fontFamily: 'Satoshi', fontSize: 44, fontWeight: 900, letterSpacing: -1, color: INK, marginTop: 22 }),
          text('Ship the outcome.', { fontFamily: 'Satoshi', fontSize: 44, fontWeight: 900, letterSpacing: -1, color: RED_PEN }),
        ]),
        el('div', { display: 'flex', border: `6px solid ${INK}`, boxShadow: `10px 10px 0 ${INK}`, backgroundColor: TONES.amber, transform: 'rotate(3deg)', marginTop: 8 }, [
          { type: 'img', props: { src: portrait, width: 250, height: 250, style: { display: 'flex' } } },
        ]),
      ]),
      el(
        'div',
        { display: 'flex', gap: '18px' },
        proof.map(([value, caption]) =>
          el('div', { display: 'flex', flexDirection: 'column', flexGrow: 1, flexBasis: 0, borderTop: `4px solid ${INK}`, paddingTop: '12px' }, [
            text(value, { fontFamily: 'Satoshi', fontSize: 40, fontWeight: 900, color: INK }),
            text(caption, { fontFamily: 'Inter', fontSize: 21, color: INK, opacity: 0.8 }),
          ]),
        ),
      ),
    ],
    '#FFFFFF',
  );
}

async function render(node, name, fonts) {
  const svg = await satori(node, { width: 1200, height: 630, fonts });
  const png = new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
  // Palette PNGs keep the cards small without visible loss.
  const out = await sharp(png).png({ palette: true, quality: 90, effort: 8 }).toBuffer();
  await fs.writeFile(path.join(OUT_DIR, name), out);
  return out.length;
}

function formatDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

const fonts = [
  { name: 'Inter', weight: 400, style: 'normal', data: await fs.readFile(path.join(FONT_DIR, 'Inter-400.ttf')) },
  { name: 'Inter', weight: 800, style: 'normal', data: await fs.readFile(path.join(FONT_DIR, 'Inter-800.ttf')) },
  { name: 'Satoshi', weight: 700, style: 'normal', data: await fs.readFile(path.join(FONT_DIR, 'Satoshi-700.ttf')) },
  { name: 'Satoshi', weight: 900, style: 'normal', data: await fs.readFile(path.join(FONT_DIR, 'Satoshi-900.ttf')) },
];

// vite build has just recreated dist/, so the folder only holds the copied
// public/og files; keep them and add the cards next to them.
await fs.mkdir(OUT_DIR, { recursive: true });
let count = 0;
let bytes = 0;
const write = async (node, name) => {
  bytes += await render(node, name, fonts);
  count += 1;
};

const portraitSrc = path.join(root, 'assets-src', 'portrait.png');
const portraitPng = await sharp(portraitSrc).resize(500, 500).png().toBuffer();
await write(homeCard(`data:image/png;base64,${portraitPng.toString('base64')}`), 'default.png');
await sharp(portraitSrc).resize(800, 800).flatten({ background: '#F2C85B' }).jpeg({ quality: 82, mozjpeg: true }).toFile(path.join(OUT_DIR, 'portrait.jpg'));

const pages = [
  ['about.png', { badge: 'ABOUT', tone: TONES.sage, title: 'Curious enough to ask.', emphasis: 'Hands-on enough to build.' }],
  ['work.png', { badge: 'WORK', tone: TONES.amber, title: 'Good problems.', emphasis: 'Tangible progress.', right: '11 case studies' }],
  ['experience.png', { badge: 'EXPERIENCE', tone: TONES.blue, title: 'A journey from questions', emphasis: 'to outcomes.' }],
  ['builds.png', { badge: 'BUILD LAB', tone: TONES.clay, title: 'Ideas,', emphasis: 'made tangible.', right: 'DhanPlan · Meldstead · Lintel' }],
  ['contact.png', { badge: 'CONTACT', tone: TONES.lilac, title: 'Great things start', emphasis: 'with “what if?”' }],
  ['blog.png', { badge: 'WRITING', tone: TONES.gold, title: 'The thinking', emphasis: 'behind the work.' }],
];
for (const [name, props] of pages) await write(pageCard(props), name);

for (const cs of caseStudies) await write(caseCard(cs), `case-${cs.slug}.png`);

const files = (await fs.readdir(BLOG_DIR)).filter((f) => f.endsWith('.mdx'));
for (const file of files) {
  const { data } = matter(await fs.readFile(path.join(BLOG_DIR, file), 'utf-8'));
  if (!data.title) continue;
  const slug = data.slug || file.replace(/\.mdx$/, '');
  await write(postCard({ title: data.title, pillar: data.pillar, date: formatDate(data.date) }), `${slug}.png`);
}

console.log(`[generate-og-images] wrote ${count} share images (${Math.round(bytes / 1024)} KB) and portrait.jpg`);
