import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useReducedMotion,
} from "framer-motion";
import {
  Home,
  Menu,
  X,
  ArrowUpRight,
  ArrowLeftRight,
  Coffee,
  Briefcase,
} from "lucide-react";
import { useWorld } from "@/contexts/WorldContext";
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
const addaNavItems = [
  { name: "Photography", path: "/photography" },
  { name: "Writing", path: "/writing" },
  { name: "Cinema", path: "/cinema" },
  { name: "About", path: "/adda/about" },
  { name: "Contact", path: "/contact?world=adda" },
];
export default function Header() {
  const [open, setOpen] = useState(false);
  const [compact, setCompact] = useState(false);
  const [chapter, setChapter] = useState("Come in");
  const addaToggle = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const root = useRef(null),
    toggle = useRef(null);
  const reduced = useReducedMotion();
  const { world, switchWorld, destination, transitioning } = useWorld();
  const creative = world === "adda";
  const home = creative ? "/adda" : "/workbench";
  const talk = () => {
    setOpen(false);
    if (creative) navigate("/contact?world=adda");
    else openScheduleBooking();
  };
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 100, damping: 28 });
  useEffect(() => setOpen(false), [location.pathname, location.search]);
  useEffect(() => {
    if (!creative) {
      setCompact(false);
      return;
    }
    let frame;
    const update = () => {
      const mobile = window.matchMedia("(max-width:999px)").matches;
      setCompact(
        (previous) => mobile || window.scrollY > (previous ? 90 : 160),
      );
      const current = addaNavItems.find((item) =>
        location.pathname.startsWith(item.path.split("?")[0]),
      );
      let label = current?.name || "Come in";
      if (location.pathname === "/adda") {
        [
          ["adda-shelf", "A second look"],
          ["adda-desk", "On the desk"],
          ["adda-cinema", "After the credits"],
          ["adda-person", "The person"],
        ].forEach(([id, text]) => {
          if (
            document.getElementById(id)?.getBoundingClientRect().top <
            window.innerHeight * 0.45
          )
            label = text;
        });
      }
      setChapter(label);
    };
    const requestUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
    };
  }, [creative, location.pathname]);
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
        (creative && compact ? addaToggle.current : toggle.current)?.focus();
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
  }, [open, creative, compact]);
  const navigation = (mobile) =>
    (creative ? addaNavItems : navItems).map((item) => {
      const path = item.path.split("?")[0];
      const active =
        location.pathname === path ||
        location.pathname.startsWith(`${path}/`) ||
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
      className={`wb-island ${creative ? "adda-island" : ""} ${creative && compact ? "is-compact" : ""} ${open ? "is-expanded" : ""}`}
      aria-label={`${creative ? "Adda" : "Workbench"} navigation`}
    >
      <div className="wb-island-row">
        <Link
          to={home}
          className="wb-brand"
          aria-label={`Saswata — ${creative ? "Adda" : "Workbench"} home`}
          aria-current={location.pathname === home ? "page" : undefined}
        >
          <Home size={20} />
        </Link>
        <nav className="wb-desktop-nav" aria-label="Primary">
          {navigation(false)}
        </nav>
        <nav
          className="wb-mode-switch wb-world-switch"
          aria-label="Choose a side"
        >
          {["workbench", "adda"].map((mode) => {
            const menuControl = creative && compact && mode === "adda";
            const Control = menuControl ? "button" : "a";
            return (
              <Control
                key={mode}
                ref={menuControl ? addaToggle : undefined}
                href={menuControl ? undefined : destination(mode)}
                aria-current={
                  !menuControl && world === mode ? "page" : undefined
                }
                aria-expanded={menuControl ? open : undefined}
                aria-controls={menuControl ? "wb-mobile-navigation" : undefined}
                aria-label={
                  menuControl
                    ? `আড্ডা (Adda) — ${open ? "close" : "open"} navigation`
                    : undefined
                }
                aria-disabled={!!transitioning}
                onClick={(event) => {
                  if (menuControl) {
                    setOpen((value) => !value);
                    return;
                  }
                  if (
                    event.button === 0 &&
                    !event.metaKey &&
                    !event.ctrlKey &&
                    !event.shiftKey &&
                    !event.altKey
                  ) {
                    event.preventDefault();
                    setOpen(false);
                    switchWorld(mode);
                  }
                }}
              >
                {world === mode && <span className="wb-mode-indicator" />}
                <span className="wb-switch-word">
                  {mode === "adda" ? (
                    <>
                      <Coffee size={14} />
                      <span lang="bn" className="wb-switch-bengali">
                        আড্ডা
                      </span>
                      <small>(Adda)</small>
                    </>
                  ) : (
                    <>
                      <Briefcase size={14} />
                      <span>Workbench</span>
                    </>
                  )}
                </span>
                {menuControl && (
                  <span className="adda-island-caption">
                    {chapter} <span aria-hidden="true">{open ? "−" : "+"}</span>
                  </span>
                )}
              </Control>
            );
          })}
        </nav>
        <button
          className="wb-nav-cta"
          onClick={() => {
            trackEvent("navigation", "book_a_call");
            talk();
          }}
        >
          {creative ? "Say hello" : "Let’s talk"} <ArrowUpRight size={16} />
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
              {creative && (
                <Link
                  to="/adda"
                  className="wb-nav-link"
                  onClick={() => setOpen(false)}
                >
                  Adda home <Home size={17} />
                </Link>
              )}
              {navigation(true)}
              {creative && location.pathname === "/adda" && (
                <div className="adda-chapter-links" aria-label="On this page">
                  <span>IN THIS ROOM</span>
                  {[
                    ["adda-shelf", "A second look"],
                    ["adda-desk", "On the desk"],
                    ["adda-cinema", "After the credits"],
                    ["adda-person", "The person"],
                  ].map(([id, label]) => (
                    <a key={id} href={`#${id}`} onClick={() => setOpen(false)}>
                      {label} <ArrowUpRight size={15} />
                    </a>
                  ))}
                </div>
              )}
              <Link
                to="/"
                className="wb-nav-link"
                onClick={() => setOpen(false)}
              >
                Split entrance <ArrowLeftRight size={17} />
              </Link>
              <button
                className="wb-mobile-talk"
                onClick={() => {
                  talk();
                }}
              >
                {creative ? "Say hello" : "Let’s talk"}{" "}
                <ArrowUpRight size={17} />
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
