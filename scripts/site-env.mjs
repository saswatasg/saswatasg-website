// Builds of the dev site must never be indexed. Vercel exposes the source
// repository to the build, so a build from saswatasg-website-dev (or any
// build with SITE_NOINDEX=1) marks every page noindex. vercel.json also sends
// an X-Robots-Tag: noindex header on every *.vercel.app address.
export const NOINDEX_SITE =
  /-dev$/i.test(process.env.VERCEL_GIT_REPO_SLUG || "") ||
  process.env.SITE_NOINDEX === "1";
