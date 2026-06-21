const PropertyFeatures = ({ features }) => {
  if (!features || !Array.isArray(features)) {
    return (
      <div className="bg-white p-8 rounded-lg shadow-sm">
        <h2 className="text-2xl font-serif text-gray-900 mb-6">
          Property Features
        </h2>
        <p className="text-gray-500">No features available</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-8 rounded-lg shadow-sm">
      <h2 className="text-2xl font-serif text-gray-900 mb-6">
        Property Features
      </h2>
      <div className="grid md:grid-cols-2 gap-4">
        {features.map((feature, idx) => (
          <div key={idx} className="flex items-center gap-3">
            <div className="w-2 h-2 bg-amber-900 rounded-full"></div>
            <span className="text-gray-700">{feature}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PropertyFeatures;