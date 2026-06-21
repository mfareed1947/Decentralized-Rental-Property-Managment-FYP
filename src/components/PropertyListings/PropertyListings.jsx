import React from "react";
import { FaArrowRight } from "react-icons/fa";
import { Link } from "react-router-dom";

const PropertyListings = ({
  direction,
  bigText,
  showButton,
  textAlign,
  totalItems,
  width,
  bgColor,
  properties: propData = null,
}) => {
  const internalProperties = [
    {
      id: 1,
      images: [''],
      location: "429 Stamm Common, Georgia",
      rent: 123234,
      beds: 3,
      baths: 2,
      area: 4400,
    },
    {
      id: 2,
      images: [''],
      location: "443 Claudine Shoal, Iowa",
      rent: 98090,
      beds: 1,
      baths: 2,
      area: 3400,
    },
    {
      id: 3,
      images: [''],
      location: "0526 Wiegand Pike, Hawaii",
      rent: 235242,
      beds: 4,
      baths: 4,
      area: 6400,
    },
    {
      id: 4,
      images: [''],
      location: "41323 Jewel Crossing, Maine",
      rent: 93090,
      beds: 5,
      baths: 4,
      area: 7400,
    },
    {
      id: 5,
      images: [''],
      location: "41323 Jewel Crossing, Maine",
      rent: 98090,
      beds: 2,
      baths: 6,
      area: 3600,
    },
    {
      id: 6,
      images: [''],
      location: "41323 Jewel Crossing, Maine",
      rent: 243780,
      beds: 4,
      baths: 3,
      area: 5700,
    },
  ];

  const source = propData || internalProperties;
  const visibleProperties = source.slice(0, totalItems || source.length);

  return (
    <section className={`${bgColor} py-20`}>
      <div className="max-w-[1250px] mx-auto px-4">
        {/* Header */}
        <div
          className={`flex ${
            direction === "col" ? "flex-col" : "flex-row"
          } justify-between items-center mb-12`}
        >
          <div className={textAlign === "center" ? "text-center" : "text-left"}>
            <p className={`text-md uppercase tracking-widest text-gray-700`}>
              Our Properties
            </p>

            <h2
              className={` ${bigText ? "text-[63px]" : "text-4xl"} ${
                width === "700" ? "max-w-[700px]" : "w-full"
              } text-4xl font-serif text-gray-900 mt-2`}
            >
              Matching Dreams with Addresses
            </h2>
          </div>
          {showButton && (
            <button
              className={`border flex gap-6 items-center border-brown-700 px-6 py-3 text-sm uppercase tracking-wider bg-[#683829] hover:bg-[#593125] text-white transition`}
            >
              More Listing <FaArrowRight></FaArrowRight>
            </button>
          )}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {visibleProperties.map((item) => (
            <Link
              key={item._id ?? item.id}
              to={`/propertydetail/${item._id ?? item.id}`}
              state={{ property: item }}
              className="relative group overflow-hidden block cursor-pointer"
            >
              {/* Image */}
              {item.images?.[0] ? (
                <img
                  src={item.images[0]}
                  alt={item.location}
                  className="w-full h-[420px] object-cover transition duration-500 group-hover:scale-105 brightness-75"
                />
              ) : (
                <div className="w-full h-[420px] bg-gradient-to-br from-[#deb89a] to-[#c49a82]" />
              )}

              {/* Overlay */}
              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition duration-300"></div>

              {/* Content */}
              <div className="absolute bottom-2 left-6 right-6 text-white">
                <div className="flex justify-between items-center">
                  <div className="mt-2">
                    <p className="text-lg mb-4">{item.location}</p>
                    <h3 className="text-3xl mb-2">PKR {item.rent?.toLocaleString()}/mo</h3>
                    <span className="bg-white flex gap-4 items-center text-black px-4 py-2 text-xs uppercase tracking-wider group-hover:bg-black group-hover:text-white transition w-fit">
                      More Detail <FaArrowRight />
                    </span>
                  </div>

                  <div className="mb-4 uppercase divide-y divide-white/30">
                    <div className="grid grid-cols-[80px_auto] gap-6 items-center py-3">
                      <span className="text-xl">{item.beds}</span>
                      <span className="text-lg tracking-widest">Bedrooms</span>
                    </div>
                    <div className="grid grid-cols-[80px_auto] gap-6 items-center py-3">
                      <span className="text-xl">{item.baths}</span>
                      <span className="text-lg tracking-widest">Bathroom</span>
                    </div>
                    <div className="grid grid-cols-[80px_auto] gap-6 items-center py-3">
                      <span className="text-xl">{item.area?.toLocaleString()}</span>
                      <span className="text-lg tracking-widest">Sqft</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PropertyListings;
