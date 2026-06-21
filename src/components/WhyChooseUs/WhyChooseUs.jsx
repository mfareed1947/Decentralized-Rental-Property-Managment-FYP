import React from "react";
import realstate from "../WhyChooseUs/WhyChooseUsimage/realstate.jpg";
const WhyChooseUs = ({ content }) => {
  const { heading, description, points, subHeading } = content;

  return (
    <div className="min-h-screen bg-gray-100 py-16">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-2 gap-12 items-end">
          {/* Image Section */}
          <div className="relative">
            <img
              src={realstate}
              alt="Modern living room"
              className="w-full rounded-lg shadow-lg object-cover"
            />
          </div>

          {/* Content Section */}
          <div className="space-y-6">
            <p className="text-md tracking-widest uppercase text-gray-700"></p>
            {heading}
            <h2 className="text-5xl md:text-6xl leading-tight w-[550px]">
              {subHeading}
            </h2>

            <p className="text-gray-600 leading-relaxed text-xl">
              {description}
            </p>

            <ul className="">
              {points.map((point, index) => (
                <li className="flex items-center gap-2">
                  <span className="text-brand text-5xl leading-none mt-1">
                    •
                  </span>
                  <span className="text-gray-700">{point}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WhyChooseUs;
