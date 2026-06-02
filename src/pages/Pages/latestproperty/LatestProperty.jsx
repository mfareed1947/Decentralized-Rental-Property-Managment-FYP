import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import { Search } from 'lucide-react';
import ContactSection from '../../../components/ContactSection/ContactSection';
import CTASection from '../../../components/ctasection/CTASection';
import Footer from '../../../components/footer/Footer';
import { homePageContent } from '../../../constant/home';
import { api } from '../../../utils/api';
import toast from 'react-hot-toast';

const LatestProperty = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch]         = useState('');
  const [filters, setFilters]       = useState({ type: '', minRent: '', maxRent: '', beds: '' });

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page, limit: 9, ...filters });
    if (search) params.set('search', search);
    api.get(`/properties?${params}`)
      .then(({ properties, pages }) => {
        setProperties(properties);
        setTotalPages(pages);
      })
      .catch(() => toast.error('Failed to load properties'))
      .finally(() => setLoading(false));
  }, [page, search, filters]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPage(1);
  };

  return (
    <>
      <div className="ml-6 mt-52 border-b border-gray-300">
        <h1 className="text-6xl">Latest Property</h1>
        <h4 className="flex gap-4 items-center mt-3 mb-6 text-gray-400 tracking-wide">
          Home<FaArrowRight className="text-gray-400" />Listings
        </h4>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8 flex-wrap">
          <div className="relative flex-1 min-w-xs">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search by location or title..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#683829]"
            />
          </div>
          <select
            value={filters.type}
            onChange={(e) => handleFilterChange('type', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#683829]"
          >
            <option value="">All Types</option>
            <option value="Residential">Residential</option>
            <option value="Commercial">Commercial</option>
            <option value="Luxury">Luxury</option>
            <option value="Land">Land</option>
          </select>
          <input
            type="number"
            placeholder="Min Rent"
            value={filters.minRent}
            onChange={(e) => handleFilterChange('minRent', e.target.value)}
            className="w-28 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#683829]"
          />
          <input
            type="number"
            placeholder="Max Rent"
            value={filters.maxRent}
            onChange={(e) => handleFilterChange('maxRent', e.target.value)}
            className="w-28 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#683829]"
          />
          <select
            value={filters.beds}
            onChange={(e) => handleFilterChange('beds', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#683829]"
          >
            <option value="">Any Beds</option>
            <option value="1">1</option>
            <option value="2">2</option>
            <option value="3">3</option>
            <option value="4">4</option>
            <option value="5">5+</option>
          </select>
        </div>

        {/* Property Grid */}
        {loading ? (
          <p className="text-center py-16 text-gray-400">Loading properties...</p>
        ) : properties.length === 0 ? (
          <p className="text-center py-16 text-gray-400">No properties found.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {properties.map((p) => (
              <div key={p._id} className="border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
                <div className="h-48 bg-linear-to-br from-[#deb89a] to-[#c49a82]">
                  {p.images?.[0] && (
                    <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover" />
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-serif font-bold text-gray-900 truncate">{p.title}</h3>
                  <p className="text-sm text-gray-500 mt-0.5 truncate">{p.location}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-gray-600">
                    <span>{p.beds} BD</span><span>·</span>
                    <span>{p.baths} BA</span><span>·</span>
                    <span>{p.area?.toLocaleString()} sqft</span>
                  </div>
                  <p className="font-serif font-bold text-gray-900 mt-2">
                    PKR {p.rent?.toLocaleString()}/mo
                  </p>
                  <Link
                    to={`/propertydetail/${p._id}`}
                    state={{ property: p }}
                    className="mt-3 inline-flex items-center gap-2 text-xs uppercase tracking-wider text-[#683829] hover:underline"
                  >
                    More Detail <FaArrowRight size={10} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-40"
            >
              Prev
            </button>
            <span className="text-sm text-gray-600">Page {page} of {totalPages}</span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>

      <div className="bg-gray-100 w-full">
        <div className="max-w-7xl mx-auto py-20">
          <ContactSection />
        </div>
      </div>
      <div>
        <CTASection content={homePageContent?.ctaSection} />
      </div>
      <Footer />
    </>
  );
};

export default LatestProperty;
