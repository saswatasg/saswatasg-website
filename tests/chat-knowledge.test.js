import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseFacts, parseCore } from "../tools/knowledge-parse.mjs";
import { buildIndex, search } from "../server/retrieval.js";

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const facts = parseFacts(read("content/knowledge/facts.md"));
const core = parseCore(read("content/knowledge/core.md"));
const knowledge = JSON.parse(read("server/portfolio-knowledge.json"));
const index = buildIndex(knowledge.entries);
const routes = read("scripts/prerender.mjs");

describe("reviewed knowledge files", () => {
  it("are well formed, unique and linked to real pages", () => {
    const ids = facts.map((f) => f.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const fact of facts) {
      expect(fact.text.length).toBeGreaterThan(80);
      expect(fact.text.length).toBeLessThan(1000);
      expect(routes).toContain(`"${fact.url.split("#")[0]}"`);
    }
  });
  it("keep the always-sent profile compact", () => {
    expect(core.length).toBeLessThan(2600);
  });
  it("are what the guide actually serves (regenerate after editing)", () => {
    expect(knowledge.core).toBe(core);
    for (const fact of facts)
      expect(knowledge.entries.find((e) => e.id === fact.id)?.text).toBe(
        fact.text,
      );
  });
  it("contain no unpublished personal or commercial details", () => {
    const everything = [
      core.replace(/Not published[\s\S]*$/, ""),
      ...knowledge.entries.map((e) => e.text),
    ].join("\n");
    expect(everything).not.toMatch(
      /\b(salary|ctc|lpa|compensation|notice period|relocat\w*|home address|married|religion|caste|date of birth)\b/i,
    );
    const emails = new Set(everything.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g));
    expect([...emails]).toEqual(["saswatasg@gmail.com"]);
    const phones = everything.match(/\+91[\s-]?\d{5}[\s-]?\d{5}/g) || [];
    expect(new Set(phones.map((p) => p.replace(/\D/g, "")))).toEqual(
      new Set(["919836312162"]),
    );
  });
});

describe("retrieval", () => {
  const cases = [
    ["Where did he study?", "education"],
    ["What is his CAT percentile?", "education"],
    ["How did he reduce checkout abandonment?", "sierra-checkout"],
    ["Tell me about DhanPlan", "dhanplan"],
    ["How many users does Meldstead have?", "meldstead"],
    ["What certifications does he have?", "certifications"],
    ["What AI tools does he use?", "skills-ai"],
    ["What did he do at LiveKeeping?", "livekeeping-role"],
    ["How much time did his reporting automation save?", "livekeeping-reporting"],
    ["What happened with the Entryway category?", "sierra-entryway"],
    ["What are his hobbies?", "outside-work"],
    ["How can I contact him?", "contact"],
    ["What is his phone number?", "contact"],
    ["Has he run A/B tests?", "sierra-experimentation"],
    ["What was his Hult Prize role?", "achievements"],
    ["What did he build for inventory planning?", "upcore-inventory-agent"],
    ["How does his lead scoring framework work?", "upcore-outbound"],
    ["What happened with Caffena Coffee?", "consulting-caffena"],
    ["Tell me about Diwan Plywood", "consulting-diwan"],
    ["What is his experience with Zoho CRM?", "sierra-crm"],
    ["What internships did he do?", "earlier-internships"],
    ["What guardrails has he built for AI?", "upcore-ai-guardrails"],
    ["What did he find about E-Way Bill adoption?", "livekeeping-adoption-gap"],
    ["How did the lead form rebuild perform?", "sierra-lead-form"],
    ["What pricing calculators did he ship?", "sierra-pricing"],
    ["What is Lintel?", "lintel"],
    ["Has he built a Mac app?", "lintel"],
  ];
  it.each(cases)("%s → %s in the top three", (question, id) => {
    const top = search(index, question).slice(0, 3).map((e) => e.id);
    expect(top).toContain(id);
  });
  it("stays within the context budget", () => {
    for (const [question] of cases) {
      const chars = search(index, question).reduce(
        (sum, e) => sum + e.text.length,
        0,
      );
      expect(chars).toBeLessThanOrEqual(4800);
    }
  });
});

describe("highlights retrieval", () => {
  it.each([
    "What is Saswata's strongest product achievement, with numbers?",
    "What are his biggest wins?",
    "What impact has he had?",
  ])("answers %s from the reviewed highlights", (question) => {
    expect(search(index, question).map((s) => s.id)).toContain("highlights");
  });
  it("never hands out the resume link", () => {
    expect(JSON.stringify(knowledge)).not.toContain("assets/resume.pdf");
  });
});
