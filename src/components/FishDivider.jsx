import React from "react";

// A Bengali fish between two lines of water. Decorative, used once on About.
export default function FishDivider({ className = "" }) {
  return (
    <svg
      className={`wb-fish-divider ${className}`}
      viewBox="0 0 1000 70"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M0 30q25-28 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0M600 30q25-28 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path d="M443 32q47-51 95 0-48 51-95 0l-35-22v44z" fill="currentColor" />
      <circle cx="522" cy="30" r="4" fill="var(--wb-paper, #f5f2ec)" />
      <path
        d="M469 15l18 17-18 17M487 13l18 19-18 19"
        fill="none"
        stroke="var(--wb-paper, #f5f2ec)"
        strokeWidth="2"
      />
    </svg>
  );
}
