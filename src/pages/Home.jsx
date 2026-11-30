import HeroSection from "@/components/home/HeroSection";
import WhatIDoSection from "@/components/home/WhatIDoSection";
import Recommendations from "@/components/home/Recommendations";
import LatestWriting from "@/components/home/LatestWriting";
import PageMeta from "@/components/PageMeta";

// Sections follow one another on one continuous sheet of paper: no pinning,
// no overlap, nothing that moves while the visitor reads.
const Home = () => (
  <>
    <PageMeta />
    <div className="wb-home flex-grow flex flex-col">
      <HeroSection />
      <WhatIDoSection />
      <Recommendations />
      <LatestWriting />
    </div>
  </>
);

export default Home;
