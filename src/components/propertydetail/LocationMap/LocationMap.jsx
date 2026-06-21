const LocationMap = ({ mapUrl }) => {
  return (
    <div className="bg-white p-8 rounded-lg shadow-sm">
      <h2 className="text-2xl font-serif text-gray-900 mb-6">Location</h2>
      <div className="h-96 bg-gray-200 rounded-lg overflow-hidden">
        {mapUrl ? (
          <iframe
            src={mapUrl}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen=""
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <p className="text-gray-500">Map not available</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationMap