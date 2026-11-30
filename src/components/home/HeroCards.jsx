import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

// The hero's two cards: the positioning line, and three results that each
// link to the work behind them. Both are static, so the first screen reads at
// a glance and says the same thing to every visitor.
export const proof = [
  {
    value: "73% → 54%",
    // Struck through by the red pen, then counted down from 73 to 54.
    count: { struck: "73%", from: 73, to: 54, suffix: "%" },
    label: "Checkout abandonment",
    company: "Sierra Living Concepts",
    to: "/case-studies/cart-checkout",
  },
  {
    value: "17:1",
    count: { from: 0, to: 17, suffix: ":1" },
    label: "Adoption gap surfaced",
    company: "LiveKeeping (IndiaMART)",
    to: "/case-studies/livekeeping-compliance-gap",
  },
  {
    value: "23+",
    count: { from: 0, to: 23, suffix: "+" },
    label: "Clients, discovery to delivery",
    company: "Upcore Technologies",
    to: "/case-studies/upcore-discovery",
  },
];

export function PositionCard() {
  return (
    <div className="wb-position-panel wb-position-static">
      <span className="wb-label">PRODUCT MANAGER · AI &amp; GROWTH</span>
      <h2>
        Find the
        <br />
        problem.
        <br />
        <em>
          Ship the
          <br />
          outcome.
        </em>
      </h2>
      <p>
        I find the problem nobody’s measuring, then ship the fix that moves the
        number that matters.
      </p>
    </div>
  );
}

// The visible number is drawn by CSS (a registered custom property counted
// through counter()), so the prerendered page already shows the final value
// and browsers without support simply show it still. Screen readers and
// search engines read the plain value beside it.
function CountedValue({ count }) {
  return (
    <span className="wb-count-wrap" aria-hidden="true">
      {count.struck && (
        <>
          <s className="wb-pen-strike">{count.struck}</s>
          <span className="wb-count-arrow">→</span>
        </>
      )}
      <span
        className="wb-count"
        // Reserve the final width so counting never nudges the label beside it.
        style={{
          "--from": count.from,
          "--to": count.to,
          "--w": `${String(count.to).length + count.suffix.length}`,
        }}
        data-suffix={count.suffix}
      />
    </span>
  );
}

// The count plays on first paint. If the card is below the fold at that
// moment (phones), it plays again the first time it scrolls into view,
// while still unseen, so nobody watches a finished number jump back.
function useReplayWhenSeen(ref) {
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return undefined;
    let first = true;
    let wake = null;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (first) {
          first = false;
          if (entry.isIntersecting) {
            io.disconnect();
            // Wide screens counted at first paint. Narrow ones keep the first
            // screen still, then count once the visitor starts to scroll or
            // touches the page.
            if (window.matchMedia("(min-width: 900px)").matches) return;
            wake = () => {
              el.classList.add("is-replay");
              window.removeEventListener("scroll", wake);
              window.removeEventListener("pointerdown", wake);
            };
            window.addEventListener("scroll", wake, { passive: true, once: true });
            window.addEventListener("pointerdown", wake, { passive: true, once: true });
            return;
          }
          el.classList.add("is-waiting");
          return;
        }
        if (!entry.isIntersecting) return;
        el.classList.remove("is-waiting");
        el.classList.add("is-replay");
        io.disconnect();
      },
      // Start as the card's edge appears, so the count reset happens
      // before the numbers are in view.
      { threshold: 0 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (wake) {
        window.removeEventListener("scroll", wake);
        window.removeEventListener("pointerdown", wake);
      }
    };
  }, [ref]);
}

export function ProofCard({ className = "" }) {
  const card = useRef(null);
  useReplayWhenSeen(card);
  return (
    <div ref={card} className={`wb-proof-panel ${className}`.trim()}>
      <span className="wb-label">THE PROOF, IN THREE NUMBERS</span>
      <ul className="wb-proof-list">
        {proof.map((item) => (
          <li key={item.to}>
            <Link to={item.to}>
              <strong className="wb-proof-value">
                <span className="sr-only">{item.value}</span>
                <CountedValue count={item.count} />
              </strong>
              <span className="wb-proof-text">
                <b>{item.label}</b>
                {item.company}
              </span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
