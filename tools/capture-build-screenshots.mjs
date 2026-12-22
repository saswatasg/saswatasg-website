// Captures fresh screenshots of every build with a live site, for the
// browser-window previews on /builds. Re-run whenever a product changes:
//   node tools/capture-build-screenshots.mjs
// Writes public/builds/live/<id>.{avif,webp} at 960px wide, cropped to
// the first 1,800px of the page (the preview pans through it on hover).
import { chromium } from 'playwright';
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

export const LIVE_BUILDS = {
  dhanplan: 'https://www.dhanplan.in/',
  meldstead: 'https://meldstead.com/',
  lintel: 'https://lintel.saswatasg.com/',
  moyur: 'https://moyur.saswatasg.com/',
  'inventory-leveling-agent': 'https://inventory-leveling-agent-gamma.vercel.app',
  'pixel-display-controller': 'https://pixel-display-dun.vercel.app',
  intent: 'https://intent-app-o5nw.vercel.app',
  '11-pm-cinema': 'https://movie-sugest.vercel.app',
};

// Pages whose sections play out as you scroll leave gaps in one tall picture:
// only their first screen is taken.
const FIRST_SCREEN = new Set(['moyur']);

const OUT = 'public/builds/live';
mkdirSync(OUT, { recursive: true });
// Prefer the bundled browser; fall back to the installed Chrome (fresh profile).
const browser = await chromium.launch().catch(() => chromium.launch({ channel: 'chrome' }));
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1, colorScheme: 'light' });
const only = process.argv.slice(2);
for (const [id, url] of Object.entries(LIVE_BUILDS).filter(([id]) => !only.length || only.includes(id))) {
  try {
    // Some apps keep a connection open and never go network-idle.
    await page
      .goto(url, { waitUntil: 'networkidle', timeout: 20000 })
      .catch(() => page.goto(url, { waitUntil: 'load', timeout: 45000 }));
    await page.waitForTimeout(2500);
    // Decline optional cookies so the banner is not in the picture.
    const decline = page.getByRole('button', { name: /reject|decline|necessary only|essential only/i }).first();
    if (await decline.isVisible().catch(() => false)) await decline.click().catch(() => {});
    // Scroll once so lazy content and scroll-triggered sections render.
    await page.evaluate(async () => {
      for (let y = 0; y < 2400; y += 400) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 150));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(1200);
    const height = Math.min(FIRST_SCREEN.has(id) ? 900 : 2700, await page.evaluate(() => document.documentElement.scrollHeight));
    const png = await page.screenshot({ fullPage: true, clip: { x: 0, y: 0, width: 1440, height } });
    for (const [width, suffix] of [[960, ''], [640, '-640']]) {
      const img = sharp(png).resize({ width });
      await img.clone().avif({ quality: 52, effort: 6 }).toFile(`${OUT}/${id}${suffix}.avif`);
      await img.clone().webp({ quality: 74 }).toFile(`${OUT}/${id}${suffix}.webp`);
    }
    console.log(`[capture] ${id}: ${url} (${height}px)`);
  } catch (e) {
    console.error(`[capture] ${id}: FAILED ${e.message.split('\n')[0]}`);
  }
}
await browser.close();
