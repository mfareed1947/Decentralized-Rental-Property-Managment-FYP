import { useState } from "react";
import { tenants } from "../../constant/mockdata";
import { Search, Plus, Edit2, Trash2 } from "lucide-react";
import AdminLayout from "../../Layouts/AdminLayout";
import AdminModal from "../../components/AdminModal/AdminModal";

export default function TenantsManagement() {
  const [tenantsList, setTenantsList] = useState(tenants);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterKYC, setFilterKYC] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    wallet: "",
    kyc: "pending",
    status: "active",
    property: "",
    rent: "",
  });

  const filteredTenants = tenantsList.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      t.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (t.phone || "").includes(searchTerm);
    const matchesKYC = filterKYC === "all" || t.kyc === filterKYC;
    const matchesStatus = filterStatus === "all" || t.status === filterStatus;
    return matchesSearch && matchesKYC && matchesStatus;
  });

  const handleOpenModal = (tenant = null) => {
    if (tenant) {
      setFormData(tenant);
      setSelectedTenant(tenant);
      setIsEditMode(true);
    } else {
      setFormData({
        name: "",
        email: "",
        phone: "",
        wallet: "",
        kyc: "pending",
        status: "active",
        property: "",
        rent: "",
      });
      setIsEditMode(false);
    }
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (isEditMode) {
      setTenantsList(
        tenantsList.map((t) => (t.id === selectedTenant.id ? formData : t))
      );
    } else {
      setTenantsList([...tenantsList, { ...formData, id: `T${Date.now()}` }]);
    }
    setIsModalOpen(false);
  };

  const handleDelete = (id) => {
    if (
      window.confirm(
        "Are you sure you want to delete this tenant? This action cannot be undone."
      )
    ) {
      setTenantsList(tenantsList.filter((t) => t.id !== id));
    }
  };

  const getKYCBadge = (kyc) => {
    const colors = {
      verified: "bg-success-bg text-success",
      pending: "bg-warn-bg text-warn",
      rejected: "bg-danger-bg text-danger",
    };
    return colors[kyc] || colors.pending;
  };

  const getStatusBadge = (status) => {
    const colors = {
      active: "bg-success-bg text-success",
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
                Tenants
              </h1>
              <p className="text-xs sm:text-sm text-text-tertiary mt-1">
                Manage all tenant accounts and KYC
              </p>
            </div>
            <button
              onClick={() => handleOpenModal()}
              className="w-full sm:w-auto flex items-center justify-center gap-2 bg-brand hover:bg-brand-hover text-white px-4 py-2 rounded-lg transition text-sm"
            >
              <Plus size={18} />
              Add Tenant
            </button>
          </div>

          {/* Filters */}
          <div className="bg-surface rounded-lg border border-gray-200 p-3 sm:p-4 mb-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-wrap">
            <div className="flex-1 min-w-xs relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 transform -translate-y-1/2 text-text-tertiary"
              />
              <input
                type="text"
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              />
            </div>
            <select
              value={filterKYC}
              onChange={(e) => setFilterKYC(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-surface focus:outline-none focus:border-brand"
            >
              <option value="all">All KYC</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg text-sm bg-surface focus:outline-none focus:border-brand"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Table */}
          <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-surface-2 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                      Name
                    </th>
                    <th className="text-left px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                      Email
                    </th>
                    <th className="text-left px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                      Phone
                    </th>
                    <th className="text-left px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                      Current Property
                    </th>
                    <th className="text-center px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                      KYC
                    </th>
                    <th className="text-center px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                      Status
                    </th>
                    <th className="text-center px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTenants.map((tenant) => (
                    <tr
                      key={tenant.id}
                      className="border-b border-gray-200 hover:bg-surface-2 transition"
                    >
                      <td className="px-6 py-4">
                        <div className="font-medium text-text-primary">
                          {tenant.name}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary">
                        {tenant.email}
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary">
                        {tenant.phone}
                      </td>
                      <td className="px-6 py-4 text-sm text-text-secondary">
                        {tenant.property}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getKYCBadge(
                            tenant.kyc
                          )}`}
                        >
                          {tenant.kyc}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(
                            tenant.status
                          )}`}
                        >
                          {tenant.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => handleOpenModal(tenant)}
                            className="p-2 hover:bg-brand-light rounded transition"
                            title="Edit"
                          >
                            <Edit2 size={16} className="text-brand" />
                          </button>
                          <button
                            onClick={() => handleDelete(tenant.id)}
                            className="p-2 hover:bg-danger-bg rounded transition"
                            title="Delete"
                          >
                            <Trash2 size={16} className="text-danger" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {filteredTenants.length === 0 && (
            <div className="text-center py-12 text-text-tertiary">
              <p>No tenants found matching your filters</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal */}
      <AdminModal
        isOpen={isModalOpen}
        title={isEditMode ? "Edit Tenant" : "Add New Tenant"}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        saveLabel={isEditMode ? "Update" : "Create"}
      >
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Name
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="Full name"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Email
            </label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="Email address"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Phone
            </label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) =>
                setFormData({ ...formData, phone: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="+92 XXX XXXXXXX"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Wallet Address
            </label>
            <input
              type="text"
              value={formData.wallet}
              onChange={(e) =>
                setFormData({ ...formData, wallet: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand font-mono text-xs"
              placeholder="0x..."
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              KYC Status
            </label>
            <select
              value={formData.kyc}
              onChange={(e) =>
                setFormData({ ...formData, kyc: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-surface focus:outline-none focus:border-brand"
            >
              <option value="verified">Verified</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Account Status
            </label>
            <select
              value={formData.status}
              onChange={(e) =>
                setFormData({ ...formData, status: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-surface focus:outline-none focus:border-brand"
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Current Property
            </label>
            <input
              type="text"
              value={formData.property}
              onChange={(e) =>
                setFormData({ ...formData, property: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="Property name"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs font-semibold text-text-secondary uppercase mb-2">
              Monthly Rent (PKR)
            </label>
            <input
              type="number"
              value={formData.rent}
              onChange={(e) =>
                setFormData({ ...formData, rent: Math.max(0, e.target.value) })
              }
              min="0"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:border-brand"
              placeholder="0"
            />
          </div>
        </div>
      </AdminModal>
    </AdminLayout>
  );
}
