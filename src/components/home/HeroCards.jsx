import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

// The hero's two cards: the positioning line, and three results that each
// link to the work behind them. Both are static, so the first screen reads at
// a glance and says the same thing to every visitor.
export const proof = [
  {
    value: "73% → 54%",
    label: "Checkout abandonment",
    company: "Sierra Living Concepts",
    to: "/case-studies/cart-checkout",
  },
  {
    value: "17:1",
    label: "Adoption gap surfaced",
    company: "LiveKeeping (IndiaMART)",
    to: "/case-studies/livekeeping-compliance-gap",
  },
  {
    value: "23+",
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
      <span className="wb-card-pin">DISCOVER → DELIVER</span>
    </div>
  );
}

export function ProofCard({ className = "" }) {
  return (
    <div className={`wb-proof-panel ${className}`.trim()}>
      <span className="wb-label">THE PROOF, IN THREE NUMBERS</span>
      <ul className="wb-proof-list">
        {proof.map((item) => (
          <li key={item.to}>
            <Link to={item.to}>
              <strong className="wb-proof-value">{item.value}</strong>
              <span className="wb-proof-text">
                <b>{item.label}</b>
                {item.company}
              </span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
