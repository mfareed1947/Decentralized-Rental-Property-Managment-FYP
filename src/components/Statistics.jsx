import React from "react";

const Statistics = ({ content }) => {
  return (
    <section className="py-16 bg-white">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-[5px] rounded overflow-hidden">
          {content?.map((stat, i) => (
            <div
              key={i}
              className="bg-[#f4f4f2] p-6 flex flex-col justify-between min-h-[220px] lg:min-h-[370px]
              border-b sm:border-b-0 sm:border-r last:border-r-0 border-[#dedede]"
            >
              {/* TEXT */}
              <div>
                <h3 className=" text-[18px] sm:text-[22px] lg:text-[26px] leading-tight mb-2">
                  {stat.title}
                </h3>
                <p className="text-[13px] sm:text-[15px] lg:text-[16px] leading-relaxed text-[#515155] max-w-[95%]">
                  {stat.description}
                </p>
              </div>

              {/* NUMBER */}
              <div className=" text-[35px] sm:text-[45px] lg:text-[80px] text-[#683829] mt-6">
                {stat.number}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Statistics;
