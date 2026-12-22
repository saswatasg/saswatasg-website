import React from "react";
import { ArrowUpRight } from "lucide-react";

// Builds with a live site, and the size of their captured screenshot
// (tools/capture-build-screenshots.mjs writes public/builds/live/<id>.*).
export const LIVE_PREVIEWS = {
  DhanPlan: { id: "dhanplan", url: "https://www.dhanplan.in/", h: 1269 },
  Meldstead: { id: "meldstead", url: "https://meldstead.com/", h: 1800 },
  Lintel: { id: "lintel", url: "https://lintel.saswatasg.com/", h: 1800 },
  Moyur: { id: "moyur", url: "https://moyur.saswatasg.com/", h: 600 },
  "Inventory Leveling Agent": {
    id: "inventory-leveling-agent",
    url: "https://inventory-leveling-agent-gamma.vercel.app",
    h: 600,
  },
  "Pixel Display Controller": {
    id: "pixel-display-controller",
    url: "https://pixel-display-dun.vercel.app",
    h: 600,
  },
  Intent: { id: "intent", url: "https://intent-app-o5nw.vercel.app", h: 633 },
  "11 PM Cinema": { id: "11-pm-cinema", url: "https://movie-sugest.vercel.app", h: 600 },
};

// A browser window onto the real site. Tall pages pan from top to bottom as
// the card scrolls through the viewport, so the whole page is seen and none
// of it is cropped away for good.
export default function LivePreview({ name, priority = false }) {
  const preview = LIVE_PREVIEWS[name];
  if (!preview) return null;
  const host = new URL(preview.url).host.replace(/^www\./, "");
  const tall = preview.h > 640;
  return (
    <a
      className={`wb-live ${tall ? "is-tall" : ""}`}
      href={preview.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="sr-only">Open {name} live site (opens in a new tab)</span>
      <span className="wb-live-bar" aria-hidden="true">
        <span className="wb-live-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="wb-live-url">{host}</span>
        <span className="wb-live-tag">
          <span className="wb-live-pulse" />
          Live
        </span>
      </span>
      <span className="wb-live-screen">
        <picture>
          {/* type, srcset, sizes in this order: the prerender preloads the
              priority preview by matching it (scripts/prerender.mjs). */}
          <source
            type="image/avif"
            srcSet={`/builds/live/${preview.id}-640.avif 640w, /builds/live/${preview.id}.avif 960w`}
            sizes="(min-width: 1100px) 520px, (min-width: 700px) 45vw, 92vw"
          />
          <img
            src={`/builds/live/${preview.id}.webp`}
            srcSet={`/builds/live/${preview.id}-640.webp 640w, /builds/live/${preview.id}.webp 960w`}
            sizes="(min-width: 1100px) 520px, (min-width: 700px) 45vw, 92vw"
            alt={`The ${name} website, captured from ${host}`}
            width="960"
            height={preview.h}
            loading={priority ? "eager" : "lazy"}
            decoding={priority ? "sync" : "async"}
            // React 18 only forwards the lowercase HTML attribute.
            // eslint-disable-next-line react/no-unknown-property
            fetchpriority={priority ? "high" : undefined}
          />
        </picture>
        <span className="wb-live-visit" aria-hidden="true">
          Visit {host} <ArrowUpRight size={16} />
        </span>
      </span>
    </a>
  );
}
