import React from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { JournalArt } from "./JournalArt";

export default function AddaPageHeader({
  label,
  title,
  description,
  variant = "about",
}) {
  const reduced = useReducedMotion();
  return (
    <motion.header
      className="adda-page-header"
      initial={reduced ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
    >
      <div>
        <nav className="adda-breadcrumb" aria-label="Breadcrumb">
          <Link to="/adda">
            <span lang="bn">আড্ডা</span> (Adda)
          </Link>
          <span>/</span>
          <span>{label}</span>
        </nav>
        <h1>{title}</h1>
        {description && <p className="page-intro">{description}</p>}
      </div>
      <div className={`adda-page-art adda-art-${variant}`} aria-hidden="true">
        <JournalArt variant={variant} />
        <span className="adda-art-caption" lang="bn">
          {variant === "writing"
            ? "গল্পের খাতা"
            : variant === "cinema"
              ? "ছবির পরে"
              : variant === "photography"
                ? "আরেকবার দেখা"
                : "একটু গল্প হোক"}
        </span>
      </div>
    </motion.header>
  );
}

export function AddaPageEnd() {
  return (
    <section className="adda-page-end">
      <div>
        <span className="eyebrow">THE CONVERSATION CONTINUES</span>
        <h2>There’s always room.</h2>
        <p>A thought, a story, or just a hello.</p>
      </div>
      <Link className="adda-button" to="/contact?world=adda">
        Say hello <ArrowUpRight size={17} />
      </Link>
    </section>
  );
}
