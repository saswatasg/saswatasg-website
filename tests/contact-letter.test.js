import { describe, expect, it, vi } from "vitest";
import {
  composeEmail,
  consumeLetterRate,
  sendLetter,
  validateLetter,
} from "../server/contact-letter.js";

const good = {
  name: "Ana Rao",
  email: "ana@company.com",
  phone: "",
  message: "We need help shaping an AI workflow.",
};

describe("contact letters", () => {
  it("accepts a complete letter and trims it", () => {
    expect(validateLetter({ ...good, name: "  Ana Rao " }).letter.name).toBe("Ana Rao");
  });

  it("rejects missing or malformed fields with a reason", () => {
    expect(validateLetter({ ...good, name: "" }).error).toMatch(/name/);
    expect(validateLetter({ ...good, email: "ana@" }).error).toMatch(/email/);
    expect(validateLetter({ ...good, message: "hi" }).error).toMatch(/10 and 2,000/);
    expect(validateLetter(null).error).toBeTruthy();
  });

  it("quietly drops letters that fill the hidden field", () => {
    expect(validateLetter({ ...good, website: "spam.example" })).toEqual({ spam: true });
  });

  it("limits a burst from one visitor", () => {
    const now = 1_000_000;
    const ip = `test-${Math.random()}`;
    expect([1, 2, 3, 4].map(() => consumeLetterRate(ip, now))).toEqual([true, true, true, false]);
    expect(consumeLetterRate(ip, now + 61_000)).toBe(true);
  });

  it("addresses the email to the configured inbox and replies to the sender", () => {
    const email = composeEmail(validateLetter(good).letter, { to: "inbox@example.com" });
    expect(email.to).toEqual(["inbox@example.com"]);
    expect(email.reply_to).toBe("ana@company.com");
    expect(email.subject).toBe("New letter from Ana Rao");
  });

  it("escapes the letter in the HTML version", () => {
    const email = composeEmail(
      validateLetter({ ...good, message: "<script>alert(1)</script> hello there" }).letter,
      { to: "inbox@example.com" },
    );
    expect(email.html).not.toContain("<script>");
    expect(email.text).toContain("<script>");
  });

  it("throws when Resend refuses the email", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: false, status: 403, text: async () => "denied" });
    await expect(sendLetter({}, { apiKey: "k", fetcher })).rejects.toThrow("403");
  });
});
