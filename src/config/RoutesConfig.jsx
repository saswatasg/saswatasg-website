import React, { Suspense, useRef } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";

import Home from "@/pages/Home";
import { isLanding, leaveLanding } from "@/utils/landing";

const About = React.lazy(() => import("@/pages/About"));
const Experience = React.lazy(() => import("@/pages/Experience"));
const Builds = React.lazy(() => import("@/pages/Builds"));
const Work = React.lazy(() => import("@/pages/Work"));
const CaseStudyCartCheckout = React.lazy(
  () => import("@/pages/case-studies/CartCheckout"),
);
const CaseStudyCategoryDiscovery = React.lazy(
  () => import("@/pages/case-studies/CategoryDiscovery"),
);
const CaseStudyLeadForm = React.lazy(
  () => import("@/pages/case-studies/LeadForm"),
);
const CaseStudyUpcoreLeadScoring = React.lazy(
  () => import("@/pages/case-studies/UpcoreLeadScoring"),
);
const UpcoreInventory = React.lazy(
  () => import("@/pages/case-studies/UpcoreInventory"),
);
const UpcoreDiscovery = React.lazy(
  () => import("@/pages/case-studies/UpcoreDiscovery"),
);
const SierraLeadAllocation = React.lazy(
  () => import("@/pages/case-studies/SierraLeadAllocation"),
);
const LiveKeepingComplianceGap = React.lazy(
  () => import("@/pages/case-studies/LiveKeepingComplianceGap"),
);
const LiveKeepingSendGreetings = React.lazy(
  () => import("@/pages/case-studies/LiveKeepingSendGreetings"),
);
const LiveKeepingNotifications = React.lazy(
  () => import("@/pages/case-studies/LiveKeepingNotifications"),
);
const LiveKeepingReportAutomation = React.lazy(
  () => import("@/pages/case-studies/LiveKeepingReportAutomation"),
);
const Contact = React.lazy(() => import("@/pages/Contact"));
const BlogIndex = React.lazy(() => import("@/pages/blog/BlogIndex"));
const BlogTopic = React.lazy(() => import("@/pages/blog/BlogTopic"));
const BlogPost = React.lazy(() => import("@/pages/blog/BlogPost"));
const NotFound = React.lazy(() => import("@/pages/NotFound"));
// Unlisted lab tool: intentionally NOT in scripts/prerender.mjs's STATIC_ROUTES
// or tools/generate-static-files.mjs's sitemap, and not linked from nav/footer.
// See PageMeta noindex inside the page itself + robots.txt Disallow.
const RelationshipMagazine = React.lazy(
  () => import("@/pages/lab/RelationshipMagazine"),
);

const PageLoader = () => (
  <div className="flex flex-col justify-center items-center min-h-[calc(100vh-200px)] w-full gap-4">
    <div className="w-12 h-12 rounded-full bg-muted animate-pulse"></div>
    <div className="w-32 h-4 rounded bg-muted animate-pulse"></div>
    <div className="w-24 h-3 rounded bg-muted animate-pulse"></div>
  </div>
);

const AnimatedPage = ({ children }) => {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
};

// Keep navigation independent of descendant exit animations. A page can contain
// looping graphics or its own presence group; those must not hold the next
// route behind an AnimatePresence "wait" boundary.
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
];

const RoutesConfig = () => {
  const location = useLocation();
  const reduced = useReducedMotion();
  const landingPath = useRef(location.pathname);
  if (location.pathname !== landingPath.current) leaveLanding();
  return (
    <RouteTransition
      location={location}
      reduced={reduced}
      firstLoad={isLanding()}
    >
      <Routes location={location}>
        <Route
          path="/"
          element={
            <AnimatedPage>
              <Home />
            </AnimatedPage>
          }
        />
        {retiredRoutes.map(([path, to]) => (
          <Route key={path} path={path} element={<Navigate to={to} replace />} />
        ))}
        <Route
          path="/builds"
          element={
            <AnimatedPage>
              <Builds />
            </AnimatedPage>
          }
        />
        <Route
          path="/about"
          element={
            <AnimatedPage>
              <About />
            </AnimatedPage>
          }
        />
        <Route
          path="/experience"
          element={
            <AnimatedPage>
              <Experience />
            </AnimatedPage>
          }
        />
        <Route
          path="/work"
          element={
            <AnimatedPage>
              <Work />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/cart-checkout"
          element={
            <AnimatedPage>
              <CaseStudyCartCheckout />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/category-discovery"
          element={
            <AnimatedPage>
              <CaseStudyCategoryDiscovery />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/lead-form"
          element={
            <AnimatedPage>
              <CaseStudyLeadForm />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/upcore-inventory-leveling"
          element={
            <AnimatedPage>
              <UpcoreInventory />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/upcore-discovery"
          element={
            <AnimatedPage>
              <UpcoreDiscovery />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/upcore-lead-scoring"
          element={
            <AnimatedPage>
              <CaseStudyUpcoreLeadScoring />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/sierra-lead-allocation"
          element={
            <AnimatedPage>
              <SierraLeadAllocation />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/livekeeping-compliance-gap"
          element={
            <AnimatedPage>
              <LiveKeepingComplianceGap />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/livekeeping-send-greetings"
          element={
            <AnimatedPage>
              <LiveKeepingSendGreetings />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/livekeeping-notifications"
          element={
            <AnimatedPage>
              <LiveKeepingNotifications />
            </AnimatedPage>
          }
        />
        <Route
          path="/case-studies/livekeeping-report-automation"
          element={
            <AnimatedPage>
              <LiveKeepingReportAutomation />
            </AnimatedPage>
          }
        />
        <Route
          path="/contact"
          element={
            <AnimatedPage>
              <Contact />
            </AnimatedPage>
          }
        />
        <Route
          path="/blog"
          element={
            <AnimatedPage>
              <BlogIndex />
            </AnimatedPage>
          }
        />
        <Route
          path="/blog/topic/:topic"
          element={
            <AnimatedPage>
              <BlogTopic />
            </AnimatedPage>
          }
        />
        <Route
          path="/blog/:slug"
          element={
            <AnimatedPage>
              <BlogPost />
            </AnimatedPage>
          }
        />
        <Route
          path="/lab/relationship-magazine"
          element={
            <AnimatedPage>
              <RelationshipMagazine />
            </AnimatedPage>
          }
        />
        <Route
          path="*"
          element={
            <AnimatedPage>
              <NotFound />
            </AnimatedPage>
          }
        />
      </Routes>
    </RouteTransition>
  );
};

export default RoutesConfig;
