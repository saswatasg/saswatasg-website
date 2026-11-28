import React from "react";

// Section titles rise in word by word as they scroll into view. The motion is
// a CSS scroll timeline (see .wb-animated-heading in motion-polish.css), so
// the words are visible in the prerendered HTML before any JavaScript runs.
// Each word carries its position (--i) for the stagger. Screen readers get
// the plain heading text.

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

function splitWords(node, counter, key = "w") {
  if (typeof node === "string")
    return node.split(/(\s+)/).map((part, i) =>
      /^\s+$/.test(part) || !part ? (
        part
      ) : (
        <span
          className="wb-word"
          style={{ "--i": counter.next++ }}
          key={`${key}-${i}`}
        >
          {part}
        </span>
      ),
    );
  if (Array.isArray(node))
    return node.flatMap((child, i) => splitWords(child, counter, `${key}-${i}`));
  if (React.isValidElement(node) && node.type !== "br")
    return React.cloneElement(
      node,
      { key },
      splitWords(node.props.children, counter, key),
    );
  return node;
}

export default function AnimatedHeading({
  as: Tag = "h2",
  children,
  className,
  ...props
}) {
  return (
    <Tag
      className={`wb-animated-heading ${className || ""}`.trim()}
      aria-label={textOf(children).replace(/\s+/g, " ").trim()}
      {...props}
    >
      <span aria-hidden="true">{splitWords(children, { next: 0 })}</span>
    </Tag>
  );
}
