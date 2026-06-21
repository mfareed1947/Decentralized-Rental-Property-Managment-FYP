import { useState, useEffect } from "react";
import { Search, ShieldOff, ShieldCheck } from "lucide-react";
import AdminLayout from "../../Layouts/AdminLayout";
import { api } from "../../utils/api";
import toast from "react-hot-toast";

export default function LandlordsManagement() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  const fetchLandlords = () => {
    setLoading(true);
    api.get("/admin/landlords")
      .then(({ landlords }) => setData(landlords))
      .catch(() => toast.error("Failed to load landlords"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchLandlords(); }, []);

  const filtered = data.filter((l) => {
    const q = searchTerm.toLowerCase();
    const matchesSearch =
      l.name?.toLowerCase().includes(q) ||
      l.walletAddress?.toLowerCase().includes(q) ||
      l.email?.toLowerCase().includes(q);
    const matchesStatus = filterStatus === "all" || l.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const toggleStatus = async (id, current) => {
    const next = current === "active" ? "blocked" : "active";
    try {
      await api.patch(`/admin/landlords/${id}/status`, { status: next });
      setData((prev) => prev.map((l) => l._id === id ? { ...l, status: next } : l));
      toast.success(`Landlord ${next === "active" ? "unblocked" : "blocked"}`);
    } catch {
      toast.error("Failed to update status");
    }
  };

  const formatWallet = (w) => w ? `${w.slice(0, 6)}...${w.slice(-4)}` : "—";

  return (
    <AdminLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-text-primary">Landlords</h1>
            <p className="text-xs sm:text-sm text-text-tertiary mt-1">Manage landlord accounts — block or unblock access</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
            {[
              { label: "Total", value: data.length, color: "text-text-primary" },
              { label: "Active", value: data.filter((l) => l.status === "active").length, color: "text-green-600" },
              { label: "Blocked", value: data.filter((l) => l.status === "blocked").length, color: "text-red-600" },
              { label: "Verified", value: data.filter((l) => l.kycStatus === "verified").length, color: "text-blue-600" },
            ].map((s) => (
              <div key={s.label} className="bg-surface border border-gray-200 rounded-lg p-4 shadow-sm">
                <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide">{s.label}</p>
                <p className={`text-2xl font-serif font-bold mt-1 ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="bg-surface rounded-lg border border-gray-200 p-3 sm:p-4 mb-6 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary" />
              <input
                type="text"
                placeholder="Search by name, wallet, or email…"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm focus:outline-none focus:border-brand cursor-text"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 sm:px-4 py-2 border border-gray-300 rounded-lg text-xs sm:text-sm bg-surface focus:outline-none focus:border-brand cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>

          <div className="bg-surface rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm">
                <thead className="bg-surface-2 border-b border-gray-200">
                  <tr>
                    <th className="text-left px-4 sm:px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">Landlord</th>
                    <th className="hidden md:table-cell text-left px-4 sm:px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">Wallet</th>
                    <th className="hidden sm:table-cell text-center px-4 sm:px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">Properties</th>
                    <th className="hidden lg:table-cell text-right px-4 sm:px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">Revenue/mo</th>
                    <th className="text-center px-4 sm:px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">Status</th>
                    <th className="text-center px-4 sm:px-6 py-3 font-semibold text-text-secondary uppercase text-xs tracking-wide">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={6} className="text-center py-8 text-text-tertiary text-sm">Loading...</td></tr>
                  ) : filtered.length === 0 ? (
                    <tr><td colSpan={6} className="text-center py-8 text-text-tertiary text-sm">No landlords found</td></tr>
                  ) : filtered.map((landlord) => (
                    <tr key={landlord._id} className="border-b border-gray-200 hover:bg-surface-2 transition">
                      <td className="px-4 sm:px-6 py-3 sm:py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-[#683829] flex items-center justify-center shrink-0">
                            <span className="text-white text-xs font-bold">{landlord.name?.[0]}</span>
                          </div>
                          <div>
                            <div className="font-medium text-text-primary flex items-center gap-2">
                              {landlord.name}
                              {landlord.kycStatus === "verified" && (
                                <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-semibold">KYC ✓</span>
                              )}
                            </div>
                            <div className="text-xs text-text-tertiary mt-0.5">{landlord.email}</div>
                          </div>
                        </div>
                      </td>
                      <td className="hidden md:table-cell px-4 sm:px-6 py-3 sm:py-4 font-mono text-xs text-text-tertiary">
                        {formatWallet(landlord.walletAddress)}
                      </td>
                      <td className="hidden sm:table-cell px-4 sm:px-6 py-3 sm:py-4 text-center font-semibold text-text-primary">
                        {landlord.properties}
                      </td>
                      <td className="hidden lg:table-cell px-4 sm:px-6 py-3 sm:py-4 text-right font-serif font-semibold text-text-primary">
                        {landlord.monthlyRevenue > 0 ? `PKR ${landlord.monthlyRevenue.toLocaleString()}` : "—"}
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-4 text-center">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                          landlord.status === "active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}>{landlord.status}</span>
                      </td>
                      <td className="px-4 sm:px-6 py-3 sm:py-4 text-center">
                        <button
                          onClick={() => toggleStatus(landlord._id, landlord.status)}
                          className={`flex items-center gap-1.5 mx-auto px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                            landlord.status === "active"
                              ? "bg-red-50 text-red-600 hover:bg-red-100"
                              : "bg-green-50 text-green-700 hover:bg-green-100"
                          }`}
                        >
                          {landlord.status === "active" ? <><ShieldOff size={13} /> Block</> : <><ShieldCheck size={13} /> Unblock</>}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
