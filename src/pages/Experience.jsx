import { Link } from "react-router-dom";
import PageHeader, { PageEnd } from "@/components/workbench/PageHeader";
import PageMeta from "@/components/PageMeta";

const roles = [
  {
    title: "Product Manager (Product Discovery)",
    company: "Upcore Technologies",
    period: "April 2026 – Present",
    type: "Full-time",
    context:
      "Hybrid · Mohali · Joined 13 April 2026 · Reports to the CEO. Owns client onboarding, discovery, solution design and delivery for 23+ clients across enterprise workflows, with a six-developer team.",
    tags: [
      "AI Agents",
      "Product Discovery",
      "Solution Architecture",
      "Enterprise",
      "Market Intelligence",
    ],
    achievements: [
      {
        text: "Defined solutions and managed end-to-end delivery for 23+ clients.",
        metric: "23+ clients",
      },
      {
        text: "Turned a 500+ response research survey into prioritized agentic AI opportunities.",
        metric: "500+ survey",
      },
      {
        text: "Ran discovery with 20+ prospective enterprise clients across 12 verticals to identify high-impact AI opportunities.",
        metric: "20+",
      },
      {
        text: "Overhauled the webinar sales engine with a full-funnel landing page and email sequence; registrations reached 478 sign-ups a month, up 51% from baseline.",
        metric: "+51%",
      },
      {
        text: "Transitioned enterprise outreach from manual LinkedIn prospecting to data-driven outbounding with lead scoring and capacity planning for 3 BDRs, cutting cost-to-book by 36%.",
        metric: "-36%",
      },
      {
        text: "Built and stress-tested guardrails for AI sales conversations: five of five assertions passed across three test cases, versus a 40% baseline. A small evaluation set, not a production reliability rate.",
        metric: "5 assertions",
      },
      {
        text: "Produced a 16-page 'State of AI Agents' report covering market sizing, tooling landscape, adoption maturity curve, and 8+ case studies across industries.",
        metric: "16 pages",
      },
      {
        text: "Built revenue model and pricing strategy for AI agent services.",
      },
      {
        text: "Built market intelligence across verticals, tracking agentic AI tooling, competitor positioning and industry-specific automation trends.",
      },
    ],
    caseStudies: [
      {
        to: "/case-studies/upcore-discovery",
        label: "Discovery & Solution Delivery",
      },
      {
        to: "/case-studies/upcore-inventory-leveling",
        label: "Inventory Leveling Client Demo",
      },
      {
        to: "/case-studies/upcore-lead-scoring",
        label: "Qualification Framework",
      },
    ],
  },
  {
    title: "Associate Product Manager",
    company: "LiveKeeping (An IndiaMART Company)",
    period: "Jan 2026 – Mar 2026",
    type: "Full-time",
    context:
      "B2B SaaS product research, reliability and adoption for Indian SMBs. LiveKeeping now serves 110,000+ SMB users (latest reported company scale).",
    tags: [
      "Fintech",
      "B2B SaaS",
      "GST Compliance",
      "Analytics",
      "Notifications",
    ],
    achievements: [
      {
        text: "Uncovered a 17:1 E-Way Bill adoption gap between Tally and LiveKeeping; secured a cross-functional investigation through executive reporting.",
        metric: "17:1 ratio",
      },
      {
        text: "Identified a 19:1 E-Invoice adoption gap and brought the evidence into executive reporting.",
        metric: "19:1",
      },
      {
        text: "Deployed daily reporting across Kibana, MongoDB and GA4, saving 16+ hours of manual reporting work per week.",
      },
      {
        text: "Analysed 100K+ API logs and classified preventable failures, helping reduce compliance-document rejection rates by 58%.",
        metric: "−58% rejections",
      },
      {
        text: "Revived Pro+ Send Greetings with contextual guidance, behavioural notifications and image AI; reported engagement increased 168% in six weeks.",
        metric: "+168% engagement",
      },
      {
        text: "Led a company-wide notification strategy overhaul covering all user segments, plan tiers, renewal journeys, and conflict resolution logic across the complete product suite.",
      },
    ],
    caseStudies: [
      {
        to: "/case-studies/livekeeping-compliance-gap",
        label: "Compliance Gap",
      },
      {
        to: "/case-studies/livekeeping-notifications",
        label: "Notification Strategy",
      },
      {
        to: "/case-studies/livekeeping-send-greetings",
        label: "Send Greetings",
      },
      {
        to: "/case-studies/livekeeping-report-automation",
        label: "Report Automation",
      },
    ],
  },
  {
    title: "Product Manager (Growth)",
    company: "Sierra Living Concepts",
    period: "May 2024 – Dec 2025",
    type: "Full-time",
    context:
      "Owned the product growth roadmap for a D2C furniture brand serving the US and Canada, from UX optimisation to revenue-driving features.",
    tags: ["D2C", "E-Commerce", "UX", "Analytics", "A/B Testing"],
    achievements: [
      {
        text: "Redesigned landing flows: bounce rate dropped from 41.04% to 32.54%",
        metric: "-20.7%",
      },
      {
        text: "Improved lead-form UX and CTAs: conversion rose from 2.14% to 4.40%.",
        metric: "+105%",
      },
      {
        text: "Reduced checkout abandonment by 26% (73.1% → 53.9%)",
        metric: "–26%",
      },
      {
        text: "Reduced cart abandonment separately from 84.53% to 68.08%, informed by 2,000+ drop-off sessions. Recovery was modelled, not booked revenue.",
        metric: "−16.45 points",
      },
      {
        text: "Built CRM routing and SLA workflows; reported close rate moved from 58.45% to 71.63%",
        metric: "71.63%",
      },
      {
        text: "Configured pricing tools for 118 SKUs: add-to-cart rate up 18.17%, with a modelled $32K/month uplift",
        metric: "Modelled $32K",
      },
      {
        text: "Shipped five pricing calculators: custom orders up 34%, with a modelled $152K/month uplift",
        metric: "Modelled $152K",
      },
      {
        text: "Built Salesforce lifecycle journeys, with a modelled $113K/month uplift",
        metric: "Modelled $113K",
      },
      {
        text: "Shipped 70+ product changes collaborating with design, engineering, and sales teams.",
        metric: "70+",
      },
    ],
    caseStudies: [
      { to: "/case-studies/cart-checkout", label: "Checkout Optimisation" },
      { to: "/case-studies/lead-form", label: "Lead Form Overhaul" },
      { to: "/case-studies/category-discovery", label: "Category Redesign" },
      { to: "/case-studies/sierra-lead-allocation", label: "Lead Allocation" },
    ],
  },
  {
    title: "Freelance Product & Growth Consultant",
    company: "Independent · Caffena Coffee & Diwan Plywood",
    period: "May 2025 – Dec 2025",
    type: "Freelance",
    context:
      "Advised D2C and service brands on funnel architecture, paid acquisition, and lead-gen systems while working full-time at Sierra Living Concepts.",
    tags: ["Growth Consulting", "Performance Marketing", "CRO", "Lead Gen"],
    achievements: [
      {
        text: "Caffena Coffee, Delhi: rebuilt the coffee brand’s acquisition funnel; monthly revenue rose from ₹1.62L to ₹5.78L (+257%) in three months.",
        metric: "+257%",
      },
      {
        text: "Diwan Plywood, Jaipur: a lead-generation engine producing 478–523 qualified leads a month at ₹277–293 per lead.",
        metric: "478–523 leads/mo",
      },
    ],
  },
];

const earlierRoles = [
  {
    title: "Marketing & Sales Intern",
    company: "Mozo Hunt Pvt Ltd",
    period: "May – Jul 2023",
    type: "Internship",
    context: "Drove customer acquisition and enrollment strategies.",
    tags: ["Sales", "Marketing Strategy", "Market Research"],
    achievements: [
      {
        text: "Boosted enrollments by 24% and sales by 154.5%",
        metric: "+24% / +154%",
      },
      {
        text: "Reduced customer acquisition cost through market and competitor research",
      },
      {
        text: "Awarded Certificate of Excellence for impact",
      },
    ],
  },
  {
    title: "Marketing Intern",
    company: "Rotaract Club, Delhi",
    period: "Dec 2022",
    type: "Internship",
    context:
      "Managed digital campaigns and creative assets for social awareness events.",
    tags: ["Meta Ads", "Social Media", "Design"],
    achievements: [
      {
        text: "Ran Meta campaigns: traffic up 122%, engagement up 158%",
        metric: "122% / 158%",
      },
      {
        text: "Designed creatives for social media and awareness events",
      },
    ],
  },
  {
    title: "Freelance Photographer",
    company: "Self-Employed",
    period: "Sep 2019 – Jun 2021",
    type: "Freelance",
    context: "Led commercial shoots and managed a creative team of 6.",
    tags: ["Photography", "Team Leadership", "Creative Direction"],
    achievements: [
      {
        text: "Completed 58+ projects for events and commercial work",
        metric: "58+",
      },
      {
        text: "Led a 6-person creative team delivering high-quality results",
      },
    ],
  },
];

function Experience() {
  return (
    <>
      <PageMeta />
      <div className="wb-page">
        <PageHeader
          label="Experience"
          variant="experience"
          title="A journey from questions to outcomes."
          description="Enterprise AI at Upcore Technologies, B2B SaaS at LiveKeeping, commerce at Sierra Living Concepts, and the consulting and creative work around them."
        />
        <div className="wb-section-title">
          <h2>Product roles, newest first.</h2>
          <span>Three outcomes each; open a role for the rest</span>
        </div>
        <div className="wb-timeline">
          {roles.map((role, index) => (
            <RoleCard role={role} index={index} key={role.company} />
          ))}
        </div>
        <div className="wb-section-title">
          <h2>Before product management.</h2>
          <span>Internships and client work that came first</span>
        </div>
        {earlierRoles.map((role, index) => (
          <RoleCard
            role={role}
            index={index + roles.length}
            key={role.company}
          />
        ))}
        <PageEnd
          title="Working on something similar?"
          description="I’m always interested in a thoughtful conversation about products, teams and problems worth solving."
        />
      </div>
    </>
  );
}
// One card per role: dates and title on the left, the context and three
// outcomes on the right. The remaining outcomes open in place and stay in
// the page's HTML either way.
function RoleCard({ role, index }) {
  const shown = role.achievements.slice(0, 3);
  const more = role.achievements.slice(3);
  return (
    <article
      id={`experience-${index}`}
      className={`wb-surface wb-role-card wb-experience-card wb-role-card-compact wb-tone-${["sage", "blue", "clay", "gold", "lilac"][index % 5]}`}
    >
      <header className="wb-role-meta">
        <span className="wb-label">{role.period}</span>
        <h2 className="mt-4">{role.company}</h2>
        <h3>{role.title}</h3>
        <span>{role.type}</span>
      </header>
      <div>
        {role.context && <p className="wb-role-context">{role.context}</p>}
        <ul className="wb-role-points">
          {shown.map((a) => (
            <RolePoint key={a.text} point={a} />
          ))}
        </ul>
        {more.length > 0 && (
          <details className="wb-role-more">
            <summary className="wb-role-expand">
              {more.length} more {more.length === 1 ? "outcome" : "outcomes"}
            </summary>
            <ul className="wb-role-points">
              {more.map((a) => (
                <RolePoint key={a.text} point={a} />
              ))}
            </ul>
          </details>
        )}
        {role.caseStudies && (
          <nav aria-label={`${role.company} related work`} className="wb-role-links">
            {role.caseStudies.map((cs) => (
              <Link key={cs.to} to={cs.to}>
                {cs.label} ↗
              </Link>
            ))}
          </nav>
        )}
      </div>
    </article>
  );
}

function RolePoint({ point }) {
  return (
    <li>
      <p>{point.text}</p>
      {point.metric && <span className="wb-role-metric">{point.metric}</span>}
    </li>
  );
}
export default Experience;
