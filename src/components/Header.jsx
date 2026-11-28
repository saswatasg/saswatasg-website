import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useReducedMotion,
  useMotionValueEvent,
} from "framer-motion";
import { Home, Menu, X, ArrowUpRight } from "lucide-react";
import { openScheduleBooking } from "@/utils/openCalendar";
import { trackEvent } from "@/utils/analytics";

const navItems = [
  { name: "Work", path: "/work" },
  { name: "Builds", path: "/builds" },
  { name: "Experience", path: "/experience" },
  { name: "About", path: "/about" },
  { name: "Blog", path: "/blog" },
  { name: "Contact", path: "/contact" },
];
export default function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const location = useLocation();
  const root = useRef(null),
    toggle = useRef(null);
  const reduced = useReducedMotion();
  const talk = () => {
    setOpen(false);
    openScheduleBooking();
  };
  const { scrollY, scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 28 });
  // Slide away while reading down; come back on any scroll up, near the top,
  // while the menu is open or while focus is inside the navigation.
  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (reduced || open || root.current?.contains(document.activeElement))
      return setHidden(false);
    if (current < 140 || current < previous - 4) setHidden(false);
    else if (current > previous + 6) setHidden(true);
  });
  useEffect(() => setHidden(false), [location.pathname]);
  useEffect(() => setOpen(false), [location.pathname, location.search]);
  useEffect(() => {
    const desktop = window.matchMedia("(min-width:1000px)");
    const close = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);
  useEffect(() => {
    if (!open) return;
    const escape = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    const outside = (event) => {
      if (!root.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);
  const navigation = (mobile) =>
    navItems.map((item) => {
      const active =
        location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`) ||
        (item.path === "/work" &&
          /^\/(case-studies|projects)/.test(location.pathname));
      return (
        <Link
          key={item.path}
          to={item.path}
          className={`wb-nav-link ${active ? "is-active" : ""}`}
          aria-current={active ? "page" : undefined}
          onClick={() => {
            trackEvent(
              "navigation",
              mobile ? "mobile_nav_click" : "nav_click",
              item.name,
            );
            setOpen(false);
          }}
        >
          {item.name}
          {mobile && <ArrowUpRight size={17} />}
        </Link>
      );
    });
  return (
    <header
      ref={root}
      className={`wb-island ${open ? "is-expanded" : ""} ${hidden && !open ? "is-hidden" : ""}`}
      aria-label="Site navigation"
      onFocus={() => setHidden(false)}
    >
      <div className="wb-island-row">
        <Link
          to="/"
          className="wb-brand"
          aria-label="Saswata S. Sengupta — home"
          aria-current={location.pathname === "/" ? "page" : undefined}
        >
          <Home size={20} />
        </Link>
        <nav className="wb-desktop-nav" aria-label="Primary">
          {navigation(false)}
        </nav>
        <button
          className="wb-nav-cta"
          onClick={() => {
            trackEvent("navigation", "book_a_call");
            talk();
          }}
        >
          Let’s talk <ArrowUpRight size={16} />
        </button>
        <button
          ref={toggle}
          className="wb-menu-toggle"
          aria-expanded={open}
          aria-controls="wb-mobile-navigation"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.nav
            id="wb-mobile-navigation"
            className="wb-mobile-nav"
            aria-label="Mobile primary"
            initial={{ height: reduced ? "auto" : 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: reduced ? "auto" : 0, opacity: 0 }}
            transition={{
              duration: reduced ? 0 : 0.25,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <div>
              {navigation(true)}
              <button className="wb-mobile-talk" onClick={talk}>
                Let’s talk <ArrowUpRight size={17} />
              </button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
      <motion.div
        className="wb-nav-progress"
        aria-hidden="true"
        style={{ scaleX: reduced ? scrollYProgress : progress }}
      />
    </header>
  );
}
