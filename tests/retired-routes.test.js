import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const retired = {
  "/workbench": "/",
  "/adda": "/about",
  "/adda/:path*": "/about",
  "/writing": "/about",
  "/cinema": "/about",
  "/photography": "/about",
  "/photography/:path*": "/about",
};

describe("retired two-sided site URLs", () => {
  it("redirect permanently to the single portfolio", () => {
    const { redirects } = JSON.parse(read("vercel.json"));
    for (const [source, destination] of Object.entries(retired))
      expect(redirects).toContainEqual({ source, destination, permanent: true });
  });
  it("are no longer prerendered, listed in the sitemap or linked from routes", () => {
    const pattern = /["'/](workbench|adda|writing|cinema|photography)["'/]/;
    for (const file of ["scripts/prerender.mjs", "scripts/verify-prerender.mjs"])
      expect(read(file)).not.toMatch(pattern);
    expect(read("public/sitemap.xml")).not.toMatch(
      /saswatasg\.com\/(workbench|adda|writing|cinema|photography)/,
    );
    expect(read("public/sitemap.xml")).toContain("<loc>https://saswatasg.com/</loc>");
  });
});
