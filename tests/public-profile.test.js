import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { credentials } from "../src/data/credentials";
import {
  professionalProfile,
  productEvidence,
} from "../src/data/professionalProfile";
import { openSourceProjects } from "../src/data/projectsData";

describe("approved public profile", () => {
  it("keeps commercial amounts out of public facts and chatbot knowledge", () => {
    const knowledge = readFileSync("server/portfolio-knowledge.json", "utf8");
    const publicText =
      JSON.stringify({ professionalProfile, productEvidence }) + knowledge;
    expect(publicText).not.toMatch(/146K|18K\/month|15\+ clients/);
    expect(knowledge).not.toContain("linkedin.com/in/sss99");
    expect(knowledge).toContain("72 hours");
  });
  it("preserves beta stage and separates activity measures", () => {
    const meldstead = openSourceProjects.find((p) => p.name === "Meldstead");
    expect(meldstead.status).toContain("Beta testing");
    expect(meldstead.links[0].href).toBe("https://meldstead.com/app");
    expect(productEvidence.meldstead.note).toContain("1 October 2026");
    expect(productEvidence.dhanplan.note).toContain(
      "excluding the launch month",
    );
  });
  it("distinguishes course completion, certification and training with valid evidence links", () => {
    expect(new Set(credentials.map((c) => c.title)).size).toBe(
      credentials.length,
    );
    expect(
      credentials.filter((c) => c.kind === "Course completion"),
    ).toHaveLength(20);
    const google = credentials.filter((c) => c.issuer === "Google Skillshop");
    expect(google).toHaveLength(3);
    for (const credential of google)
      expect(credential.expires).toBe("1 Sep 2027");
    for (const credential of credentials)
      expect(new URL(credential.url).protocol).toBe("https:");
    expect(credentials.find((c) => c.issuer === "Zoho").kind).toBe(
      "Training completion",
    );
  });
});
