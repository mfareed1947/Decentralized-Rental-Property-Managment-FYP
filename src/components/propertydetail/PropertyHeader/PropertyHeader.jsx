import { FaBath, FaBed, FaHeart, FaMapMarkerAlt, FaPrint, FaRuler, FaShare } from "react-icons/fa";

const PropertyHeader = ({ title, location, price, beds, baths, sqft }) => {
  return (
    <div className="bg-white p-8 rounded-lg shadow-sm">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h1 className="text-4xl font-serif text-gray-900 mb-2">{title}</h1>
          <p className="text-gray-600 flex items-center gap-2">
            <FaMapMarkerAlt className="text-amber-900" />
            {location}
          </p>
        </div>
        <div className="flex gap-3">
          <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
            <FaHeart className="text-gray-600" />
          </button>
          <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
            <FaShare className="text-gray-600" />
          </button>
          <button className="p-3 border border-gray-300 rounded-lg hover:bg-gray-50">
            <FaPrint className="text-gray-600" />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-8 text-lg border-t border-b border-gray-200 py-4 my-6">
        <div className="flex items-center gap-2">
          <FaBed className="text-amber-900" />
          <span className="font-semibold">{beds}</span> Beds
        </div>
        <div className="flex items-center gap-2">
          <FaBath className="text-amber-900" />
          <span className="font-semibold">{baths}</span> Baths
        </div>
        <div className="flex items-center gap-2">
          <FaRuler className="text-amber-900" />
          <span className="font-semibold">{sqft}</span> Sq Ft
        </div>
      </div>

      <div className="text-4xl font-bold text-amber-900">{price}</div>
    </div>
  );
};

export default PropertyHeader