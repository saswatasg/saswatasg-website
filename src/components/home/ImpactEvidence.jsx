import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import AnimatedHeading from "@/components/motion/AnimatedHeading";
const stories = [
  {
    company: "Upcore Technologies",
    role: "Product Manager · Apr 2026–present",
    domain: "ENTERPRISE AI",
    color: "var(--wb-gold)",
    title: "Taking client problems through to delivery.",
    problem:
      "Enterprise interest in AI does not automatically reveal a useful product opportunity.",
    contribution:
      "Built the discovery practice, derived solutions and managed their delivery end to end for 23+ clients.",
    result: "23+ clients · Solution delivery ownership",
    detail: "Discovery → solution definition → delivery",
    to: "/case-studies/upcore-discovery",
    link: "Explore discovery and delivery",
    graphic: "discovery",
  },
  {
    company: "LiveKeeping (IndiaMART)",
    role: "Associate Product Manager · Jan–Mar 2026",
    domain: "B2B SAAS",
    color: "var(--wb-blue)",
    title: "Finding the workflow the product was missing.",
    problem:
      "Paying subscribers were using external tools for core compliance workflows.",
    contribution:
      "Investigated 100K+ API logs, surfaced the native-module adoption gap and brought the evidence to leadership.",
    result: "17:1 E-Way Bill adoption gap identified",
    detail: "Workflow diagnosis → executive decision",
    to: "/case-studies/livekeeping-compliance-gap",
    link: "Explore the case study",
    graphic: "workflow",
  },
  {
    company: "Sierra Living Concepts",
    role: "Product Manager (Growth) · May 2024–Dec 2025",
    domain: "D2C COMMERCE",
    color: "var(--wb-sage)",
    title: "Making a complex purchase easier.",
    problem:
      "Customers reached checkout but encountered friction before completing their purchase.",
    contribution:
      "Combined GA4 funnel data with session evidence, then redesigned fields, validation and trust cues.",
    result: "Checkout abandonment: 73% → 54%",
    detail: "Behavioral evidence → UX changes → outcome",
    to: "/case-studies/cart-checkout",
    link: "Explore the case study",
    graphic: "checkout",
  },
];
// Each story carries a small "editor's desk" drawing of its own evidence,
// built from the published figures: a tally of 23 clients, 17 stamped blocks
// against 1, and a red-pen correction from 73% to 54%. They draw themselves as
// the card scrolls into view (pure CSS, see .wb-story-graphic); without
// scroll-driven animation or with reduced motion, they show finished.
const TALLY = Array.from({ length: 23 }, (_, i) => {
  const group = Math.floor(i / 5);
  const inGroup = i % 5;
  const x = 24 + group * 54;
  if (inGroup === 4) return { d: `M${x - 6} 70L${x + 34} 34`, i };
  return { d: `M${x + inGroup * 9} 30V74`, i };
});

function StoryGraphic({ type }) {
  if (type === "discovery")
    return (
      <svg viewBox="0 0 300 100" className="wb-story-graphic" aria-hidden="true">
        <text x="20" y="16" className="wb-graphic-label">
          CLIENTS, DISCOVERY TO DELIVERY
        </text>
        {TALLY.map((mark) => (
          <path
            key={mark.i}
            d={mark.d}
            pathLength="1"
            className="wb-pen wb-pen-step"
            style={{ "--i": mark.i }}
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        ))}
        <text x="284" y="96" textAnchor="end" className="wb-graphic-figure wb-graphic-small wb-graphic-correction wb-pen-write">
          23+
        </text>
      </svg>
    );
  if (type === "workflow")
    return (
      <svg viewBox="0 0 300 100" className="wb-story-graphic" aria-hidden="true">
        <text x="20" y="16" className="wb-graphic-label">
          E-WAY BILLS, FOR EVERY ONE IN LIVEKEEPING
        </text>
        {Array.from({ length: 17 }, (_, i) => (
          <rect
            key={i}
            x={20 + i * 13}
            y="38"
            width="10"
            height="14"
            className="wb-stamp"
            style={{ "--i": i }}
            fill="currentColor"
          />
        ))}
        <rect x="258" y="38" width="10" height="14" fill="var(--wb-coral, #e85d3a)" className="wb-stamp" style={{ "--i": 17 }} />
        <path
          d="M263 29C278 28 284 40 280 50C276 60 252 62 246 51C240 40 250 30 266 31"
          pathLength="1"
          className="wb-pen wb-pen-late"
          stroke="#a5432e"
          strokeWidth="2.5"
          strokeLinecap="round"
          fill="none"
        />
        <text x="20" y="74" className="wb-graphic-label">TALLY · 17</text>
        <text x="284" y="74" textAnchor="end" className="wb-graphic-label">LIVEKEEPING · 1</text>
      </svg>
    );
  return (
    <svg viewBox="0 0 300 100" className="wb-story-graphic" aria-hidden="true">
      <text x="20" y="16" className="wb-graphic-label">
        CHECKOUT ABANDONMENT
      </text>
      <text x="22" y="72" className="wb-graphic-figure">
        73%
      </text>
      <path
        d="M16 58C46 52 82 50 118 46"
        pathLength="1"
        className="wb-pen"
        stroke="#a5432e"
        strokeWidth="5"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d="M134 56H168M160 49L168 56L160 63"
        pathLength="1"
        className="wb-pen wb-pen-late"
        stroke="#a5432e"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <text x="180" y="74" className="wb-graphic-figure wb-graphic-correction wb-pen-write">
        54%
      </text>
    </svg>
  );
}
export default function ImpactEvidence() {
  return (
    <section
      className="wb-selected-work"
      aria-labelledby="wb-selected-work-title"
    >
      <div className="wb-section-heading">
        <div>
          <span className="wb-label">SELECTED WORK</span>
          <AnimatedHeading id="wb-selected-work-title">
            Different products.
            <br />
            <em>Decisions that matter.</em>
          </AnimatedHeading>
        </div>
      </div>
      <div className="wb-story-grid">
        {stories.map((story, i) => (
          <article
            className="wb-work-story"
            key={story.company}
          >
            <div
              className="wb-story-top"
              style={{ backgroundColor: story.color }}
            >
              <div className="wb-story-domain">
                <span className="wb-label">{story.domain}</span>
                <span className="wb-label">0{i + 1}</span>
              </div>
              <strong>{story.company}</strong>
              <span className="wb-story-role">{story.role}</span>
              <StoryGraphic type={story.graphic} />
            </div>
            <div className="wb-story-body">
              <h3>{story.title}</h3>
              <p className="wb-story-problem">{story.problem}</p>
              <div className="wb-story-contribution">
                <span className="wb-label">MY CONTRIBUTION</span>
                <p>{story.contribution}</p>
              </div>
              <div className="wb-story-result">
                <strong>{story.result}</strong>
                <span>{story.detail}</span>
              </div>
              <Link className="wb-inline-link" to={story.to}>
                {story.link}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="wb-selected-work-bottom">
        <Link to="/work" className="wb-button wb-button-paper">
          Explore all work <ArrowUpRight size={17} />
        </Link>
      </div>
    </section>
  );
}
