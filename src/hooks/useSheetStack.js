import { useEffect } from "react";

// The home page is a stack of paper sheets. Each sheet scrolls until its
// bottom reaches the bottom of the screen, then stays put while the next
// sheet slides over it, and recedes (--cover, 0 to 1) as it is covered.
// The layout is identical with or without this hook: it only adds sticky
// positioning after hydration, so nothing shifts and nothing starts hidden.
// Off for reduced motion and on narrow screens, where sheets simply follow
// one another.
export default function useSheetStack(ref) {
  useEffect(() => {
    const stack = ref.current;
    if (!stack || typeof ResizeObserver === "undefined") return undefined;
    const motionOk = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const wide = window.matchMedia("(min-width: 768px)");
    let sheets = [];
    let frame = 0;

    const update = () => {
      frame = 0;
      const vh = window.innerHeight;
      // Read every position first, then write, so the browser lays out once.
      const tops = sheets.map((sheet) => sheet.getBoundingClientRect().top);
      const covers = sheets.map((_, i) =>
        tops[i + 1] === undefined ? 0 : Math.min(1, Math.max(0, (vh - tops[i + 1]) / vh)),
      );
      sheets.forEach((sheet, i) => {
        sheet.style.setProperty("--cover", covers[i].toFixed(3));
        // Fully covered, and the sheet on top is itself being covered.
        sheet.toggleAttribute("data-buried", covers[i] >= 1 && covers[i + 1] > 0.02);
      });
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const sizes = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.target.offsetHeight;
        entry.target.style.setProperty("--sheet-h", `${Math.round(height)}px`);
      }
      schedule();
    });

    const setup = () => {
      const on = motionOk.matches && wide.matches;
      sizes.disconnect();
      sheets = Array.from(stack.children);
      sheets.forEach((sheet, i) => {
        sheet.style.zIndex = on ? String(i + 1) : "";
        if (!on) {
          sheet.style.removeProperty("--cover");
          sheet.removeAttribute("data-buried");
        }
        if (on) sizes.observe(sheet);
      });
      stack.classList.toggle("is-stacked", on);
      if (on) schedule();
    };

    setup();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motionOk.addEventListener("change", setup);
    wide.addEventListener("change", setup);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motionOk.removeEventListener("change", setup);
      wide.removeEventListener("change", setup);
      stack.classList.remove("is-stacked");
    };
  }, [ref]);
}
