import React from "react";
import { motion, useReducedMotion } from "framer-motion";

// Section titles rise in word by word, with a slight 3D turn, as they scroll
// into view. Screen readers get the plain heading text; reduced-motion
// visitors get the static heading.
const container = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.045, delayChildren: 0.05 } },
};
const word = {
  hidden: { opacity: 0, y: "0.55em", rotateX: -55 },
  shown: {
    opacity: 1,
    y: 0,
    rotateX: 0,
    transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
  },
};

const textOf = (node) =>
  typeof node === "string" || typeof node === "number"
    ? String(node)
    : Array.isArray(node)
      ? node.map(textOf).join("")
      : React.isValidElement(node)
        ? node.type === "br"
          ? " "
          : textOf(node.props.children)
        : "";

function splitWords(node, key = "w") {
  if (typeof node === "string")
    return node.split(/(\s+)/).map((part, i) =>
      /^\s+$/.test(part) || !part ? (
        part
      ) : (
        <motion.span className="wb-word" variants={word} key={`${key}-${i}`}>
          {part}
        </motion.span>
      ),
    );
  if (Array.isArray(node))
    return node.flatMap((child, i) => splitWords(child, `${key}-${i}`));
  if (React.isValidElement(node) && node.type !== "br")
    return React.cloneElement(
      node,
      { key },
      splitWords(node.props.children, key),
    );
  return node;
}

export default function AnimatedHeading({
  as = "h2",
  children,
  className,
  ...props
}) {
  const reduced = useReducedMotion();
  const Tag = as;
  if (reduced)
    return (
      <Tag className={className} {...props}>
        {children}
      </Tag>
    );
  const MotionTag = motion[as];
  return (
    <MotionTag
      className={`wb-animated-heading ${className || ""}`.trim()}
      aria-label={textOf(children).replace(/\s+/g, " ").trim()}
      variants={container}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.5 }}
      {...props}
    >
      <span aria-hidden="true">{splitWords(children)}</span>
    </MotionTag>
  );
}
