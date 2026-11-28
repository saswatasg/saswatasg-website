import {
  validateChat,
  consumeChatRate,
  respond,
} from "../server/portfolio-chat.js";
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST to chat." });
  }
  if (req.headers.origin) {
    try {
      if (new URL(req.headers.origin).host !== req.headers.host)
        return res
          .status(403)
          .json({ error: "Chat is available on this website." });
    } catch {
      return res.status(403).json({ error: "Invalid origin." });
    }
  }
  const input = validateChat(req.body);
  if (!input)
    return res
      .status(400)
      .json({ error: "Send a question of up to 1,200 characters." });
  const ip = String(
    req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown",
  )
    .split(",")[0]
    .trim();
  if (!consumeChatRate(ip)) {
    res.setHeader("Retry-After", "60");
    return res
      .status(429)
      .json({ error: "A little pause—please try again in a minute." });
  }
  const { status, body } = await respond(input, {
    apiKey: process.env.GROQ_API_KEY,
  });
  return res.status(status).json(body);
}
