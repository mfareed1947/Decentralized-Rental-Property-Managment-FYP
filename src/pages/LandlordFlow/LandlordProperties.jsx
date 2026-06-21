import { useState, useEffect, useRef, useCallback } from "react";
import { Search, Plus, Edit2, Trash2, ImagePlus, X, Bold, List, ListOrdered } from "lucide-react";
import AdminLayout from "../../Layouts/AdminLayout";
import AdminModal from "../../components/AdminModal/AdminModal";
import { api } from "../../utils/api";
import { useWallet } from "../../context/WalletContext";
import toast from "react-hot-toast";
import { PROPERTY_FEATURES } from "../../constant/features";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const MAX_FILE_SIZE_MB = 5;
const MAX_IMAGES = 10;

const emptyForm = {
  title: "", type: "", location: "", rent: "", beds: "", baths: "", area: "",
  description: "", features: [], imageFiles: [], imagePreviews: [],
};

function RichTextarea({ value, onChange }) {
  const ref = useRef(null);

  const insertAtCursor = useCallback((prefix, suffix = "") => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = value.slice(start, end);
    const inserted = prefix + (selected || "text") + suffix;
    const next = value.slice(0, start) + inserted + value.slice(end);
    onChange(next);
    setTimeout(() => {
      el.focus();
      el.setSelectionRange(start + prefix.length, start + prefix.length + (selected || "text").length);
    }, 0);
  }, [value, onChange]);

  const insertListLine = (marker) => {
    const el = ref.current;
    if (!el) return;
    const start = el.selectionStart;
    const lineStart = value.lastIndexOf("\n", start - 1) + 1;
    const next = value.slice(0, lineStart) + marker + value.slice(lineStart);
    onChange(next);
    setTimeout(() => el.focus(), 0);
  };

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden focus-within:border-brand">
      <div className="flex gap-1 px-2 py-1.5 bg-gray-50 border-b border-gray-200">
        <button type="button" onClick={() => insertAtCursor("**", "**")} title="Bold"
          className="p-1.5 rounded hover:bg-gray-200 cursor-pointer transition text-gray-600">
          <Bold size={14} />
        </button>
        <button type="button" onClick={() => insertListLine("• ")} title="Bullet list"
          className="p-1.5 rounded hover:bg-gray-200 cursor-pointer transition text-gray-600">
          <List size={14} />
        </button>
        <button type="button" onClick={() => insertListLine("1. ")} title="Numbered list"
          className="p-1.5 rounded hover:bg-gray-200 cursor-pointer transition text-gray-600">
          <ListOrdered size={14} />
        </button>
        <span className="ml-2 text-xs text-gray-400 self-center">**bold** • bullet  1. numbered</span>
      </div>
      <textarea
        ref={ref}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={5}
        className="w-full px-3 py-2 text-sm focus:outline-none resize-none"
        placeholder={"Describe the property...\n\n• Use • for bullet points\n1. Use 1. for numbered lists\n**text** for bold"}
      />
    </div>
  );
}

function FeaturesGrid({ selected, onChange }) {
  const toggle = (f) => {
    onChange(selected.includes(f) ? selected.filter((x) => x !== f) : [...selected, f]);
  };
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-52 overflow-y-auto pr-1">
      {PROPERTY_FEATURES.map((f) => {
        const active = selected.includes(f);
        return (
          <button
            key={f}
            type="button"
            onClick={() => toggle(f)}
            className={`text-left text-xs px-3 py-2 rounded-lg border transition cursor-pointer ${
              active ? "border-brand bg-[#f5ede8] text-brand font-semibold" : "border-gray-200 text-gray-600 hover:border-brand"
            }`}
          >
            {active ? "✓ " : ""}{f}
          </button>
        );
      })}
    </div>
  );
}

export default function LandlordProperties() {
  const { token } = useWallet();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef(null);

  const fetchMyProperties = () => {
    setLoading(true);
    api.get("/properties/mine")
      .then(({ properties: props }) => setProperties(props))
      .catch(() => toast.error("Failed to load properties"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchMyProperties(); }, []);

  const filtered = properties.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleOpenModal = (property = null) => {
    if (property) {
      setFormData({
        title: property.title, type: property.type, location: property.location,
        rent: property.rent, beds: property.beds, baths: property.baths, area: property.area,
        description: property.description || "",
        features: Array.isArray(property.features) ? property.features : [],
        imageFiles: [], imagePreviews: property.images || [],
      });
      setSelectedProperty(property);
      setIsEditMode(true);
    } else {
      setFormData(emptyForm);
      setIsEditMode(false);
    }
    setIsModalOpen(true);
  };

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const oversized = files.filter((f) => f.size > MAX_FILE_SIZE_MB * 1024 * 1024);
    if (oversized.length) {
      toast.error(`${oversized.map((f) => f.name).join(", ")} exceed ${MAX_FILE_SIZE_MB}MB. Please choose smaller images.`);
      e.target.value = "";
      return;
    }

    const notImage = files.filter((f) => !f.type.startsWith("image/"));
    if (notImage.length) {
      toast.error("Only image files are allowed.");
      e.target.value = "";
      return;
    }

    const remaining = MAX_IMAGES - formData.imagePreviews.length;
    if (remaining <= 0) { toast.error(`Maximum ${MAX_IMAGES} images allowed.`); return; }
    const accepted = files.slice(0, remaining);
    const previews = accepted.map((f) => URL.createObjectURL(f));
    setFormData((prev) => ({
      ...prev,
      imageFiles: [...prev.imageFiles, ...accepted],
      imagePreviews: [...prev.imagePreviews, ...previews],
    }));
    e.target.value = "";
  };

  const removePreview = (index) => {
    setFormData((prev) => ({
      ...prev,
      imagePreviews: prev.imagePreviews.filter((_, i) => i !== index),
      imageFiles: prev.imageFiles.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async () => {
    if (!formData.title || !formData.type || !formData.location || !formData.rent) {
      toast.error("Title, type, location and rent are required");
      return;
    }
    setIsSaving(true);
    try {
      const body = new FormData();
      formData.imageFiles.forEach((file) => body.append("images", file));
      body.append("title", formData.title);
      body.append("type", formData.type);
      body.append("location", formData.location);
      body.append("rent", formData.rent);
      body.append("beds", formData.beds || 0);
      body.append("baths", formData.baths || 0);
      body.append("area", formData.area || 0);
      body.append("description", formData.description || "");
      body.append("features", JSON.stringify(formData.features));

      const url = isEditMode ? `${BASE}/properties/${selectedProperty._id}` : `${BASE}/properties`;
      const res = await fetch(url, {
        method: isEditMode ? "PUT" : "POST",
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Upload failed");
      toast.success(isEditMode ? "Property updated" : "Property submitted for review");
      setIsModalOpen(false);
      fetchMyProperties();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this property? This cannot be undone.")) return;
    try {
      await api.delete(`/properties/${id}`);
      setProperties((prev) => prev.filter((p) => p._id !== id));
      toast.success("Property deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const statusBadge = (status) => ({
    active: "bg-green-100 text-green-700",
    pending: "bg-yellow-100 text-yellow-700",
    rejected: "bg-red-100 text-red-700",
    inactive: "bg-gray-100 text-gray-600",
  }[status] || "bg-gray-100 text-gray-600");

  const field = (label, children) => (
    <div>
      <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">{label}</label>
      {children}
    </div>
  );

  const input = (props) => (
    <input {...props} className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand cursor-text" />
  );

  return (
    <AdminLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-text-primary">My Properties</h1>
              <p className="text-xs sm:text-sm text-text-tertiary mt-1">Create and manage your property listings</p>
            </div>
            <button onClick={() => handleOpenModal()} className="w-full sm:w-auto flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2.5 rounded-lg transition text-sm font-semibold cursor-pointer">
              <Plus size={18} /> Add Property
            </button>
          </div>

          <div className="bg-surface rounded-lg border border-gray-200 p-3 sm:p-4 mb-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
              <input type="text" placeholder="Search by title or location…" value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-brand cursor-text" />
            </div>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 sm:px-4 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-surface focus:outline-none focus:border-brand cursor-pointer">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {loading ? (
            <p className="text-center py-16 text-text-tertiary text-sm">Loading properties...</p>
          ) : filtered.length === 0 ? (
            <div className="text-center py-16 text-text-tertiary">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ImagePlus size={28} className="text-gray-400" />
              </div>
              <p className="text-sm">No properties found. Add your first listing!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((property) => (
                <div key={property._id} className="bg-surface border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
                  <div className="h-40 bg-gradient-to-br from-[#deb89a] to-[#c49a82] relative">
                    {property.images?.[0] ? (
                      <img src={property.images[0]} alt={property.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <ImagePlus size={32} className="text-white/60" />
                      </div>
                    )}
                    <span className={`absolute top-3 right-3 text-xs font-semibold px-2 py-1 rounded-full ${statusBadge(property.status)}`}>
                      {property.status}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="font-serif font-bold text-text-primary truncate">{property.title}</h3>
                    <p className="text-xs text-text-tertiary mt-0.5 truncate">{property.location}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-text-secondary">
                      <span>{property.beds} BD</span><span>·</span>
                      <span>{property.baths} BA</span><span>·</span>
                      <span>{property.area?.toLocaleString()} sqft</span>
                    </div>
                    <p className="font-serif font-bold text-text-primary mt-2 text-sm">PKR {property.rent?.toLocaleString()}/mo</p>
                  </div>
                  <div className="flex items-center gap-2 px-4 pb-4">
                    <button onClick={() => handleOpenModal(property)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-blue-50 border border-blue-200 text-blue-600 rounded-lg text-xs font-semibold hover:bg-blue-100 transition cursor-pointer">
                      <Edit2 size={13} /> Edit
                    </button>
                    <button onClick={() => handleDelete(property._id)}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs font-semibold hover:bg-red-100 transition cursor-pointer">
                      <Trash2 size={13} /> Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <AdminModal isOpen={isModalOpen} title={isEditMode ? "Edit Property" : "Add New Property"}
        onClose={() => setIsModalOpen(false)} onSave={handleSave}
        saveLabel={isEditMode ? "Update" : "Submit for Review"} isSaving={isSaving}>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

          {/* Image upload */}
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Photos (up to {MAX_IMAGES}, max {MAX_FILE_SIZE_MB}MB each)
            </label>
            {formData.imagePreviews.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
                {formData.imagePreviews.map((src, i) => (
                  <div key={i} className="relative shrink-0 w-24 h-24 rounded-lg overflow-hidden">
                    <img src={src} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                    <button type="button" onClick={() => removePreview(i)}
                      className="absolute top-1 right-1 bg-white/80 hover:bg-white rounded-full p-0.5 cursor-pointer">
                      <X size={12} className="text-red-500" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            {formData.imagePreviews.length < MAX_IMAGES && (
              <div className="border-2 border-dashed border-gray-300 rounded-lg hover:border-brand transition flex flex-col items-center justify-center h-20 text-text-tertiary gap-1 cursor-pointer"
                onClick={() => fileInputRef.current?.click()}>
                <ImagePlus size={20} />
                <span className="text-xs">Click to add images</span>
              </div>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleImageChange} />
          </div>

          {field("Title", input({ type: "text", value: formData.title, placeholder: "Property title", onChange: (e) => setFormData({ ...formData, title: e.target.value }) }))}

          {field("Type", (
            <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-surface focus:outline-none focus:border-brand cursor-pointer">
              <option value="">Select type</option>
              {["Residential","Commercial","Luxury","Land"].map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          ))}

          <div className="col-span-2">
            {field("Location", input({ type: "text", value: formData.location, placeholder: "City, Area (e.g. Clifton, Karachi)", onChange: (e) => setFormData({ ...formData, location: e.target.value }) }))}
          </div>

          {field("Rent / Month (PKR)", input({ type: "number", min: "0", value: formData.rent, placeholder: "0", onChange: (e) => setFormData({ ...formData, rent: e.target.value }) }))}
          {field("Area (sqft)", input({ type: "number", min: "0", value: formData.area, placeholder: "0", onChange: (e) => setFormData({ ...formData, area: e.target.value }) }))}
          {field("Bedrooms", input({ type: "number", min: "0", value: formData.beds, placeholder: "0", onChange: (e) => setFormData({ ...formData, beds: e.target.value }) }))}
          {field("Bathrooms", input({ type: "number", min: "0", value: formData.baths, placeholder: "0", onChange: (e) => setFormData({ ...formData, baths: e.target.value }) }))}

          <div className="col-span-2">
            {field("Description", (
              <RichTextarea value={formData.description} onChange={(v) => setFormData({ ...formData, description: v })} />
            ))}
          </div>

          <div className="col-span-2">
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-1.5">
              Amenities & Features <span className="text-text-tertiary normal-case font-normal">({formData.features.length} selected)</span>
            </label>
            <FeaturesGrid selected={formData.features} onChange={(f) => setFormData({ ...formData, features: f })} />
          </div>
        </div>
      </AdminModal>
    </AdminLayout>
  );
}
