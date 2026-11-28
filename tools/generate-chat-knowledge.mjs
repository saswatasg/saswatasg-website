// Builds server/portfolio-knowledge.json for the AI guide: the reviewed core
// profile, the reviewed fact sections and the site's public content, split
// into small chunks for retrieval. Run by `npm run build`.
import { promises as fs } from "node:fs";
import matter from "gray-matter";
import caseStudies from "../src/data/caseStudies.js";
import { openSourceProjects, allProjects } from "../src/data/projectsData.js";
import { upcoreStudies } from "../src/data/upcoreStudies.js";
import { credentials } from "../src/data/credentials.js";
import { academicProjects } from "../src/data/professionalProfile.js";
import {
  chunkText,
  clean,
  parseCore,
  parseFacts,
  slug,
} from "./knowledge-parse.mjs";

const siteEntries = [];
const add = (id, title, url, kind, text, keywords = "") => {
  const parts = chunkText(clean(text));
  parts.forEach((part, i) =>
    siteEntries.push({
      id: parts.length > 1 ? `${id}-${i + 1}` : id,
      title,
      url,
      kind,
      keywords,
      text: part,
    }),
  );
};

for (const p of caseStudies)
  add(
    `case-${p.slug}`,
    `${p.company}: ${p.title}`,
    `/case-studies/${p.slug}`,
    "case study",
    `${p.year}. ${p.description} Evidence: ${p.stats.map((s) => `${s.value} ${s.label}`).join("; ")}.`,
    p.tags.join(", "),
  );
for (const [key, p] of Object.entries(upcoreStudies))
  add(
    `upcore-study-${key}`,
    `Upcore Technologies: ${p.title}`,
    `/case-studies/${key === "qualification" ? "upcore-lead-scoring" : key === "inventory" ? "upcore-inventory-leveling" : "upcore-discovery"}`,
    "case study detail",
    `${p.intro} ${p.result} ${p.sections.map((s) => `${s.title}: ${s.body}`).join(" ")}`,
  );
for (const p of openSourceProjects)
  add(
    `build-${slug(p.name)}`,
    `Build: ${p.name}`,
    `/builds#${slug(p.name)}`,
    "build",
    `${p.name}: ${p.description} Status: ${p.status}. ${p.implementationNotes || ""} ${p.evidence ? p.evidence.metrics.map(([value, label]) => `${value} ${label}`).join("; ") : ""}`,
    p.tags.join(", "),
  );
for (const p of allProjects)
  add(
    `work-${slug(`${p.companyName} ${p.title}`)}`,
    `${p.companyName}: ${p.title}`,
    p.caseStudyLink || "/work",
    "product work",
    `${p.description} ${p.result || ""}`,
    (p.tags || []).join(", "),
  );
for (const p of credentials)
  add(
    `credential-${slug(p.title)}`,
    `Credential: ${p.title}`,
    "/about#credentials",
    "credential",
    `${p.title}. ${p.issuer}. ${p.kind}. Issued ${p.issued}.${p.expires ? ` Valid to ${p.expires}.` : ""}`,
  );
for (const p of academicProjects)
  add(
    `academic-${slug(p.title)}`,
    `MBA project: ${p.title}`,
    "/about",
    "academic",
    `${p.label}. ${p.metric}. ${p.description} ${p.output}`,
  );
for (const name of (await fs.readdir("content/blog")).filter((n) =>
  n.endsWith(".mdx"),
)) {
  const { data, content } = matter(
    await fs.readFile(`content/blog/${name}`, "utf8"),
  );
  const parts = chunkText(clean(`${data.description || ""} ${content}`)).slice(
    0,
    4,
  );
  parts.forEach((part, i) =>
    siteEntries.push({
      id: `article-${name.replace(/\.mdx$/, "")}-${i + 1}`,
      title: `Article: ${data.title}`,
      url: `/blog/${name.replace(/\.mdx$/, "")}`,
      kind: "article",
      keywords: (data.tags || []).join(", "),
      text: part,
    }),
  );
}

const core = parseCore(await fs.readFile("content/knowledge/core.md", "utf8"));
const facts = parseFacts(
  await fs.readFile("content/knowledge/facts.md", "utf8"),
);
const entries = [...facts, ...siteEntries];
const ids = new Set();
for (const entry of entries) {
  if (ids.has(entry.id)) throw new Error(`Duplicate knowledge id: ${entry.id}`);
  ids.add(entry.id);
}
await fs.writeFile(
  "server/portfolio-knowledge.json",
  JSON.stringify({ updated: "2026-11-27", core, entries }, null, 2) + "\n",
);
console.log(
  `[chat-knowledge] core profile + ${facts.length} reviewed facts + ${siteEntries.length} site chunks`,
);
