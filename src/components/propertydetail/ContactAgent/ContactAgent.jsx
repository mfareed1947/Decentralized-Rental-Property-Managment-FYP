import { FaExchangeAlt, FaHammer, FaHistory, FaHome, FaTools } from "react-icons/fa";

const PropertyHistory = () => {
  const history = [
    {
      year: "2024",
      title: "Listed for Sale",
      description: "Property listed on the market with updated valuation.",
      icon: <FaHome />,
      color: "bg-green-500"
    },
    {
      year: "2022",
      title: "Major Renovation",
      description: "Interior renovation including kitchen and bathrooms.",
      icon: <FaTools />,
      color: "bg-blue-500"
    },
    {
      year: "2018",
      title: "Ownership Transfer",
      description: "Ownership transferred to current owner.",
      icon: <FaExchangeAlt />,
      color: "bg-purple-500"
    },
    {
      year: "2015",
      title: "Property Built",
      description: "Residential villa constructed.",
      icon: <FaHammer />,
      color: "bg-amber-900"
    }
  ];

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 p-4 sm:p-6 lg:p-8 rounded-2xl shadow-lg border border-gray-100">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 sm:w-12 sm:h-12 bg-amber-900 rounded-xl flex items-center justify-center flex-shrink-0">
          <FaHistory className="text-white text-lg sm:text-xl" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-xl sm:text-2xl lg:text-3xl font-serif text-gray-900 truncate">
            Property History
          </h3>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">Track the journey of this property</p>
        </div>
      </div>

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line for all screens */}
        <div className="absolute left-5 sm:left-6 top-0 bottom-0 w-0.5 bg-gray-200"></div>
        
        <div className="space-y-6 sm:space-y-8">
          {history.map((item, index) => (
            <div 
              key={index} 
              className="relative pl-12 sm:pl-16"
            >
              {/* Icon Circle */}
              <div className={`absolute left-0 top-0 w-10 h-10 sm:w-12 sm:h-12 ${item.color} rounded-full flex items-center justify-center text-white shadow-lg z-10 hover:scale-110 transition-transform duration-300`}>
                <span className="text-base sm:text-lg">
                  {item.icon}
                </span>
              </div>

              {/* Content Card */}
              <div className="bg-white p-4 sm:p-5 lg:p-6 rounded-xl border border-gray-200 hover:border-amber-900 hover:shadow-xl transition-all duration-300 group">
                {/* Year Badge */}
                <div className="inline-block bg-gradient-to-r from-amber-900 to-amber-800 text-white px-3 py-1 sm:px-4 sm:py-1.5 rounded-lg font-bold text-xs sm:text-sm mb-3 shadow-md">
                  {item.year}
                </div>
                
                <h4 className="text-base sm:text-lg lg:text-xl font-bold text-gray-900 mb-2 group-hover:text-amber-900 transition-colors">
                  {item.title}
                </h4>
                
                <p className="text-sm sm:text-base text-gray-600 leading-relaxed">
                  {item.description}
                </p>
                
                {/* Decorative Element */}
                <div className="mt-3 w-12 sm:w-16 h-1 bg-gradient-to-r from-amber-900 to-transparent rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Info */}
      <div className="mt-6 sm:mt-8 pt-4 sm:pt-6 border-t border-gray-200">
        <p className="text-xs sm:text-sm text-gray-500 text-center px-2">
          📋 Complete property documentation available upon request
        </p>
      </div>
    </div>
  );
};

export default PropertyHistory;