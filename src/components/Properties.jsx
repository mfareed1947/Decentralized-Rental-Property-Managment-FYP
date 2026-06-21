import { FaArrowRight } from "react-icons/fa";
import property1 from "./images/property-1.jpg";
import property2 from "./images/property-2.jpg";
import property3 from "./images/property-3.jpg";
import property4 from "./images/property-4.jpg";

const propertiesData = [
  {
    img: property1,
    title: "Residential Homes",
    desc: "Modern houses designed for comfortable family living — from cozy single-story homes to spacious multi-level residences. Each listing comes with verified locations, secure neighborhoods, and complete facility details.",
  },
  {
    img: property2,
    title: "Luxury Apartments",
    desc: "Premium high-rise apartments with elegant interiors, city views, and exclusive amenities such as pools, gyms, 24/7 security, and smart-home features. Perfect for those who want convenience, comfort, and style in the heart of the city.",
  },
  {
    img: property3,
    title: "Commercial Properties",
    desc: "Office spaces, shop units, co-working areas, and retail locations for businesses of all sizes. Every property offers strategic locations, high visibility, and easy access to transportation and facilities — ideal for growing brands.",
  },
  {
    img: property4,
    title: "Land & Investment Property",
    desc: "Empty land plots, development sites, and investment-ready properties with high future value. Ideal for developers, business owners, or long-term investors looking for profitable opportunities.",
  },
];

const Properties = () => {
  return (
    <section className="bg-white py-20 text-gray-900">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-xs sm:text-sm font-medium uppercase text-center">
          PROPERTY TYPES
        </p>
        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif text-center mt-2 mb-16">
          Navigating Dreams, Finding <br className="hidden md:block" /> Real Homes
        </h1>

        <div className="flex flex-col gap-16">
          {propertiesData.map((property, index) => (
            <div
              key={index}
              className={`flex flex-col md:flex-row items-center gap-10 ${
                index % 2 !== 0 ? "md:flex-row-reverse" : ""
              }`}
            >
              <div className="md:w-1/2 w-full">
                <img
                  src={property.img}
                  alt={property.title}
                  className="w-full h-auto object-cover rounded"
                />
              </div>
              <div className="md:w-1/2 w-full max-w-md">
                <h2 className="text-2xl md:text-3xl font-serif mb-4">{property.title}</h2>
                <p className="text-gray-600 mb-6">{property.desc}</p>
                <button className="flex items-center gap-2 bg-[#683829] text-white px-4 py-2 text-xs sm:text-sm uppercase tracking-wide hover:bg-[#5a3024] transition">
                  LEARN MORE <FaArrowRight />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Properties;
