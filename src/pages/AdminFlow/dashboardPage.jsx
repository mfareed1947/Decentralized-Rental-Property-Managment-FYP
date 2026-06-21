import { useEffect, useRef, useState } from "react";
import { transactions } from "../../constant/mockdata";
import AdminLayout from "../../Layouts/AdminLayout";
import { TrendingUp, TrendingDown, Bell } from "lucide-react";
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
      <p className={`text-xs font-semibold ${trend === "up" ? "text-success" : "text-danger"}`}>
        {trend === "up" ? "↑" : "↓"} {delta}
      </p>
    </div>
  );
}

export default function DashboardPage() {
  const revenueRef = useRef(null);
  const donutRef = useRef(null);
  const revenueChart = useRef(null);
  const donutChart = useRef(null);
  const [stats, setStats] = useState(null);
  const [recentProperties, setRecentProperties] = useState([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [showNotif, setShowNotif] = useState(false);

  const fetchStats = () => {
    api.get("/admin/stats").then(setStats).catch(() => {});
    api.get("/properties?status=all&limit=5&page=1")
      .then(({ properties }) => setRecentProperties(properties || []))
      .catch(() => {});
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(() => {
      api.get("/admin/stats").then((s) => {
        setStats(s);
        if (s.pendingProperties > pendingCount) {
          setShowNotif(true);
          setTimeout(() => setShowNotif(false), 6000);
        }
        setPendingCount(s.pendingProperties);
      }).catch(() => {});
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (stats) setPendingCount(stats.pendingProperties);
  }, [stats]);

  useEffect(() => {
    if (typeof window === "undefined" || !window.Chart || !stats) return;
    const Chart = window.Chart;
    if (revenueChart.current) revenueChart.current.destroy();
    if (donutChart.current) donutChart.current.destroy();

    if (revenueRef.current) {
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      revenueChart.current = new Chart(revenueRef.current, {
        type: "bar",
        data: {
          labels: months,
          datasets: [{
            label: "Revenue (PKR)",
            data: months.map(() => stats.monthlyRevenue),
            backgroundColor: "#976751",
            borderRadius: 5,
            borderSkipped: false,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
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

    if (donutRef.current) {
      donutChart.current = new Chart(donutRef.current, {
        type: "doughnut",
        data: {
          labels: ["Active", "Pending", "Inactive", "Rejected"],
          datasets: [{
            data: [stats.activeProperties, stats.pendingProperties,
              Math.max(0, stats.totalProperties - stats.activeProperties - stats.pendingProperties), 0],
            backgroundColor: ["#976751", "#e8a838", "#c49a82", "#a32d2d"],
            borderWidth: 0,
            hoverOffset: 4,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: "68%",
          plugins: {
            legend: { position: "bottom", labels: { font: { size: 11 }, color: "#a08070", boxWidth: 10, padding: 15 } },
          },
        },
      });
    }
    return () => { revenueChart.current?.destroy(); donutChart.current?.destroy(); };
  }, [stats]);

  return (
    <AdminLayout>
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">

          {/* Real-time notification */}
          {showNotif && (
            <div className="mb-4 flex items-center gap-3 bg-yellow-50 border border-yellow-300 rounded-lg p-4">
              <Bell size={18} className="text-yellow-600 shrink-0" />
              <p className="text-sm font-medium text-yellow-800">
                New property approval request — {pendingCount} pending listing{pendingCount !== 1 ? "s" : ""} waiting for review.
              </p>
              <a href="/admin/properties" className="ml-auto text-xs font-semibold text-yellow-700 underline cursor-pointer whitespace-nowrap">Review now →</a>
            </div>
          )}

          <div className="mb-6 sm:mb-8 flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-text-primary">Dashboard</h1>
              <p className="text-xs sm:text-sm text-text-tertiary mt-1">Welcome back, Admin</p>
            </div>
            {pendingCount > 0 && (
              <a href="/admin/properties" className="flex items-center gap-2 bg-yellow-50 border border-yellow-300 rounded-lg px-4 py-2 cursor-pointer hover:bg-yellow-100">
                <Bell size={16} className="text-yellow-600" />
                <span className="text-sm font-semibold text-yellow-800">{pendingCount} pending</span>
              </a>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
            <KpiCard label="Total Listings" value={stats?.totalProperties ?? "—"} delta="All properties" trend="up" color="#976751" icon={TrendingUp} />
            <KpiCard label="Active Listings" value={stats?.activeProperties ?? "—"} delta="Approved & live" trend="up" color="#3b6d11" icon={TrendingUp} />
            <KpiCard label="Pending Approval" value={stats?.pendingProperties ?? "—"} delta="Needs review" trend="down" color="#854f0b" icon={TrendingDown} />
            <KpiCard label="Monthly Revenue" value={stats ? `PKR ${stats.monthlyRevenue.toLocaleString()}` : "—"} delta="Active listings sum" trend="up" color="#185fa5" icon={TrendingUp} />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
            <div className="lg:col-span-2 bg-surface rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <div className="border-b border-gray-200 p-6">
                <h3 className="text-lg font-serif font-bold text-text-primary">Revenue Overview</h3>
                <p className="text-xs text-text-tertiary mt-1">Monthly rental income · 2026</p>
              </div>
              <div style={{ height: "250px", position: "relative" }}>
                <canvas ref={revenueRef}></canvas>
              </div>
            </div>
            <div className="bg-surface rounded-lg border border-gray-200 shadow-sm overflow-hidden">
              <div className="border-b border-gray-200 p-6">
                <h3 className="text-lg font-serif font-bold text-text-primary">Property Status</h3>
                <p className="text-xs text-text-tertiary mt-1">By approval status</p>
              </div>
              <div style={{ height: "250px", position: "relative" }}>
                <canvas ref={donutRef}></canvas>
              </div>
            </div>
          </div>

          <div className="bg-surface rounded-lg border border-gray-200 shadow-sm overflow-hidden">
            <div className="border-b border-gray-200 p-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-serif font-bold text-text-primary">Recent Listings</h3>
                <p className="text-xs text-text-tertiary mt-1">Latest additions</p>
              </div>
              <a href="/admin/properties" className="text-xs text-brand hover:underline font-medium cursor-pointer">View all →</a>
            </div>
            <div className="divide-y divide-gray-200">
              {recentProperties.length === 0 ? (
                <p className="text-center text-sm text-text-tertiary py-8">No properties yet.</p>
              ) : recentProperties.map((p) => (
                <div key={p._id} className="flex items-center gap-3 p-4 hover:bg-gray-50">
                  {p.images?.[0] ? (
                    <img src={p.images[0]} alt={p.title} className="w-12 h-10 rounded-lg object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-12 h-10 rounded-lg flex-shrink-0" style={{ background: "linear-gradient(135deg, #deb89a, #c49a82)" }} />
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-text-primary truncate">{p.title}</p>
                    <p className="text-xs text-text-tertiary">{p.location} · {p.landlordName}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-sm font-serif font-bold text-text-primary">PKR {p.rent?.toLocaleString()}/mo</p>
                    <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full mt-1 ${
                      p.status === "active" ? "bg-green-100 text-green-700"
                      : p.status === "pending" ? "bg-yellow-100 text-yellow-700"
                      : "bg-red-100 text-red-700"
                    }`}>{p.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
