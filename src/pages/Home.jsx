import React, { useRef } from "react";
import HeroSection from "@/components/home/HeroSection";
import WhatIDoSection from "@/components/home/WhatIDoSection";
import Recommendations from "@/components/home/Recommendations";
import LatestWriting from "@/components/home/LatestWriting";
import PageMeta from "@/components/PageMeta";
import useSheetStack from "@/hooks/useSheetStack";

// Every direct child of .wb-stack is one sheet of paper: hero, selected work,
// build lab, how I work, recommendations and the closing note.
const Home = () => {
  const stack = useRef(null);
  useSheetStack(stack);
  return (
    <>
      <PageMeta />
      <div ref={stack} className="wb-stack flex-grow flex flex-col">
        <HeroSection />
        <WhatIDoSection />
        <Recommendations />
        <LatestWriting />
      </div>
    </>
  );
};

export default Home;
