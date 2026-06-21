const Hiw = ({ content }) => {
  const { steps, subHeading } = content;

  return (
    <div className="bg-white py-16 px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="text-center mb-12">
          <div className="inline-block mb-4">
            <span className=" tracking-widest uppercase px-3 py-1 text-brand">
              HOW IT WORKS
            </span>
          </div>
          <h2 className="text-4xl md:text-5xl lg:text-7xl">{subHeading}</h2>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-1 ">
          {steps?.map((step, index) => (
            <div key={index} className="bg-[#E8E5E4] p-6">
              {/* Number */}
              <h3 className="text-4xl font-serif text-brand text-gray-700 mb-16">
                {step?.step}
              </h3>

              {/* Title */}
              <h4 className="text-2xl font-serif mb-4 text-gray-900">
                {step?.title}
              </h4>

              {/* Description */}
              <p className="text-gray-600 text-sm leading-relaxed">
                {step?.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Hiw;
