import { createHmac, randomUUID } from "node:crypto";
import { valid } from "../../../public/research/beverage-study/schema.js";
export const config = { api: { bodyParser: false } };
const budget = new Map();
function stable(x) {
  if (Array.isArray(x)) return x.map(stable);
  if (x && typeof x === "object")
    return Object.fromEntries(
      Object.keys(x)
        .sort()
        .map((k) => [k, stable(x[k])]),
    );
  return x;
}
function validSignup(p) {
  return (
    Object.keys(p).sort().join() ===
      "consent,consentVersion,email,id,kind,name,sampling,test,updates" &&
    p.consentVersion === "contact-1" &&
    p.consent === true &&
    typeof p.id === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
      p.id,
    ) &&
    typeof p.sampling === "boolean" &&
    typeof p.updates === "boolean" &&
    (p.sampling || p.updates) &&
    typeof p.test === "boolean" &&
    typeof p.name === "string" &&
    p.name === p.name.trim() &&
    p.name.length <= 60 &&
    (!p.name || /^\p{L}[\p{L}\p{M} .’'-]*$/u.test(p.name)) &&
    typeof p.email === "string" &&
    p.email.length <= 254 &&
    !p.email.includes("..") &&
    /^[a-z0-9_][a-z0-9._+'-]{0,63}@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)*\.[a-z]{2,63}$/i.test(
      p.email,
    )
  );
}
export default async function submit(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const send = (n, data = { ok: false }) => res.status(n).json(data);
  if (req.method !== "POST") return send(405);
  const {
    SURVEY_SECRET: key,
    SHEETS_WEBHOOK: url,
    VERCEL_ENV: env,
    VERCEL_URL: host,
  } = process.env;
  const production = env === "production";
  const origin = production ? "https://saswatasg.com" : "https://" + host;
  if (
    !host ||
    req.headers.origin !== origin ||
    req.headers.host !== new URL(origin).host
  )
    return send(403);
  if (
    !/^application\/json(?:;\s*charset=utf-8)?$/i.test(
      req.headers["content-type"] || "",
    )
  )
    return send(415);
  if (+req.headers["content-length"] > 8192) return send(413);
  let p;
  try {
    const chunks = [];
    let n = 0;
    for await (const chunk of req) {
      n += Buffer.byteLength(chunk);
      if (n > 8192) return send(413);
      chunks.push(Buffer.from(chunk));
    }
    p = JSON.parse(Buffer.concat(chunks).toString());
    if (p?.kind === "signup" ? !validSignup(p) : !valid(p)) return send(422);
  } catch {
    return send(400);
  }
  if (
    !key ||
    key.length < 40 ||
    !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)
  )
    return send(503);
  const test =
    !production || (p.kind === "signup" ? p.test : p.source === "fieldnotesQA");
  const minute = Math.floor(Date.now() / 60000);
  if (!budget.has(minute)) {
    budget.clear();
    budget.set(minute, 0);
  }
  if (budget.get(minute) >= 40) return send(429);
  budget.set(minute, budget.get(minute) + 1);
  const payload = JSON.stringify(stable(p));
  const data = JSON.stringify({
    payload,
    at: Date.now(),
    nonce: randomUUID(),
    env,
    test,
  });
  const mac = createHmac("sha256", key).update(data).digest("base64");
  try {
    const signal = AbortSignal.timeout(16000);
    let r = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      redirect: "manual",
      body: JSON.stringify({ data, mac }),
      signal,
    });
    if ([302, 303].includes(r.status)) {
      const target = new URL(r.headers.get("location"));
      if (target.origin !== "https://script.googleusercontent.com")
        return send(502);
      r = await fetch(target, { signal, redirect: "error" });
    }
    if (!r.ok) return send(502);
    const reply = await r.json();
    if (reply?.ok === false && reply.code === 409) return send(409);
    if (reply?.ok === false && reply.code === 429) return send(429);
    if (
      reply?.ok !== true ||
      reply.id !== p.id ||
      reply.nonce !== JSON.parse(data).nonce
    )
      return send(502);
    return send(200, { ok: true, id: p.id });
  } catch {
    return send(503);
  }
}
