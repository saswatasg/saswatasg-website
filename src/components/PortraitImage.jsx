import React from "react";
import avif360 from "@/assets/img/portrait-360.avif";
import avif420 from "@/assets/img/portrait-420.avif";
import avif540 from "@/assets/img/portrait-540.avif";
import avif720 from "@/assets/img/portrait-720.avif";
import webp360 from "@/assets/img/portrait-360.webp";
import webp420 from "@/assets/img/portrait-420.webp";
import webp540 from "@/assets/img/portrait-540.webp";
import webp720 from "@/assets/img/portrait-720.webp";

// Responsive portrait (built by tools/optimize-images.mjs): AVIF with a WebP
// fallback, sized for the hero and About frames.
const sets = {
  avif: `${avif360} 360w, ${avif420} 420w, ${avif540} 540w, ${avif720} 720w`,
  webp: `${webp360} 360w, ${webp420} 420w, ${webp540} 540w, ${webp720} 720w`,
};
const srcSet = (type) => sets[type];

export default function PortraitImage({
  alt,
  priority = false,
  sizes = "(max-width: 699px) 72vw, 380px",
}) {
  return (
    <picture className="wb-portrait-picture">
      <source type="image/avif" srcSet={srcSet("avif")} sizes={sizes} />
      <source type="image/webp" srcSet={srcSet("webp")} sizes={sizes} />
      <img
        src={webp540}
        alt={alt}
        width="720"
        height="720"
        loading={priority ? "eager" : "lazy"}
        decoding={priority ? "sync" : "async"}
        // React 18 only forwards the lowercase HTML attribute.
        // eslint-disable-next-line react/no-unknown-property
        fetchpriority={priority ? "high" : undefined}
      />
    </picture>
  );
}
