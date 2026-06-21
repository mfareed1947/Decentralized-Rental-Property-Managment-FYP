import { useEffect, useRef, useState } from "react";
import AdminLayout from "../../Layouts/AdminLayout";
import { TrendingUp, Building2, Users, Clock } from "lucide-react";
import { useWallet } from "../../context/WalletContext";
import { api } from "../../utils/api";

function KpiCard({ label, value, delta, trend, color, icon: Icon }) {
  return (
    <div className="bg-surface rounded-lg border border-gray-200 p-5 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div>
          <p className="text-xs font-semibold text-text-tertiary uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-serif font-bold text-text-primary mt-2">{value}</p>
        </div>
        <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: color + "20" }}>
          <Icon size={18} style={{ color }} />
        </div>
      </div>
      <p className={`text-xs font-semibold ${trend === "up" ? "text-success" : "text-warn"}`}>
        {trend === "up" ? "↑" : "↓"} {delta}
      </p>
    </div>
  );
}

export default function LandlordDashboard() {
  const { account } = useWallet();
  const revenueRef = useRef(null);
  const revenueChart = useRef(null);
  const [stats, setStats] = useState(null);
  const [properties, setProperties] = useState([]);

  useEffect(() => {
    api.get("/properties/mine/stats").then(setStats).catch(() => {});
    api.get("/properties/mine").then(({ properties: p }) => setProperties(p)).catch(() => {});
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !window.Chart || !stats) return;
    const Chart = window.Chart;
    if (revenueChart.current) revenueChart.current.destroy();
    if (revenueRef.current) {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      revenueChart.current = new Chart(revenueRef.current, {
        type: "bar",
        data: {
          labels: months,
          datasets: [{
            label: "Est. Revenue (PKR)",
            data: months.map(() => stats.monthlyRevenue),
            backgroundColor: "#976751",
            borderRadius: 5,
            borderSkipped: false,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: { callbacks: { label: (ctx) => "PKR " + ctx.raw.toLocaleString() } },
          },
          scales: {
            x: { grid: { display: false }, ticks: { font: { size: 11 }, color: "#a08070" } },
            y: {
              grid: { color: "rgba(151,103,81,0.07)" },
              ticks: { font: { size: 11 }, color: "#a08070", callback: (v) => "PKR " + (v / 1000).toFixed(0) + "K" },
            },
          },
        },
      });
    }
    return () => { revenueChart.current?.destroy(); };
  }, [stats]);

  return (
    <AdminLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6 sm:mb-8">
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-text-primary">My Dashboard</h1>
            <p className="text-xs sm:text-sm text-text-tertiary mt-1">
              {account ? `${account.slice(0, 6)}...${account.slice(-4)}` : "Landlord"}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            <KpiCard label="My Properties" value={stats?.total ?? "—"} delta="Total listings" trend="up" color="#976751" icon={Building2} />
            <KpiCard label="Active" value={stats?.active ?? "—"} delta="Approved & live" trend="up" color="#3b6d11" icon={Users} />
            <KpiCard label="Monthly Revenue" value={stats ? `PKR ${stats.monthlyRevenue.toLocaleString()}` : "—"} delta="From active listings" trend="up" color="#185fa5" icon={TrendingUp} />
            <KpiCard label="Pending Review" value={stats?.pending ?? "—"} delta="Awaiting admin approval" trend="down" color="#854f0b" icon={Clock} />
          </div>

          <div className="bg-surface rounded-lg border border-gray-200 shadow-sm overflow-hidden mb-8">
            <div className="border-b border-gray-200 p-6">
              <h3 className="text-lg font-serif font-bold text-text-primary">Revenue Overview</h3>
              <p className="text-xs text-text-tertiary mt-1">Monthly rental income estimate · 2026</p>
            </div>
            <div style={{ height: "250px", position: "relative" }}>
              <canvas ref={revenueRef}></canvas>
            </div>
          </div>

          <div className="bg-surface rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="border-b border-gray-200 p-5 flex items-center justify-between">
              <div>
                <h3 className="text-base font-serif font-bold text-text-primary">My Properties</h3>
                <p className="text-xs text-text-tertiary mt-0.5">Current listings</p>
              </div>
              <a href="/landlord/properties" className="text-xs text-brand hover:underline font-medium cursor-pointer">Manage →</a>
            </div>
            {properties.length === 0 ? (
              <p className="text-center text-sm text-text-tertiary py-8">No properties yet. Add your first listing.</p>
            ) : (
              <div className="divide-y divide-gray-200">
                {properties.map((p) => (
                  <div key={p._id} className="flex items-center gap-3 p-4 hover:bg-gray-50">
                    {p.images?.[0] ? (
                      <img src={p.images[0]} alt={p.title} className="w-12 h-10 rounded-lg object-cover shrink-0" />
                    ) : (
                      <div className="w-12 h-10 rounded-lg shrink-0" style={{ background: "linear-gradient(135deg, #deb89a, #c49a82)" }} />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-text-primary truncate">{p.title}</p>
                      <p className="text-xs text-text-tertiary">{p.location}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-serif font-bold text-text-primary">PKR {p.rent?.toLocaleString()}/mo</p>
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                        p.status === "active" ? "bg-green-100 text-green-700"
                        : p.status === "pending" ? "bg-yellow-100 text-yellow-700"
                        : "bg-red-100 text-red-700"
                      }`}>{p.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
