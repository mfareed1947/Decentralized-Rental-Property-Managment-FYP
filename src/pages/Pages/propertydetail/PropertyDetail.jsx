import ImageGallery from "../../../components/propertydetail/ImageGallery/ImageGallery";
import ContactAgent from "../../../components/propertydetail/ContactAgent/ContactAgent";
import LocationMap from "../../../components/propertydetail/LocationMap/LocationMap";
import PropertyDescription from "../../../components/propertydetail/PropertyDescription/PropertyDescription";
import PropertyFeatures from "../../../components/propertydetail/PropertyFeatures/PropertyFeatures";
import PropertyHeader from "../../../components/propertydetail/PropertyHeader/PropertyHeader";
import { useState, useEffect } from "react";
import { FaArrowRight } from "react-icons/fa";
import CTASection from "../../../components/ctasection/CTASection";
import Footer from "../../../components/footer/Footer";
import { useParams } from "react-router-dom";
import { Star } from "lucide-react";
import { api } from "../../../utils/api";
import toast from "react-hot-toast";

function PropertyDetail() {
  const { id } = useParams();
  const [propertyData, setPropertyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mainImage, setMainImage] = useState('');

  useEffect(() => {
    if (!id) return;
    api.get(`/properties/${id}`)
      .then((property) => {
        setPropertyData(property);
        setMainImage(property.images?.[0] || '');
      })
      .catch(() => toast.error('Property not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="mt-52 text-center text-gray-400">Loading...</p>;
  if (!propertyData) return <p className="mt-52 text-center text-gray-400">Property not found.</p>;

  return (
    <>
      <div className="ml-6 mt-28 lg:mt-52 border-b border-gray-300">
        <h1 className="text-6xl">Property Detail</h1>
        <h4 className="flex gap-4 items-center mt-3 mb-6 text-gray-400 tracking-wide">
          Home<FaArrowRight className="text-gray-400"></FaArrowRight>Properties
        </h4>
      </div>

      <div className="min-h-screen bg-gray-50">
        <ImageGallery
          title={propertyData.title}
          images={propertyData.images}
          mainImage={mainImage}
          setMainImage={setMainImage}
        />

        <div className="max-w-7xl mx-auto px-8 py-12">
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="lg:col-span-2 space-y-8">
              <PropertyHeader
                title={propertyData.title}
                location={propertyData.location}
                price={`PKR ${propertyData?.rent?.toLocaleString()}/mo`}
                beds={propertyData.beds}
                baths={propertyData.baths}
                sqft={propertyData?.area?.toLocaleString()}
              />
              <PropertyDescription description={propertyData.description} />
              <PropertyFeatures features={propertyData.features} />

              {/* Landlord Info Card */}
              <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Listed by</h3>
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-[#683829] flex items-center justify-center shrink-0">
                    <span className="text-white text-xl font-bold">
                      {propertyData.landlordName?.[0] ?? "L"}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-base">
                      {propertyData.landlordName ?? "Landlord"}
                    </p>
                    <div className="flex items-center gap-1 mt-1">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          size={15}
                          className="text-gray-300"
                        />
                      ))}
                      <span className="text-sm text-gray-500 ml-1">—</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rate this Landlord — coming soon */}
              <div className="bg-gray-50 border border-dashed border-gray-300 rounded-2xl p-6 opacity-60 select-none">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-base font-semibold text-gray-700">Rate this Landlord</h3>
                  <span className="text-xs bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full font-medium">
                    Coming soon
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-4">
                  {Array.from({ length: 5 }, (_, i) => (
                    <Star key={i} size={24} className="text-gray-300 cursor-not-allowed" />
                  ))}
                </div>
                <textarea
                  disabled
                  rows={3}
                  placeholder="Share your experience with this landlord..."
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-400 bg-white resize-none cursor-not-allowed"
                />
                <button
                  disabled
                  className="mt-3 px-6 py-2 bg-gray-300 text-gray-400 rounded-xl text-sm font-semibold cursor-not-allowed"
                >
                  Submit Rating
                </button>
              </div>

              <LocationMap mapUrl="" />
            </div>

            <div className="lg:col-span-2">
              <ContactAgent />
            </div>
          </div>
          <div>
            <CTASection />
          </div>
        </div>
        <Footer />
      </div>
    </>
  );
}

export default PropertyDetail;
