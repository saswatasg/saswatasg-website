import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import AnimatedHeading from "@/components/motion/AnimatedHeading";
import { recommendations, RECOMMENDATIONS_URL } from "@/data/recommendations";

const TONES = ["gold", "sage", "blue", "clay", "lilac"];

// The highlight sentence gets the site's marker, inside the full text, so the
// recommendation is never shortened or quoted out of context.
function Marked({ text, highlight }) {
  const at = highlight ? text.indexOf(highlight) : -1;
  if (at < 0) return text;
  return (
    <>
      {text.slice(0, at)}
      <mark className="wb-rec-mark">{highlight}</mark>
      {text.slice(at + highlight.length)}
    </>
  );
}

const initials = (name) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2);

function RecCard({ rec, tone }) {
  return (
    <figure className="wb-rec" style={{ "--wb-rec-tone": `var(--wb-${tone})` }}>
      <span className="wb-rec-relation">{rec.relation}</span>
      <blockquote cite={rec.linkedin} className="wb-rec-quote">
        <p>
          <span className="wb-rec-mark">“{rec.highlight}”</span>
        </p>
      </blockquote>
      <figcaption>
        <span className="wb-rec-initials" aria-hidden="true">
          {initials(rec.name)}
        </span>
        <span className="wb-rec-who">
          <a href={rec.linkedin} target="_blank" rel="noopener noreferrer">
            {rec.name}
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <span>
            {rec.role}, {rec.company}
          </span>
        </span>
        <time className="wb-rec-date">{rec.date}</time>
      </figcaption>
      {/* The full text stays in the page; it opens in place. */}
      <details className="wb-rec-full">
        <summary>Read the full recommendation</summary>
        <div>
          {rec.paragraphs.map((para) => (
            <p key={para.slice(0, 32)}>
              <Marked text={para} highlight={rec.highlight} />
            </p>
          ))}
        </div>
      </details>
    </figure>
  );
}

const cards = recommendations.map((rec, i) => (
  <li key={rec.name}>
    <RecCard rec={rec} tone={TONES[i % TONES.length]} />
  </li>
));

// The strip glides on its own once the app is running: a second, hidden copy
// of the cards is added in the browser so the loop is seamless (the page HTML
// keeps one copy of each). It runs only while on screen, pauses on hover,
// keyboard focus, touch and while a card is open, and never moves for
// visitors who prefer reduced motion: they get a plain scrollable row.
function useGlide(strip) {
  const [loop, setLoop] = useState(false);
  useEffect(() => {
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setLoop(true);
  }, []);
  useEffect(() => {
    const el = strip.current;
    if (!loop || !el || typeof IntersectionObserver === "undefined") return undefined;
    const io = new IntersectionObserver(([entry]) =>
      el.classList.toggle("is-running", entry.isIntersecting),
    );
    io.observe(el);
    let release = 0;
    const hold = () => {
      clearTimeout(release);
      el.classList.add("is-held");
    };
    const letGo = () => {
      clearTimeout(release);
      release = setTimeout(() => {
        if (!el.querySelector("details[open]")) el.classList.remove("is-held");
      }, 3000);
    };
    const toggled = () => (el.querySelector("details[open]") ? hold() : letGo());
    el.addEventListener("pointerdown", hold);
    el.addEventListener("pointerup", letGo);
    el.addEventListener("pointercancel", letGo);
    // "toggle" does not bubble; listen while it travels down.
    el.addEventListener("toggle", toggled, true);
    return () => {
      io.disconnect();
      clearTimeout(release);
      el.removeEventListener("pointerdown", hold);
      el.removeEventListener("pointerup", letGo);
      el.removeEventListener("pointercancel", letGo);
      el.removeEventListener("toggle", toggled, true);
    };
  }, [loop, strip]);
  return loop;
}

const makeInert = (node) => node?.setAttribute("inert", "");

export default function Recommendations() {
  const strip = useRef(null);
  const loop = useGlide(strip);
  return (
    <section id="recommendations" className="wb-recs" aria-labelledby="wb-recs-title">
      <div className="wb-section-heading wb-recs-head has-action">
        <div>
          <span className="wb-label">PEOPLE I’VE WORKED WITH</span>
          <AnimatedHeading id="wb-recs-title">Good work is a team sport.</AnimatedHeading>
          <p className="wb-recs-intro">
            {recommendations.length} recommendations from a manager, a designer who
            reported to me, a teammate and people I worked with across companies.
            One sentence from each, as written on LinkedIn; open a card for the full text.
          </p>
        </div>
        <a
          className="wb-button wb-button-paper"
          href={RECOMMENDATIONS_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          All on LinkedIn <ArrowUpRight size={16} />
        </a>
      </div>
      <div ref={strip} className={`wb-recs-strip ${loop ? "is-looping" : ""}`.trim()}>
        <div className="wb-recs-track">
          <ul className="wb-recs-set">{cards}</ul>
          {loop && (
            <ul className="wb-recs-set" aria-hidden="true" ref={makeInert}>
              {cards}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
