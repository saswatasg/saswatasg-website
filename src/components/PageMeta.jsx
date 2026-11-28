import React from "react";
import { Helmet } from "react-helmet-async";
import { useLocation } from "react-router-dom";

const defaultMeta = {
  title: "Saswata S. Sengupta | AI & Growth Product Manager",
  description:
    "Product discovery and end-to-end solution delivery for 23+ Upcore Technologies clients. B2B SaaS and commerce product work. IIT Jodhpur MBA.",
  ogTitle: "Saswata S. Sengupta | AI & Growth Product Manager",
  ogDescription:
    "PM at Upcore Technologies. Cut checkout abandonment 73.1% to 53.9%. AI agents, B2B SaaS, growth analytics.",
  twitterTitle: "Saswata S. Sengupta | AI & Growth Product Manager",
  twitterDescription:
    "PM at Upcore Technologies. Cut checkout abandonment 73.1% to 53.9%. AI agents, B2B SaaS, growth analytics.",
};

const pageSpecificMeta = {
  "/": {
    title: "Saswata S. Sengupta | AI & Growth Product Manager",
    description:
      "Product discovery and end-to-end solution delivery for 23+ Upcore Technologies clients. B2B SaaS and commerce product work. IIT Jodhpur MBA.",
  },
  "/about": {
    title: "About | Saswata S. Sengupta",
    description:
      "Product manager across enterprise AI, B2B SaaS and D2C commerce. MBA, IIT Jodhpur (CGPA 7.17, CAT 97.69 percentile); B.Tech in Mechanical Engineering.",
  },
  "/experience": {
    title: "Experience | Saswata S. Sengupta",
    description:
      "Product roles at Upcore Technologies (enterprise AI), LiveKeeping (B2B SaaS) and Sierra Living Concepts (D2C), plus freelance growth consulting.",
  },
  "/work": {
    title: "Work | Saswata S. Sengupta",
    description:
      "Product cases, client demos and research across Upcore Technologies, LiveKeeping and Sierra Living Concepts, alongside independent builds.",
  },
  "/contact": {
    title: "Contact | Saswata S. Sengupta",
    description:
      "Start a conversation with Saswata S. Sengupta about a product challenge, an idea to build or a collaboration.",
  },
  "/case-studies/cart-checkout": {
    title: "Checkout abandonment down 26% | Saswata S. Sengupta",
    description:
      "How checkout instrumentation and three targeted fixes reduced checkout abandonment from 73.1% to 53.9% at Sierra Living Concepts.",
  },
  "/case-studies/category-discovery": {
    title: "Category page redesign: +17% | Saswata S. Sengupta",
    description:
      "A four-week GA4 and Clarity audit at Sierra Living Concepts fixed 30+ UX issues and lifted session-to-product-click conversion by 17%.",
  },
  "/case-studies/upcore-inventory-leveling": {
    title: "Inventory leveling client demo | Saswata S. Sengupta",
    description:
      "An Upcore Technologies procurement demo connecting component demand, inventory and purchase timing, with mock data and 28 reconciliation tests.",
  },
  "/case-studies/upcore-discovery": {
    title: "Discovery and solution delivery | Saswata S. Sengupta",
    description:
      "Building discovery at Upcore Technologies: research, solution definition and end-to-end delivery management for 23+ clients.",
  },
  "/case-studies/upcore-lead-scoring": {
    title: "Lead qualification framework | Saswata S. Sengupta",
    description:
      "A five-dimension, 100-point qualification scorecard with Hot, Warm, Educate and Park tiers, applied to Upcore Technologies’ live pipeline.",
  },
  "/case-studies/lead-form": {
    title: "Lead form rebuild: +124% | Saswata S. Sengupta",
    description:
      "Rebuilding Sierra Living Concepts’ lead form: the original UX work lifted conversion 105%, and the full rebuild raised submissions 124% in 28 days.",
  },
  "/case-studies/sierra-lead-allocation": {
    title: "Lead allocation and routing | Saswata S. Sengupta",
    description:
      "Gold, Silver and Bronze lead routing at Sierra Living Concepts: four agents, a 30-day pilot and 63.5% conversion from the Gold source.",
  },
  "/case-studies/livekeeping-compliance-gap": {
    title: "Compliance adoption gap: 17:1 | Saswata S. Sengupta",
    description:
      "Diagnosing a 17:1 gap between Tally and LiveKeeping in PRO+ compliance usage, and the executive case that changed the roadmap.",
  },
  "/case-studies/livekeeping-send-greetings": {
    title: "Send Greetings with image AI | Saswata S. Sengupta",
    description:
      "Reviving LiveKeeping’s Pro+ Send Greetings with a regional festival calendar and AI greeting cards: engagement up 168% in six weeks.",
  },
  "/case-studies/livekeeping-notifications": {
    title: "Push notification strategy | Saswata S. Sengupta",
    description:
      "LiveKeeping’s push notification system, built from scratch: 27+ triggers, a P0–P3 priority queue, a three-slot daily cap and five regions.",
  },
  "/case-studies/livekeeping-report-automation": {
    title: "Daily report automation | Saswata S. Sengupta",
    description:
      "LiveKeeping’s daily metrics report, automated: Kibana, MongoDB and GA4 combined in Google Sheets and filled at 11 AM by Apps Script.",
  },
};

// Share images are generated per page by tools/generate-og-images.mjs.
const OG = "https://saswatasg.com/og/";
const PAGE_IMAGES = {
  "/about": "about",
  "/work": "work",
  "/experience": "experience",
  "/builds": "builds",
  "/contact": "contact",
  "/blog": "blog",
};
const shareImage = (path) => {
  const clean = path.replace(/\/+$/, "") || "/";
  if (clean.startsWith("/case-studies/"))
    return `${OG}case-${clean.split("/")[2]}.png`;
  return `${OG}${PAGE_IMAGES[clean] || "default"}.png`;
};

const PageMeta = ({ title, description, noindex = false, image }) => {
  const location = useLocation();
  const currentPath = location.pathname;

  const baseMeta = pageSpecificMeta[currentPath] || defaultMeta;
  const finalTitle = title || baseMeta.title;
  const finalDescription = description || baseMeta.description;

  const siteUrl = "https://saswatasg.com/";

  const cleanPath =
    currentPath === "/"
      ? ""
      : currentPath.replace(/^\//, "").replace(/\/$/, "");
  const finalUrl = `${siteUrl}${cleanPath || ""}`;

  const ogImage = image || shareImage(currentPath);

  return (
    <Helmet>
      <title>{finalTitle}</title>
      <meta name="description" content={finalDescription} />
      <link rel="canonical" href={finalUrl} />
      <link rel="alternate" href={finalUrl} hrefLang="en" />
      <link rel="alternate" href={finalUrl} hrefLang="x-default" />
      <link
        rel="alternate"
        type="application/rss+xml"
        title="Writing by Saswata S. Sengupta"
        href="https://saswatasg.com/feed.xml"
      />
      {noindex && <meta name="robots" content="noindex" />}

      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDescription} />
      <meta property="og:url" content={finalUrl} />
      <meta property="og:image" content={ogImage} />
      <meta
        property="og:image:alt"
        content="Saswata S. Sengupta, Product Manager"
      />
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="Saswata S. Sengupta" />
      <meta property="og:locale" content="en_US" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={finalTitle} />
      <meta name="twitter:description" content={finalDescription} />
      <meta name="twitter:image" content={ogImage} />
      <meta
        name="twitter:image:alt"
        content="Saswata S. Sengupta, Product Manager"
      />
      <meta name="twitter:site" content="@saswatasg" />
      <meta name="twitter:creator" content="@saswatasg" />
      {currentPath.startsWith("/case-studies/") &&
        currentPath !== "/case-studies" && (
          <>
            <script type="application/ld+json">
              {JSON.stringify({
                "@context": "https://schema.org",
                "@type": "Article",
                headline: finalTitle,
                description: finalDescription,
                image: [ogImage],
                author: {
                  "@type": "Person",
                  "@id": "https://saswatasg.com/#person",
                  name: "Saswata S. Sengupta",
                },
                publisher: {
                  "@type": "Organization",
                  "@id": "https://saswatasg.com/#organization",
                  name: "Saswata S. Sengupta",
                  logo: {
                    "@type": "ImageObject",
                    url: "https://saswatasg.com/og/logo.png",
                  },
                },
                mainEntityOfPage: { "@type": "WebPage", "@id": finalUrl },
              })}
            </script>
            <script type="application/ld+json">
              {JSON.stringify({
                "@context": "https://schema.org",
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Home",
                    item: "https://saswatasg.com/",
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Work",
                    item: "https://saswatasg.com/work",
                  },
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: finalTitle,
                    item: finalUrl,
                  },
                ],
              })}
            </script>
          </>
        )}
    </Helmet>
  );
};

export default PageMeta;
