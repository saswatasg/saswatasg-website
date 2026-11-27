import { flushSync } from "react-dom";
import { createWorldTransitionArt } from "./worldTransitionArt";

// Snapshot matching elements at their real bounds, then wait for lazy content
// and portraits before releasing the old view. The entrance keeps its own names.
function markWorldElements() {
  const assignments = [];
  const mark = (selector, name) => {
    const element = document.querySelector(selector);
    if (!element) return;
    const bounds = element.getBoundingClientRect();
    if (
      !bounds.width ||
      !bounds.height ||
      bounds.bottom < 0 ||
      bounds.top > innerHeight
    )
      return;
    assignments.push([element, element.style.viewTransitionName]);
    element.style.viewTransitionName = name;
  };
  mark(".wb-island", "world-navigation");
  mark(
    ".wb-masthead, .adda-wordmark, .wb-page-header h1, .adda-page-header h1, #main-content h1",
    "world-title",
  );
  mark(
    ".wb-editorial-portrait, .adda-hero .portrait-adda, .personal-intro .portrait-adda, .wb-page-graphic, .adda-page-art",
    "world-art",
  );
  mark(".wb-hero-left, .adda-hero-copy", "world-introduction");
  mark(".wb-hero-right, .adda-handnote", "world-note");
  mark(".wb-build-shelf, .adda-contents", "world-explore");
  return () =>
    assignments.forEach(([element, value]) => {
      element.style.viewTransitionName = value;
    });
}
async function waitForWorldContent() {
  await new Promise((resolve) => {
    if (document.querySelector("#main-content h1")) {
      resolve();
      return;
    }
    const observer = new MutationObserver(() => {
      if (document.querySelector("#main-content h1")) {
        observer.disconnect();
        clearTimeout(timeout);
        resolve();
      }
    });
    const timeout = setTimeout(() => {
      observer.disconnect();
      resolve();
    }, 3500);
    observer.observe(document.getElementById("root"), {
      childList: true,
      subtree: true,
    });
  });
  const images = [
    ...document.querySelectorAll(
      ".wb-editorial-portrait img, .adda-hero .portrait-adda img",
    ),
  ];
  await Promise.race([
    Promise.all(images.map((image) => image.decode?.().catch(() => {}))),
    new Promise((resolve) => setTimeout(resolve, 1500)),
  ]);
  // Native view transitions suspend painting while their update callback runs.
  // Waiting for animation frames here can deadlock the capture and make the
  // browser skip the animation. flushSync has already committed the new DOM;
  // layout is resolved synchronously by markWorldElements below.
}
export function navigateWithTransition(navigate, path, options) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const worldSwitch = !!options?.state?.restoreWorld;
  const direction =
    path.startsWith("/adda") ||
    /^\/(writing|photography|cinema)/.test(path) ||
    path.includes("world=adda")
      ? "to-adda"
      : "to-workbench";
  if (reduced) {
    navigate(path, options);
    return null;
  }
  if (!document.startViewTransition) {
    // Keep a visual copy until the next route is ready; unsupported browsers
    // get a continuous crossfade rather than a blank loading screen.
    if (!worldSwitch) {
      navigate(path, options);
      return null;
    }
    const previous = document
      .querySelector(".workbench-shell, .creative-shell")
      ?.cloneNode(true);
    const cover = document.createElement("div");
    cover.className = "world-morph-fallback";
    cover.setAttribute("aria-hidden", "true");
    cover.inert = true;
    if (previous) {
      previous
        .querySelectorAll("[id]")
        .forEach((element) => element.removeAttribute("id"));
      previous.style.transform = `translateY(-${window.scrollY}px)`;
      cover.append(previous);
      document.body.append(cover);
    }
    flushSync(() => navigate(path, options));
    let removeFallbackArt = () => {};
    const finished = waitForWorldContent()
      .then(() => {
        removeFallbackArt = createWorldTransitionArt(direction);
        (removeFallbackArt.layers || []).forEach((layer, index) => {
          layer.style.zIndex = "1001";
          layer.animate(
            [
              {
                opacity: 0,
                transform: "translate(-50%, -50%) scale(.2) rotate(-60deg)",
              },
              { opacity: 0.4, offset: 0.3 },
              {
                opacity: 0,
                transform: `translate(-50%, -50%) scale(${1.3 + index * 0.1}) rotate(60deg)`,
              },
            ],
            {
              duration: 1600,
              fill: "forwards",
              easing: "cubic-bezier(.22,1,.36,1)",
            },
          );
        });
        const animation = cover.animate(
          [
            { clipPath: "polygon(0 0,100% 0,100% 100%,0 100%)", opacity: 1 },
            { clipPath: "polygon(0 0,0 0,0 100%,0 100%)", opacity: 0 },
          ],
          {
            duration: 1600,
            easing: "cubic-bezier(.22,1,.36,1)",
          },
        );
        return animation.finished.catch(() => {});
      })
      .finally(() => {
        cover.remove();
        removeFallbackArt();
      });
    return { ready: Promise.resolve(), finished };
  }
  let restoreOld = () => {},
    restoreNew = () => {},
    removeArt = () => {};
  if (worldSwitch) {
    document.documentElement.dataset.worldMorph = direction;
    restoreOld = markWorldElements();
  }
  try {
    const transition = document.startViewTransition(async () => {
      restoreOld();
      flushSync(() => navigate(path, options));
      if (worldSwitch) {
        await waitForWorldContent();
        restoreNew = markWorldElements();
        removeArt = createWorldTransitionArt(
          document.documentElement.dataset.worldMorph,
        );
      }
    });
    transition.ready.catch((error) => {
      console.warn("World transition snapshot unavailable:", error);
    });
    transition.finished
      .finally(() => {
        restoreOld();
        restoreNew();
        removeArt();
        delete document.documentElement.dataset.worldMorph;
      })
      .catch(() => {});
    return transition;
  } catch {
    restoreOld();
    removeArt();
    delete document.documentElement.dataset.worldMorph;
    navigate(path, options);
    return null;
  }
}
export const worldFromSplit = (percent) =>
  percent >= 80 ? "workbench" : percent <= 20 ? "adda" : null;
