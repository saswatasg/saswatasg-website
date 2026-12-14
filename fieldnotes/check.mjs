import {
  assign,
  valid,
  questions,
} from "../public/research/beverage-study/schema.js";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import submit from "../api/research/beverage-study/submit.js";
import { writeFileSync } from "node:fs";
export function complete(s) {
  s.status = "complete";
  s.completed = Date.now();
  for (const x of questions(s))
    s.answers[x.id] =
      x.type === "cbc"
        ? x.profiles[0].alt
        : x.type === "multi"
          ? [x.opts[0]]
          : x.type === "priority"
            ? Object.fromEntries(x.opts.map((o, j) => [o, j + 1]))
            : x.type === "maxdiff"
              ? { best: x.opts[0], worst: x.opts[1] }
              : x.type === "text"
                ? ""
                : x.opts[0];
  return s;
}
const examples = {},
  counts = { choice: 0, motivation: 0, pricing: 0 },
  blocks = new Set();
for (let i = 0; i < 20000; i++) {
  const s = complete(assign("fieldnotesQA"));
  counts[s.module]++;
  examples[s.module] = s;
  if (s.module === "choice") blocks.add(s.block * 2 + s.half);
  assert(valid(s));
}
const legacy = complete({ ...examples.choice, version: "v3.2", answers: {} });
assert(valid(legacy));
console.log(counts, blocks.size);
assert.equal(blocks.size, 72);
for (const s of Object.values(examples))
  assert(Math.abs(counts[s.module] / 20000 - s.probability) < 0.02);
const { choice: c, motivation: m, pricing: p } = examples;
process.env.VERCEL_ENV = "preview";
process.env.VERCEL_URL = "preview.invalid";
delete process.env.SURVEY_SECRET;
async function post(x, headers = {}, method = "POST") {
  const req = Readable.from([typeof x === "string" ? x : JSON.stringify(x)]);
  Object.assign(req, {
    method,
    headers: {
      origin: "https://preview.invalid",
      host: "preview.invalid",
      "content-type": "application/json",
      ...headers,
    },
  });
  const res = {
    setHeader() {},
    status(n) {
      this.n = n;
      return this;
    },
    json() {
      return this.n;
    },
  };
  return submit(req, res);
}
const signup = {
  kind: "signup",
  id: crypto.randomUUID(),
  test: true,
  consentVersion: "contact-1",
  consent: true,
  email: "fieldnotes@example.com",
  name: "",
  updates: true,
  sampling: false,
};
assert.equal(await post(signup), 503);
for (const bad of [
  { consent: false },
  { updates: false },
  { name: "=1" },
  { email: "-invalid@example.com" },
  { surveyId: c.id },
  { email: "bad@" },
  { sampling: "false" },
])
  assert.equal(await post({ ...signup, ...bad }), 422);
assert.equal(await post(c), 503);
assert.equal(await post("{"), 400);
assert.equal(await post(" ".repeat(9000)), 413);
assert.equal(await post(c, { origin: "https://wrong.invalid" }), 403);
assert.equal(await post(c, {}, "GET"), 405);
assert.equal(await post(c, { "content-type": "text/plain" }), 415);
for (const x of [
  { ...c, block: 36 },
  { ...c, positions: Array(5).fill([1, 1, 2]) },
  { ...c, version: "v3.1" },
  { ...c, source: "=a" },
  { ...c, email: "x" },
  { ...c, started: 0 },
  { ...m, factorOrder: Array(8).fill(0) },
  { ...p, price: 999 },
  { ...p, shelfOrder: [0, 0] },
  ...[
    { age: 1 },
    { region: "Outside India" },
    { consent: false },
    { priority0: {} },
    {
      priority0: {
        ...c.answers.priority0,
        [Object.keys(c.answers.priority0)[0]]: 6,
      },
    },
    {
      priority1: {
        ...c.answers.priority1,
        [Object.keys(c.answers.priority1)[1]]: 0,
      },
    },
    { priority1: { ...c.answers.priority1, extra: 3 } },
    { md0: { best: "Taste", worst: "Taste" } },
    { md1: { best: "invalid", worst: "Taste" } },
    { cbc2: 4 },
    { unmet: " =1" },
    { unmet: "a".repeat(281) },
    { why: ["Taste / flavour", "Not applicable"] },
    { milk: "No" },
    { phone: 1 },
  ].map((y) => ({ ...c, answers: { ...c.answers, ...y } })),
])
  assert.equal(await post(x), 422);
process.env.SURVEY_SECRET = crypto.randomUUID() + crypto.randomUUID();
process.env.SHEETS_WEBHOOK = "https://script.google.com/macros/s/test/exec";
global.fetch = async () => Response.json({ ok: false });
assert.equal(await post(c), 502);
global.fetch = async () => {
  throw Error();
};
assert.equal(await post(c), 503);
global.fetch = async (_, o) => {
  let { nonce, payload } = JSON.parse(JSON.parse(o.body).data);
  return Response.json({ ok: true, id: JSON.parse(payload).id, nonce });
};
for (let i = 0; i < 38; i++) assert.equal(await post(c), 200);
assert.equal(await post(c), 429);
console.log("API checks passed");
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(examples));
