import { useMemo } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Helmet } from "react-helmet-async";
import { ArrowUpRight, FileText } from "lucide-react";
import PageMeta from "@/components/PageMeta";
import PageHeader, { PageEnd } from "@/components/workbench/PageHeader";
import CasePreviewCard from "@/components/workbench/CasePreviewCard";
import caseStudies from "@/data/caseStudies";
import { allProjects, softwareSchema } from "@/data/projectsData";
import { useEntrance } from "@/utils/landing";
import useMobileCarousel from "@/hooks/useMobileCarousel";
import CarouselDots from "@/components/CarouselDots";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08 } },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};


// Non-featured case studies and standalone product work, grouped by company.
const INDEX_COMPANIES = [
  { id: "upcore", label: "Upcore Technologies", study: "Upcore Technologies" },
  { id: "livekeeping", label: "LiveKeeping (IndiaMART)", study: "LiveKeeping" },
  { id: "sierra", label: "Sierra Living Concepts", study: "Sierra Living Concepts" },
  { id: "freelance", label: "Freelance" },
];
const indexGroups = INDEX_COMPANIES.map((company) => ({
  ...company,
  items: [
    ...caseStudies
      .filter((study) => !study.featured && study.company === company.study)
      .map((study) => ({
        title: study.title,
        description: study.description,
        value: `${study.stats[0].value} ${study.stats[0].label.toLowerCase()}`,
        to: `/case-studies/${study.slug}`,
      })),
    ...allProjects
      .filter((project) => !project.caseStudyLink && project.company === company.id)
      .map((project) => ({
        title: project.title,
        description: project.description,
        value: (project.result || "").split(" · ")[0],
      })),
  ],
})).filter((group) => group.items.length > 0);

const Work = () => {
  const enter = useEntrance();

  const featured = useMemo(() => caseStudies.filter((cs) => cs.featured), []);
  const featuredCarousel = useMobileCarousel(featured.length);

  return (
    <>
      <PageMeta
        title="Work | Saswata S. Sengupta"
        description="Product decisions and delivery at Upcore Technologies, LiveKeeping and Sierra Living Concepts, with evidence from enterprise AI, SaaS and commerce."
      />
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@graph": softwareSchema,
          })}
        </script>
      </Helmet>
      <motion.div
        variants={containerVariants}
        initial={enter ? "hidden" : false}
        animate="visible"
        className="max-w-[1200px] mx-auto px-4 md:px-6 pt-24 md:pt-32 pb-16"
      >
        <PageHeader
          label="Work"
          variant="work"
          title="Good problems. Tangible progress."
          description="How I define problems, make product decisions and work with teams to deliver, in enterprise AI, B2B SaaS and commerce."
        />
        {/* Featured case studies */}
        <motion.div
          variants={cardVariants}
          className="mt-10 mb-4 flex items-center gap-2"
        >
          <FileText className="w-5 h-5 text-coral" aria-hidden="true" />
          <h2 className="text-ink text-xl md:text-2xl font-display font-black tracking-tight">
            Selected case studies
          </h2>
        </motion.div>

        <div ref={featuredCarousel.ref} className="grid md:grid-cols-3 gap-6 wb-mc">
          {featured.map((cs, index) => (
            <CasePreviewCard key={cs.id} study={cs} index={index} />
          ))}
        </div>
        <CarouselDots {...featuredCarousel} label="Selected case studies" />

        {/* Everything else, as an index grouped by company */}
        <section className="wb-work-index" aria-labelledby="work-index-title">
          <div className="wb-section-title">
            <h2 id="work-index-title">The full index.</h2>
            <span>Every other case study and piece of product work, by company</span>
          </div>
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink/70">
            Additional decisions and deliveries beyond the selected stories.
          </p>
          <Link className="wb-inline-link" to="/builds">
            Explore independent builds <ArrowUpRight size={16} />
          </Link>
        </div>

          {indexGroups.map((group) => (
            <div key={group.id} className="wb-index-group">
              <h3 className="wb-label">{group.label}</h3>
              <ol className="wb-index-list">
                {group.items.map((item) => {
                  const row = (
                    <>
                      <span className="wb-index-line">
                        <span className="wb-index-title">
                          {item.to && <span className="wb-index-kind">Case study</span>}
                          {item.title}
                        </span>
                        <span className="wb-index-leader" aria-hidden="true" />
                        <span className="wb-index-value">
                          {item.value}
                          {item.to && <ArrowUpRight size={16} aria-hidden="true" />}
                        </span>
                      </span>
                      <span className="wb-index-desc">{item.description}</span>
                    </>
                  );
                  return (
                    <li key={item.title}>
                      {item.to ? (
                        <Link className="wb-index-row" to={item.to}>
                          {row}
                        </Link>
                      ) : (
                        <div className="wb-index-row">{row}</div>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </section>
        <PageEnd />
      </motion.div>
    </>
  );
};

export default Work;
