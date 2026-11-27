import { afterEach, describe, expect, it, vi } from "vitest";
import { navigateWithTransition } from "../src/utils/worldTransition";

afterEach(() => vi.unstubAllGlobals());

describe("continuous world switching", () => {
  it("navigates immediately with reduced motion, without requesting snapshots", () => {
    const snapshot = vi.fn();
    vi.stubGlobal("window", { matchMedia: () => ({ matches: true }) });
    vi.stubGlobal("document", { startViewTransition: snapshot });
    const navigate = vi.fn();
    expect(
      navigateWithTransition(navigate, "/adda", {
        state: { restoreWorld: true },
      }),
    ).toBeNull();
    expect(navigate).toHaveBeenCalledOnce();
    expect(snapshot).not.toHaveBeenCalled();
  });

  it.each([
    ["/adda", "to-adda"],
    ["/workbench", "to-workbench"],
  ])(
    "holds %s until its portrait is decoded without waiting for suspended frames",
    async (path, direction) => {
      let releaseImage;
      let arrived = false;
      const imageReady = new Promise((resolve) => {
        releaseImage = resolve;
      });
      const source = {
        style: { viewTransitionName: "portrait-workbench" },
        getBoundingClientRect: () => ({
          width: 300,
          height: 300,
          top: 50,
          bottom: 350,
        }),
      };
      const target = {
        style: { viewTransitionName: "portrait-adda" },
        getBoundingClientRect: source.getBoundingClientRect,
      };
      const root = { dataset: {} };
      let captureNames;
      vi.stubGlobal("innerHeight", 800);
      const suspendedFrame = vi.fn();
      vi.stubGlobal("requestAnimationFrame", suspendedFrame);
      vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) });
      vi.stubGlobal("document", {
        documentElement: root,
        querySelector: (selector) =>
          selector === "#main-content h1"
            ? {}
            : selector.startsWith(".wb-editorial-portrait")
              ? arrived
                ? target
                : source
              : null,
        querySelectorAll: () => [{ decode: () => imageReady }],
        startViewTransition: (callback) => {
          captureNames = source.style.viewTransitionName;
          return { ready: Promise.resolve(), finished: callback() };
        },
      });
      const transition = navigateWithTransition(
        () => {
          arrived = true;
        },
        path,
        { state: { restoreWorld: true } },
      );
      let finished = false;
      transition.finished.then(() => {
        finished = true;
      });
      await Promise.resolve();
      expect(captureNames).toBe("world-art");
      expect(finished).toBe(false);
      expect(root.dataset.worldMorph).toBe(direction);
      releaseImage();
      await transition.finished;
      await Promise.resolve();
      expect(source.style.viewTransitionName).toBe("portrait-workbench");
      expect(target.style.viewTransitionName).toBe("portrait-adda");
      expect(root.dataset.worldMorph).toBeUndefined();
      // Browsers may suspend animation frames during native snapshot updates.
      expect(suspendedFrame).not.toHaveBeenCalled();
    },
  );

  it("cleans up and still navigates if the native snapshot API throws", () => {
    const root = { dataset: {} };
    vi.stubGlobal("window", { matchMedia: () => ({ matches: false }) });
    vi.stubGlobal("document", {
      documentElement: root,
      querySelector: () => null,
      startViewTransition: () => {
        throw new Error("snapshot unavailable");
      },
    });
    const navigate = vi.fn();
    expect(
      navigateWithTransition(navigate, "/adda", {
        state: { restoreWorld: true },
      }),
    ).toBeNull();
    expect(navigate).toHaveBeenCalledOnce();
    expect(root.dataset.worldMorph).toBeUndefined();
  });
});
