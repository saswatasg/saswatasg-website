import { Link } from "react-router-dom";
import { ArrowUpRight, Award, BrainCircuit, BarChart3, Workflow } from "lucide-react";
import { credentials } from "@/data/credentials";
import { academicProjects } from "@/data/professionalProfile";
import useMobileCarousel from "@/hooks/useMobileCarousel";
import CarouselDots from "@/components/CarouselDots";
const groups = [
  {
    name: "Applied AI",
    issuer: "Anthropic Academy",
    icon: BrainCircuit,
    tone: "blue",
    titles: [
      "Claude Code in Action",
      "Claude with the Anthropic API",
      "Model Context Protocol: Advanced Topics",
      "Introduction to Agent Skills",
    ],
    application:
      "Hands-on building, assistant connections and agent workflows.",
    to: "/builds",
    action: "Explore the builds",
  },
  {
    name: "Analytics & experimentation",
    issuer: "Google Skillshop",
    icon: BarChart3,
    tone: "sage",
    titles: [
      "Google Analytics Certification (2026)",
      "Conversion Optimization Certification Exam",
    ],
    application: "Funnel diagnosis, measurement and experimentation.",
    to: "/case-studies/cart-checkout",
    action: "See the checkout work",
  },
  {
    name: "Product operations",
    issuer: "Zoho",
    icon: Workflow,
    tone: "gold",
    titles: ["Zoho CRM for Administrators"],
    application: "CRM configuration, lead routing and workflow design.",
    to: "/case-studies/sierra-lead-allocation",
    action: "See the routing work",
  },
];
function EvidenceLink({ item }) {
  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${item.evidenceLabel || "View certificate"}: ${item.title}`}
    >
      {item.evidenceLabel || "View certificate"}{" "}
      <ArrowUpRight size={16} aria-hidden="true" />
    </a>
  );
}
export default function CredentialsSection() {
  const carousel = useMobileCarousel(groups.length);
  return (
    <>
      <section
        className="wb-credentials"
        id="credentials"
        aria-labelledby="credentials-title"
      >
        <div className="wb-section-title">
          <span className="wb-label">KEEPING THE TOOLKIT CURRENT</span>
          <h2 id="credentials-title">Certifications & applied learning.</h2>
          <p>
            Focused learning in the tools and methods I use to investigate,
            build and improve products.
          </p>
        </div>
        <div ref={carousel.ref} className="wb-credential-groups wb-mc">
          {groups.map((group) => {
            const Icon = group.icon;
            return (
              <article
                key={group.issuer}
                className={`wb-surface wb-tone-${group.tone}`}
              >
                <div className="wb-credential-heading">
                  <Icon size={24} />
                  <span className="wb-label">{group.issuer}</span>
                </div>
                <h3>{group.name}</h3>
                <ul>
                  {group.titles.map((title) => {
                    const item = credentials.find((c) => c.title === title);
                    return (
                      <li key={title}>
                        <strong>{title}</strong>
                        <small>
                          {item.kind} · {item.issued}
                          {item.expires && ` · Valid to ${item.expires}`}
                        </small>
                        <EvidenceLink item={item} />
                      </li>
                    );
                  })}
                </ul>
                <p>{group.application}</p>
                <Link className="wb-inline-link" to={group.to}>
                  {group.action} <ArrowUpRight size={16} />
                </Link>
              </article>
            );
          })}
        </div>
        <CarouselDots {...carousel} label="Certifications" />
        <details className="wb-credential-catalog">
          <summary>
            <Award size={20} />
            <span>Explore the complete list</span>
            <small>
              20 AI courses · 3 Google certifications · Zoho training
            </small>
          </summary>
          <div>
            {credentials.map((item) => (
              <article key={item.title}>
                <span className="wb-label">
                  {item.issuer} / {item.kind}
                </span>
                <h3>{item.title}</h3>
                <p>
                  {item.issued}
                  {item.expires && ` · Valid to ${item.expires}`}
                  {item.id && ` · ID ${item.id}`}
                </p>
                <EvidenceLink item={item} />
              </article>
            ))}
          </div>
        </details>
      </section>
      <section className="wb-academic" aria-labelledby="academic-title">
        <div className="wb-section-title">
          <span className="wb-label">SELECTED ACADEMIC WORK / IIT JODHPUR</span>
          <h2 id="academic-title">Research before the roadmap.</h2>
        </div>
        <div>
          {academicProjects.map((item) => (
            <article className="wb-surface wb-tone-lilac" key={item.title}>
              <span className="wb-label">{item.label}</span>
              <strong className="wb-academic-metric">{item.metric}</strong>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
              <small>{item.output}</small>
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
