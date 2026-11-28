// Topic hubs: one page per writing pillar at /blog/topic/<slug>. Each hub
// introduces the subject in plain terms, lists every article in the pillar
// and links the case studies that hold the evidence. Copy here must stay
// within the published facts in content/knowledge/facts.md.
export const TOPICS = {
  "ai-agents": {
    pillar: "agents",
    label: "AI Agents",
    title: "AI agents and AI product management | Saswata S. Sengupta",
    heading: "AI agents, built and shipped by a product manager.",
    description:
      "How a product manager scopes, builds and checks AI agents: outbound pipelines, guardrails, evaluation and the product decisions around them.",
    intro: [
      "An AI agent is software that takes a goal, decides the next step and uses tools to finish the work, instead of answering one prompt and stopping. The product work is deciding what the agent may do on its own, what it must hand back to a person, and how you will know it is doing the job well.",
      "These articles cover agents I have built and the decisions behind them: outbound pipelines that score and route prospects, guardrails that catch invented claims in AI-written sales messages, and small tools that run on the browser or the desktop. Where a result comes from a small test set or a demo, the article says so.",
    ],
    faq: [
      { q: "What is an AI agent?", a: "An AI agent is software that takes a goal, decides the next step and uses tools to finish the work, instead of answering one prompt and stopping. The product work is deciding what the agent may do alone and how its quality is checked." },
      { q: "What does an AI product manager do?", a: "An AI product manager decides how much the AI may do on its own, writes the evaluation before the feature, designs the hand-off to people and measures the product outcome, alongside the usual discovery and delivery work." },
      { q: "How do you test an AI agent before launch?", a: "Write test cases with known good and bad outputs before building, run them after every change and keep failures visible. A guardrail check on AI sales messages passed 5 of 5 assertions against a 40% baseline, on a small test set." },
      { q: "Which AI agents has Saswata S. Sengupta built?", a: "Three outbound AI-agent pipelines that reach 150+ prospects a week, an inventory leveling and procurement agent shipped to a client demo, and image AI for LiveKeeping’s Send Greetings feature, whose engagement rose 168%." },
    ],
    caseStudies: [
      { to: "/case-studies/upcore-lead-scoring", label: "Outbound AI-agent pipelines and lead scoring" },
      { to: "/case-studies/upcore-inventory-leveling", label: "Inventory leveling and procurement agent" },
      { to: "/case-studies/livekeeping-send-greetings", label: "Send Greetings with image AI" },
    ],
  },
  growth: {
    pillar: "growth",
    label: "Growth & CRO",
    title: "Growth and conversion optimisation | Saswata S. Sengupta",
    heading: "Growth work, measured in the funnel.",
    description:
      "Checkout abandonment, lead forms, category pages and lead routing: conversion work with the data, the tests and the limits of each result.",
    intro: [
      "Conversion rate optimisation is finding where people drop out of a journey, working out why, and changing the product so fewer of them leave. The hard part is rarely the idea. It is reading session data honestly, testing one change at a time and separating measured results from modelled ones.",
      "These articles come from growth work on a D2C furniture site serving the US and Canada, including checkout abandonment cut from 73.1% to 53.9% across 480K sessions and a lead form rebuild that raised submissions 124% in 28 days. Revenue figures are labelled as modelled where they were modelled.",
    ],
    faq: [
      { q: "What is conversion rate optimisation?", a: "Conversion rate optimisation is finding where people drop out of a journey, working out why and changing the product so fewer of them leave. It relies on funnel data, session evidence and testing one change at a time." },
      { q: "Which growth results are covered here?", a: "Checkout abandonment cut from 73.1% to 53.9% across 480K sessions, a lead form rebuild that raised submissions 124% in 28 days, qualified leads up 34% from category pages, and a close rate that moved from 58.45% to 71.63%." },
      { q: "What is the difference between measured and modelled revenue?", a: "Measured results are observed before and after a change. Modelled revenue is an estimate from a model, not money in the bank. On this site, modelled figures are always labelled and never added together." },
      { q: "What is lead scoring?", a: "Lead scoring ranks new leads by how likely they are to buy, using signals such as source, intent and fit, so the team spends its time where it matters most. A tiered model lets each tier be handled differently." },
    ],
    caseStudies: [
      { to: "/case-studies/cart-checkout", label: "Checkout abandonment down 26%" },
      { to: "/case-studies/lead-form", label: "Lead form rebuild: +124%" },
      { to: "/case-studies/category-discovery", label: "Category page redesign" },
      { to: "/case-studies/sierra-lead-allocation", label: "Lead allocation and routing" },
    ],
  },
  "product-management": {
    pillar: "pm",
    label: "Product Management",
    title: "Product management and discovery | Saswata S. Sengupta",
    heading: "Product management, from the first question to the release.",
    description:
      "Product discovery, adoption diagnosis, notification strategy and delivery for many clients: how the decisions were made and what the evidence showed.",
    intro: [
      "Product management is deciding what to build, for whom and why, then getting it shipped and checking whether it worked. Most of the leverage sits before the first ticket: talking to the right people, finding the gap nobody is measuring and agreeing what a good result looks like.",
      "These articles cover discovery built from scratch (20+ structured client conversations across 12 verticals and a 500+ respondent survey), an adoption gap found by joining event logs with partner API volumes, and delivery for 23+ clients with a six-developer team.",
    ],
    faq: [
      { q: "What is product discovery?", a: "Product discovery is the work of deciding what to build before building it: talking to the people who have the problem, testing the pattern at scale and ranking opportunities by evidence." },
      { q: "What does a product manager do day to day?", a: "A product manager decides what to build, for whom and why, then gets it shipped and checks whether it worked. In practice that means research, prioritisation, clear scope and coordinating design, engineering and sales." },
      { q: "How do you find out why users do not adopt a feature?", a: "Compare who could use the feature with who does, find where they do the job instead and ask the zero-activity users directly. At LiveKeeping this approach found a 17:1 E-Way Bill adoption gap." },
      { q: "How do you prioritise product opportunities?", a: "Rank each opportunity on its importance to users, expected value and feasibility, using evidence rather than opinion. The Upcore discovery practice produced a top-3 opportunity brief ranked this way." },
    ],
    caseStudies: [
      { to: "/case-studies/upcore-discovery", label: "Discovery and solution delivery" },
      { to: "/case-studies/livekeeping-compliance-gap", label: "Compliance adoption gap: 17:1" },
      { to: "/case-studies/livekeeping-notifications", label: "Push notification strategy" },
    ],
  },
};

export const TOPIC_FOR_PILLAR = Object.fromEntries(
  Object.entries(TOPICS).map(([slug, topic]) => [topic.pillar, slug]),
);
