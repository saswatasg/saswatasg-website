import { createServer } from "vite";
import Beasties from "beasties";
import { promises as fs } from "node:fs";
import { Writable } from "node:stream";
import { createServer as createHttpServer } from "node:http";
import path from "node:path";
import { NOINDEX_SITE } from "./site-env.mjs";

const root = process.cwd();
const dist = path.join(root, "dist");

const STATIC_ROUTES = [
  "/",
  "/builds",
  "/about",
  "/experience",
  "/work",
  "/case-studies/cart-checkout",
  "/case-studies/category-discovery",
  "/case-studies/lead-form",
  "/case-studies/upcore-inventory-leveling",
  "/case-studies/upcore-discovery",
  "/case-studies/upcore-lead-scoring",
  "/case-studies/sierra-lead-allocation",
  "/case-studies/livekeeping-compliance-gap",
  "/case-studies/livekeeping-send-greetings",
  "/case-studies/livekeeping-notifications",
  "/case-studies/livekeeping-report-automation",
  "/contact",
];

// Strip ALL template SEO tags so the per-route Helmet output (injected below)
// is the single source of truth. Global flags matter: og:*/twitter:*/robots
// each appear multiple times in the template. Any future template head tag
// matching these prefixes will be stripped from every prerendered page.
const HEAD_STRIP_PATTERNS = [
  /\s*<title>[\s\S]*?<\/title>\s*/i,
  /\s*<link rel="canonical"[^>]*>\s*/gi,
  /\s*<meta name="description"[^>]*>\s*/gi,
  /\s*<meta name="robots"[^>]*>\s*/gi,
  /\s*<meta property="og:[^"]*"[^>]*>\s*/gi,
  /\s*<meta name="twitter:[^"]*"[^>]*>\s*/gi,
];

function serializeHelmetTags(helmet) {
  const parts = [];
  for (const key of [
    "base",
    "link",
    "meta",
    "noscript",
    "script",
    "style",
    "title",
  ]) {
    const entry = helmet[key];
    if (entry && typeof entry.toString === "function") {
      const html = entry.toString();
      if (html) parts.push(html);
    }
  }
  return parts.join("\n");
}

async function collectStream(renderResult) {
  // Piping before onAllReady would emit Suspense fallbacks and move the real
  // content to the end of <body>, which shifts the layout on first paint.
  await renderResult.ready;
  return new Promise((resolve, reject) => {
    let html = "";
    const writable = new Writable({
      write(chunk, _enc, cb) {
        html += chunk;
        cb();
      },
    });
    writable.on("finish", () => resolve(html));
    writable.on("error", reject);
    renderResult.stream.pipe(writable);
  });
}

// Pages render from source through Vite's dev server, so imported media
// arrive as /src/assets/... paths. Point them at the hashed build files.
async function assetResolver() {
  const built = await fs.readdir(path.join(dist, "assets"));
  const byName = new Map();
  for (const file of built) {
    const match = file.match(/^(.+)-[0-9a-f]{8}(\.[a-z0-9]+)$/i);
    if (match) byName.set(`${match[1]}${match[2]}`, `/assets/${file}`);
  }
  return (html) =>
    html.replace(/\/src\/assets\/(?:[\w-]+\/)*([\w.-]+)/g, (source, name) => {
      const hashed = byName.get(name);
      if (!hashed) throw new Error(`No built asset for ${source}`);
      return hashed;
    });
}

// Every page is complete HTML with its own CSS and font faces inlined, so the
// first paint needs only the HTML, the fonts (preloaded) and the hero image.
// The full stylesheet and the app bundle wait until the page has painted and
// loaded, or until the visitor first taps, clicks, scrolls, types or focuses a field; React
// then hydrates the markup in place. Fetching them any earlier would compete
// with the page's own text and images. Returning visitors have the stylesheet
// cached, so it is applied straight away.
function deferAppAssets(html) {
  const entry = html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>\s*/);
  if (!entry) throw new Error("[prerender] app entry script not found");
  const chunks = [...html.matchAll(/<link rel="modulepreload" crossorigin href="([^"]+)">\s*/g)];
  const sheet = html.match(/<link rel="stylesheet" href="([^"]+)" media="print" onload="this.media='all'">\s*/);
  if (!sheet) throw new Error("[prerender] async stylesheet link not found");
  for (const match of [entry, sheet, ...chunks]) html = html.replace(match[0], "");
  const head = `<style>${webFontFaces}${fallbackFaces}</style>
<script>
(function () {
  try {
    if (!localStorage.getItem("wb-assets")) return;
    var link = document.createElement("link");
    link.rel = "stylesheet"; link.href = ${JSON.stringify(sheet[1])}; link.id = "wb-sheet";
    document.head.appendChild(link);
  } catch (e) {}
})();
</script>`;
  const loader = `<script>
(function () {
  var sheet = ${JSON.stringify(sheet[1])};
  var app = ${JSON.stringify(entry[1])};
  var modules = ${JSON.stringify([...chunks.map((match) => match[1]), entry[1]])};
  var events = ["pointerdown", "keydown", "touchstart", "focusin"];
  var started = false;
  function add(tag, props) {
    var el = document.createElement(tag);
    for (var key in props) el[key] = props[key];
    document.head.appendChild(el);
    return el;
  }
  var running = false;
  function start() {
    if (running) return;
    running = true;
    add("script", { type: "module", crossOrigin: "", src: app });
    try { localStorage.setItem("wb-assets", "1"); } catch (e) {}
  }
  function boot() {
    if (started) return;
    started = true;
    events.forEach(function (e) { removeEventListener(e, boot, true); });
    removeEventListener("scroll", boot);
    modules.forEach(function (href) { add("link", { rel: "modulepreload", crossOrigin: "", href: href }); });
    var link = document.getElementById("wb-sheet");
    if (link && link.sheet) return start();
    if (!link) link = add("link", { rel: "stylesheet", href: sheet, id: "wb-sheet" });
    link.addEventListener("load", start, { once: true });
    link.addEventListener("error", start, { once: true });
    // Never leave the page without its app if the stylesheet stalls.
    setTimeout(start, 3000);
  }
  events.forEach(function (e) { addEventListener(e, boot, { capture: true, passive: true }); });
  // Only the page scrolling counts; inner scrollers fire scroll events on load.
  addEventListener("scroll", boot, { passive: true });
  // Start only after the page's largest paint has settled: on long pages a
  // boot that ran before that paint pushed it behind the app's script in
  // PageSpeed's timeline. Each new largest-paint entry restarts a short
  // wait; without support, or if nothing paints (a hidden tab), a fallback
  // timer starts the app anyway.
  function afterPaint() {
    var settle = 0;
    var started = false;
    function go() {
      if (started) return;
      started = true;
      requestAnimationFrame(function () { setTimeout(boot, 200); });
    }
    try {
      new PerformanceObserver(function () {
        clearTimeout(settle);
        settle = setTimeout(go, 250);
      }).observe({ type: "largest-contentful-paint", buffered: true });
    } catch (e) {
      return go();
    }
    setTimeout(go, 2500);
  }
  if (document.readyState === "complete") afterPaint();
  else addEventListener("load", afterPaint, { once: true });
})();
</script>`;
  return html
    .replace("</title>", `</title>\n${fontPreloads}`)
    .replace("</head>", `${head}\n</head>`)
    .replace("</body>", `${loader}\n</body>`);
}

// A page's priority picture sits below the inlined CSS, so the browser would
// find it late. Announce its AVIF source from the head instead.
function preloadPriorityPicture(html) {
  const picture = html.match(
    /<picture[^>]*>\s*<source type="image\/avif" srcset="([^"]+)" sizes="([^"]+)">(?:(?!<\/picture>)[\s\S])*?fetchpriority="high"/,
  );
  if (!picture) return html;
  const [, srcset, sizes] = picture;
  return html.replace(
    "</title>",
    `</title>\n<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset}" imagesizes="${sizes}" fetchpriority="high">`,
  );
}

// Inline the CSS each page uses, then defer everything else. Dev builds mark
// every page noindex (see site-env.mjs).
async function finishPage(html) {
  html = await beasties.process(html);
  if (NOINDEX_SITE)
    html = html
      .replace(/\s*<meta name="robots"[^>]*>/gi, "")
      .replace("</title>", '</title>\n<meta name="robots" content="noindex, nofollow">');
  return deferAppAssets(preloadPriorityPicture(html));
}

async function writeRoute(filePath, html) {
  await fs.mkdir(path.dirname(filePath), { recursive: true });
  await fs.writeFile(filePath, html, "utf-8");
}

const beasties = new Beasties({
  path: dist,
  publicPath: "/",
  preload: "media",
  pruneSource: false,
  inlineFonts: false,
  preloadFonts: false,
  logLevel: "warn",
});
let resolveAssets = (html) => html;
let fallbackFaces = "";
let webFontFaces = "";
let fontPreloads = "";

// Vite 4 opens a WebSocket port even with hmr:false in middleware mode.
// Attach it to an unlistened server so prerendering never binds a network port.
const offlineHmrServer = createHttpServer();
const vite = await createServer({
  root,
  server: { middlewareMode: true, hmr: { server: offlineHmrServer } },
  appType: "custom",
  logLevel: "error",
});

try {
  const { renderApp } = await vite.ssrLoadModule("/src/ssr-entry.jsx");
  const template = await fs.readFile(path.join(dist, "index.html"), "utf-8");
  if (/<div id="root">\s*[^<\s]/.test(template)) {
    console.error(
      "[prerender] ERROR: dist/index.html is already prerendered (non-empty #root). Run `vite build` first to restore the clean template.",
    );
    process.exitCode = 1;
    throw new Error("Stale prerendered template detected");
  }

  resolveAssets = await assetResolver();
  // The Arial faces scaled to Satoshi's and Inter's metrics, so text set
  // before the web fonts arrive takes the same space as it will afterwards.
  const fontsCss = await fs.readFile(path.join(root, "src/styles/fonts.css"), "utf-8");
  fallbackFaces = (fontsCss.match(/@font-face\s*{[^}]*Fallback[^}]*}/g) || [])
    .map((rule) => rule.replace(/\s+/g, " ").replace(/\s*([{};:,])\s*/g, "$1"))
    .join("");
  if (!fallbackFaces.includes("Inter Fallback")) throw new Error("[prerender] fallback font faces not found");
  // The web font faces come from the built stylesheet (hashed URLs). Satoshi
  // and Inter's Latin file are preloaded; Latin Extended loads only if used.
  const builtCss = (await fs.readdir(path.join(dist, "assets"))).find((f) => /^index-[0-9a-f]{8}\.css$/.test(f));
  const css = await fs.readFile(path.join(dist, "assets", builtCss), "utf-8");
  webFontFaces = (css.match(/@font-face\{[^}]*\}/g) || [])
    .filter((rule) => /font-family:\s*"?(Satoshi|Inter Variable)"?;/.test(rule))
    .join("");
  const fontUrls = [...webFontFaces.matchAll(/url\(([^)]+\.woff2)\)/g)].map((m) => m[1].replace(/["']/g, ""));
  const preloaded = fontUrls.filter((url) => /\/(satoshi-(700|900)|inter-latin-wght)-[0-9a-f]{8}\.woff2$/.test(url));
  if (preloaded.length !== 3) throw new Error(`[prerender] expected 3 font preloads, found ${preloaded.length}`);
  fontPreloads = preloaded
    .map((url) => `<link rel="preload" href="${url}" as="font" type="font/woff2" crossorigin>`)
    .join("\n");

  const { TOPICS: blogTopics } = await vite.ssrLoadModule("/src/data/blogTopics.js");
  const { posts: blogPosts } = await vite.ssrLoadModule(
    "/src/data/blogPosts.js",
  );
  const blogRoutes = [
    "/blog",
    ...Object.keys(blogTopics).map((topic) => `/blog/topic/${topic}`),
    ...blogPosts.map((post) => `/blog/${post.slug}`),
  ];
  const routes = [...STATIC_ROUTES, ...blogRoutes];

  for (const route of routes) {
    const renderResult = renderApp({ path: route });
    const body = await collectStream(renderResult);
    const error = renderResult.getRenderError();
    if (error) {
      console.error(`[prerender] failed for ${route}:`, error.message);
      process.exitCode = 1;
      continue;
    }
    if (body.trim().length < 100) {
      console.warn(
        `[prerender] WARNING: ${route} rendered only ${body.trim().length} chars`,
      );
    }

    const helmet = renderResult.helmetData.context.helmet;
    const helmetTags = serializeHelmetTags(helmet);

    let html = template.replace(
      '<html lang="en">',
      `<html lang="en" data-route="${route}">`,
    );
    for (const pattern of HEAD_STRIP_PATTERNS) {
      html = html.replace(pattern, "\n");
    }
    html = html.replace(
      "</head>",
      `${helmetTags ? helmetTags + "\n" : ""}</head>`,
    );
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${resolveAssets(body)}</div>`,
    );
    html = await finishPage(html);

    const outPath =
      route === "/"
        ? path.join(dist, "index.html")
        : path.join(dist, route.replace(/^\//, ""), "index.html");
    await writeRoute(outPath, html);
    console.log(`[prerender] wrote ${route} (${body.trim().length} chars)`);
  }
  // Vercel serves 404.html, with a 404 status, for every path that has no
  // prerendered page. It renders the catch-all route and hydrates in place.
  const renderResult404 = renderApp({ path: "/__prerender-not-found__" });
  const notFoundBody = await collectStream(renderResult404);
  if (!renderResult404.getRenderError()) {
    const helmet = renderResult404.helmetData.context.helmet;
    const helmetTags = serializeHelmetTags(helmet);
    let html = template.replace(
      '<html lang="en">',
      '<html lang="en" data-route="*">',
    );
    for (const pattern of HEAD_STRIP_PATTERNS) {
      html = html.replace(pattern, "\n");
    }
    html = html.replace(
      "</head>",
      `${helmetTags ? helmetTags + "\n" : ""}</head>`,
    );
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${resolveAssets(notFoundBody)}</div>`,
    );
    html = await finishPage(html);
    await writeRoute(path.join(dist, "404.html"), html);
    console.log("[prerender] wrote 404.html");
  }
} finally {
  await vite.close();
}
