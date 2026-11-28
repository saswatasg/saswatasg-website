import React, { lazy, Suspense, useState, useEffect, useRef } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { useLocation } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WorkbenchMotion from "@/components/workbench/WorkbenchMotion";
// Overlays load only when needed, keeping them out of every page's first load.
const PortfolioGuide = lazy(() => import("@/components/PortfolioGuide"));
const BookingDialog = lazy(() => import("@/components/BookingDialog"));
const WhatsAppModal = lazy(() => import("@/components/WhatsAppModal"));
const CaseStudyPopup = lazy(() => import("@/components/CaseStudyPopup"));
import { Toaster } from "@/components/ui/toaster";
import { trackEvent } from "@/utils/analytics";

const Layout = ({ children }) => {
  const [popupSlug, setPopupSlug] = useState(null);
  const [requested, setRequested] = useState({});
  const location = useLocation();
  const maxScroll = useRef(0);

  // The first open request mounts the dialog, already open.
  useEffect(() => {
    const listeners = {
      openScheduleBooking: () => setRequested((r) => ({ ...r, booking: true })),
      openWhatsApp: () => setRequested((r) => ({ ...r, whatsapp: true })),
    };
    for (const [event, fn] of Object.entries(listeners))
      window.addEventListener(event, fn);
    return () => {
      for (const [event, fn] of Object.entries(listeners))
        window.removeEventListener(event, fn);
    };
  }, []);

  // The AI guide's launcher arrives once the page is idle.
  useEffect(() => {
    const show = () => setRequested((r) => ({ ...r, guide: true }));
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(show, { timeout: 3000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(show, 1500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handler = (e) => setPopupSlug(e.detail);
    window.addEventListener("openCaseStudyPopup", handler);
    return () => window.removeEventListener("openCaseStudyPopup", handler);
  }, []);

  useEffect(() => {
    trackEvent("page_view", "route_change", location.pathname);
    maxScroll.current = 0;
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => {
      const scrollPct = Math.round(
        ((window.scrollY + window.innerHeight) /
          document.documentElement.scrollHeight) *
          100,
      );
      if (scrollPct > maxScroll.current) {
        maxScroll.current = scrollPct;
        if (
          scrollPct === 25 ||
          scrollPct === 50 ||
          scrollPct === 75 ||
          scrollPct === 100
        ) {
          trackEvent("scroll_depth", "reached", `${scrollPct}%`, scrollPct);
        }
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className="workbench-shell min-h-screen flex flex-col"
        data-page-type={location.pathname === "/" ? "home" : "page"}
      >
        <a
          href="#main-content"
          className="skip-link hover:bg-ink hover:text-white transition-colors duration-200"
        >
          Skip to main content
        </a>
        <Header />
        <WorkbenchMotion />
        <main id="main-content" className="flex-grow flex flex-col">
          {children}
        </main>
        <Suspense fallback={null}>
          {requested.whatsapp && <WhatsAppModal initialOpen />}
          {requested.booking && <BookingDialog initialOpen />}
        </Suspense>
        <AnimatePresence>
          {popupSlug && (
            <motion.div
              key={popupSlug}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Suspense fallback={null}>
                <CaseStudyPopup
                  slug={popupSlug}
                  onClose={() => setPopupSlug(null)}
                />
              </Suspense>
            </motion.div>
          )}
        </AnimatePresence>
        <Footer />
        <Toaster />
      </div>
      <Suspense fallback={null}>
        {requested.guide && <PortfolioGuide />}
      </Suspense>
    </MotionConfig>
  );
};

export default Layout;
