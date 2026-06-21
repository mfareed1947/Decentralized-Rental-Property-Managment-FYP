import React from "react";

const ServicesSection = ({ content }) => {
  const {
    services,
    pageHeader: { heading },
  } = content;
  return (
    <div className="min-h-screen py-16">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-16">
          <p className="text-md tracking-widest uppercase text-gray-800 mb-4">
            OUR SERVICES
          </p>
          <h1 className="text-5xl md:text-6xl w-[550px]  leading-tight">
            {heading}
          </h1>
        </div>

        {/* Services List */}
        <div className="space-y-12 border-t border-gray-300 pt-10">
          {services.map((service, index) => (
            <div
              key={index}
              className="grid md:grid-cols-[600px_1fr] gap-12 pb-12 border-b border-gray-200 last:border-b-0"
            >
              <div>
                <h2 className="text-6xl text-brand">{service.id}</h2>
              </div>

              <div>
                <h3 className="text-2xl mb-4">{service.title}</h3>
                <p className="text-gray-600 leading-relaxed text-lg ">
                  {service.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ServicesSection;
