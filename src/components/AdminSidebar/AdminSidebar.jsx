import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Building2,
  Users,
  CreditCard,
  Menu,
  X,
  ChevronLeft,
  UserCheck,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useWallet } from "../../context/WalletContext";

const adminNavItems = [
  { path: "/dashboard", label: "Dashboard", icon: Home },
  { path: "/admin/properties", label: "All Properties", icon: Building2 },
  { path: "/admin/landlords", label: "Landlords", icon: UserCheck },
  { path: "/admin/tenants", label: "Tenants", icon: Users },
  { path: "/admin/transactions", label: "Transactions", icon: CreditCard },
];

const landlordNavItems = [
  { path: "/landlord/dashboard", label: "Dashboard", icon: Home },
  { path: "/landlord/properties", label: "My Properties", icon: Building2 },
];

export default function AdminSidebar() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(true);
  const { account, role, logout } = useWallet();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const navItems = role === "admin" ? adminNavItems : landlordNavItems;
  const sidebarLabel = role === "admin" ? "Admin" : "Landlord";

  const formatAddress = (address) => {
    if (!address) return sidebarLabel;
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed top-4 left-4 z-50 lg:hidden bg-brand hover:bg-brand-hover text-white p-2 rounded-lg transition-colors"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-30 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 ease-in-out z-40 flex flex-col shadow-sm
          ${isOpen ? "w-64 translate-x-0" : "w-20 -translate-x-full lg:translate-x-0"}
          lg:translate-x-0`}
      >
        {/* Logo */}
        <div className="p-4 lg:p-6 border-b border-gray-200 shrink-0">
          <Link
            to="/"
            className="flex items-center gap-3"
            onClick={() => window.innerWidth < 1024 && setIsOpen(false)}
          >
            <div className="w-10 h-10 bg-brand rounded-lg flex items-center justify-center shrink-0">
              <span className="text-white font-serif font-bold text-lg">R</span>
            </div>
            {isOpen && (
              <div>
                <h2 className="font-serif text-gray-900 text-lg font-bold leading-tight">
                  Realtive
                </h2>
                <p className="text-xs text-gray-500 capitalize">{sidebarLabel}</p>
              </div>
            )}
          </Link>
        </div>

        {/* Scroll Area */}
        <nav className="flex-1 overflow-y-auto p-3 lg:p-4 space-y-2">
          {isOpen && (
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider px-4 py-2">
              Management
            </p>
          )}

          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => window.innerWidth < 1024 && setIsOpen(false)}
                className={`flex items-center gap-3 px-3 lg:px-4 py-3 rounded-lg transition-all relative group/item ${
                  active
                    ? "bg-brand text-white"
                    : "text-gray-600 hover:text-brand hover:bg-brand hover:bg-opacity-10"
                }`}
                title={item.label}
              >
                <Icon size={20} className="shrink-0" />
                {isOpen && (
                  <span className="text-sm font-medium truncate">
                    {item.label}
                  </span>
                )}

                {!isOpen && (
                  <div className="absolute left-full ml-2 px-3 py-1 bg-gray-800 text-white text-xs rounded opacity-0 pointer-events-none group-hover:opacity-100 whitespace-nowrap z-50 transition-opacity">
                    {item.label}
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom — user info + logout */}
        <div className="p-3 lg:p-4 border-t border-gray-200 shrink-0 space-y-2">

          {/* Collapse toggle (desktop) */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="hidden lg:flex w-full items-center justify-center p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-600 transition-colors"
            title={isOpen ? "Collapse" : "Expand"}
          >
            <ChevronLeft
              size={18}
              className={`transition-transform ${isOpen ? "" : "rotate-180"}`}
            />
          </button>

          {/* User info row */}
          {isOpen && (
            <div className="flex items-center gap-3 px-1">
              <div className="w-8 h-8 bg-brand rounded-full flex items-center justify-center shrink-0">
                <span className="text-white text-xs font-bold">
                  {account ? account[2].toUpperCase() : role?.[0]?.toUpperCase() ?? "A"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-900 truncate">
                  {formatAddress(account)}
                </p>
                <p className="text-xs text-gray-500 capitalize">{role}</p>
              </div>
            </div>
          )}

          {/* Logout button */}
          <button
            onClick={handleLogout}
            title="Logout"
            className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors ${
              !isOpen ? "justify-center" : ""
            }`}
          >
            <LogOut size={18} className="shrink-0" />
            {isOpen && <span className="text-sm font-medium">Logout</span>}
          </button>
        </div>
      </div>
    </>
  );
}
