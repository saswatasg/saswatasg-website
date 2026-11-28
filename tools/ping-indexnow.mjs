import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SITE = 'https://saswatasg.com';
// The key is public by design (it is served as /<key>.txt). Use the env var
// when set, otherwise the key file already in public/.
// content/seo/engine.json "indexNowKey" names the current key; the newest
// key wins, while older key files stay published for engines that cached them.
const engineKey = (() => {
  try {
    return JSON.parse(readFileSync(resolve(process.cwd(), 'content/seo/engine.json'), 'utf8')).indexNowKey;
  } catch {
    return undefined;
  }
})();
const INDEXNOW_KEY =
  process.env.INDEXNOW_KEY ||
  engineKey ||
  readdirSync(resolve(process.cwd(), 'public'))
    .map((f) => f.match(/^([a-f0-9]{32})\.txt$/))
    .find(Boolean)?.[1];
const BING_HOST = 'www.bing.com';
const ENGINES = [
  'https://www.bing.com/indexnow',
  'https://yandex.com/indexnow',
  'https://search.seznam.cz/indexnow',
  'https://searchadvisor.naver.com/indexnow',
  'https://indexnow.yep.com/indexnow',
];

async function collectUrls() {
  const sitemapPath = resolve(process.cwd(), 'public/sitemap.xml');
  if (!existsSync(sitemapPath)) {
    console.error('[indexnow] public/sitemap.xml not found — run the build first.');
    process.exit(1);
  }
  const xml = readFileSync(sitemapPath, 'utf8');
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
}

async function main() {
  // --urls a b c pings only those pages (one new article and its listings);
  // without it, every URL in the sitemap.
  const flag = process.argv.indexOf('--urls');
  const urls = flag > -1 ? process.argv.slice(flag + 1) : await collectUrls();

  if (process.env.INDEXNOW_SIMULATE === '1') {
    console.log(`[indexnow] SIMULATE — ${urls.length} URL(s) would be submitted to ${BING_HOST} (no key file, no API call).`);
    for (const url of urls.slice(0, 5)) console.log(`  - ${url}`);
    if (urls.length > 5) console.log(`  …and ${urls.length - 5} more`);
    return;
  }

  if (!INDEXNOW_KEY) {
    console.error('[indexnow] INDEXNOW_KEY env var missing — skipping real submission (use INDEXNOW_SIMULATE=1 to dry-run).');
    process.exit(1);
  }

  // The key file is already published in public/; only create it if missing.
  const keyFile = resolve(process.cwd(), 'public', `${INDEXNOW_KEY}.txt`);
  if (!existsSync(keyFile)) {
    writeFileSync(keyFile, INDEXNOW_KEY);
    console.log(`[indexnow] wrote ${INDEXNOW_KEY}.txt to public/ (deploy it before pinging)`);
  }

  // IndexNow engines share every accepted submission with each other, so one
  // acceptance reaches Bing too. Bing's own endpoint refuses sites that are
  // not verified in Bing Webmaster Tools, so it is tried but not required.
  const body = JSON.stringify({
    host: SITE.replace('https://', ''),
    key: INDEXNOW_KEY,
    keyLocation: `${SITE}/${INDEXNOW_KEY}.txt`,
    urlList: urls,
  });
  const results = await Promise.all(
    ENGINES.map(async (endpoint) => {
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json; charset=utf-8' },
          body,
          signal: AbortSignal.timeout(20000),
        });
        const text = res.ok ? '' : (await res.text()).slice(0, 140);
        return { endpoint, status: res.status, ok: res.status === 200 || res.status === 202, text };
      } catch (e) {
        return { endpoint, status: 0, ok: false, text: String(e.message || e) };
      }
    }),
  );
  for (const r of results) {
    console.log(`[indexnow] ${r.ok ? 'accepted' : 'refused '} ${r.status} ${new URL(r.endpoint).host}${r.text ? ` — ${r.text}` : ''}`);
  }
  const accepted = results.filter((r) => r.ok).length;
  if (!accepted) {
    console.error('[indexnow] no engine accepted the submission');
    process.exit(1);
  }
  console.log(`[indexnow] OK — ${urls.length} URL(s) accepted by ${accepted}/${ENGINES.length} engines (shared across IndexNow).`);
}

main();
