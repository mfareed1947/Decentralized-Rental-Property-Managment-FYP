import { useState, useEffect, useRef } from "react";
import { Search, Plus, Edit2, Trash2, ImagePlus, X } from "lucide-react";
import AdminLayout from "../../Layouts/AdminLayout";
import AdminModal from "../../components/AdminModal/AdminModal";
import { api } from "../../utils/api";
import { useWallet } from "../../context/WalletContext";
import toast from "react-hot-toast";

const BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const emptyForm = {
  title: "",
  type: "",
  location: "",
  rent: "",
  beds: "",
  baths: "",
  area: "",
  description: "",
  features: "",
  imageFiles: [],
  imagePreviews: [],
};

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
    api
      .get("/properties/mine")
      .then(({ properties: props }) => setProperties(props))
      .catch(() => toast.error("Failed to load properties"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchMyProperties();
  }, []);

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
        title: property.title,
        type: property.type,
        location: property.location,
        rent: property.rent,
        beds: property.beds,
        baths: property.baths,
        area: property.area,
        description: property.description || "",
        features: (property.features || []).join(", "),
        imageFiles: [],
        imagePreviews: property.images || [],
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
    const previews = files.map((f) => URL.createObjectURL(f));
    setFormData((prev) => ({
      ...prev,
      imageFiles: [...prev.imageFiles, ...files].slice(0, 10),
      imagePreviews: [...prev.imagePreviews, ...previews].slice(0, 10),
    }));
  };

  const removePreview = (index) => {
    setFormData((prev) => {
      const newPreviews = prev.imagePreviews.filter((_, i) => i !== index);
      const newFiles = prev.imageFiles.filter((_, i) => i !== index);
      return { ...prev, imagePreviews: newPreviews, imageFiles: newFiles };
    });
  };

  const handleSave = async () => {
    if (!formData.title || !formData.type || !formData.location || !formData.rent) {
      toast.error("Title, type, location, and rent are required");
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
      body.append(
        "features",
        JSON.stringify(
          formData.features
            .split(",")
            .map((f) => f.trim())
            .filter(Boolean)
        )
      );
      const url = isEditMode
        ? `${BASE}/properties/${selectedProperty._id}`
        : `${BASE}/properties`;
      const method = isEditMode ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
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

  const statusBadge = (status) => {
    const map = {
      active: "bg-success-bg text-success",
      pending: "bg-warn-bg text-warn",
      review: "bg-info-bg text-info",
      rejected: "bg-danger-bg text-danger",
      inactive: "bg-gray-100 text-gray-600",
    };
    return map[status] || map.inactive;
  };

  return (
    <AdminLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-text-primary">
                My Properties
              </h1>
              <p className="text-xs sm:text-sm text-text-tertiary mt-1">
                Create and manage your property listings
              </p>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover text-white px-4 py-2 rounded-lg transition text-sm"
            >
              <Plus size={18} />
              Add Property
            </button>
          </div>

          {/* Filter & Search */}
          <div className="bg-surface rounded-lg border border-gray-200 p-3 sm:p-4 mb-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary"
              />
              <input
                type="text"
                placeholder="Search by title or location…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 sm:px-4 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-surface focus:outline-none focus:border-brand"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="pending">Pending</option>
              <option value="review">Review</option>
              <option value="rejected">Rejected</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Property Cards */}
          {loading ? (
            <p className="text-center py-16 text-text-tertiary text-sm">
              Loading properties...
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filtered.map((property) => (
                  <div
                    key={property._id}
                    className="bg-surface border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition"
                  >
                    {/* Image */}
                    <div className="h-40 bg-gradient-to-br from-[#deb89a] to-[#c49a82] relative">
                      {property.images?.[0] ? (
                        <img
                          src={property.images[0]}
                          alt={property.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <ImagePlus size={32} className="text-white/60" />
                        </div>
                      )}
                      <span
                        className={`absolute top-3 right-3 text-xs font-semibold px-2 py-1 rounded-full ${statusBadge(
                          property.status
                        )}`}
                      >
                        {property.status}
                      </span>
                    </div>

                    {/* Info */}
                    <div className="p-4">
                      <h3 className="font-serif font-bold text-text-primary truncate">
                        {property.title}
                      </h3>
                      <p className="text-xs text-text-tertiary mt-0.5 truncate">
                        {property.location}
                      </p>
                      <div className="flex items-center gap-3 mt-2 text-xs text-text-secondary">
                        <span>{property.beds} BD</span>
                        <span>·</span>
                        <span>{property.baths} BA</span>
                        <span>·</span>
                        <span>{property.area?.toLocaleString()} sqft</span>
                      </div>
                      <p className="font-serif font-bold text-text-primary mt-2 text-sm">
                        PKR {property.rent?.toLocaleString()}/mo
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 px-4 pb-4">
                      <button
                        onClick={() => handleOpenModal(property)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-brand text-brand rounded-lg text-xs font-semibold hover:bg-brand-light transition"
                      >
                        <Edit2 size={14} />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(property._id)}
                        className="flex-1 flex items-center justify-center gap-1.5 py-2 border border-danger-bg text-danger rounded-lg text-xs font-semibold hover:bg-danger-bg transition"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {filtered.length === 0 && (
                <div className="text-center py-16 text-text-tertiary">
                  <Building2Placeholder />
                  <p className="mt-4 text-sm">No properties found. Add your first listing!</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      <AdminModal
        isOpen={isModalOpen}
        title={isEditMode ? "Edit Property" : "Add New Property"}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        saveLabel={isEditMode ? "Update" : "Create"}
        isSaving={isSaving}
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Image Upload */}
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Property Images (up to 10)
            </label>
            {formData.imagePreviews.length > 0 && (
              <div className="flex gap-2 overflow-x-auto pb-2 mb-3">
                {formData.imagePreviews.map((src, i) => (
                  <div key={i} className="relative shrink-0 w-24 h-24 rounded-lg overflow-hidden">
                    <img src={src} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => removePreview(i)}
                      className="absolute top-1 right-1 bg-white/80 hover:bg-white rounded-full p-0.5"
                    >
                      <X size={12} className="text-danger" />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div
              className="border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-brand transition flex flex-col items-center justify-center h-24 text-text-tertiary gap-2"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus size={22} />
              <span className="text-xs">Click to add images</span>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Title
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="Property title"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Type
            </label>
            <select
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-surface focus:outline-none focus:border-brand"
            >
              <option value="">Select type</option>
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
              <option value="Luxury">Luxury</option>
              <option value="Land">Land</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Location
            </label>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="City, Area"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Rent/Month (PKR)
            </label>
            <input
              type="number"
              value={formData.rent}
              onChange={(e) => setFormData({ ...formData, rent: Math.max(0, e.target.value) })}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Area (sqft)
            </label>
            <input
              type="number"
              value={formData.area}
              onChange={(e) => setFormData({ ...formData, area: Math.max(0, e.target.value) })}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Bedrooms
            </label>
            <input
              type="number"
              value={formData.beds}
              onChange={(e) => setFormData({ ...formData, beds: Math.max(0, e.target.value) })}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="0"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Bathrooms
            </label>
            <input
              type="number"
              value={formData.baths}
              onChange={(e) => setFormData({ ...formData, baths: Math.max(0, e.target.value) })}
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="0"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand resize-none"
              placeholder="Describe the property..."
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Features
            </label>
            <input
              type="text"
              value={formData.features}
              onChange={(e) => setFormData({ ...formData, features: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="e.g. Parking, Pool, Gym (comma-separated)"
            />
          </div>
        </div>
      </AdminModal>
    </AdminLayout>
  );
}

function Building2Placeholder() {
  return (
    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto">
      <svg width="28" height="28" fill="none" stroke="#a08070" strokeWidth="1.5" viewBox="0 0 24 24">
        <path d="M3 21h18M9 21V7l6-4v18M9 11h6M9 15h6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
