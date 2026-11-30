import React, { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import poses from "@/assets/img/chat-avatar-poses.webp";

// Animate a background-removed version of the supplied character sheet.
// Each viewBox isolates one complete pose, including its original shadow.
const sequences = {
  idle: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 2, 3, 2, 1, 0],
  attention: [4, 5, 6, 5, 4, 0],
  thinking: [1, 2, 3, 2],
  listening: [7, 8, 9, 8],
  answering: [10, 11, 12, 13, 12, 11],
  error: [13],
};
// Short performances for the launcher while it waits: a greeting pop with
// sparkle lines, a "typing" wave through the dots, and a little hop.
const BURSTS = {
  greet: [4, 5, 6, 5, 4, 5, 6, 5, 4, 0],
  type: [1, 2, 3, 2, 1, 0],
  hop: [10, 11, 12, 11, 10, 0],
};

// Keeps an idle launcher alive: greets once, a few seconds after the page has
// loaded (well after the first paint), then types or hops every 5-7 seconds.
// Pauses while the tab is hidden.
function useIdleLife(enabled) {
  const [frame, setFrame] = useState(0);
  const [awake, setAwake] = useState(false);
  useEffect(() => {
    if (!enabled) {
      setFrame(0);
      return undefined;
    }
    let timer;
    let cycle = 0;
    let cancelled = false;
    const play = (frames, then) => {
      let i = 0;
      const next = () => {
        if (cancelled) return;
        setFrame(frames[i]);
        i += 1;
        timer = setTimeout(i < frames.length ? next : then, 150);
      };
      next();
    };
    const rest = () => {
      timer = setTimeout(tick, 5000 + Math.random() * 2000);
    };
    const tick = () => {
      if (document.hidden) return rest();
      cycle += 1;
      return play(cycle % 4 === 0 ? BURSTS.hop : BURSTS.type, rest);
    };
    const start = () => {
      timer = setTimeout(() => {
        setAwake(true);
        play(BURSTS.greet, rest);
      }, 4000);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      cancelled = true;
      clearTimeout(timer);
      window.removeEventListener("load", start);
    };
  }, [enabled]);
  return { frame, awake };
}

export default function ChatAvatar({ state = "idle", className = "", alive = false }) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0);
  const sequence = sequences[state] || sequences.idle;
  const life = useIdleLife(alive && state === "idle" && !reduced);
  useEffect(() => {
    setStep(0);
    if (reduced || state === "error" || state === "idle") return;
    const timer = setInterval(
      () => setStep((s) => (s + 1) % sequence.length),
      state === "listening" ? 350 : state === "attention" ? 180 : 240,
    );
    return () => clearInterval(timer);
  }, [state, reduced, sequence]);
  const frame = reduced
    ? 0
    : state === "idle"
      ? life.frame
      : sequence[step % sequence.length];
  const x = 16 + (frame % 7) * 214;
  const y = frame < 7 ? 528 : 772;
  return (
    <span
      className={`chat-sprite-avatar ${className}`}
      data-state={state}
      data-alive={life.awake || undefined}
      aria-hidden="true"
    >
      <svg
        viewBox={`${x} ${y} 210 220`}
        focusable="false"
        preserveAspectRatio="xMidYMid meet"
      >
        <image
          href={poses}
          x="16"
          y="528"
          width="1494"
          height="464"
        />
      </svg>
    </span>
  );
}
