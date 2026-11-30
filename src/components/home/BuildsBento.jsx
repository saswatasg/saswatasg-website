import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, FlaskConical } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { productEvidence } from "@/data/professionalProfile";
import { openSourceProjects } from "@/data/projectsData";
import AnimatedHeading from "@/components/motion/AnimatedHeading";
import { trackEvent } from "@/utils/analytics";
import dhanplanVideo from "@/assets/builds/dhanplan.mp4";
import dhanplanPoster from "@/assets/builds/dhanplan-960.webp";
import dhanplanPoster640 from "@/assets/builds/dhanplan-640.webp";
import meldsteadVideo from "@/assets/builds/meldstead.mp4";
import meldsteadPoster from "@/assets/builds/meldstead-960.webp";
import meldsteadPoster640 from "@/assets/builds/meldstead-640.webp";
import lintelPoster from "@/assets/builds/lintel-960.webp";
import lintelPoster640 from "@/assets/builds/lintel-640.webp";
import pixelVideo from "@/assets/builds/pixel.mp4";
import pixelPoster from "@/assets/builds/pixel-960.webp";
import pixelPoster640 from "@/assets/builds/pixel-640.webp";
import useMobileCarousel from "@/hooks/useMobileCarousel";
import CarouselDots from "@/components/CarouselDots";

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
    video: dhanplanVideo,
    poster: dhanplanPoster,
    poster640: dhanplanPoster640,
    layout: "wide",
  },
  {
    id: "meldstead",
    name: "Meldstead",
    href: "https://meldstead.com/",
    status: "Beta",
    line: "Docs, tasks, whiteboards and timelines in one project you share with a link.",
    metric: productEvidence.meldstead.metrics[0],
    video: meldsteadVideo,
    poster: meldsteadPoster,
    poster640: meldsteadPoster640,
    layout: "wide",
  },
  {
    id: "lintel",
    name: "Lintel",
    href: "https://lintel.saswatasg.com/",
    status: "In App Store review",
    line: "A Mac app in the notch: voice typing, meeting notes, a teleprompter and focus.",
    video: null,
    poster: lintelPoster,
    poster640: lintelPoster640,
    layout: "wide",
  },
  {
    id: "pixel",
    name: "Pixel Display",
    href: "https://pixel-display-dun.vercel.app/",
    status: "Hardware MVP",
    line: "A web studio for a 32×32 Bluetooth display.",
    video: pixelVideo,
    poster: pixelPoster,
    poster640: pixelPoster640,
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
// Posters come in two widths: phones use the 640px one, larger and sharper
// screens the 960px one.
const POSTER_SIZES = "(max-width: 767px) 86vw, (max-width: 899px) 50vw, 540px";
const posterSet = (build) => `${build.poster640} 640w, ${build.poster} 960w`;

function LoopVideo({ src, poster, posterSrcSet, label }) {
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
  // The still is a lazy <img> rather than the video's poster attribute, which
  // browsers fetch straight away even for cards far below the fold.
  return (
    <>
      <img
        src={poster}
        srcSet={posterSrcSet}
        sizes={POSTER_SIZES}
        alt=""
        width="960"
        height="600"
        loading="lazy"
        decoding="async"
      />
      <video
        ref={ref}
        src={src}
        muted
        loop
        playsInline
        preload="none"
        aria-label={label}
      />
    </>
  );
}

function BentoCard({ build }) {
  return (
    <a
      href={build.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`wb-bento-card wb-bento-${build.layout} wb-bento-${build.id}`}
      onClick={() => trackEvent("homepage_builds", "open_product", build.name)}
    >
      <div className="wb-bento-media">
        {build.video ? (
          <LoopVideo
            src={build.video}
            poster={build.poster}
            posterSrcSet={posterSet(build)}
            label={`${build.name} in use`}
          />
        ) : (
          <img
            src={build.poster}
            srcSet={posterSet(build)}
            sizes={POSTER_SIZES}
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
          {build.name} <ArrowUpRight size={20} aria-hidden="true" />
        </h3>
        <p>{build.line}</p>
        {build.metric && (
          <span className="wb-bento-metric">
            <strong>{build.metric[0]}</strong> {build.metric[1].toLowerCase()}
          </span>
        )}
      </div>
    </a>
  );
}

function MoreCard() {
  return (
    <div
      className="wb-bento-card wb-bento-more"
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
    </div>
  );
}

export default function BuildsBento() {
  const carousel = useMobileCarousel(builds.length + 1);
  return (
    <section className="wb-bento" aria-labelledby="wb-bento-title">
      <header className="wb-bento-heading">
        <div>
          <span className="wb-label">
            <FlaskConical size={16} aria-hidden="true" /> FROM MY BUILD LAB
          </span>
          <AnimatedHeading id="wb-bento-title">
            Made to be <em>used.</em>
          </AnimatedHeading>
          <p>Products I designed and built myself, outside my day job.</p>
        </div>
        <Link to="/builds" className="wb-shelf-explore">
          Explore Builds <ArrowUpRight size={16} />
        </Link>
      </header>
      <div ref={carousel.ref} className="wb-bento-grid wb-mc">
        {builds.map((build) => (
          <BentoCard build={build} key={build.id} />
        ))}
        <MoreCard />
      </div>
      <CarouselDots {...carousel} label="Builds" />
    </section>
  );
}
