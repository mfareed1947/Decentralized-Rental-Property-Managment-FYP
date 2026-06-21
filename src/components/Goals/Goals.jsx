import React from "react";
import goalsimage from "../Goals/goalsImage/goalsimage.jpg";
const Goals = ({ content }) => {
  return (
    <div className=" py-16 mt-30">
      <div className="max-w-[1500px]">
        {/* Goals Section */}
        <div className="flex justify-center flex-col md:flex-row gap-10 xl:gap-20">
          {/* Left - Image */}
          <div className="w-full relative">
            <img
              src={goalsimage}
              alt="Real estate agent shaking hands with clients"
              className="w-full md:absolute object-cover h-[300px] md:h-full rounded-sm"
            />
          </div>

          {/* Right - Content */}
          <div className="flex flex-col justify-end">
            <p className="text-md tracking-widest text-gray-600 mb-3">
              {content.subheading}
            </p>
            <h2 className="text-2xl md:text-3xl xl:text-6xl mb-6 leading-tight">
              {content.heading}
            </h2>
            <p className="text-gray-600 text-sm md:text-lg xl:text-2xl leading-8 mb-6">
              {content.description}
            </p>

            {/* Bullet Points */}
            <ul>
              {content.points.map((point, index) => (
                <li className="flex items-center gap-4">
                  <span className="text-brand text-sm md:text-lg xl:text-2xl leading-none mt-1">
                    •
                  </span>
                  <span className="text-gray-700 mb-3 text-sm md:text-lg xl:text-2xl font-medium">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Goals;
