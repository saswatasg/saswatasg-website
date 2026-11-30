import React from "react";
import { Link, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowUpRight } from "lucide-react";
import PageMeta from "@/components/PageMeta";
import PageHeader, { PageEnd } from "@/components/workbench/PageHeader";
import BlogCard from "@/components/blog/BlogCard";
import FAQ, { FAQJsonLd } from "@/components/blog/FAQ";
import NotFound from "@/pages/NotFound";
import { posts } from "@/data/blogPosts";
import { TOPICS } from "@/data/blogTopics";

const SITE_URL = "https://saswatasg.com";

// A topic hub: what the subject is, every article in it, and the case
// studies that hold the evidence.
export default function BlogTopic() {
  const { topic: slug } = useParams();
  const topic = TOPICS[slug];
  if (!topic) return <NotFound />;

  const items = posts.filter((p) => p.pillar === topic.pillar);
  const url = `${SITE_URL}/blog/topic/${slug}`;

  return (
    <>
      <PageMeta title={topic.title} description={topic.description} image={`${SITE_URL}/og/blog.png`} />
      <FAQJsonLd items={topic.faq} url={url} name={topic.label} />
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            "@id": url,
            url,
            name: topic.title,
            description: topic.description,
            isPartOf: { "@type": "Blog", "@id": `${SITE_URL}/blog` },
            author: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: "Saswata S. Sengupta" },
            mainEntity: {
              "@type": "ItemList",
              itemListElement: items.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: p.title,
                url: `${SITE_URL}/blog/${p.slug}`,
              })),
            },
          })}
        </script>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
              { "@type": "ListItem", position: 3, name: topic.label, item: url },
            ],
          })}
        </script>
      </Helmet>
      <div className="wb-page">
        <PageHeader label={`Writing · ${topic.label}`} variant="blog" title={topic.heading} description={topic.description} />

        <section className="wb-topic-intro" aria-label={`About ${topic.label}`}>
          {topic.intro.map((para) => (
            <p key={para.slice(0, 24)}>{para}</p>
          ))}
          <div className="wb-topic-evidence">
            <h2>The evidence behind these articles</h2>
            <ul>
              {topic.caseStudies.map((cs) => (
                <li key={cs.to}>
                  <Link to={cs.to}>
                    {cs.label}
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <nav className="wb-topic-links" aria-label="Other topics">
          <Link to="/blog">All writing</Link>
          {Object.entries(TOPICS)
            .filter(([other]) => other !== slug)
            .map(([other, t]) => (
              <Link key={other} to={`/blog/topic/${other}`}>
                {t.label}
              </Link>
            ))}
        </nav>

        <h2 className="wb-topic-count">
          {items.length} {items.length === 1 ? "article" : "articles"} in {topic.label}
        </h2>
        <div className="wb-lab-grid">
          {items.map((post, i) => (
            <div key={post.slug}>
              <BlogCard post={post} index={i} HeadingTag="h3" />
            </div>
          ))}
        </div>
        <div className="wb-topic-faq">
          <FAQ items={topic.faq} />
        </div>
        <PageEnd title="An idea worth discussing?" />
      </div>
    </>
  );
}
