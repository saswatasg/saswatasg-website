import { useRef } from "react";
import { useReducedMotion } from "framer-motion";

// The page a visitor lands on is prerendered and is read before any
// JavaScript runs, so nothing on it may start hidden behind an entrance
// animation. Once the visitor moves to another page inside the app, pages
// animate in as usual. The server never navigates, so it always renders the
// landing state, and hydration matches it.
let landing = true;

export const isLanding = () => landing;

// Called while rendering the first in-app navigation, before the new page
// renders, so that page already gets its entrance.
export const leaveLanding = () => {
  landing = false;
  // A landing page shown in the system font (no metric-matched fallback on
  // this device) switches to the web fonts as the visitor moves on.
  if (typeof document !== "undefined")
    document.documentElement.classList.remove("wb-system-type");
};

// True when an element mounting now should play its entrance animation.
export function useEntrance() {
  const reduced = useReducedMotion();
  return !reduced && !landing;
}

// For content that swaps in place (carousels, tabs): the first view is part
// of the prerendered page and shows at once; each later change animates in.
export function useChangeEntrance(value) {
  const start = useRef(value);
  const changed = useRef(false);
  if (value !== start.current) changed.current = true;
  return changed.current || !landing;
}
