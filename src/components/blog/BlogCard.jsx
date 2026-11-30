import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PILLAR_META, formatDate, toIsoDate } from "@/data/blogPosts";

const TONES = ["sage", "clay", "blue", "gold", "lilac"];

// One article card, shared by the blog index and the topic hubs.
export default function BlogCard({ post, index = 0, HeadingTag = "h2" }) {
  return (
    <Link
      className="wb-surface wb-blog-card"
      style={{ "--wb-panel-tone": `var(--wb-${TONES[index % TONES.length]})` }}
      to={`/blog/${post.slug}`}
    >
      <div className="wb-blog-art" aria-hidden="true">
        <img
          src={`/blog-assets/editorial/${post.slug}.svg`}
          alt=""
          width="1000"
          height="600"
          loading={index < 2 ? "eager" : "lazy"}
          // React 18 only forwards the lowercase HTML attribute.
          // eslint-disable-next-line react/no-unknown-property
          fetchpriority={index === 0 ? "high" : undefined}
        />
      </div>
      <div className="wb-blog-card-copy">
        <div className="wb-blog-card-meta">
          <span>{PILLAR_META[post.pillar]?.label}</span>
          <span>{post.readingMinutes} min read</span>
        </div>
        <HeadingTag>{post.title}</HeadingTag>
        <p>{post.description}</p>
        <time className="text-xs text-ink/60" dateTime={toIsoDate(post.date)}>
          {formatDate(post.date)}
        </time>
        <span className="wb-blog-read">
          Read the article
          <ArrowRight size={16} />
        </span>
      </div>
    </Link>
  );
}
