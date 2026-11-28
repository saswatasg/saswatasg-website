import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import PageMeta from "@/components/PageMeta";
import PageHeader, { PageEnd } from "@/components/workbench/PageHeader";
import { posts, PILLAR_META } from "@/data/blogPosts";
import { TOPICS } from "@/data/blogTopics";
import BlogCard from "@/components/blog/BlogCard";
const SITE_URL = "https://saswatasg.com";
export default function BlogIndex() {
  const [pillar, setPillar] = useState("all");
  const filtered =
    pillar === "all" ? posts : posts.filter((p) => p.pillar === pillar);
  return (
    <>
      <PageMeta
        title="Product management writing: AI agents, growth, discovery"
        description="Articles on AI product management, AI agents, conversion optimisation and product discovery, written from shipped work with the numbers and their limits."
        image={`${SITE_URL}/og/blog.png`}
      />
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Blog",
            "@id": `${SITE_URL}/blog`,
            name: "Writing by Saswata S. Sengupta",
            description:
              "Product decisions, delivered work, research methods and experiments.",
            url: `${SITE_URL}/blog`,
            author: {
              "@type": "Person",
              "@id": `${SITE_URL}/#person`,
              name: "Saswata S. Sengupta",
            },
            // Built from the unfiltered list so prerendered output is stable.
            mainEntity: {
              "@type": "ItemList",
              itemListElement: posts.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: p.title,
                url: `${SITE_URL}/blog/${p.slug}`,
              })),
            },
          })}
        </script>
      </Helmet>
      <div className="wb-page">
        <PageHeader
          label="Writing"
          variant="blog"
          title="The thinking behind the work."
          description="Architecture, product decisions, research methods and lessons from building. Some are measured outcomes; others are experiments and open questions."
        />
        <div className="wb-filter-row" role="group" aria-label="Filter writing">
          {["all", "agents", "growth", "pm"].map((p) => (
            <button
              key={p}
              aria-pressed={pillar === p}
              onClick={() => setPillar(p)}
            >
              {p === "all" ? "All writing" : PILLAR_META[p].label}
            </button>
          ))}
        </div>
        <nav className="wb-topic-links" aria-label="Topics">
          <span>Topics:</span>
          {Object.entries(TOPICS).map(([slug, topic]) => (
            <Link key={slug} to={`/blog/topic/${slug}`}>
              {topic.label}
            </Link>
          ))}
        </nav>
        <p className="text-sm mb-6" aria-live="polite">
          {filtered.length} {filtered.length === 1 ? "article" : "articles"}
        </p>
        <div className="wb-lab-grid">
          {filtered.map((post, i) => (
            <div key={post.slug}>
              <BlogCard post={post} index={i} />
            </div>
          ))}
        </div>
        <PageEnd title="An idea worth discussing?" />
      </div>
    </>
  );
}
