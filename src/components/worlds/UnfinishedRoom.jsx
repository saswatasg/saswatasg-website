import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { ArrowDown, ArrowUpRight, Camera, BookOpen, Film } from "lucide-react";
import Portrait from "./Portrait";
import { AddaWordmark } from "./Motifs";

export default function UnfinishedRoom() {
  const scene = useRef(null);
  const reduced = useReducedMotion();
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const { scrollYProgress } = useScroll({
    target: scene,
    offset: ["start start", "end start"],
  });
  const apertureScale = useTransform(scrollYProgress, [0, 0.65], [1, 2.1]);
  const lettersY = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const sceneTurn = useTransform(scrollYProgress, [0, 0.7], [-7, 0]);
  const objectsY = useTransform(scrollYProgress, [0, 1], [0, -65]);
  const portraitOpacity = useTransform(
    scrollYProgress,
    [0, 0.2, 0.65],
    [1, 1, 0],
  );
  const windowOpacity = useTransform(scrollYProgress, [0, 0.65], [0.22, 1]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.3, 0.65], [1, 1, 0]);
  const reactToPointer = (event) => {
    if (reduced || event.pointerType !== "mouse") return;
    const bounds = event.currentTarget.getBoundingClientRect();
    setPointer({
      x: (event.clientX - bounds.left) / bounds.width - 0.5,
      y: (event.clientY - bounds.top) / bounds.height - 0.5,
    });
  };
  return (
    <section
      ref={scene}
      className="adda-hero room-hero"
      onPointerMove={reactToPointer}
      onPointerLeave={() => setPointer({ x: 0, y: 0 })}
      aria-label="Welcome to Adda"
    >
      <div className="room-coordinates">
        <span>KOLKATA / PERSONAL SIDE</span>
        <span lang="bn">একটু অন্যরকম।</span>
      </div>
      <motion.div
        className="room-lettering"
        style={{ y: reduced ? 0 : lettersY }}
      >
        <AddaWordmark />
        <span className="room-letter-echo" aria-hidden="true" lang="bn">
          আড্ডা
        </span>
      </motion.div>
      <motion.div
        className="adda-hero-copy room-copy"
        style={{ opacity: reduced ? 1 : copyOpacity }}
      >
        <span className="room-small-label">SASWATA, OFF THE CLOCK.</span>
        <h1>
          Some things are better
          <br />
          without an <em>agenda.</em>
        </h1>
        <p>
          A few things I notice. A few stories still becoming.
          <br />
          Come in. See where the conversation goes.
        </p>
        <a href="#adda-shelf" className="room-explore">
          Explore Adda <ArrowDown size={19} />
        </a>
      </motion.div>
      <motion.div
        className="room-aperture-stage"
        style={{
          scale: reduced ? 1 : apertureScale,
          rotate: reduced ? 0 : sceneTurn,
        }}
      >
        <motion.div
          className="room-depth"
          animate={{ rotateX: -pointer.y * 7, rotateY: pointer.x * 9 }}
          transition={{ type: "spring", stiffness: 55, damping: 22 }}
        >
          <div className="room-back-plane" aria-hidden="true">
            <span>LOOK AGAIN.</span>
          </div>
          <div className="room-window">
            <motion.img
              className="room-window-scene"
              style={{ opacity: reduced ? 0.22 : windowOpacity }}
              src="/assets/adda/courtyard-study.svg"
              alt=""
              aria-hidden="true"
            />
            <span className="room-window-sun" aria-hidden="true" />
            <motion.div
              className="room-portrait-layer"
              style={{ opacity: reduced ? 1 : portraitOpacity }}
            >
              <Portrait world="adda" />
            </motion.div>
            <span className="room-window-label">
              SAME PERSON. ANOTHER WINDOW.
            </span>
          </div>
          <div className="room-frame-edge" aria-hidden="true" />
          <span className="adda-handnote room-handnote" lang="bn">
            গল্প হবে?
          </span>
        </motion.div>
      </motion.div>
      <motion.nav
        className="room-objects"
        aria-label="Choose something to explore"
        style={{ y: reduced ? 0 : objectsY }}
      >
        <Link to="/photography" className="room-object room-camera">
          <Camera />
          <span>Take a second look</span>
          <ArrowUpRight size={15} />
        </Link>
        <Link to="/writing" className="room-object room-manuscript">
          <BookOpen />
          <span>Something unfinished</span>
          <ArrowUpRight size={15} />
        </Link>
        <Link to="/cinema" className="room-object room-film">
          <Film />
          <span>After the credits</span>
          <ArrowUpRight size={15} />
        </Link>
      </motion.nav>
      <div className="room-floor" aria-hidden="true" />
      <span className="room-bottom-note">THERE IS NO RIGHT WAY TO WANDER.</span>
    </section>
  );
}
