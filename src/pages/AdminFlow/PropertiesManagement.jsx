import { useState, useEffect } from "react";
import { Search, Trash2, Check, XCircle } from "lucide-react";
import AdminLayout from "../../Layouts/AdminLayout";
import { api } from "../../utils/api";
import toast from "react-hot-toast";

export default function PropertiesManagement() {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    api.get('/properties?status=all&limit=100&page=1')
      .then(({ properties }) => setProperties(properties))
      .catch(() => toast.error('Failed to load properties'))
      .finally(() => setLoading(false));
  }, []);

  const filteredProperties = properties.filter((p) => {
    const matchesSearch =
      p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.location.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || p.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleApprove = async (id) => {
    try {
      await api.patch(`/properties/${id}/approve`);
      setProperties((prev) =>
        prev.map((p) => p._id === id ? { ...p, status: 'active' } : p)
      );
      toast.success('Property approved');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleReject = async (id) => {
    try {
      await api.patch(`/properties/${id}/reject`);
      setProperties((prev) =>
        prev.map((p) => p._id === id ? { ...p, status: 'rejected' } : p)
      );
      toast.success('Property rejected');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this property? This cannot be undone.')) return;
    try {
      await api.delete(`/properties/${id}`);
      setProperties((prev) => prev.filter((p) => p._id !== id));
      toast.success('Property deleted');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      active: "bg-success-bg text-success",
      pending: "bg-warn-bg text-warn",
      review: "bg-info-bg text-info",
      rejected: "bg-danger-bg text-danger",
      inactive: "bg-gray-100 text-gray-600",
    };
    return colors[status] || colors.inactive;
  };

  return (
    <AdminLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-text-primary">
                Properties
              </h1>
              <p className="text-xs sm:text-sm text-text-tertiary mt-1">
                Manage all property listings
              </p>
            </div>
          </div>

          {/* Filter & Search */}
          <div className="bg-surface rounded-lg border border-gray-200 p-3 sm:p-4 mb-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-wrap">
            <div className="flex-1 min-w-xs relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-tertiary"
              />
              <input
                type="text"
                placeholder="Search by title or location..."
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
              <option value="rejected">Rejected</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Table */}
          {loading ? (
            <p className="text-center py-12 text-text-tertiary">Loading properties...</p>
          ) : (
            <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs sm:text-sm">
                  <thead className="bg-surface-2 border-b border-gray-200">
                    <tr>
                      <th className="text-left px-3 sm:px-6 py-2 sm:py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                        Title
                      </th>
                      <th className="hidden sm:table-cell text-left px-3 sm:px-6 py-2 sm:py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                        Type
                      </th>
                      <th className="hidden md:table-cell text-left px-3 sm:px-6 py-2 sm:py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                        Location
                      </th>
                      <th className="text-right px-3 sm:px-6 py-2 sm:py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                        Rent
                      </th>
                      <th className="text-center px-3 sm:px-6 py-2 sm:py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                        Status
                      </th>
                      <th className="text-center px-3 sm:px-6 py-2 sm:py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProperties.map((property) => (
                      <tr
                        key={property._id}
                        className="border-b border-gray-200 hover:bg-surface-2 transition"
                      >
                        <td className="px-3 sm:px-6 py-3 sm:py-4">
                          <div>
                            <div className="font-medium text-text-primary text-xs sm:text-sm">
                              {property.title}
                            </div>
                            <div className="text-xs text-text-tertiary mt-1">
                              {property.beds}BD · {property.baths}BA
                            </div>
                          </div>
                        </td>
                        <td className="hidden sm:table-cell px-3 sm:px-6 py-3 sm:py-4 text-text-secondary text-xs sm:text-sm">
                          {property.type}
                        </td>
                        <td className="hidden md:table-cell px-3 sm:px-6 py-3 sm:py-4 text-text-secondary text-xs sm:text-sm">
                          {property.location}
                        </td>
                        <td className="px-3 sm:px-6 py-3 sm:py-4 text-right font-serif font-semibold text-text-primary text-xs sm:text-sm">
                          PKR {property.rent?.toLocaleString()}/mo
                        </td>
                        <td className="px-3 sm:px-6 py-3 sm:py-4 text-center">
                          <span
                            className={`inline-block px-2 sm:px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
                              property.status
                            )}`}
                          >
                            {property.status}
                          </span>
                        </td>
                        <td className="px-3 sm:px-6 py-3 sm:py-4 text-center">
                          <div className="flex items-center justify-center gap-1 sm:gap-2">
                            {property.status === 'pending' && (
                              <>
                                <button
                                  onClick={() => handleApprove(property._id)}
                                  className="p-1 sm:p-2 hover:bg-success-bg rounded transition"
                                  title="Approve"
                                >
                                  <Check size={14} className="text-success" />
                                </button>
                                <button
                                  onClick={() => handleReject(property._id)}
                                  className="p-1 sm:p-2 hover:bg-danger-bg rounded transition"
                                  title="Reject"
                                >
                                  <XCircle size={14} className="text-danger" />
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => handleDelete(property._id)}
                              className="p-1 sm:p-2 hover:bg-danger-bg rounded transition"
                              title="Delete"
                            >
                              <Trash2 size={14} className="sm:w-4 sm:h-4 text-danger" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {!loading && filteredProperties.length === 0 && (
            <div className="text-center py-12 text-text-tertiary">
              <p>No properties found matching your filters</p>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
