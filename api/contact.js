import {
  validateLetter,
  consumeLetterRate,
  composeEmail,
  sendLetter,
} from "../server/contact-letter.js";

// POST /api/contact: email a contact-page letter to Saswata.
// Needs RESEND_API_KEY and CONTACT_TO (the inbox that receives letters) in
// the Vercel project's environment variables. Optional: CONTACT_FROM, a
// sender on a domain verified in Resend.
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST to send a letter." });
  }
  if (req.headers.origin) {
    try {
      if (new URL(req.headers.origin).host !== req.headers.host)
        return res.status(403).json({ error: "Letters are sent from this website." });
    } catch {
      return res.status(403).json({ error: "Invalid origin." });
    }
  }
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO;
  // The page falls back to its secondary route when this one is not set up.
  if (!apiKey || !to) return res.status(503).json({ error: "not_configured" });

  if (JSON.stringify(req.body || {}).length > 8000)
    return res.status(413).json({ error: "That letter is too long." });
  const result = validateLetter(req.body);
  if (result.spam) return res.status(200).json({ success: true });
  if (result.error) return res.status(400).json({ error: result.error });

  const ip = String(req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown")
    .split(",")[0]
    .trim();
  if (!consumeLetterRate(ip)) {
    res.setHeader("Retry-After", "60");
    return res.status(429).json({ error: "A little pause—please try again in a minute." });
  }

  try {
    await sendLetter(
      composeEmail(result.letter, {
        to,
        from: process.env.CONTACT_FROM || undefined,
        page: typeof req.body.page === "string" ? req.body.page.slice(0, 200) : "",
      }),
      { apiKey },
    );
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("contact letter:", error.message);
    return res.status(502).json({ error: "The email service did not accept the letter." });
  }
}
