import { Suspense, useEffect, useLayoutEffect, useRef } from "react";
import {
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigationType,
} from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";

import Home from "@/pages/Home";
import { isLanding, leaveLanding } from "@/utils/landing";
import { lazyPage, pageLoaders, prefetchPage } from "@/config/routeModules";

const pages = Object.fromEntries(
  Object.keys(pageLoaders).map((path) => [path, lazyPage(path)]),
);

// Shown only when a page's code has not arrived yet. Navigations run as
// transitions (see main.jsx), so the current page normally stays on screen
// until the next one is ready and this never appears.
const PageLoader = () => (
  <div className="wb-page-loading" role="status" aria-label="Loading page" />
);

// The first page paints straight from the prerendered HTML; only in-app
// navigation fades the next page in.
const RouteTransition = ({ location, reduced, firstLoad, children }) => (
  <motion.div
    key={location.pathname}
    initial={firstLoad ? false : { opacity: 0, y: reduced ? 0 : 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduced ? 0.12 : 0.38, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.div>
);

// Layout effects run before paint in the browser; the prerender has no window.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

// Jump without the page's smooth-scroll setting, which would otherwise
// animate the reader through the whole new page.
function jumpTo(top) {
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(0, top);
  root.style.scrollBehavior = previous;
}

// Run `attempt` each frame until it succeeds or about half a second passes:
// a restored position or an anchor may need the page to finish laying out.
function untilReady(attempt) {
  let frames = 0;
  const step = () => {
    if (!attempt(frames >= 30) && frames++ < 30) requestAnimationFrame(step);
  };
  step();
}

// The path the document was loaded at, read before React starts. A link
// clicked while the page is still hydrating can fold its navigation into
// the very first render; comparing against this still sees a page change.
const LOADED_PATH = typeof window === "undefined" ? null : window.location.pathname;

// A new page starts at its top (or at the #anchor it was linked to); Back
// and Forward return to where the reader left that page.
function useScrollManagement() {
  const location = useLocation();
  const navigationType = useNavigationType();
  const positions = useRef(new Map());
  const current = useRef({ key: location.key, pathname: LOADED_PATH ?? location.pathname });

  useEffect(() => {
    const save = () => positions.current.set(current.current.key, window.scrollY);
    // The browser's own restoration would fight ours on Back and Forward.
    // Hand it back when the page unloads, so a reload still lands where the
    // reader was.
    const manual = () => {
      if ("scrollRestoration" in history) history.scrollRestoration = "manual";
    };
    const native = () => {
      if ("scrollRestoration" in history) history.scrollRestoration = "auto";
    };
    manual();
    window.addEventListener("scroll", save, { passive: true });
    window.addEventListener("pagehide", native);
    window.addEventListener("pageshow", manual);
    return () => {
      native();
      window.removeEventListener("scroll", save);
      window.removeEventListener("pagehide", native);
      window.removeEventListener("pageshow", manual);
    };
  }, []);

  useBeforePaint(() => {
    const previous = current.current;
    current.current = { key: location.key, pathname: location.pathname };
    // Same page (an in-page #anchor): the browser has already scrolled.
    if (previous.pathname === location.pathname) return;

    const saved = positions.current.get(location.key);
    if (navigationType === "POP" && saved !== undefined) {
      untilReady((last) => {
        const room = document.documentElement.scrollHeight - window.innerHeight;
        if (room < saved && !last) return false;
        jumpTo(Math.min(saved, room));
        return true;
      });
      return;
    }
    const id = decodeURIComponent(location.hash.slice(1));
    if (id) {
      untilReady((last) => {
        const target = document.getElementById(id);
        if (!target && !last) return false;
        if (target) target.scrollIntoView({ block: "start" });
        else jumpTo(0);
        return true;
      });
      return;
    }
    jumpTo(0);
  }, [location.key, location.pathname, location.hash, navigationType]);
}

// Fetch a page's code as soon as a visitor points at, focuses or touches a
// link to it.
function useIntentPrefetch() {
  useEffect(() => {
    const onIntent = (event) => {
      const link = event.target.closest?.("a[href]");
      if (link && link.origin === window.location.origin)
        prefetchPage(link.pathname);
    };
    const options = { passive: true, capture: true };
    const events = ["pointerover", "focusin", "touchstart"];
    events.forEach((name) => document.addEventListener(name, onIntent, options));
    return () =>
      events.forEach((name) =>
        document.removeEventListener(name, onIntent, options),
      );
  }, []);
}

// Retired URLs from the former two-sided site. vercel.json answers these with
// permanent redirects; these keep client-side navigation and dev consistent.
const retiredRoutes = [
  ["/workbench", "/"],
  ["/adda/*", "/about"],
  ["/writing", "/about"],
  ["/cinema", "/about"],
  ["/photography/*", "/about"],
  ["/projects", "/work"],
  ["/case-studies", "/work"],
  ["/roadmap", "/builds"],
  ["/blog/ai-era-product-manager", "/blog/what-does-an-ai-product-manager-do"],
  ["/blog/ai-recruiter-agent-build", "/blog/topic/ai-agents"],
  ["/case-studies/slc-cart-checkout-redesign", "/case-studies/cart-checkout"],
  ["/testimonials", "/"],
];

const RoutesConfig = () => {
  const location = useLocation();
  const reduced = useReducedMotion();
  const landingPath = useRef(location.pathname);
  if (location.pathname !== landingPath.current) leaveLanding();
  useScrollManagement();
  useIntentPrefetch();
  return (
    <Suspense fallback={<PageLoader />}>
      <RouteTransition
        location={location}
        reduced={reduced}
        firstLoad={isLanding()}
      >
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          {retiredRoutes.map(([path, to]) => (
            <Route key={path} path={path} element={<Navigate to={to} replace />} />
          ))}
          {Object.entries(pages).map(([path, Page]) => (
            <Route key={path} path={path} element={<Page />} />
          ))}
        </Routes>
      </RouteTransition>
    </Suspense>
  );
};

export default RoutesConfig;
