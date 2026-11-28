import React from "react";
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

// Every recommendation in full, laid out as a wall rather than a scroller,
// so nothing sits hidden off to the side.
export default function Recommendations() {
  return (
    <section id="recommendations" className="wb-recs" aria-labelledby="wb-recs-title">
      <div className="wb-section-heading wb-recs-head">
        <div>
          <span className="wb-label">PEOPLE I’VE WORKED WITH</span>
          <AnimatedHeading id="wb-recs-title">Good work is a team sport.</AnimatedHeading>
          <p className="wb-recs-intro">
            {recommendations.length} recommendations from a manager, a designer who
            reported to me, a teammate and people I worked with across companies.
            Quoted in full, as written on LinkedIn.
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
      <div className="wb-recs-wall">
        {recommendations.map((rec, i) => (
          <figure
            key={rec.name}
            className={`wb-rec ${i === 0 ? "is-featured" : ""}`}
            style={{ "--wb-rec-tone": `var(--wb-${TONES[i % TONES.length]})` }}
          >
            <span className="wb-rec-relation">{rec.relation}</span>
            <blockquote cite={rec.linkedin}>
              {rec.paragraphs.map((para) => (
                <p key={para.slice(0, 32)}>
                  <Marked text={para} highlight={rec.highlight} />
                </p>
              ))}
            </blockquote>
            <figcaption>
              <span className="wb-rec-initials" aria-hidden="true">
                {initials(rec.name)}
              </span>
              <span className="wb-rec-who">
                <a href={rec.linkedin} target="_blank" rel="noopener noreferrer">
                  {rec.name}
                  <ArrowUpRight size={13} aria-hidden="true" />
                </a>
                <span>
                  {rec.role}, {rec.company}
                </span>
              </span>
              <time className="wb-rec-date">{rec.date}</time>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
