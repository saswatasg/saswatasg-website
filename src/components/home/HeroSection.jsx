import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
  useReducedMotion,
} from "framer-motion";
import { ArrowUpRight, ArrowDown, Calendar, X } from "lucide-react";
import { openScheduleBooking } from "@/utils/openCalendar";
import { trackEvent } from "@/utils/analytics";
import ImpactEvidence from "./ImpactEvidence";
import BuildsBento from "./BuildsBento";
import { PositionCard, OutcomeCard, MobileHeroCard } from "./HeroCards";

const ease = [0.22, 1, 0.36, 1];
function Burst({ className = "" }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <path
        d="M100 0l16 43 37-28-4 48 47-2-32 36 36 30-47 8 11 46-42-23-22 42-18-44-39 25 7-47-47-2 34-33L4 69l47-4-6-47 38 29z"
        fill="currentColor"
      />
    </svg>
  );
}
export default function HeroSection({ bannerDismissed, onDismissBanner }) {
  const root = useRef(null);
  const reduced = useReducedMotion();
  const pointerX = useMotionValue(0),
    pointerY = useMotionValue(0);
  const x = useSpring(pointerX, { stiffness: 100, damping: 22 });
  const y = useSpring(pointerY, { stiffness: 100, damping: 22 });
  const rotateX = useTransform(y, [-1, 1], [4, -4]);
  const rotateY = useTransform(x, [-1, 1], [-5, 5]);
  const backX = useTransform(x, [-1, 1], [-15, 15]);
  const backY = useTransform(y, [-1, 1], [-12, 12]);
  const panelX = useTransform(x, [-1, 1], [5, -5]);
  const { scrollYProgress } = useScroll({
    target: root,
    offset: ["start start", "end start"],
  });
  const nameY = useTransform(scrollYProgress, [0, 1], [0, 95]);
  const portraitY = useTransform(scrollYProgress, [0, 1], [0, -35]);
  // As the hero scrolls away, its paper sheet bends into an angled frame and
  // the build lab slides over it. The hero itself is sticky, so progress is
  // measured on the wrapper that scrolls normally.
  const layers = useRef(null);
  const { scrollYProgress: layerProgress } = useScroll({
    target: layers,
    offset: ["start start", "end start"],
  });
  const sheetClip = useTransform(
    layerProgress,
    [0.06, 0.45],
    [
      "polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)",
      "polygon(7% 0%, 97% 5%, 91% 100%, 0% 93%)",
    ],
  );
  const sheetShadow = useTransform(
    layerProgress,
    [0.06, 0.2],
    [
      "drop-shadow(0px 0px 0px rgba(242, 200, 91, 0))",
      "drop-shadow(6px 6px 0px rgba(242, 200, 91, 1))",
    ],
  );
  const contentScale = useTransform(layerProgress, [0.08, 0.5], [1, 0.93]);
  useEffect(() => {
    const hero = root.current;
    if (!hero || !layers.current || typeof ResizeObserver === "undefined")
      return;
    const observer = new ResizeObserver(([entry]) =>
      layers.current?.style.setProperty(
        "--hero-h",
        `${Math.round(entry.borderBoxSize?.[0]?.blockSize ?? hero.offsetHeight)}px`,
      ),
    );
    observer.observe(hero);
    return () => observer.disconnect();
  }, []);
  const move = (event) => {
    if (reduced || event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - rect.left) / rect.width) * 2 - 1);
    pointerY.set(((event.clientY - rect.top) / rect.height) * 2 - 1);
  };
  const arrive = (delay) => ({
    initial: reduced ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.65, delay: reduced ? 0 : delay, ease },
  });
  return (
    <>
      <div
        ref={layers}
        className={`wb-hero-layers ${reduced ? "" : "is-layered"}`}
      >
        <section
          ref={root}
          className="wb-hero"
          onPointerMove={move}
          onPointerLeave={() => {
            pointerX.set(0);
            pointerY.set(0);
          }}
          aria-label="Meet Saswata"
        >
          <motion.div
            className="wb-hero-sheet-wrap"
            aria-hidden="true"
            style={reduced ? undefined : { filter: sheetShadow }}
          >
            <motion.div
              className="wb-hero-sheet"
              style={reduced ? undefined : { clipPath: sheetClip }}
            />
          </motion.div>
          <motion.div
            className="wb-hero-inner"
            style={reduced ? undefined : { scale: contentScale }}
          >
            <motion.div {...arrive(0.08)} className="wb-edition">
              <span>PRODUCT MANAGER</span>
              <span>ENTERPRISE AI / SAAS / COMMERCE</span>
            </motion.div>
            <motion.div
              className="wb-masthead"
              style={reduced ? {} : { y: nameY }}
              {...arrive(0.12)}
            >
              <h1>
                <span>SASWATA</span>
                <span className="sr-only">
                  {" "}
                  S. Sengupta — Product Manager, AI &amp; Growth
                </span>
              </h1>
            </motion.div>
            <div className="wb-hero-stage">
              <motion.div
                className="wb-hero-left"
                style={reduced ? {} : { x: panelX }}
                {...arrive(0.35)}
              >
                <div className="wb-mobile-hero-intro">
                  <h2>Product Manager</h2>
                  <p>
                    I turn complex problems into useful products—from discovery
                    to delivery.
                  </p>
                </div>
                <PositionCard />
                <div className="wb-hero-actions">
                  <button
                    className="wb-button wb-button-paper"
                    onClick={() => {
                      trackEvent("hero_cta", "lets_talk");
                      openScheduleBooking();
                    }}
                  >
                    <Calendar size={16} /> Let’s talk
                  </button>
                  <Link
                    to="/work"
                    className="wb-button wb-button-coral"
                    onClick={() => trackEvent("hero_cta", "see_work")}
                  >
                    See the work <ArrowUpRight size={16} />
                  </Link>
                </div>
                <MobileHeroCard />
              </motion.div>
              <motion.div
                className="wb-portrait-stage"
                {...arrive(0.24)}
                style={reduced ? {} : { y: portraitY }}
              >
                <motion.div
                  className="wb-portrait-burst"
                  style={reduced ? {} : { x: backX, y: backY }}
                >
                  <Burst />
                </motion.div>
                <motion.figure
                  className="wb-editorial-portrait"
                  style={{
                    rotate: -2,
                    ...(reduced ? {} : { rotateX, rotateY }),
                  }}
                >
                  <div className="wb-portrait-photo">
                    <span className="wb-portrait-disc" aria-hidden="true" />
                    <img
                      src="/assets/portrait.png"
                      alt="Saswata S. Sengupta wearing round glasses and a black shirt"
                      width="1254"
                      height="1254"
                      loading="eager"
                      fetchPriority="high"
                    />
                  </div>
                  <figcaption>
                    <span>SASWATA S. SENGUPTA</span>
                    <span>BASED IN KOLKATA ↗</span>
                  </figcaption>
                </motion.figure>
                <span className="wb-portrait-tag">
                  Curiosity → clarity → shipped.
                </span>
              </motion.div>
              <motion.div
                className="wb-hero-right"
                style={reduced ? {} : { x: panelX }}
                {...arrive(0.45)}
              >
                <OutcomeCard />
                <div className="wb-role-tags">
                  <span>B2B SaaS</span>
                  <span>D2C</span>
                  <span>AI products</span>
                  <span>Analytics</span>
                </div>
                {!bannerDismissed && (
                  <div className="wb-current-note">
                    <span className="wb-label">
                      CURRENTLY AT UPCORE TECHNOLOGIES
                    </span>
                    <p>Discovery, solutions and delivery.</p>
                    <button
                      onClick={onDismissBanner}
                      aria-label="Dismiss current role note"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
              </motion.div>
            </div>
            <a href="#impact" className="wb-scroll-cue">
              <ArrowDown size={16} />
              <span>THE PROOF IS BELOW</span>
            </a>
          </motion.div>
        </section>
        <BuildsBento />
      </div>
      <div id="impact">
        <ImpactEvidence />
      </div>
    </>
  );
}
