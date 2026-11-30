import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Calendar } from "lucide-react";
import { openScheduleBooking } from "@/utils/openCalendar";
import { trackEvent } from "@/utils/analytics";
import ImpactEvidence from "./ImpactEvidence";
import BuildsBento from "./BuildsBento";
import { PositionCard, ProofCard } from "./HeroCards";
import PortraitImage from "@/components/PortraitImage";

const WORDMARK = "SASWATA".split("");

// Results and places that run along the ticker under the hero. Every figure
// here also appears, with its context, in a case study or on /builds.
const TICKER = [
  "Upcore Technologies",
  "23+ clients, discovery to delivery",
  "LiveKeeping (IndiaMART)",
  "17:1 adoption gap surfaced",
  "Sierra Living Concepts",
  "Checkout abandonment 73% → 54%",
  "480K sessions analysed",
  "Webinar sign-ups +51%",
  "DhanPlan · 400+ monthly users",
  "Meldstead · 180+ beta users",
];

// The strip only moves while it is on screen: an always-running animation
// keeps the main thread busy during page load and costs PageSpeed points.
function Ticker() {
  const strip = useRef(null);
  useEffect(() => {
    const el = strip.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) => {
      el.classList.toggle("is-running", entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const items = (copy) =>
    TICKER.map((item) => (
      <li key={`${copy}-${item}`}>
        <span>{item}</span>
        <i aria-hidden="true" />
      </li>
    ));
  return (
    <div ref={strip} className="wb-ticker" role="region" aria-label="Highlights">
      <div className="wb-ticker-track">
        <ul>{items("a")}</ul>
        <ul aria-hidden="true">{items("b")}</ul>
      </div>
    </div>
  );
}

// The polaroid leans a few degrees toward the pointer. Only for a mouse or
// trackpad, and never with reduced motion.
function usePortraitTilt(stage) {
  useEffect(() => {
    const el = stage.current;
    if (!el) return undefined;
    const ok = window.matchMedia(
      "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (min-width: 900px)",
    );
    if (!ok.matches) return undefined;
    const hero = el.closest(".wb-hero");
    let frame = 0;
    const move = (event) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const box = el.getBoundingClientRect();
        const x = (event.clientX - (box.left + box.width / 2)) / window.innerWidth;
        const y = (event.clientY - (box.top + box.height / 2)) / window.innerHeight;
        el.style.setProperty("--tilt-x", `${(x * 10).toFixed(2)}deg`);
        el.style.setProperty("--tilt-y", `${(-y * 8).toFixed(2)}deg`);
      });
    };
    const reset = () => {
      el.style.setProperty("--tilt-x", "0deg");
      el.style.setProperty("--tilt-y", "0deg");
    };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", reset);
    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", reset);
    };
  }, [stage]);
}

// The hero: name, positioning, portrait and the three numbers that prove it.
export default function HeroSection() {
  const stage = useRef(null);
  usePortraitTilt(stage);
  return (
    <>
        <section className="wb-hero" aria-label="Meet Saswata">
          <div className="wb-hero-sheet-wrap" aria-hidden="true">
            <div className="wb-hero-sheet" />
          </div>
          <div className="wb-hero-inner">
            <div className="wb-masthead">
              <h1>
                {/* Letters settle in on load and lift on hover (motion-polish.css). */}
                <span className="wb-wordmark" aria-hidden="true">
                  {WORDMARK.map((letter, i) => (
                    <span key={i} className="wb-wm-letter" style={{ "--i": i }}>
                      {letter}
                    </span>
                  ))}
                </span>
                <span className="sr-only">
                  Saswata S. Sengupta, Product Manager, AI &amp; Growth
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
                <ProofCard className="wb-proof-mobile" />
              </div>
              <div className="wb-portrait-stage" ref={stage}>
                <figure className="wb-editorial-portrait">
                  <div className="wb-portrait-photo">
                    <span className="wb-portrait-disc" aria-hidden="true" />
                    <PortraitImage
                      priority
                      alt="Saswata S. Sengupta wearing round glasses and a black shirt"
                    />
                  </div>
                  <figcaption>
                    <span>BASED IN KOLKATA, INDIA</span>
                  </figcaption>
                </figure>
              </div>
              <div className="wb-hero-right">
                <ProofCard />
              </div>
            </div>
          </div>
        </section>
        <Ticker />
        <div id="impact" className="wb-work-sheet">
          <ImpactEvidence />
        </div>
      <BuildsBento />
    </>
  );
}
