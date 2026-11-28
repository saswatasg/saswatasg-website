import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, ArrowDown, Calendar } from "lucide-react";
import { openScheduleBooking } from "@/utils/openCalendar";
import { trackEvent } from "@/utils/analytics";
import ImpactEvidence from "./ImpactEvidence";
import BuildsBento from "./BuildsBento";
import { PositionCard, ProofCard } from "./HeroCards";
import PortraitImage from "@/components/PortraitImage";

// The hero is the first sheet of the home page's paper stack (Home.jsx):
// as the next sheet slides over it, useSheetStack makes it recede.
export default function HeroSection() {
  return (
    <>
        <section className="wb-hero" aria-label="Meet Saswata">
          <div className="wb-hero-sheet-wrap" aria-hidden="true">
            <div className="wb-hero-sheet" />
          </div>
          <div className="wb-hero-inner">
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
                <ProofCard className="wb-proof-mobile" />
              </div>
              <div className="wb-portrait-stage">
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
                <ProofCard />
              </div>
            </div>
            <a href="#impact" className="wb-scroll-cue">
              <ArrowDown size={16} />
              <span>THE PROOF IS BELOW</span>
            </a>
          </div>
        </section>
        <div id="impact" className="wb-work-sheet">
          <ImpactEvidence />
        </div>
      <BuildsBento />
    </>
  );
}
