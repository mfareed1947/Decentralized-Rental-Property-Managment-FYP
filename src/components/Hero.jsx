import React from "react";
import { IoCheckmarkCircle } from "react-icons/io5";
import { FaArrowRight } from "react-icons/fa";

const Hero = ({ content }) => {
  // Replace these with your actual image imports
  const container =
    "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800&h=600&fit=crop";
  const image2 =
    "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=800&h=600&fit=crop";
  const image3 =
    "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&h=600&fit=crop";

  return (
    <>
      {/* Hero Section */}
      <section className="bg-white min-h-[30px]">
        <div className="min-w-[300px] sm:min-w-[600px] lg:min-w-[1200px] mx-auto px-4 sm:px-6 py-6 sm:py-8 lg:py-12">
          <div className="flex flex-col xl:flex-row items-center gap-4 sm:gap-6 lg:gap-10">
            {/* Hero Content - Left Side */}
            <div className="flex-1 w-full text-center xl:text-left">
              <h4 className="text-[9px] sm:text-[11px] tracking-wider text-gray-600 font-sans uppercase mb-2 sm:mb-3">
                {content?.subtitle}
              </h4>
              <h1 className="text-[28px] leading-[1.2] sm:text-[36px] md:text-[45px] lg:text-[65px] xl:text-[75px] lg:leading-[1.05] xl:text-start xl:w-[745px] ">
                {content?.title}
              </h1>
            </div>

            {/* Hero Subcontent - Right Side */}
            <div className="flex-1 w-full max-w-[475px] mx-auto lg:mx-0 font-sans text-[12px] sm:text-[14px] lg:text-[16px] text-gray-700">
              {/* Subheadings with Icons */}
              <div className="flex flex-wrap justify-center lg:justify-start items-center gap-2 sm:gap-3 lg:gap-[14px] mb-3 sm:mb-[14px]">
                {content?.highlights.map((highlight, index) => (
                  <h4 className="flex items-center gap-1 sm:gap-[6px] text-[11px] sm:text-[12px] lg:text-[13px] font-light text-[#222] px-1 sm:px-0">
                    <IoCheckmarkCircle
                      size={20}
                      className="sm:w-6 sm:h-6 flex-shrink-0"
                    />
                    <span className="leading-tight">{highlight}</span>
                  </h4>
                ))}
              </div>

              {/* Description Text */}
              <p className="my-3 sm:my-4 text-gray-700 leading-relaxed text-center lg:text-left px-2 sm:px-0">
                {content?.description}
              </p>

              {/* Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-2 sm:gap-2 mt-4 sm:mt-0">
                <button className="w-full sm:w-auto bg-[#683829] text-[#e8e5e4] px-4 sm:px-6 py-2.5 sm:py-3 border-none cursor-pointer inline-flex items-center justify-center gap-1.5 sm:gap-2 font-sans text-[9px] sm:text-[10px] lg:text-[12px] font-medium uppercase tracking-wide transition-all duration-300 hover:bg-[#53231f] hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,0,0,0.16)]">
                  {content?.primaryCTA}
                  <FaArrowRight className="text-[10px] sm:text-xs" />
                </button>
                <button className="w-full sm:w-auto bg-[#e8e5e4] text-[#1a1a1e] border border-[rgba(0,0,0,0.18)] px-4 sm:px-6 py-2.5 sm:py-3 cursor-pointer inline-flex items-center justify-center gap-1.5 sm:gap-2 font-sans text-[9px] sm:text-[10px] lg:text-[12px] font-normal uppercase tracking-wide transition-all duration-300 hover:bg-[#a09d9c]">
                  {content?.secondaryCTA}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Hero Images Section */}
      <section className="w-full mt-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 px-4 mx-auto">
          <img
            src={container}
            alt="Hero 1"
            className="w-full h-[200px] sm:h-[260px] lg:h-[420px] object-cover rounded-lg"
          />

          <img
            src={image2}
            alt="Hero 2"
            className="w-full h-[200px] sm:h-[260px] lg:h-[420px] object-cover rounded-lg"
          />

          <img
            src={image3}
            alt="Hero 3"
            className="w-full h-[200px] sm:h-[260px] lg:h-[420px] object-cover rounded-lg"
          />
          <img
            src={image3}
            alt="Hero 3"
            className="w-full h-[200px] sm:h-[260px] lg:h-[420px] object-cover rounded-lg"
          />
        </div>
      </section>
    </>
  );
};

export default Hero;
