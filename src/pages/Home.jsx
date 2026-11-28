import React from "react";
import HeroSection from "@/components/home/HeroSection";
import WhatIDoSection from "@/components/home/WhatIDoSection";
import TestimonialCarousel from "@/components/home/TestimonialCarousel";
import LatestWriting from "@/components/home/LatestWriting";
import PageMeta from "@/components/PageMeta";

const Home = () => {
  return (
    <>
      <PageMeta />
      <div className="flex-grow flex flex-col">
        <HeroSection />
        <WhatIDoSection />
        <TestimonialCarousel />
        <LatestWriting />
      </div>
    </>
  );
};

export default Home;
