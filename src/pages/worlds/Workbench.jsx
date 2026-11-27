import { motion, useReducedMotion } from "framer-motion";
import PageHeader, { PageEnd } from "@/components/workbench/PageHeader";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import PageMeta from "@/components/PageMeta";
import BuildDiagram from "@/components/workbench/BuildDiagram";
import Home from "@/pages/Home";
import { openSourceProjects } from "@/data/projectsData";
export function SectionLabel({ number, children }) {
  return (
    <div className="section-label">
      <span>{number} /</span>
      <h2>{children}</h2>
    </div>
  );
}
export function BuildsList({ limit }) {
  return (
    <div className="build-list grid gap-6 mt-8">
      {openSourceProjects.slice(0, limit).map((p, i) => (
        <article
          key={p.name}
          className="bg-white border-2 border-black rounded-2xl p-6 shadow-[4px_4px_0_#E85D3A] grid gap-3"
          id={p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
        >
          <span className="build-number">{String(i + 1).padStart(2, "0")}</span>
          <div>
            <h3>{p.name}</h3>
            <p className="build-description">{p.description}</p>
            <div className="build-links">
              {p.links.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {l.label} ↗
                </a>
              ))}
              {p.code && (
                <a href={p.code} target="_blank" rel="noopener noreferrer">
                  Source ↗
                </a>
              )}
            </div>
          </div>
          <span className="project-status">{p.status}</span>
        </article>
      ))}
    </div>
  );
}
export default function Workbench() {
  return <Home />;
}
export function Builds() {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const requestedFilter = [
    "current",
    "independent",
    "client",
    "research",
    "archive",
  ].includes(searchParams.get("filter"))
    ? searchParams.get("filter")
    : "current";
  const hashProject = openSourceProjects.find(
    (project) =>
      `#${project.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}` ===
      location.hash,
  );
  const filter =
    hashProject?.group === "archive" && !searchParams.has("filter")
      ? "archive"
      : requestedFilter;
  const setFilter = (value) => {
    setSearchParams(value === "current" ? {} : { filter: value });
  };
  const reduced = useReducedMotion();
  const projects = openSourceProjects.filter((p) =>
    filter === "current" ? p.group !== "archive" : p.group === filter,
  );
  return (
    <>
      <PageMeta
        title="Builds | Saswata S. Sengupta"
        description="Independent products, client demos and experiments: DhanPlan, Meldstead, Inventory Leveling, BlogHero and more."
      />
      <div className="wb-page">
        <PageHeader
          label="Builds"
          variant="builds"
          title="Ideas, made tangible."
          description="Independent products, open-source tools and client demos. Explore the problem behind each build—and the stage it has reached."
        />
        <div className="wb-filter-row" role="group" aria-label="Filter builds">
          {[
            ["current", "Current builds"],
            ["independent", "Independent products"],
            ["client", "Client tools & demos"],
            ["research", "Research & prototypes"],
            ["archive", "Archive"],
          ].map(([id, label]) => (
            <button
              key={id}
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="wb-lab-grid">
          {projects.map((p, i) => (
            <motion.article
              id={p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}
              className="wb-surface wb-lab-card"
              key={p.name}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: (i % 2) * 0.05 }}
            >
              <div
                className="wb-lab-card-visual"
                style={{
                  background: [
                    "var(--wb-sage)",
                    "var(--wb-clay)",
                    "var(--wb-blue)",
                    "var(--wb-gold)",
                  ][i % 4],
                }}
                aria-hidden="true"
              >
                <div className="wb-lab-visual-content">
                  <BuildDiagram project={p} />
                </div>
              </div>
              <div className="wb-lab-card-body">
                <span className="wb-status">{p.status}</span>
                <h2>{p.name}</h2>
                <p>{p.description}</p>
                {p.evidence && (
                  <div className="wb-build-evidence">
                    <div>
                      {p.evidence.metrics.map(([value, label]) => (
                        <div key={label}>
                          <strong>{value}</strong>
                          <span>{label}</span>
                        </div>
                      ))}
                    </div>
                    <p>{p.evidence.note}</p>
                  </div>
                )}
                {p.implementationNotes && !p.evidence && (
                  <details className="wb-build-details">
                    <summary>Build details</summary>
                    <p>{p.implementationNotes}</p>
                  </details>
                )}
                <div className="wb-role-links">
                  {p.links.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      target={l.external ? "_blank" : undefined}
                      rel="noopener noreferrer"
                    >
                      {l.label} ↗
                    </a>
                  ))}
                  {p.code && (
                    <a href={p.code} target="_blank" rel="noopener noreferrer">
                      Source code ↗
                    </a>
                  )}
                  {p.caseStudyLink && (
                    <Link to={p.caseStudyLink}>Read the case ↗</Link>
                  )}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
        <PageEnd />
      </div>
    </>
  );
}
