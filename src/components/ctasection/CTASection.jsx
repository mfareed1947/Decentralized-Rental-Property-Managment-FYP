import React from "react";

const CTASection = ({ content }) => {
  return (
    <section className="w-full px-4 sm:px-6 md:px-8 lg:px-16 xl:px-20 mt-12 sm:mt-16 lg:mt-20">
      <div className="bg-amber-900 rounded-lg py-12 sm:py-16 md:py-20 lg:py-24 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto text-center">
          {/* Subtitle */}
          <p className="text-white text-xs sm:text-sm md:text-base tracking-widest mb-4 uppercase">
            Get Started
          </p>

          {/* Heading */}
          <h2 className="text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl  leading-snug sm:leading-tight mb-8 px-2 sm:px-4">
            {content?.heading}
          </h2>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 px-2 sm:px-0">
            <button className="w-full sm:w-auto bg-black text-white px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base tracking-wider hover:bg-gray-900 transition-colors flex items-center justify-center gap-2">
              {content?.primaryCTA} <span className="text-lg">→</span>
            </button>

            <button className="w-full sm:w-auto bg-white text-black px-6 sm:px-8 py-3 sm:py-4 text-sm sm:text-base tracking-wider hover:bg-gray-100 transition-colors">
              {content?.secondaryCTA}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
