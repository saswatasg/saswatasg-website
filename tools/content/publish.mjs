// Ships one article from the content engine's clone of the live repo.
//
//   node tools/content/publish.mjs <slug> [--new] [--dry-run]
//
// 1. Refuses unless the only changed files are content and generated output.
// 2. Runs the gate (check-post) and the full production build.
// 3. Commits on a branch, pushes, opens a pull request on the live repo and
//    waits for Vercel's preview build to pass.
// 4. With autoPublish on, merges it (saswatasg.com deploys from main), waits
//    for production, pings IndexNow for the changed URLs and fast-forwards
//    the dev repo. With autoPublish off, it stops at the open pull request.
import { execFileSync } from 'node:child_process';
import { readFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';
import matter from 'gray-matter';

const root = process.cwd();
const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--'));
const isNew = args.includes('--new');
const dryRun = args.includes('--dry-run');
if (!slug) {
  console.error('usage: node tools/content/publish.mjs <slug> [--new] [--dry-run]');
  process.exit(2);
}
const engine = JSON.parse(readFileSync(resolve(root, 'content/seo/engine.json'), 'utf8'));
const { data: fm } = matter(readFileSync(resolve(root, `content/blog/${slug}.mdx`), 'utf8'));

const run = (cmd, argv, opts = {}) =>
  execFileSync(cmd, argv, { cwd: root, encoding: 'utf8', stdio: opts.inherit ? 'inherit' : 'pipe', ...opts });
const log = (msg) => {
  console.log(`[publish] ${msg}`);
  mkdirSync(resolve(root, '.content-engine'), { recursive: true });
  appendFileSync(resolve(root, '.content-engine/publish.log'), `${new Date().toISOString()} ${slug}: ${msg}\n`);
};
const fail = (msg) => {
  log(`STOPPED: ${msg}`);
  process.exit(1);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- 1. only content may change ----------
const ALLOWED = [
  /^content\//,
  /^public\/blog-assets\//,
  /^public\/(feed\.xml|sitemap\.xml|llms\.txt|llms-full\.txt)$/,
  /^src\/data\/(postIndex|postStats)\.json$/,
  /^server\/portfolio-knowledge\.json$/,
];
const branchNow = run('git', ['rev-parse', '--abbrev-ref', 'HEAD']).trim();
if (branchNow !== 'main') fail(`expected to start on main, found ${branchNow}`);

// ---------- 2. gate and build ----------
try {
  run('node', ['tools/content/check-post.mjs', slug, ...(isNew ? ['--new'] : [])], { inherit: true });
} catch {
  fail('check-post failed');
}
try {
  run('npm', ['run', 'build'], { inherit: true });
} catch {
  fail('production build failed');
}

const changed = run('git', ['status', '--porcelain', '--untracked-files=all'])
  .split('\n')
  .filter(Boolean)
  .map((l) => l.slice(3).replace(/^"|"$/g, ''));
const outside = changed.filter((p) => !ALLOWED.some((re) => re.test(p)));
if (outside.length) fail(`changes outside content paths: ${outside.join(', ')}`);
if (!changed.some((p) => p === `content/blog/${slug}.mdx`)) fail(`content/blog/${slug}.mdx has no changes`);
log(`gate and build passed; ${changed.length} files to commit`);
if (dryRun) {
  log('dry run: nothing committed');
  process.exit(0);
}

// ---------- 3. branch, pull request, preview ----------
const branch = `content/${slug}-${new Date().toLocaleDateString('en-CA')}`;
run('git', ['checkout', '-b', branch]);
run('git', ['add', '--', ...changed]);
const verb = isNew ? 'Publish' : 'Refresh';
run('git', [
  'commit',
  '-m',
  `${verb}: ${fm.title}\n\nTarget keyword: ${fm.targetKeyword}\nPassed tools/content/check-post.mjs and the production build.\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`,
]);
const sha = run('git', ['rev-parse', 'HEAD']).trim();
run('git', ['push', '-u', engine.liveRemote, branch]);
const prUrl = run('gh', [
  'pr', 'create', '--repo', engine.liveRepo, '--base', 'main', '--head', branch,
  '--title', `${verb}: ${fm.title}`,
  '--body', `${fm.description}\n\n- Target keyword: \`${fm.targetKeyword}\`\n- URL after merge: ${engine.site}/blog/${slug}\n- Gate: tools/content/check-post.mjs passed; production build passed.\n\nOpened by the content engine (content/seo/RUNBOOK.md).\n\n🤖 Generated with [Claude Code](https://claude.com/claude-code)`,
]).trim();
log(`opened ${prUrl}`);

async function waitForVercel(commit, label) {
  for (let i = 0; i < 60; i += 1) {
    const out = run('gh', ['api', `repos/${engine.liveRepo}/commits/${commit}/status`, '--jq', '.statuses[] | select(.context=="Vercel") | .state']).trim();
    const state = out.split('\n')[0];
    if (state === 'success') return;
    if (state === 'failure' || state === 'error') fail(`${label} deployment ${state} for ${commit}`);
    await sleep(20000);
  }
  fail(`${label} deployment did not finish in 20 minutes`);
}
await waitForVercel(sha, 'preview');
log('preview deployment passed');

if (!engine.autoPublish) {
  log('autoPublish is off: left the pull request open for review');
  run('git', ['checkout', 'main']);
  process.exit(0);
}

// ---------- 4. merge, production, IndexNow, dev sync ----------
run('gh', ['pr', 'merge', prUrl, '--squash', '--delete-branch']);
// The squash commit holds everything the branch carried, including research
// notes committed locally on earlier days, so main can match the remote.
run('git', ['checkout', 'main']);
run('git', ['fetch', engine.liveRemote, 'main']);
run('git', ['reset', '--hard', `${engine.liveRemote}/main`]);
// `gh pr merge --delete-branch` usually removes the local branch already.
try {
  run('git', ['branch', '-D', branch]);
} catch {
  // Already gone: nothing to clean up.
}
const mergeSha = run('git', ['rev-parse', 'HEAD']).trim();
await waitForVercel(mergeSha, 'production');
log(`live at ${engine.site}/blog/${slug}`);

const topic = { agents: 'ai-agents', growth: 'growth', pm: 'product-management' }[fm.pillar];
try {
  run('node', ['tools/ping-indexnow.mjs', '--urls',
    `${engine.site}/blog/${slug}`, `${engine.site}/blog`, `${engine.site}/blog/topic/${topic}`], { inherit: true });
} catch {
  log('IndexNow ping failed (not fatal)');
}
try {
  run('git', ['push', engine.devRemote, 'main']);
  log('dev repo fast-forwarded');
} catch {
  log('dev repo not fast-forwarded (it has its own commits); sync it by hand');
}
