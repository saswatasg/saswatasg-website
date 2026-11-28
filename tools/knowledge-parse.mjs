// Parsing helpers for the AI guide's knowledge files. Shared by the
// generator and the tests, so importing them has no side effects.
export const MAX_CHUNK = 700;
export const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const clean = (s = "") =>
  s
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/^import .*$/gm, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/^#+\s*/gm, "")
    .replace(/[*_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

// Split long text at sentence boundaries so each chunk stays retrievable.
export function chunkText(text, max = MAX_CHUNK) {
  const sentences = text.match(/[^.!?]+(?:[.!?]+|$)/g) || [text];
  const chunks = [];
  let current = "";
  for (const sentence of sentences.map((s) => s.trim()).filter(Boolean)) {
    if (current && current.length + sentence.length + 1 > max) {
      chunks.push(current);
      current = "";
    }
    current = current ? `${current} ${sentence}` : sentence;
  }
  if (current) chunks.push(current);
  return chunks;
}

export function parseFacts(markdown) {
  return markdown
    .split(/^## /m)
    .slice(1)
    .map((section) => {
      const [heading, ...rest] = section.split("\n");
      const body = rest.join("\n");
      const meta = body.match(/<!--([\s\S]*?)-->/);
      if (!meta) throw new Error(`facts.md: "${heading}" has no metadata comment`);
      const fields = Object.fromEntries(
        meta[1].split("|").map((part) => {
          const at = part.indexOf(":");
          return [part.slice(0, at).trim(), part.slice(at + 1).trim()];
        }),
      );
      if (!fields.id || !fields.url)
        throw new Error(`facts.md: "${heading}" needs an id and a url`);
      return {
        id: fields.id,
        title: heading.trim(),
        url: fields.url,
        kind: "profile",
        keywords: fields.keywords || "",
        text: clean(body),
      };
    });
}

export function parseCore(markdown) {
  return clean(markdown.replace(/^# .*$/m, ""));
}
