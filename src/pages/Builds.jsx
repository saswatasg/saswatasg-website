import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader, { PageEnd } from "@/components/workbench/PageHeader";
import PageMeta from "@/components/PageMeta";
import BuildDiagram from "@/components/workbench/BuildDiagram";
import LivePreview, { LIVE_PREVIEWS } from "@/components/workbench/LivePreview";
import { openSourceProjects } from "@/data/projectsData";
import useMobileCarousel from "@/hooks/useMobileCarousel";
import CarouselDots from "@/components/CarouselDots";

const slug = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

// The lab shelf: products built outside work, each with a rubber stamp for
// its stage. Everything else sits in the index below.
const SHELF = {
  DhanPlan: { stamp: "Live", tone: "sage" },
  Meldstead: { stamp: "Beta", tone: "blue" },
  Lintel: { stamp: "In review", tone: "gold" },
  Moyur: { stamp: "Live", tone: "sage" },
  "Pixel Display Controller": { stamp: "MVP", tone: "clay" },
};
const INDEX_GROUPS = [
  ["client", "Client tools & demos"],
  ["research", "Research & prototypes"],
  ["archive", "Archive"],
];

function BuildLinks({ project }) {
  return (
    <div className="wb-role-links">
      {project.links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          target={link.external ? "_blank" : undefined}
          rel="noopener noreferrer"
        >
          {link.label} ↗
        </a>
      ))}
      {project.code && (
        <a href={project.code} target="_blank" rel="noopener noreferrer">
          Source code ↗
        </a>
      )}
      {project.caseStudyLink && <Link to={project.caseStudyLink}>Read the case ↗</Link>}
    </div>
  );
}

function ShelfCard({ project, priority }) {
  const shelf = SHELF[project.name];
  return (
    <article id={slug(project.name)} className={`wb-surface wb-shelf-card wb-tone-${shelf.tone}`}>
      <div className="wb-shelf-visual">
        <LivePreview name={project.name} priority={priority} />
        <span className="wb-stamp" aria-hidden="true">
          {shelf.stamp}
        </span>
      </div>
      <div className="wb-shelf-body">
        <h2>{project.name === "Pixel Display Controller" ? "Pixel Display" : project.name}</h2>
        <p>{project.description}</p>
        {/* A product-box label: stage, numbers and the fine print. */}
        <dl className="wb-spec">
          <div>
            <dt>Stage</dt>
            <dd>{project.status}</dd>
          </div>
          {project.evidence && (
            <div>
              <dt>Numbers</dt>
              <dd>
                {project.evidence.metrics.map(([value, label]) => (
                  <span key={label}>
                    <b>{value}</b> {label.toLowerCase()}
                  </span>
                ))}
              </dd>
            </div>
          )}
          {project.evidence?.note && (
            <div>
              <dt>Fine print</dt>
              <dd className="wb-spec-note">{project.evidence.note}</dd>
            </div>
          )}
        </dl>
        {project.implementationNotes && !project.evidence && (
          <details className="wb-build-details">
            <summary>Build details</summary>
            <p>{project.implementationNotes}</p>
          </details>
        )}
        <BuildLinks project={project} />
      </div>
    </article>
  );
}

// Rows of every other build. With a mouse, the row's live screenshot (or its
// diagram) floats beside the pointer.
function BuildIndex({ groups }) {
  const float = useRef(null);
  const [active, setActive] = useState(null);
  const [canHover, setCanHover] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)");
    const update = () => setCanHover(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const place = (event) => {
    const el = float.current;
    if (!el) return;
    const x = Math.min(event.clientX + 24, window.innerWidth - el.offsetWidth - 16);
    const y = Math.min(Math.max(event.clientY - el.offsetHeight / 2, 16), window.innerHeight - el.offsetHeight - 16);
    el.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(-2deg)`;
  };
  const preview = active && LIVE_PREVIEWS[active.name];
  return (
    <section className="wb-bindex" aria-labelledby="builds-index-title">
      <div className="wb-section-title">
        <span className="wb-label">EVERYTHING ELSE ON THE BENCH</span>
        <h2 id="builds-index-title">Client tools, experiments and the archive.</h2>
      </div>
      {groups.map(([label, projects]) => (
        <div key={label} className="wb-bindex-group">
          <h3 className="wb-label">{label}</h3>
          <ol>
            {projects.map((project) => (
              <li
                key={project.name}
                id={slug(project.name)}
                className="wb-bindex-row"
                onPointerEnter={(event) => {
                  if (!canHover) return;
                  setActive(project);
                  place(event);
                }}
                onPointerMove={canHover ? place : undefined}
                onPointerLeave={() => setActive(null)}
              >
                <div className="wb-bindex-name">
                  <h4>{project.name}</h4>
                  <span>{project.status}</span>
                </div>
                <p className="wb-bindex-desc">{project.description}</p>
                <BuildLinks project={project} />
              </li>
            ))}
          </ol>
        </div>
      ))}
      {canHover && (
        <div ref={float} className={`wb-bindex-float ${active ? "is-on" : ""}`} aria-hidden="true">
          {preview ? (
            <img
              key={preview.id}
              src={`/builds/live/${preview.id}-640.webp`}
              alt=""
              width="640"
              height={Math.round((preview.h / 960) * 640)}
            />
          ) : (
            active && (
              <div className="wb-bindex-diagram">
                <BuildDiagram project={active} />
              </div>
            )
          )}
        </div>
      )}
    </section>
  );
}

export default function Builds() {
  const shelf = openSourceProjects.filter((project) => SHELF[project.name]);
  const shelfCarousel = useMobileCarousel(shelf.length);
  const groups = INDEX_GROUPS.map(([group, label]) => [
    label,
    openSourceProjects.filter((project) => !SHELF[project.name] && project.group === group),
  ]).filter(([, projects]) => projects.length);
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
          description="Independent products, open-source tools and client demos. See the problem behind each build and the stage it has reached."
        />
        <section className="wb-shelf" aria-labelledby="builds-shelf-title">
          <div className="wb-section-title">
            <span className="wb-label">ON THE SHELF</span>
            <h2 id="builds-shelf-title">Products I built and run myself.</h2>
          </div>
          <div ref={shelfCarousel.ref} className="wb-shelf-grid wb-mc">
            {shelf.map((project, i) => (
              <ShelfCard key={project.name} project={project} priority={i === 0} />
            ))}
          </div>
          <CarouselDots {...shelfCarousel} label="On the shelf" />
        </section>
        <BuildIndex groups={groups} />
        <PageEnd />
      </div>
    </>
  );
}
