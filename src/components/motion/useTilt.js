import { useSpring, useReducedMotion } from "framer-motion";

// Cards lean toward a mouse pointer and carry a soft spotlight that follows it
// (CSS reads --glow-x/--glow-y). Touch, pen and reduced-motion visitors get a
// still card.
export default function useTilt({ max = 5 } = {}) {
  const reduced = useReducedMotion();
  const spring = { stiffness: 220, damping: 22, mass: 0.6 };
  const rotateX = useSpring(0, spring);
  const rotateY = useSpring(0, spring);
  const onPointerMove = (event) => {
    if (event.pointerType !== "mouse") return;
    const rect = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    event.currentTarget.style.setProperty(
      "--glow-x",
      `${(x * 100).toFixed(1)}%`,
    );
    event.currentTarget.style.setProperty(
      "--glow-y",
      `${(y * 100).toFixed(1)}%`,
    );
    if (reduced) return;
    rotateY.set((x - 0.5) * 2 * max);
    rotateX.set(-(y - 0.5) * 2 * max);
  };
  const onPointerLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };
  return {
    style: reduced ? {} : { rotateX, rotateY, transformPerspective: 900 },
    onPointerMove,
    onPointerLeave,
  };
}
