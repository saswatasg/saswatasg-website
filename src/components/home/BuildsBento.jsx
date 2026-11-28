import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Boxes } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { productEvidence } from "@/data/professionalProfile";
import { openSourceProjects } from "@/data/projectsData";
import AnimatedHeading from "@/components/motion/AnimatedHeading";
import useTilt from "@/components/motion/useTilt";
import { trackEvent } from "@/utils/analytics";

// Independent products only; client and employer work lives on /work and /builds.
const builds = [
  {
    id: "dhanplan",
    name: "DhanPlan",
    href: "https://www.dhanplan.in/",
    status: "Live",
    live: true,
    line: "A free retirement planner for India: will your money last, and what closes the gap?",
    metric: productEvidence.dhanplan.metrics[0],
    video: "/assets/builds/dhanplan.mp4",
    poster: "/assets/builds/dhanplan.jpg",
    layout: "wide",
  },
  {
    id: "meldstead",
    name: "Meldstead",
    href: "https://meldstead.com/",
    status: "Beta",
    line: "Docs, tasks, whiteboards and timelines in one project you share with a link.",
    metric: productEvidence.meldstead.metrics[0],
    video: "/assets/builds/meldstead.mp4",
    poster: "/assets/builds/meldstead.jpg",
    layout: "wide",
  },
  {
    id: "lintel",
    name: "Lintel",
    href: "https://lintel.saswatasg.com/",
    status: "In App Store review",
    line: "A Mac app in the notch: voice typing, meeting notes, a teleprompter and focus.",
    video: null,
    poster: "/assets/builds/lintel.jpg",
    layout: "wide",
  },
  {
    id: "pixel",
    name: "Pixel Display",
    href: "https://pixel-display-dun.vercel.app/",
    status: "Hardware MVP",
    line: "A web studio for a 32×32 Bluetooth display.",
    video: "/assets/builds/pixel.mp4",
    poster: "/assets/builds/pixel.jpg",
    layout: "small",
  },
];
const featured = new Set([
  "DhanPlan",
  "Meldstead",
  "Lintel",
  "Pixel Display Controller",
]);
const moreBuilds = openSourceProjects.filter(
  (p) => !featured.has(p.name) && p.group !== "client",
);

// Muted loops play only while visible, and never for reduced motion or Save-Data.
function LoopVideo({ src, poster, label }) {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const video = ref.current;
    if (!video || reduced || navigator.connection?.saveData) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.35 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduced]);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      aria-label={label}
    />
  );
}

function BentoCard({ build, index }) {
  const tilt = useTilt({ max: build.layout === "small" ? 6 : 4 });
  const reduced = useReducedMotion();
  return (
    <motion.a
      href={build.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`wb-bento-card wb-bento-${build.layout} wb-bento-${build.id}`}
      onClick={() => trackEvent("homepage_builds", "open_product", build.name)}
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.5,
        delay: index * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      {...tilt}
    >
      <div className="wb-bento-media">
        {build.video ? (
          <LoopVideo
            src={build.video}
            poster={build.poster}
            label={`${build.name} in use`}
          />
        ) : (
          <img
            src={build.poster}
            alt={`${build.name} website`}
            width="960"
            height="600"
            loading="lazy"
            decoding="async"
          />
        )}
      </div>
      <div className="wb-bento-copy">
        <span className={`wb-shelf-status ${build.live ? "is-live" : ""}`}>
          <i aria-hidden="true" />
          {build.status}
        </span>
        <h3>
          {build.name} <ArrowUpRight size={18} aria-hidden="true" />
        </h3>
        <p>{build.line}</p>
        {build.metric && (
          <span className="wb-bento-metric">
            <strong>{build.metric[0]}</strong> {build.metric[1].toLowerCase()}
          </span>
        )}
      </div>
      <span className="wb-bento-glow" aria-hidden="true" />
    </motion.a>
  );
}

function MoreCard() {
  const tilt = useTilt({ max: 6 });
  const reduced = useReducedMotion();
  return (
    <motion.div
      className="wb-bento-card wb-bento-more"
      initial={reduced ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
      {...tilt}
    >
      <Link
        to="/builds"
        onClick={() => trackEvent("homepage_builds", "explore_builds")}
      >
        <span className="wb-label">+{moreBuilds.length} MORE</span>
        <strong>
          More <em>builds</em>
        </strong>
        <span className="wb-bento-more-list">
          {moreBuilds
            .slice(0, 4)
            .map((p) => p.name)
            .join(" · ")}
        </span>
        <ArrowUpRight
          className="wb-bento-more-arrow"
          size={40}
          aria-hidden="true"
        />
      </Link>
      <span className="wb-bento-glow" aria-hidden="true" />
    </motion.div>
  );
}

export default function BuildsBento() {
  return (
    <section className="wb-bento" aria-labelledby="wb-bento-title">
      <header className="wb-bento-heading">
        <div>
          <span className="wb-label">
            <Boxes size={15} aria-hidden="true" /> FROM MY BUILD LAB
          </span>
          <AnimatedHeading id="wb-bento-title">
            Made to be <em>used.</em>
          </AnimatedHeading>
          <p>Products I designed and built myself, outside my day job.</p>
        </div>
        <Link to="/builds" className="wb-shelf-explore">
          Explore Builds <ArrowUpRight size={17} />
        </Link>
      </header>
      <div className="wb-bento-grid">
        {builds.map((build, i) => (
          <BentoCard build={build} index={i} key={build.id} />
        ))}
        <MoreCard />
      </div>
    </section>
  );
}
