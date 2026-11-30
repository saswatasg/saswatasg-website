// Letters from the contact page, emailed through Resend.
// api/contact.js is the thin HTTP wrapper; everything here is testable.
// The recipient is never in the code: it comes from CONTACT_TO.

export const LIMITS = { name: 100, email: 100, phone: 30, message: 2000 };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Resend's shared sender works without a verified domain, but then only
// delivers to the address that owns the Resend account.
export const DEFAULT_FROM = "Portfolio letters <onboarding@resend.dev>";

const text = (value) => (typeof value === "string" ? value.trim() : "");

// Returns { letter } for a valid body, { spam: true } for a filled honeypot,
// or { error } with a reader-facing reason.
export function validateLetter(body) {
  if (!body || typeof body !== "object") return { error: "Send the letter as JSON." };
  // Bots fill every field; people never see this one.
  if (text(body.website)) return { spam: true };
  const letter = {
    name: text(body.name),
    email: text(body.email),
    phone: text(body.phone),
    message: text(body.message),
  };
  if (!letter.name || letter.name.length > LIMITS.name) return { error: "Add your name (up to 100 characters)." };
  if (!EMAIL.test(letter.email) || letter.email.length > LIMITS.email) return { error: "Add an email I can reply to." };
  if (letter.phone.length > LIMITS.phone) return { error: "That phone number is too long." };
  if (letter.message.length < 10 || letter.message.length > LIMITS.message)
    return { error: "Write between 10 and 2,000 characters." };
  return { letter };
}

// A few letters a minute per visitor is plenty; the rest is abuse. Memory is
// per server instance, which is enough to blunt a burst.
const windows = new Map();
export function consumeLetterRate(ip, now = Date.now(), limit = 3, windowMs = 60_000) {
  const entry = windows.get(ip);
  if (!entry || now > entry.reset) {
    if (windows.size > 5000) windows.clear();
    windows.set(ip, { count: 1, reset: now + windowMs });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function composeEmail(letter, { to, from = DEFAULT_FROM, page = "" }) {
  const rows = [
    ["From", `${letter.name} <${letter.email}>`],
    letter.phone ? ["Phone", letter.phone] : null,
    page ? ["Sent from", page] : null,
  ].filter(Boolean);
  const plain = `${letter.message}\n\n---\n${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n`;
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#0a0a0a">
<p style="white-space:pre-wrap;margin:0 0 20px">${escapeHtml(letter.message)}</p>
<table style="border-top:1px solid #ddd;padding-top:12px;font-size:13px;color:#444">${rows
    .map(([k, v]) => `<tr><td style="padding:2px 12px 2px 0"><b>${k}</b></td><td>${escapeHtml(v)}</td></tr>`)
    .join("")}</table>
<p style="font-size:12px;color:#777">Reply to this email to answer ${escapeHtml(letter.name)} directly.</p></div>`;
  return {
    from,
    to: [to],
    reply_to: letter.email,
    subject: `New letter from ${letter.name.slice(0, 60)}`,
    text: plain,
    html,
  };
}

// Resolves when Resend accepted the email; throws otherwise.
export async function sendLetter(email, { apiKey, fetcher = fetch, timeoutMs = 10_000 }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify(email),
      signal: controller.signal,
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(`Resend refused the email (${response.status}) ${detail.slice(0, 200)}`);
    }
  } finally {
    clearTimeout(timer);
  }
}
