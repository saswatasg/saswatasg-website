import React from "react";

// Original vector compositions informed by Bengal's alpana and stitched motifs.
// Decorative, never presented as photographs or traditional artisan originals.
export function Alpana({ className = "" }) {
  return (
    <svg
      className={`alpana ${className}`}
      viewBox="0 0 500 500"
      aria-hidden="true"
    >
      <g fill="none" stroke="currentColor" strokeWidth="1.4">
        <circle
          cx="250"
          cy="250"
          r="219"
          strokeDasharray="1 9"
          strokeLinecap="round"
        />
        <circle cx="250" cy="250" r="205" />
        <circle cx="250" cy="250" r="176" strokeDasharray="4 6" />
        {Array.from({ length: 24 }, (_, i) => (
          <g key={i} transform={`rotate(${i * 15} 250 250)`}>
            <path d="M250 46q-19 23 0 45q19-22 0-45Z" />
            <path d="M250 58v24" />
            <circle cx="250" cy="28" r="3" fill="currentColor" stroke="none" />
          </g>
        ))}
        {Array.from({ length: 12 }, (_, i) => (
          <path
            key={i}
            d="M250 100q-13 12 0 23q13-11 0-23Z"
            transform={`rotate(${i * 30} 250 250)`}
          />
        ))}
      </g>
    </svg>
  );
}
export function RiverBoat({ className = "" }) {
  return (
    <svg
      className={`journal-boat ${className}`}
      viewBox="0 0 400 220"
      aria-hidden="true"
    >
      <circle cx="306" cy="57" r="32" fill="#cf9a48" />
      <g fill="none" stroke="#8f3f55" strokeWidth="1.5" strokeLinecap="round">
        <path d="M14 181q28-13 56 0t56 0t56 0t56 0t56 0t56 0M34 199q28-13 56 0t56 0t56 0t56 0t56 0" />
        <path d="M303 12v-8m34 37 8-3m-66-9-6-6" />
      </g>
      <path d="M65 144q126 67 253-7l-29 40H107Z" fill="#343955" />
      <path d="M125 139q41-88 83-13l-13 13Z" fill="#a7b9aa" />
      <path
        d="M204 40v107M204 45q64 29 58 81h-58Z"
        fill="#fcf8f0"
        stroke="#8f3f55"
        strokeWidth="2"
      />
      <path
        d="m202 45-38 81h38"
        fill="#ead4d0"
        stroke="#8f3f55"
        strokeWidth="2"
      />
      <path
        d="M116 142h170"
        stroke="#cf9a48"
        strokeWidth="3"
        strokeDasharray="4 5"
      />
      <path
        d="m74 76 8-5 8 5m26-13 8-5 8 5"
        fill="none"
        stroke="#343955"
        strokeWidth="2"
      />
    </svg>
  );
}
export function JournalArt({ variant = "about" }) {
  return (
    <svg
      className={`journal-art journal-art-${variant}`}
      viewBox="0 0 360 320"
      aria-hidden="true"
    >
      <defs>
        <pattern
          id={`stitch-${variant}`}
          width="14"
          height="14"
          patternUnits="userSpaceOnUse"
        >
          <path d="M2 7h5" stroke="#8f3f55" strokeWidth=".7" opacity=".22" />
        </pattern>
      </defs>
      <rect width="360" height="320" rx="40" fill={`url(#stitch-${variant})`} />
      {variant === "photography" ? (
        <>
          <path d="M65 265V116a115 115 0 0 1 230 0v149Z" fill="#a7b9aa" />
          <path d="M81 250V117a99 99 0 0 1 198 0v133Z" fill="#fcf8f0" />
          <circle cx="221" cy="105" r="33" fill="#cf9a48" />
          <path d="M82 215q63-90 116-6t82-6v47H82Z" fill="#b4c1b4" />
          <path d="M81 233q61-56 106-3t92-5v25H81Z" fill="#343955" />
          <path d="M180 24v226M81 149h198" stroke="#8f3f55" strokeWidth="5" />
          <path
            d="M48 268h264"
            stroke="#8f3f55"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M307 248v-87m0 26q-38-22-18-38 27 7 18 38Zm0 30q39-26 19-40-30 12-19 40Z"
            fill="#a7b9aa"
            stroke="#343955"
            strokeWidth="1"
          />
        </>
      ) : variant === "writing" ? (
        <>
          <ellipse
            cx="180"
            cy="265"
            rx="129"
            ry="13"
            fill="#343955"
            opacity=".08"
          />
          <g transform="rotate(-8 180 160)">
            <rect
              x="63"
              y="76"
              width="210"
              height="184"
              rx="14"
              fill="#8f3f55"
            />
            <path
              d="M74 84q50-21 105 0 48-21 83 0v160q-39-16-83 0-54-16-105 0Z"
              fill="#fcf8f0"
            />
            <path d="M179 84v160" stroke="#cf9a48" strokeWidth="2" />
            {[114, 136, 158, 180, 202].map((y) => (
              <path
                key={y}
                d={`M93 ${y}h66m39 0h46`}
                stroke="#a7b9aa"
                strokeWidth="2"
                strokeLinecap="round"
              />
            ))}
          </g>
          <path d="m229 211 70-123 14 8-70 123-16 10Z" fill="#cf9a48" />
          <path d="m227 229 16-10-11-7Z" fill="#343955" />
          <path
            d="M77 87Q21 24 65 35q37 23 12 52Zm0 0Q105 17 126 43q1 32-49 44Z"
            fill="#a7b9aa"
          />
        </>
      ) : variant === "cinema" ? (
        <>
          <path d="m187 141 147-66v177l-147-67Z" fill="#cf9a48" opacity=".24" />
          <circle cx="91" cy="91" r="46" fill="#8f3f55" />
          <circle cx="190" cy="91" r="46" fill="#8f3f55" />
          {[91, 190].map((x) => (
            <g key={x} fill="#fcf8f0">
              {[0, 72, 144, 216, 288].map((a) => (
                <circle
                  key={a}
                  cx={x}
                  cy="65"
                  r="10"
                  transform={`rotate(${a} ${x} 91)`}
                />
              ))}
              <circle cx={x} cy="91" r="5" />
            </g>
          ))}
          <rect x="59" y="135" width="165" height="78" rx="17" fill="#343955" />
          <rect x="214" y="151" width="26" height="44" rx="9" fill="#8f3f55" />
          <path
            d="m97 213-23 61m108-61 23 61"
            stroke="#343955"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <rect x="83" y="152" width="89" height="6" rx="3" fill="#a7b9aa" />
          <circle cx="190" cy="181" r="8" fill="#cf9a48" />
          <path d="M262 48h43m-21-21v43" stroke="#cf9a48" strokeWidth="1.5" />
        </>
      ) : (
        <>
          <ellipse
            cx="173"
            cy="266"
            rx="118"
            ry="13"
            fill="#8f3f55"
            opacity=".1"
          />
          <ellipse cx="173" cy="247" rx="107" ry="12" fill="#ead4d0" />
          <path d="M83 144h165l-17 85q-9 26-66 26-57 0-66-26Z" fill="#8f3f55" />
          <path
            d="M245 158q70-8 52 46-10 29-62 21"
            fill="none"
            stroke="#8f3f55"
            strokeWidth="12"
          />
          <ellipse cx="165" cy="144" rx="83" ry="16" fill="#ead4d0" />
          <ellipse cx="165" cy="146" rx="67" ry="9" fill="#cf9a48" />
          <g
            className="tea-steam"
            fill="none"
            stroke="#8f3f55"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M125 117q-20-20 0-39t0-37M166 113q20-20 0-39t0-37M203 117q-20-20 0-39t0-37" />
          </g>
          {[125, 165, 205].map((x) => (
            <g key={x} transform={`translate(${x} 190)`}>
              <path
                d="M0-18q-13 15 0 28 13-13 0-28Z"
                fill="none"
                stroke="#fcf8f0"
              />
              <circle cy="19" r="2" fill="#cf9a48" />
            </g>
          ))}
          <path d="m296 103 9-24 9 24-9 25Z" fill="#a7b9aa" />
        </>
      )}
    </svg>
  );
}
