import React from "react";

// Every page except Home is its own chunk. The router renders them through
// React.lazy, and links fetch them the moment a visitor shows intent
// (hover, focus or touch), so the next page is usually ready before the
// click lands.
export const pageLoaders = {
  "/about": () => import("@/pages/About"),
  "/experience": () => import("@/pages/Experience"),
  "/builds": () => import("@/pages/Builds"),
  "/work": () => import("@/pages/Work"),
  "/contact": () => import("@/pages/Contact"),
  "/blog": () => import("@/pages/blog/BlogIndex"),
  "/blog/topic/:topic": () => import("@/pages/blog/BlogTopic"),
  "/blog/:slug": () => import("@/pages/blog/BlogPost"),
  "/case-studies/cart-checkout": () => import("@/pages/case-studies/CartCheckout"),
  "/case-studies/category-discovery": () => import("@/pages/case-studies/CategoryDiscovery"),
  "/case-studies/lead-form": () => import("@/pages/case-studies/LeadForm"),
  "/case-studies/upcore-lead-scoring": () => import("@/pages/case-studies/UpcoreLeadScoring"),
  "/case-studies/upcore-inventory-leveling": () => import("@/pages/case-studies/UpcoreInventory"),
  "/case-studies/upcore-discovery": () => import("@/pages/case-studies/UpcoreDiscovery"),
  "/case-studies/sierra-lead-allocation": () => import("@/pages/case-studies/SierraLeadAllocation"),
  "/case-studies/livekeeping-compliance-gap": () => import("@/pages/case-studies/LiveKeepingComplianceGap"),
  "/case-studies/livekeeping-send-greetings": () => import("@/pages/case-studies/LiveKeepingSendGreetings"),
  "/case-studies/livekeeping-notifications": () => import("@/pages/case-studies/LiveKeepingNotifications"),
  "/case-studies/livekeeping-report-automation": () => import("@/pages/case-studies/LiveKeepingReportAutomation"),
  // Unlisted lab tool: intentionally NOT in scripts/prerender.mjs's
  // STATIC_ROUTES or the sitemap, and not linked from nav/footer.
  "/lab/relationship-magazine": () => import("@/pages/lab/RelationshipMagazine"),
  "*": () => import("@/pages/NotFound"),
};

// A deploy replaces the hashed chunk files, so a tab opened before it asks
// for files that no longer exist. Load the requested page fresh, once.
function recoverFromStaleChunk(error) {
  if (typeof window === "undefined") throw error;
  const key = `wb-chunk-reload:${window.location.pathname}`;
  try {
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, String(Date.now()));
      window.location.reload();
      return new Promise(() => {});
    }
  } catch {
    // Storage blocked: fall through to the error boundary.
  }
  throw error;
}

export function lazyPage(path) {
  const load = pageLoaders[path];
  return React.lazy(() => load().catch(recoverFromStaleChunk));
}

function loaderFor(pathname) {
  const path = pathname.replace(/\/+$/, "") || "/";
  if (pageLoaders[path]) return pageLoaders[path];
  if (path.startsWith("/blog/topic/")) return pageLoaders["/blog/topic/:topic"];
  if (path.startsWith("/blog/")) return pageLoaders["/blog/:slug"];
  return null;
}

const requested = new Set();
export function prefetchPage(pathname) {
  const load = loaderFor(pathname);
  if (!load || requested.has(load)) return;
  requested.add(load);
  load().catch(() => requested.delete(load));
}
