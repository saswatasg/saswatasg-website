// Local doubles exercise both protocol ends. They cannot prove Google's concurrency behavior.
import vm from "node:vm";
import { readFileSync } from "node:fs";
import { randomBytes, createHmac } from "node:crypto";
import assert from "node:assert/strict";
import { Readable } from "node:stream";
import submit from "../api/research/beverage-study/submit.js";
import { assign, questions } from "../public/research/beverage-study/schema.js";
const headers =
  "response_id,received_at_utc,version,module,status,source,duration_seconds,payload_json".split(
    ",",
  );
const rows = [[...headers]],
  nonces = new Map();
const props = {
  SURVEY_SECRET: randomBytes(48).toString("hex"),
  getProperty(k) {
    return this[k];
  },
  setProperty(k, v) {
    this[k] = v;
  },
};
let locked = false;
const sheet = {
  getLastRow: () => rows.length,
  getRange: (i, j) => ({
    getValues: () => [rows[i - 1]],
    getValue: () => rows[i - 1][j - 1],
    createTextFinder: (id) => ({
      matchEntireCell: () => ({
        findNext() {
          const k = rows.findIndex((x) => x[0] === id);
          return k < 0 ? null : { getRow: () => k + 1 };
        },
      }),
    }),
  }),
  appendRow(row) {
    assert(locked);
    rows.push(row);
  },
};
const ctx = vm.createContext({
  LockService: {
    getScriptLock: () => ({
      waitLock() {
        assert(!locked);
        locked = true;
      },
      hasLock: () => locked,
      releaseLock() {
        locked = false;
      },
    }),
  },
  CacheService: {
    getScriptCache: () => ({
      get: (k) => nonces.get(k),
      put: (k, v) => nonces.set(k, v),
    }),
  },
  PropertiesService: { getScriptProperties: () => props },
  SpreadsheetApp: {
    openById: () => ({
      getSheetByName: (name) => {
        assert.equal(name, "test_responses");
        return sheet;
      },
    }),
    flush() {
      assert(locked);
    },
  },
  Utilities: {
    Charset: { UTF_8: "utf8" },
    base64Encode: (b) => b.toString("base64"),
    computeHmacSha256Signature: (s, k) =>
      createHmac("sha256", k).update(s).digest(),
  },
  ContentService: {
    MimeType: { JSON: 1 },
    createTextOutput: (s) => ({ setMimeType: () => JSON.parse(s) }),
  },
});
vm.runInContext(readFileSync("fieldnotes/Code.gs", "utf8"), ctx);
Object.assign(process.env, {
  SURVEY_SECRET: props.SURVEY_SECRET,
  SHEETS_WEBHOOK: "https://script.google.com/macros/s/double/exec",
  VERCEL_ENV: "preview",
  VERCEL_URL: "qa.invalid",
});
let lost = true;
global.fetch = async (_, o) => {
  const invoke = (contents) => ctx.doPost({ postData: { contents } });
  assert.equal(
    invoke(JSON.stringify({ ...JSON.parse(o.body), mac: "invalid" })).ok,
    false,
  );
  const r = invoke(o.body);
  assert.equal(invoke(o.body).ok, false);
  if (lost) {
    lost = false;
    throw Error("lost confirmation");
  }
  return Response.json(r);
};
async function send(p) {
  const req = Object.assign(Readable.from([JSON.stringify(p)]), {
    headers: {
      host: "qa.invalid",
      origin: "https://qa.invalid",
      "content-type": "application/json",
    },
    method: "POST",
  });
  return submit(req, {
    setHeader() {},
    status(n) {
      return { json: () => n };
    },
  });
}
const seen = new Set();
while (seen.size < 3) {
  const p = assign("fieldnotesQA");
  if (seen.has(p.module)) continue;
  seen.add(p.module);
  for (const x of questions(p))
    p.answers[x.id] =
      x.type === "text"
        ? "QA only"
        : x.type === "priority"
          ? Object.fromEntries(x.opts.map((o, j) => [o, j + 1]))
          : x.type === "maxdiff"
            ? { best: x.opts[0], worst: x.opts[1] }
            : x.type === "multi"
              ? [x.opts[0]]
              : x.type === "cbc"
                ? 3
                : x.opts[0];
  p.completed = Date.now();
  p.status = "complete";
  if (lost) assert.equal(await send(p), 503);
  assert.deepEqual(await Promise.all([send(p), send(p)]), [200, 200]);
  assert.equal(
    await send({ ...p, answers: { ...p.answers, unmet: "Changed" } }),
    409,
  );
  assert.equal(rows.length, seen.size + 1);
  assert.deepEqual(JSON.parse(rows.at(-1)[7]), {
    ...p,
    environment: "preview",
    test_flag: true,
  });
}
console.log(
  "Local signed write, lost acknowledgement, replay, duplicate and conflict checks passed",
);
