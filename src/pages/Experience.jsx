import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import PageHeader, { PageEnd } from "@/components/workbench/PageHeader";
import {
  Map,
  Target,
  Brain,
  Search,
  FileText,
  BarChart2,
  Bell,
  TrendingUp,
  DollarSign,
  Zap,
  Settings,
  Users,
  Award,
  CheckCircle2,
} from "lucide-react";
import CareerTimeline from "@/components/workbench/CareerTimeline";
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
        icon: <Target className="w-4 h-4" />,
        metric: "23+ clients",
      },
      {
        text: "Turned a 500+ response research survey into prioritized agentic AI opportunities.",
        icon: <Search className="w-4 h-4" />,
        metric: "500+ survey",
      },
      {
        text: "Ran discovery with 20+ prospective enterprise clients across 12 verticals to identify high-impact AI opportunities.",
        icon: <Map className="w-4 h-4" />,
        metric: "20+",
      },
      {
        text: "Overhauled webinar sales engine — designed full-funnel landing page and email sequence; scaled registrations to 478 sign-ups/month (up 51% from baseline).",
        icon: <Target className="w-4 h-4" />,
        metric: "+51%",
      },
      {
        text: "Transitioned enterprise outreach from manual LinkedIn prospecting to data-driven outbounding with lead scoring and capacity planning for 3 BDRs — optimized cost-to-book by 36%.",
        icon: <DollarSign className="w-4 h-4" />,
        metric: "-36%",
      },
      {
        text: "Built and stress-tested guardrails for AI sales conversations: five of five assertions passed across three test cases, versus a 40% baseline. A small evaluation set, not a production reliability rate.",
        icon: <CheckCircle2 className="w-4 h-4" />,
        metric: "5 assertions",
      },
      {
        text: "Produced a 16-page 'State of AI Agents' report covering market sizing, tooling landscape, adoption maturity curve, and 8+ case studies across industries.",
        icon: <FileText className="w-4 h-4" />,
        metric: "16 pages",
      },
      {
        text: "Built revenue model and pricing strategy for AI agent services.",
        icon: <DollarSign className="w-4 h-4" />,
      },
      {
        text: "Built market intelligence across verticals — tracking agentic AI tooling, competitor positioning, and industry-specific automation trends.",
        icon: <Brain className="w-4 h-4" />,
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
        icon: <Search className="w-4 h-4" />,
        metric: "17:1 ratio",
      },
      {
        text: "Identified a 19:1 E-Invoice adoption gap and brought the evidence into executive reporting.",
        icon: <FileText className="w-4 h-4" />,
        metric: "19:1",
      },
      {
        text: "Deployed daily reporting across Kibana, MongoDB and GA4, saving 16+ hours of manual reporting work per week.",
        icon: <BarChart2 className="w-4 h-4" />,
      },
      {
        text: "Analysed 100K+ API logs and classified preventable failures, helping reduce compliance-document rejection rates by 58%.",
        icon: <CheckCircle2 className="w-4 h-4" />,
        metric: "−58% rejections",
      },
      {
        text: "Revived Pro+ Send Greetings with contextual guidance, behavioural notifications and image AI; reported engagement increased 168% in six weeks.",
        icon: <TrendingUp className="w-4 h-4" />,
        metric: "+168% engagement",
      },
      {
        text: "Led a company-wide notification strategy overhaul covering all user segments, plan tiers, renewal journeys, and conflict resolution logic across the complete product suite.",
        icon: <Bell className="w-4 h-4" />,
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
      "Owned the product growth roadmap for a D2C furniture brand serving the US and Canada — from UX optimisation to revenue-driving features.",
    tags: ["D2C", "E-Commerce", "UX", "Analytics", "A/B Testing"],
    achievements: [
      {
        text: "Redesigned landing flows — bounce rate dropped from 41.04% to 32.54%",
        icon: <TrendingUp className="w-4 h-4" />,
        metric: "-20.7%",
      },
      {
        text: "Improved lead-form UX and CTAs: conversion rose from 2.14% to 4.40%.",
        icon: <Target className="w-4 h-4" />,
        metric: "+105%",
      },
      {
        text: "Reduced checkout abandonment by 26% (73.1% → 53.9%)",
        icon: <DollarSign className="w-4 h-4" />,
        metric: "–26%",
      },
      {
        text: "Reduced cart abandonment separately from 84.53% to 68.08%, informed by 2,000+ drop-off sessions. Recovery was modelled, not booked revenue.",
        icon: <TrendingUp className="w-4 h-4" />,
        metric: "−16.45 points",
      },
      {
        text: "Built CRM routing and SLA workflows; reported close rate moved from 58.45% to 71.63%",
        icon: <Zap className="w-4 h-4" />,
        metric: "71.63%",
      },
      {
        text: "Configured 118 SKU pricing tools — ATC rate up 18.17%, with a modelled $32K/month uplift",
        icon: <Settings className="w-4 h-4" />,
        metric: "Modelled $32K",
      },
      {
        text: "Shipped five pricing calculators — custom orders up 34%, with a modelled $152K/month uplift",
        icon: <Target className="w-4 h-4" />,
        metric: "Modelled $152K",
      },
      {
        text: "Built Salesforce lifecycle journeys, with a modelled $113K/month uplift",
        icon: <Zap className="w-4 h-4" />,
        metric: "Modelled $113K",
      },
      {
        text: "Shipped 70+ product changes collaborating with design, engineering, and sales teams.",
        icon: <Users className="w-4 h-4" />,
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
        text: "Caffena Coffee, Delhi — rebuilt the coffee brand's acquisition funnel: revenue scaled from ₹1.62L to ₹5.78L monthly (+257%) over three months.",
        icon: <TrendingUp className="w-4 h-4" />,
        metric: "+257%",
      },
      {
        text: "Diwan Plywood, Jaipur — lead-gen engine producing 478–523 qualified leads/month at a ₹277–293 cost-per-lead.",
        icon: <Target className="w-4 h-4" />,
        metric: "478–523 leads/mo",
      },
    ],
  },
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
        icon: <TrendingUp className="w-4 h-4" />,
        metric: "+24% / +154%",
      },
      {
        text: "Reduced customer acquisition cost through market and competitor research",
        icon: <Target className="w-4 h-4" />,
      },
      {
        text: "Awarded Certificate of Excellence for impact",
        icon: <Award className="w-4 h-4" />,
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
        text: "Ran Meta campaigns — traffic up 122%, engagement up 158%",
        icon: <TrendingUp className="w-4 h-4" />,
        metric: "122% / 158%",
      },
      {
        text: "Designed creatives for social media and awareness events",
        icon: <Settings className="w-4 h-4" />,
      },
    ],
  },
];

const earlierRoles = [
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
        icon: <CheckCircle2 className="w-4 h-4" />,
        metric: "58+",
      },
      {
        text: "Led a 6-person creative team delivering high-quality results",
        icon: <Users className="w-4 h-4" />,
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
          description="Enterprise AI at Upcore Technologies, B2B SaaS at LiveKeeping, commerce at Sierra Living Concepts—and the consulting and creative work around them."
        />
        <CareerTimeline roles={roles} />
        <div className="wb-section-title">
          <h2>The work behind the timeline.</h2>
        </div>
        <div className="wb-timeline">
          {roles.map((role, index) => (
            <RoleCard role={role} index={index} key={role.company} />
          ))}
        </div>
        <div className="wb-section-title">
          <h2>Earlier creative work.</h2>
          <span>A foundation in client delivery</span>
        </div>
        {earlierRoles.map((role, index) => (
          <RoleCard
            role={role}
            index={index + roles.length}
            key={role.company}
          />
        ))}
        <PageEnd
          title="A useful next chapter?"
          description="I’m always interested in a thoughtful conversation about products, teams and problems worth solving."
        />
      </div>
    </>
  );
}
function RoleCard({ role, index }) {
  const [expanded, setExpanded] = useState(false);
  const reduced = useReducedMotion();
  return (
    <motion.article
      id={`experience-${index}`}
      className={`wb-surface wb-role-card wb-experience-card wb-role-card-compact wb-tone-${["sage", "blue", "clay", "gold", "lilac"][index % 5]}`}
      initial={reduced ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.45, delay: (index % 3) * 0.04 }}
    >
      <header className="wb-role-meta">
        <span className="wb-label">{role.period}</span>
        <h2 className="mt-4">{role.company}</h2>
        <h3>{role.title}</h3>
        <span>{role.type}</span>
      </header>
      <div>
        {(expanded || role.achievements.length <= 3) && (
          <p className="wb-role-context">{role.context}</p>
        )}
        <ul id={`role-points-${index}`} className="wb-role-points">
          {role.achievements.slice(0, expanded ? undefined : 3).map((a, i) => (
            <li key={i}>
              <p>{a.text}</p>
              {a.metric && (expanded || role.achievements.length <= 3) && (
                <span className="wb-role-metric">{a.metric}</span>
              )}
            </li>
          ))}
        </ul>
        {role.achievements.length > 3 && (
          <button
            className="wb-role-expand"
            aria-expanded={expanded}
            aria-controls={`role-points-${index}`}
            onClick={() => {
              setExpanded((value) => !value);
              if (expanded)
                requestAnimationFrame(() =>
                  document
                    .getElementById(`experience-${index}`)
                    ?.scrollIntoView({
                      block: "start",
                      behavior: reduced ? "auto" : "smooth",
                    }),
                );
            }}
          >
            {expanded
              ? "Show less"
              : `Show more · ${role.achievements.length - 3} ${role.achievements.length - 3 === 1 ? "more point" : "more points"}`}{" "}
            <span aria-hidden="true">{expanded ? "−" : "+"}</span>
          </button>
        )}
        {role.caseStudies && (
          <nav
            aria-label={`${role.company} related work`}
            className="wb-role-links"
          >
            {role.caseStudies
              .slice(
                0,
                expanded || role.achievements.length <= 3 ? undefined : 1,
              )
              .map((cs) => (
                <Link key={cs.to} to={cs.to}>
                  {cs.label} ↗
                </Link>
              ))}
          </nav>
        )}
      </div>
    </motion.article>
  );
}
export default Experience;
