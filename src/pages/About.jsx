import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  Compass,
  LineChart,
  Flag,
  Users,
  GraduationCap,
  Award,
  Camera,
  MapPin,
  RotateCw,
} from "lucide-react";
import PageMeta from "@/components/PageMeta";
import { PageEnd } from "@/components/workbench/PageHeader";
import CredentialsSection from "@/components/workbench/CredentialsSection";
import PortraitImage from "@/components/PortraitImage";
import useMobileCarousel from "@/hooks/useMobileCarousel";
import CarouselDots from "@/components/CarouselDots";
const chapters = [
  {
    company: "Understand the actual problem",
    field: "Product judgment",
    question: "Start with the workflow, not the promise of AI.",
    story:
      "At Upcore Technologies, I connect client conversations with workflow constraints and opportunity priorities. A request for AI starts the conversation; understanding what the solution needs to change gives the team a useful brief.",
    proof: "Research → decision",
    detail: "Customer evidence, scope and priorities",
    to: "/case-studies/upcore-discovery",
    tone: "blue",
    icon: Compass,
  },
  {
    company: "Keep the team connected",
    field: "Collaboration & delivery",
    question: "A good decision needs a shared path to delivery.",
    story:
      "I connect solution definition with engineering coordination, backlog priorities and client expectations. Ownership means staying involved as requirements become a working solution.",
    proof: "Decision → delivery",
    detail: "Scope, dependencies and delivery coordination",
    to: "/experience",
    tone: "sage",
    icon: Users,
  },
  {
    company: "Stay close to what happens next",
    field: "Learning from use",
    question: "Fix the step behind the metric.",
    story:
      "In Sierra Living Concepts’ checkout work, I connected funnel drop-offs with session evidence before changing fields, validation and trust cues. The useful lesson: a headline number tells you where to investigate; the workflow tells you what to change.",
    proof: "Delivery → learning",
    detail: "Observed behavior and measurable outcomes",
    to: "/case-studies/cart-checkout",
    tone: "clay",
    icon: LineChart,
  },
];
const [workflow, delivery, learning] = chapters;
const principle = (chapter) => ({
  key: chapter.company,
  wide: true,
  tone: chapter.tone,
  icon: chapter.icon,
  label: chapter.field,
  title: chapter.question,
  text: chapter.story,
  proof: `${chapter.proof} · ${chapter.detail}`,
  to: chapter.to,
});
const facts = [
  principle(workflow),
  {
    key: "mba",
    tone: "gold",
    icon: GraduationCap,
    label: "2022–2024",
    big: "MBA",
    text: "IIT Jodhpur · Marketing & Analytics · CGPA 7.17/10",
  },
  {
    key: "photography",
    tone: "lilac",
    icon: Camera,
    label: "Before product",
    big: "58+",
    text: "Event and commercial shoots as a freelance photographer (September 2019 to June 2021), leading a six-person creative team.",
  },
  {
    key: "btech",
    tone: "sage",
    icon: GraduationCap,
    label: "2017–2021",
    big: "B.Tech",
    text: "Mechanical Engineering · Jalpaiguri Government Engineering College · CGPA 7.72/10",
  },
  {
    key: "home",
    tone: "clay",
    icon: MapPin,
    label: "Outside work",
    title: "Kolkata is home.",
    text: "Away from product work, I cook and still make photographs.",
  },
  principle(delivery),
  principle(learning),
  {
    key: "tata",
    tone: "gold",
    icon: Award,
    label: "Recognition",
    title: "Tata Imagination Challenge",
    text: "2023 semifinalist · Certificate of Merit.",
  },
  {
    key: "encore",
    tone: "blue",
    icon: Flag,
    label: "Leadership",
    title: "Joint Secretary, Encore",
    text: "SME IIT Jodhpur, 2022–2024.",
  },
];

// The route so far, as ticket stubs.
const route = [
  {
    no: "01",
    years: "2017–2021",
    place: "Jalpaiguri",
    what: "B.Tech, Mechanical Engineering",
    detail: "Jalpaiguri Government Engineering College",
    tone: "sage",
  },
  {
    no: "02",
    years: "2022–2024",
    place: "IIT Jodhpur",
    what: "MBA, Marketing & Analytics",
    detail: "Joint Secretary, Encore, SME",
    tone: "gold",
  },
  {
    no: "03",
    years: "2024–2025",
    place: "Sierra Living Concepts",
    what: "Product Manager (Growth)",
    detail: "D2C commerce",
    tone: "clay",
  },
  {
    no: "04",
    years: "2026",
    place: "LiveKeeping",
    what: "Associate Product Manager",
    detail: "B2B SaaS, an IndiaMART company",
    tone: "blue",
  },
  {
    no: "05",
    years: "2026–now",
    place: "Upcore Technologies",
    what: "Product Manager",
    detail: "Enterprise AI",
    tone: "lilac",
  },
];

function RouteStubs() {
  const carousel = useMobileCarousel(route.length);
  return (
    <section className="wb-route" aria-labelledby="about-route-title">
      <div className="wb-section-title">
        <span className="wb-label">THE ROUTE SO FAR</span>
        <h2 id="about-route-title">From Jalpaiguri to Upcore, one ticket at a time.</h2>
      </div>
      <ol ref={carousel.ref} className="wb-route-stubs wb-mc">
        {route.map((stop) => (
          <li key={stop.no} className={`wb-stub wb-tone-${stop.tone}`}>
            <div className="wb-stub-main">
              <span className="wb-stub-years">{stop.years}</span>
              <strong>{stop.place}</strong>
              <span className="wb-stub-what">{stop.what}</span>
              <span className="wb-stub-detail">{stop.detail}</span>
            </div>
            <div className="wb-stub-tear" aria-hidden="true">
              <span>No.</span>
              <b>{stop.no}</b>
            </div>
          </li>
        ))}
      </ol>
      <CarouselDots {...carousel} label="The route so far" />
    </section>
  );
}

// A small fact that flips: the big word on the front, the story on the back.
// Hover or focus flips it; a tap toggles it on touch screens. Both sides are
// in the page, so screen readers hear the whole fact.
function FlipFact({ fact }) {
  const [flipped, setFlipped] = useState(false);
  const Icon = fact.icon;
  return (
    <article
      className="wb-fact wb-flip"
      data-flipped={flipped}
      tabIndex={0}
      onClick={() => setFlipped((value) => !value)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          setFlipped((value) => !value);
        }
      }}
    >
      <div className="wb-flip-inner">
        <div className={`wb-flip-face wb-flip-front wb-surface wb-tone-${fact.tone}`}>
          <div className="wb-fact-top">
            <Icon size={20} aria-hidden="true" />
            <span className="wb-label">{fact.label}</span>
          </div>
          {fact.big && <strong className="wb-fact-big">{fact.big}</strong>}
          {fact.title && <h3>{fact.title}</h3>}
          <span className="wb-flip-hint" aria-hidden="true">
            <RotateCw size={16} /> Flip
          </span>
        </div>
        <div className={`wb-flip-face wb-flip-back wb-surface wb-tone-${fact.tone}`}>
          <span className="wb-label">{fact.label}</span>
          <p>{fact.text}</p>
        </div>
      </div>
    </article>
  );
}

export default function About() {
  const factsCarousel = useMobileCarousel(facts.length);
  return (
    <>
      <PageMeta
        title="About | Saswata S. Sengupta"
        description="Saswata Subhra Sengupta: product manager working across enterprise AI, SaaS and commerce. Discovery, solution delivery and hands-on product building."
      />
      <div className="wb-page wb-about-new">
        <header className="wb-about-intro">
          <div>
            <nav className="wb-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span>/ About</span>
            </nav>
            <span className="wb-label">THE PERSON BEHIND THE WORK</span>
            <h1>
              Curious enough
              <br />
              to ask.
              <br />
              <em>
                Hands-on enough
                <br />
                to build.
              </em>
            </h1>
            <p className="wb-about-lede">
              I’m Saswata Subhra Sengupta. I work in product, where customer
              problems meet decisions, teams and working solutions.
            </p>
            <p>
              Across enterprise AI, SaaS and commerce, I stay with the
              question, from understanding the workflow to delivering what
              comes next.
            </p>
            <div className="wb-role-links">
              <Link to="/experience">
                The professional journey <ArrowUpRight size={16} />
              </Link>
              <Link to="/builds">
                What I’m building <ArrowUpRight size={16} />
              </Link>
              <a href="#credentials">
                Certifications & learning <ArrowUpRight size={16} />
              </a>
            </div>
          </div>
          <figure
            className="wb-about-person"
          >
            <div className="wb-about-person-art">
              <span className="wb-about-orbit" />
              <span className="wb-about-photo-note">
                ALWAYS ASKING
                <br />
                ONE MORE QUESTION ↗
              </span>
              <PortraitImage
                priority
                alt="Saswata wearing round glasses and a black shirt"
                sizes="(max-width: 699px) 92vw, 480px"
              />
            </div>
            <figcaption>
              <strong>Saswata S. Sengupta</strong>
              <span>Kolkata, India</span>
            </figcaption>
          </figure>
        </header>
        <RouteStubs />
        <section className="wb-facts" aria-labelledby="about-facts-title">
          <div className="wb-section-title">
            <span className="wb-label">THE SHORT VERSION</span>
            <h2 id="about-facts-title">A few things worth knowing.</h2>
          </div>
          <div ref={factsCarousel.ref} className="wb-facts-grid wb-mc">
            {facts.map((fact) => {
              if (!fact.wide) return <FlipFact key={fact.key} fact={fact} />;
              const Icon = fact.icon;
              return (
                <article
                  key={fact.key}
                  className={`wb-surface wb-fact wb-tone-${fact.tone} ${fact.wide ? "is-wide" : ""}`}
                >
                  <div className="wb-fact-top">
                    <Icon size={fact.wide ? 24 : 20} aria-hidden="true" />
                    <span className="wb-label">{fact.label}</span>
                  </div>
                  {fact.big && <strong className="wb-fact-big">{fact.big}</strong>}
                  {fact.title && <h3>{fact.title}</h3>}
                  <p>{fact.text}</p>
                  {fact.proof && <p className="wb-fact-proof">{fact.proof}</p>}
                  {fact.to && (
                    <Link className="wb-inline-link" to={fact.to}>
                      See it in practice <ArrowUpRight size={16} />
                    </Link>
                  )}
                </article>
              );
            })}
          </div>
          <CarouselDots {...factsCarousel} label="A few things worth knowing" />
        </section>
        <CredentialsSection />
        <PageEnd title="What question are you working on?" />
      </div>
    </>
  );
}
