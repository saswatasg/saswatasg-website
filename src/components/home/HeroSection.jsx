import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import {
  motion,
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
import PortraitImage from "@/components/PortraitImage";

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
  return (
    <>
      <div
        ref={layers}
        className="wb-hero-layers is-layered"
      >
        <section ref={root} className="wb-hero" aria-label="Meet Saswata">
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
            <div className="wb-edition">
              <span>PRODUCT MANAGER</span>
              <span>ENTERPRISE AI / SAAS / COMMERCE</span>
            </div>
            <div className="wb-masthead">
              <h1>
                <span>SASWATA</span>
                <span className="sr-only">
                  {" "}
                  S. Sengupta, Product Manager, AI &amp; Growth
                </span>
              </h1>
            </div>
            <div className="wb-hero-stage">
              <div className="wb-hero-left">
                <div className="wb-mobile-hero-intro">
                  <h2>Product Manager</h2>
                  <p>
                    I turn complex problems into useful products, from discovery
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
              </div>
              <div className="wb-portrait-stage">
                <div className="wb-portrait-burst">
                  <Burst />
                </div>
                <figure className="wb-editorial-portrait">
                  <div className="wb-portrait-photo">
                    <span className="wb-portrait-disc" aria-hidden="true" />
                    <PortraitImage
                      priority
                      alt="Saswata S. Sengupta wearing round glasses and a black shirt"
                    />
                  </div>
                  <figcaption>
                    <span>SASWATA S. SENGUPTA</span>
                    <span>BASED IN KOLKATA ↗</span>
                  </figcaption>
                </figure>
                <span className="wb-portrait-tag">
                  Curiosity → clarity → shipped.
                </span>
              </div>
              <div className="wb-hero-right">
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
              </div>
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
