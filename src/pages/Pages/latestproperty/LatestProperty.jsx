import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { FaArrowRight } from 'react-icons/fa';
import { Search, SlidersHorizontal, X, ChevronDown, ChevronUp } from 'lucide-react';
import ContactSection from '../../../components/ContactSection/ContactSection';
import CTASection from '../../../components/ctasection/CTASection';
import Footer from '../../../components/footer/Footer';
import { homePageContent } from '../../../constant/home';
import { api } from '../../../utils/api';
import toast from 'react-hot-toast';
import { PROPERTY_FEATURES } from '../../../constant/features';

const EMPTY_FILTERS = {
  type: '', minRent: '', maxRent: '', beds: '', baths: '',
  minArea: '', maxArea: '', features: [], sortBy: 'newest',
};

const QUICK_AMENITIES = PROPERTY_FEATURES.slice(0, 16);

function Section({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-gray-100 pb-4 mb-4">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center justify-between w-full text-sm font-semibold text-gray-800 mb-3 cursor-pointer"
      >
        {title}
        {open ? <ChevronUp size={15} className="text-gray-400" /> : <ChevronDown size={15} className="text-gray-400" />}
      </button>
      {open && children}
    </div>
  );
}

function Pill({ label, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
        active
          ? 'bg-[#683829] text-white border-[#683829]'
          : 'border-gray-200 text-gray-600 hover:border-[#683829] hover:text-[#683829]'
      }`}
    >
      {label}
    </button>
  );
}

function ActiveTag({ label, onRemove }) {
  return (
    <span className="inline-flex items-center gap-1 bg-[#f5ede8] text-[#683829] text-xs font-medium px-3 py-1 rounded-full">
      {label}
      <button onClick={onRemove} className="cursor-pointer hover:opacity-70">
        <X size={11} />
      </button>
    </span>
  );
}

const LatestProperty = () => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [page, setPage]             = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal]           = useState(0);
  const [search, setSearch]         = useState('');
  const [filters, setFilters]       = useState(EMPTY_FILTERS);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const buildParams = useCallback(() => {
    const p = new URLSearchParams({ page, limit: 9 });
    if (search) p.set('search', search);
    if (filters.type) p.set('type', filters.type);
    if (filters.minRent) p.set('minRent', filters.minRent);
    if (filters.maxRent) p.set('maxRent', filters.maxRent);
    if (filters.beds) p.set('beds', filters.beds);
    if (filters.baths) p.set('baths', filters.baths);
    if (filters.minArea) p.set('minArea', filters.minArea);
    if (filters.maxArea) p.set('maxArea', filters.maxArea);
    if (filters.features.length) p.set('features', filters.features.join(','));
    if (filters.sortBy && filters.sortBy !== 'newest') p.set('sortBy', filters.sortBy);
    return p.toString();
  }, [page, search, filters]);

  useEffect(() => {
    setLoading(true);
    api.get(`/properties?${buildParams()}`)
      .then(({ properties: props, pages, total: t }) => {
        setProperties(props);
        setTotalPages(pages);
        setTotal(t);
      })
      .catch(() => toast.error('Failed to load properties'))
      .finally(() => setLoading(false));
  }, [buildParams]);

  const set = (key, value) => { setFilters((p) => ({ ...p, [key]: value })); setPage(1); };
  const toggleFeature = (f) => {
    setFilters((p) => ({
      ...p,
      features: p.features.includes(f) ? p.features.filter((x) => x !== f) : [...p.features, f],
    }));
    setPage(1);
  };
  const reset = () => { setFilters(EMPTY_FILTERS); setSearch(''); setPage(1); };

  const activeTags = [
    ...(search ? [{ label: `"${search}"`, clear: () => { setSearch(''); setPage(1); } }] : []),
    ...(filters.type ? [{ label: filters.type, clear: () => set('type', '') }] : []),
    ...(filters.beds ? [{ label: `${filters.beds}+ beds`, clear: () => set('beds', '') }] : []),
    ...(filters.baths ? [{ label: `${filters.baths}+ baths`, clear: () => set('baths', '') }] : []),
    ...(filters.minRent || filters.maxRent ? [{
      label: `PKR ${filters.minRent || '0'} – ${filters.maxRent || '∞'}`,
      clear: () => { set('minRent', ''); set('maxRent', ''); },
    }] : []),
    ...(filters.minArea || filters.maxArea ? [{
      label: `${filters.minArea || '0'} – ${filters.maxArea || '∞'} sqft`,
      clear: () => { set('minArea', ''); set('maxArea', ''); },
    }] : []),
    ...filters.features.map((f) => ({ label: f, clear: () => toggleFeature(f) })),
  ];

  const inputCls = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-[#683829] cursor-text';

  const Sidebar = () => (
    <div className="text-sm">
      <div className="flex items-center justify-between mb-4">
        <span className="font-semibold text-gray-900">Filters</span>
        {activeTags.length > 0 && (
          <button onClick={reset} className="text-xs text-[#683829] hover:underline cursor-pointer">Clear all</button>
        )}
      </div>

      <Section title="Property Type">
        <div className="flex flex-wrap gap-2">
          {['Residential', 'Commercial', 'Luxury', 'Land'].map((t) => (
            <Pill key={t} label={t} active={filters.type === t} onClick={() => set('type', filters.type === t ? '' : t)} />
          ))}
        </div>
      </Section>

      <Section title="Rent Range (PKR/mo)">
        <div className="flex gap-2 items-center">
          <input type="number" placeholder="Min" value={filters.minRent} min="0"
            onChange={(e) => set('minRent', e.target.value)} className={inputCls} />
          <span className="text-gray-400 shrink-0">—</span>
          <input type="number" placeholder="Max" value={filters.maxRent} min="0"
            onChange={(e) => set('maxRent', e.target.value)} className={inputCls} />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[
            { label: '< 50K', min: '', max: 50000 },
            { label: '50K – 150K', min: 50000, max: 150000 },
            { label: '150K – 300K', min: 150000, max: 300000 },
            { label: '300K+', min: 300000, max: '' },
          ].map((r) => (
            <button key={r.label} type="button" onClick={() => { set('minRent', r.min); set('maxRent', r.max); }}
              className="text-xs px-2.5 py-1 border border-gray-200 rounded-lg hover:border-[#683829] hover:text-[#683829] cursor-pointer transition">
              {r.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Bedrooms">
        <div className="flex flex-wrap gap-2">
          {['Any', '1', '2', '3', '4', '5'].map((b) => (
            <Pill key={b} label={b === 'Any' ? 'Any' : `${b}+`}
              active={filters.beds === (b === 'Any' ? '' : b)}
              onClick={() => set('beds', b === 'Any' ? '' : b)} />
          ))}
        </div>
      </Section>

      <Section title="Bathrooms">
        <div className="flex flex-wrap gap-2">
          {['Any', '1', '2', '3', '4'].map((b) => (
            <Pill key={b} label={b === 'Any' ? 'Any' : `${b}+`}
              active={filters.baths === (b === 'Any' ? '' : b)}
              onClick={() => set('baths', b === 'Any' ? '' : b)} />
          ))}
        </div>
      </Section>

      <Section title="Area (sqft)" defaultOpen={false}>
        <div className="flex gap-2 items-center">
          <input type="number" placeholder="Min sqft" value={filters.minArea} min="0"
            onChange={(e) => set('minArea', e.target.value)} className={inputCls} />
          <span className="text-gray-400 shrink-0">—</span>
          <input type="number" placeholder="Max sqft" value={filters.maxArea} min="0"
            onChange={(e) => set('maxArea', e.target.value)} className={inputCls} />
        </div>
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[
            { label: '< 500', min: '', max: 500 },
            { label: '500 – 1500', min: 500, max: 1500 },
            { label: '1500 – 3000', min: 1500, max: 3000 },
            { label: '3000+', min: 3000, max: '' },
          ].map((r) => (
            <button key={r.label} type="button" onClick={() => { set('minArea', r.min); set('maxArea', r.max); }}
              className="text-xs px-2.5 py-1 border border-gray-200 rounded-lg hover:border-[#683829] hover:text-[#683829] cursor-pointer transition">
              {r.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="Amenities" defaultOpen={false}>
        <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
          {QUICK_AMENITIES.map((f) => (
            <label key={f} className="flex items-center gap-2.5 cursor-pointer group">
              <input type="checkbox" checked={filters.features.includes(f)} onChange={() => toggleFeature(f)}
                className="accent-[#683829] w-4 h-4 cursor-pointer" />
              <span className="text-sm text-gray-700 group-hover:text-[#683829] transition">{f}</span>
            </label>
          ))}
        </div>
      </Section>
    </div>
  );

  return (
    <>
      <div className="ml-6 mt-52 border-b border-gray-300">
        <h1 className="text-6xl">Browse Properties</h1>
        <h4 className="flex gap-4 items-center mt-3 mb-6 text-gray-400 tracking-wide">
          Home <FaArrowRight className="text-gray-400" /> Listings
        </h4>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-10">
        {/* Top bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input type="text" placeholder="Search by city, area or title..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-[#683829] cursor-text" />
          </div>
          <select value={filters.sortBy} onChange={(e) => set('sortBy', e.target.value)}
            className="px-4 py-2.5 border border-gray-300 rounded-lg text-sm bg-white focus:outline-none focus:border-[#683829] cursor-pointer">
            <option value="newest">Newest First</option>
            <option value="priceAsc">Price: Low → High</option>
            <option value="priceDesc">Price: High → Low</option>
            <option value="areaAsc">Area: Small → Large</option>
            <option value="areaDesc">Area: Large → Small</option>
          </select>
          <button onClick={() => setSidebarOpen((o) => !o)}
            className="lg:hidden flex items-center gap-2 px-4 py-2.5 border border-gray-300 rounded-lg text-sm cursor-pointer hover:border-[#683829]">
            <SlidersHorizontal size={15} /> Filters {activeTags.length > 0 && `(${activeTags.length})`}
          </button>
        </div>

        {/* Active tags */}
        {activeTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {activeTags.map((t, i) => <ActiveTag key={i} label={t.label} onRemove={t.clear} />)}
            <button onClick={reset} className="text-xs text-gray-400 hover:text-red-500 cursor-pointer transition ml-1">Clear all</button>
          </div>
        )}

        <div className="flex gap-6">
          {/* Sidebar — desktop always visible, mobile slide-in */}
          <aside className={`shrink-0 w-64 bg-white border border-gray-200 rounded-xl p-5 self-start sticky top-24 transition-all duration-200
            ${sidebarOpen ? 'block' : 'hidden'} lg:block`}>
            <Sidebar />
          </aside>

          {/* Results */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <p className="text-sm text-gray-500">
                {loading ? 'Loading...' : `${total.toLocaleString()} propert${total === 1 ? 'y' : 'ies'} found`}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="rounded-xl border border-gray-100 overflow-hidden animate-pulse">
                    <div className="h-44 bg-gray-100" />
                    <div className="p-4 space-y-2">
                      <div className="h-4 bg-gray-100 rounded w-3/4" />
                      <div className="h-3 bg-gray-100 rounded w-1/2" />
                      <div className="h-3 bg-gray-100 rounded w-1/3" />
                    </div>
                  </div>
                ))}
              </div>
            ) : properties.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                <SlidersHorizontal size={36} className="mx-auto mb-3 opacity-30" />
                <p className="text-base font-medium">No properties match your filters.</p>
                <button onClick={reset} className="mt-3 text-sm text-[#683829] hover:underline cursor-pointer">Clear filters</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {properties.map((p) => (
                  <Link
                    key={p._id}
                    to={`/propertydetail/${p._id}`}
                    state={{ property: p }}
                    className="border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition group cursor-pointer block"
                  >
                    <div className="h-44 bg-gradient-to-br from-[#deb89a] to-[#c49a82] overflow-hidden relative">
                      {p.images?.[0] ? (
                        <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-white/50 text-xs">No image</div>
                      )}
                      <span className="absolute top-3 left-3 bg-white/90 text-[#683829] text-xs font-semibold px-2 py-0.5 rounded-full">
                        {p.type}
                      </span>
                    </div>
                    <div className="p-4">
                      <h3 className="font-serif font-bold text-gray-900 truncate">{p.title}</h3>
                      <p className="text-xs text-gray-500 mt-0.5 truncate">{p.location}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span>{p.beds} BD</span><span>·</span>
                        <span>{p.baths} BA</span><span>·</span>
                        <span>{p.area?.toLocaleString()} sqft</span>
                      </div>
                      {p.features?.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {p.features.slice(0, 3).map((f) => (
                            <span key={f} className="text-xs bg-gray-50 border border-gray-200 text-gray-500 px-2 py-0.5 rounded-full">{f}</span>
                          ))}
                          {p.features.length > 3 && (
                            <span className="text-xs text-gray-400">+{p.features.length - 3}</span>
                          )}
                        </div>
                      )}
                      <div className="flex items-end justify-between mt-3">
                        <p className="font-serif font-bold text-gray-900">PKR {p.rent?.toLocaleString()}<span className="text-xs font-normal text-gray-500">/mo</span></p>
                        <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[#683829] group-hover:underline">
                          Details <FaArrowRight size={9} />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-10">
                <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-40 cursor-pointer hover:border-[#683829] transition">
                  ← Prev
                </button>
                {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                  const p = Math.max(1, Math.min(page - 2, totalPages - 4)) + i;
                  return (
                    <button key={p} onClick={() => setPage(p)}
                      className={`w-9 h-9 rounded-lg text-sm font-medium border transition cursor-pointer ${
                        p === page ? 'bg-[#683829] text-white border-[#683829]' : 'border-gray-300 hover:border-[#683829]'
                      }`}>
                      {p}
                    </button>
                  );
                })}
                <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm disabled:opacity-40 cursor-pointer hover:border-[#683829] transition">
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-gray-100 w-full">
        <div className="max-w-7xl mx-auto py-20">
          <ContactSection />
        </div>
      </div>
      <CTASection content={homePageContent?.ctaSection} />
      <Footer />
    </>
  );
};

export default LatestProperty;
