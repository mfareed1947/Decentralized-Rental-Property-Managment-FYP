import {
  IconDashboard,
  IconListings,
  IconTenants,
  IconLeases,
  IconTransactions,
  IconVerify,
  IconDisputes,
  IconSettings,
} from "./Icons";

const navItems = [
  { section: "Overview" },
  { id: "dashboard", label: "Dashboard", icon: IconDashboard },
  { section: "Management" },
  { id: "listings", label: "Listings", icon: IconListings, badge: "12" },
  { id: "tenants", label: "Tenants", icon: IconTenants },
  { id: "leases", label: "Lease Agreements", icon: IconLeases },
  { section: "Blockchain" },
  { id: "transactions", label: "Transactions", icon: IconTransactions },
  { id: "verifications", label: "Verifications", icon: IconVerify, badge: "5" },
  { id: "disputes", label: "Disputes", icon: IconDisputes, badge: "3" },
  { section: "System" },
  { id: "settings", label: "Settings", icon: IconSettings },
];

export default function Sidebar({ active, onNav }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-title">
          PropChain
          <br />
          Admin
        </div>
        <div className="sidebar-logo-badge">
          <span></span> Ethereum Mainnet
        </div>
      </div>

      {navItems.map((item, i) => {
        if (item.section) {
          return (
            <div key={i} className="sidebar-section">
              {item.section}
            </div>
          );
        }
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            className={`nav-item ${active === item.id ? "active" : ""}`}
            onClick={() => onNav(item.id)}
          >
            <Icon />
            {item.label}
            {item.badge && <span className="nav-badge">{item.badge}</span>}
          </div>
        );
      })}

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="sidebar-avatar">SA</div>
          <div>
            <div className="sidebar-user-name">Super Admin</div>
            <div className="sidebar-user-role">0x3a9f…c7d2</div>
          </div>
        </div>
      </div>
    </aside>
  );
}
