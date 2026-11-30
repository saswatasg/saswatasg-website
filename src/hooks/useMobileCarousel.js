import { useCallback, useEffect, useRef, useState } from "react";

const PHONE = "(max-width: 767px)";
const REDUCED = "(prefers-reduced-motion: reduce)";

// Turns a stack of similar cards into a swipeable row on phones (the CSS
// lives under .wb-mc in sheets.css). Desktop layouts are untouched.
// - Tracks which card is showing, for the dots.
// - Advances on its own every few seconds, but only while the row is on
//   screen, only once the visitor has started scrolling the page (or after
//   8 seconds), never with reduced motion, and it pauses for a while after
//   any touch, click or focus inside the row.
// Every card stays in the page's HTML, so nothing is hidden from search.
export default function useMobileCarousel(count, { interval = 5000 } = {}) {
  const ref = useRef(null);
  const current = useRef(0);
  const [active, setActive] = useState(0);
  const [phone, setPhone] = useState(false);

  useEffect(() => {
    const query = window.matchMedia(PHONE);
    const update = () => setPhone(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  const goTo = useCallback((index, smooth = true) => {
    const row = ref.current;
    const card = row?.children[index];
    if (!card) return;
    const reduced = window.matchMedia(REDUCED).matches;
    row.scrollTo({
      left: card.offsetLeft - row.children[0].offsetLeft,
      behavior: smooth && !reduced ? "smooth" : "auto",
    });
  }, []);

  // Which card is showing: the one whose left edge is nearest the row's.
  useEffect(() => {
    const row = ref.current;
    if (!phone || !row) return undefined;
    let frame = 0;
    const read = () => {
      frame = 0;
      const cards = Array.from(row.children);
      const x = row.scrollLeft + cards[0].offsetLeft;
      let best = 0;
      let distance = Infinity;
      cards.forEach((card, i) => {
        const d = Math.abs(card.offsetLeft - x);
        if (d < distance) {
          distance = d;
          best = i;
        }
      });
      if (best !== current.current) {
        current.current = best;
        setActive(best);
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    row.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      row.removeEventListener("scroll", onScroll);
    };
  }, [phone]);

  // Auto-advance.
  useEffect(() => {
    const row = ref.current;
    if (!phone || !row || count < 2 || typeof IntersectionObserver === "undefined") return undefined;
    if (window.matchMedia(REDUCED).matches) return undefined;
    let visible = false;
    let engaged = false;
    let pausedUntil = 0;
    // In view: most of the row is on screen, or (for rows taller than the
    // screen) it fills most of the screen.
    const io = new IntersectionObserver(
      ([entry]) => {
        visible =
          entry.intersectionRatio >= 0.6 ||
          entry.intersectionRect.height >= window.innerHeight * 0.5;
      },
      { threshold: [0, 0.2, 0.4, 0.6, 0.8, 1] },
    );
    io.observe(row);
    const engage = () => {
      engaged = true;
    };
    const engageLater = setTimeout(engage, 8000);
    window.addEventListener("scroll", engage, { passive: true, once: true });
    const pause = () => {
      pausedUntil = Date.now() + 9000;
    };
    row.addEventListener("touchstart", pause, { passive: true });
    row.addEventListener("pointerdown", pause);
    row.addEventListener("focusin", pause);
    const tick = setInterval(() => {
      if (!visible || !engaged || document.hidden || Date.now() < pausedUntil) return;
      goTo((current.current + 1) % count);
    }, interval);
    return () => {
      io.disconnect();
      clearTimeout(engageLater);
      clearInterval(tick);
      window.removeEventListener("scroll", engage);
      row.removeEventListener("touchstart", pause);
      row.removeEventListener("pointerdown", pause);
      row.removeEventListener("focusin", pause);
    };
  }, [phone, count, interval, goTo]);

  return { ref, active, goTo, count };
}
