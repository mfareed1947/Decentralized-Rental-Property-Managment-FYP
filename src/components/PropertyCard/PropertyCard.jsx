import React from "react";
import propertyCard from "../propertycardimage/propertyCard.jpg";

const PropertyCard = ({ content }) => {
  return (
    <div className="relative w-full h-[700px] sm:h-[800px] md:h-[900px] lg:h-full overflow-hidden">
      {/* Background Image */}
      <img
        src={propertyCard}
        alt="Modern white house with dark grey roof"
        className="w-full h-full object-cover"
      />

      {/* Dark Overlay */}
      <div className="absolute inset-0 bg-black/60"></div>

      {/* Content */}
      <div className="absolute inset-0 flex items-center justify-center px-4 sm:px-8 md:px-16 lg:px-24">
        <div className="text-center md:text-left max-w-xl sm:max-w-2xl md:max-w-3xl">
          {/* Quote Mark */}
          <p className="text-white text-6xl sm:text-7xl md:text-8xl font-serif leading-none mb-4 opacity-50">
            "
          </p>

          {/* Main Text */}
          <h1 className="text-white text-2xl sm:text-3xl md:text-4xl lg:text-5xl leading-snug mb-6 sm:mb-8">
            {content?.quote}
          </h1>

          {/* Author */}
          <div className="text-center md:text-right">
            <p className="text-white text-lg font-serif italic">Jane Houston</p>
            <p className="text-white text-sm opacity-75">{content?.author}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
