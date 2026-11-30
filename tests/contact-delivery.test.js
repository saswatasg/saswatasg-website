import { afterEach, describe, expect, it, vi } from "vitest";
import {
  deliverContactMessage,
  withRequestDeadline,
} from "../src/utils/contactDelivery";

afterEach(() => vi.useRealTimers());

const json = (status, body) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
});
const parts = { letter: { name: "Ana" }, relay: { name: "Ana" } };

describe("contact delivery", () => {
  it("uses the site's own sender when it confirms delivery", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(200, { success: true }));
    await expect(deliverContactMessage(parts, { fetcher })).resolves.toBe("letter");
    expect(fetcher).toHaveBeenCalledOnce();
    expect(fetcher.mock.calls[0][0]).toBe("/api/contact");
  });

  it("falls back to the relay when the sender is not set up", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(json(503, { error: "not_configured" }))
      .mockResolvedValueOnce(json(200, { success: "true" }));
    await expect(deliverContactMessage(parts, { fetcher })).resolves.toBe("relay");
    expect(fetcher).toHaveBeenCalledTimes(2);
    expect(fetcher.mock.calls[1][0]).toContain("formsubmit.co/ajax/");
  });

  it("falls back to the relay when the sender is unreachable", async () => {
    const fetcher = vi
      .fn()
      .mockRejectedValueOnce(new Error("Offline"))
      .mockResolvedValueOnce(json(200, { success: true }));
    await expect(deliverContactMessage(parts, { fetcher })).resolves.toBe("relay");
  });

  it("does not resend through the relay when the sender rejects the letter", async () => {
    const fetcher = vi.fn().mockResolvedValue(json(429, { error: "A little pause" }));
    await expect(deliverContactMessage(parts, { fetcher })).rejects.toThrow("A little pause");
    expect(fetcher).toHaveBeenCalledOnce();
  });

  it("rejects a stalled relay and aborts its request", async () => {
    vi.useFakeTimers();
    let relaySignal;
    const fetcher = vi.fn((url, { signal }) => {
      if (url === "/api/contact") return Promise.resolve(json(503, {}));
      relaySignal = signal;
      return new Promise(() => {});
    });
    const delivery = deliverContactMessage(parts, { fetcher });
    const assertion = expect(delivery).rejects.toThrow("took too long");
    await vi.advanceTimersByTimeAsync(12000);
    await assertion;
    expect(relaySignal.aborted).toBe(true);
  });

  it("does not claim success when the relay refuses delivery", async () => {
    const fetcher = vi
      .fn()
      .mockResolvedValueOnce(json(404, {}))
      .mockResolvedValueOnce(json(200, { success: false }));
    await expect(deliverContactMessage(parts, { fetcher })).rejects.toThrow(
      "did not confirm delivery",
    );
  });

  it("releases the deadline timer when a request fails early", async () => {
    vi.useFakeTimers();
    await expect(
      withRequestDeadline(async () => {
        throw new Error("Offline");
      }, 4000),
    ).rejects.toThrow("Offline");
    expect(vi.getTimerCount()).toBe(0);
  });
});
