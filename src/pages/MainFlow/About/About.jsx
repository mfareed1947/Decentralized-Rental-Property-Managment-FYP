import React from "react";
import About from "../../../components/About";
import { FaArrowRight } from "react-icons/fa";
import Statistics from "../../../components/Statistics";
import Goals from "../../../components/Goals/Goals";
import ValueSection from "../../../components/ValueSection/ValueSection";
import PartnerSection from "../../../components/partnersection/PartnerSection";
import CTASection from "../../../components/ctasection/CTASection";
import Footer from "../../../components/footer/Footer";
// import Testimonials from '../../../components/Testimonials/Testimonials'
import { aboutPageContent } from "../../../constant/about";
import { homePageContent } from "../../../constant/home";

export const AboutPage = () => {
  return (
    <div className="max-w-[1500px] mx-auto">
      <div className="ml-6 mt-28 lg:mt-52 border-b border-gray-300">
        <h1 className="text-6xl">About Us</h1>
        <h4 className="flex gap-4 items-center mt-3 mb-6 text-gray-400 tracking-wide">
          Home<FaArrowRight className="text-gray-400"></FaArrowRight>About
        </h4>
      </div>
      <div className="px-14">
        <About content={homePageContent.aboutSection} />
        <Statistics content={homePageContent.stats} />
        <Goals content={aboutPageContent.mission} />
        <ValueSection />
        {/* <PartnerSection /> */}
        <CTASection content={aboutPageContent.closingCTA} />
      </div>
      <Footer />
    </div>
  );
};
