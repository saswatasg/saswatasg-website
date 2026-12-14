import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { valid } from "../public/research/beverage-study/schema.js";
const browser = await chromium.launch({ channel: "chrome" });
try {
  for (const [module, width, r] of [
    ["choice", 360, 0],
    ["choice", 390, 0],
    ["pricing", 360, 90],
    ["pricing", 390, 90],
    ["motivation", 1280, 55],
    ["motivation", 360, 55],
    ["nonbuyer", 360, 55],
    ["decline", 360, 55],
    ["outside", 390, 55],
    ["reset", 360, 55],
  ]) {
    const page = await browser.newPage({
      viewport: {
        width,
        height: width === 360 ? 640 : width === 390 ? 844 : 800,
      },
      reducedMotion: "reduce",
    });
    page.setDefaultTimeout(4000);
    const errors = [],
      posts = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.addInitScript(
      ({ r, module }) => {
        const random = crypto.getRandomValues.bind(crypto);
        crypto.getRandomValues = (b) => {
          if (b instanceof Uint32Array) {
            b[0] = r;
            return b;
          }
          return random(b);
        };
        if (module === "nonbuyer")
          Object.defineProperty(window, "localStorage", {
            get() {
              throw Error();
            },
          });
      },
      { r, module },
    );
    await page.route("**/*", async (route) => {
      const path = new URL(route.request().url()).pathname;
      if (path === "/api/research/beverage-study/submit") {
        const p = route.request().postDataJSON();
        posts.push(p);
        await new Promise((done) => setTimeout(done, 400));
        return posts.length === 1 || posts.length === 3
          ? route.abort()
          : route.fulfill({ json: { ok: true, id: p.id } });
      }
      assert(path.startsWith("/research/beverage-study/"));
      const f = path.endsWith("/") ? path + "index.html" : path;
      return route.fulfill({
        body: readFileSync("public" + f),
        contentType: f.endsWith("html")
          ? "text/html"
          : f.endsWith(".woff2")
            ? "font/woff2"
            : "text/javascript",
      });
    });
    await page.goto("https://saswatasg.com/research/beverage-study/");
    const l = (s) => page.locator(s),
      click = (s) => l(s).click(),
      btn = (n) => l("#options button").nth(n).click();
    const nextScreen = async (el) =>
      page.waitForFunction((node) => !node.isConnected, el);
    const overflow = [];
    const measure = async (name) => {
      const dy = await page.evaluate(
        () => document.documentElement.scrollHeight - innerHeight,
      );
      if (dy > 2) overflow.push([name, dy]);
    };
    await page.evaluate(() => document.fonts.ready);
    await measure("consent");
    const state = () => page.evaluate(() => JSON.parse(localStorage.fn32live));
    page.on("dialog", (d) => d.accept());
    if (["pricing", "motivation"].includes(module) && width !== 360)
      await page.screenshot({
        path: "../intro-" + module + ".png",
        fullPage: true,
      });
    if (module === "decline") await click("#decline");
    else {
      await l("#agree").focus();
      await page.keyboard.press("Enter");
      if (module === "reset") await click("#reset");
      else if (module === "outside") await btn(8);
      else {
        if (module !== "nonbuyer") {
          const before = await state();
          assert.equal(before.session.module, module);
          assert(!(await l("#next").isVisible()));
          const region = await l("#options").elementHandle();
          await l("#options button").nth(1).dblclick({ delay: 25 });
          await nextScreen(region);
          assert((await l("h1").innerText()).includes("age group"));
          await click("#back");
          assert.equal(await l(".on").innerText(), "Delhi NCR");
          await page.reload();
          await click("#resume");
          assert.deepEqual((await state()).session, {
            ...before.session,
            answers: { ...before.session.answers, region: "Delhi NCR" },
          });
        }
        let n = 1;
        while (!(await l("#text").count())) {
          n++;
          assert(n < 19);
          const current = await l("#options").elementHandle();
          const manual = (await l("#count, .matrix, .ratings").count()) > 0;
          assert.equal(await l("#next").isVisible(), manual);
          await measure(n);
          if (module === "choice" && [2, 5, 9, 10, 15].includes(n))
            await page.screenshot({
              path: "../q" + n + "-" + width + ".png",
              fullPage: true,
            });
          const title = await l("h1").innerText();
          assert(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
          if (title.includes("last packaged")) {
            const text = await l("#options").innerText();
            for (const b of [
              "Diet Coke",
              "Diet Pepsi",
              "Coke Zero",
              "Pepsi Zero Sugar",
              "Red Bull",
              "Sprite",
              "7UP",
            ])
              assert(text.includes(b));
            await btn(module === "nonbuyer" ? 8 : 0);
          } else if (await l("#count").count()) {
            assert(await l("#next").isDisabled());
            const cap = Number((await l("#count").innerText()).split(" ")[2]);
            for (let j = 0; j <= cap; j++) await btn(j);
            assert.equal(await l(".on").count(), cap);
            await btn(-1);
            assert.equal(await l(".on").count(), 1);
            await btn(0);
            assert.equal(await l(".on").count(), 1);
          } else if (await l(".ratings").count()) {
            assert(await l("#next").isDisabled());
            for (let k = 0; k < 4; k++) await btn(5 * k + k);
            assert(await l("#next").isDisabled());
            await btn(1);
            assert.equal(await l(".score.on").count(), 4);
            await btn(24);
            assert.equal(await l(".score.on").count(), 5);
            if (width === 390)
              await page.screenshot({
                path: "../priorities.png",
                fullPage: true,
              });
          } else if (await l(".matrix").count()) {
            await btn(0);
            await btn(1);
            assert(await l("#next").isDisabled());
            await btn(2);
          } else {
            if ((await l(".cards").count()) && n === 10)
              await page.screenshot({ path: "../choice.png", fullPage: true });
            await btn(0);
          }
          if (manual) await click("#next");
          await nextScreen(current);
        }
        await measure("unmet");
        assert.equal(
          n + 1,
          { choice: 17, pricing: 15, motivation: 18, nonbuyer: 16 }[module],
        );
        if (module === "pricing") await l("textarea").fill("Test only");
        await l("#next").evaluate((b) => {
          b.click();
          b.click();
        });
        await l("#retry").waitFor();
        assert.equal(posts.length, 1);
        assert(valid(posts[0]));
        if (module === "nonbuyer")
          assert.equal(posts[0].answers.lastprice, "NA");
        await click("#retry");
        await page
          .getByText("Thank you for helping me get this right.")
          .waitFor();
        assert.deepEqual(posts[0], posts[1]);
        if (width === 390)
          await page.screenshot({ path: "../thanks.png", fullPage: true });
        if (module === "pricing") {
          await click("#interested");
          await l("#email").fill("qa-only@example.com");
          await click("#join");
          assert.equal(posts.length, 2);
          await click("#sampling");
          await click("#join");
          await page.getByText("Retry signup").waitFor();
          await click("#join");
          await page.getByText(/You’re on the list/).waitFor();
          assert.deepEqual(posts[2], posts[3]);
          assert(
            posts[2].id !== posts[0].id &&
              posts[2].sampling &&
              !posts[2].updates,
          );
          assert(!JSON.stringify(await state()).includes("qa-only"));
        } else {
          await click("#declineContact");
          assert.equal(posts.length, 2);
        }
        if (module !== "nonbuyer") {
          await page.reload();
          await page
            .getByText("Thank you for helping me get this right.")
            .waitFor();
        }
      }
    }
    if (["reset", "decline", "outside"].includes(module)) {
      assert.equal(posts.length, 0);
      assert.equal(await stateSafe(), null);
    }
    async function stateSafe() {
      return page.evaluate(() => localStorage.getItem("fn32live"));
    }
    assert.deepEqual(errors, []);
    console.log(module, width, "pass", overflow);
    await page.close();
  }
} finally {
  await browser.close();
}
