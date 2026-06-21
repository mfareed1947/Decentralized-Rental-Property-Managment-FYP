import AdminSidebar from "../components/AdminSidebar/AdminSidebar";

export default function AdminLayout({ children }) {
  return (
    <div className="min-h-screen bg-base">
      <AdminSidebar />
      {/* Main content area with responsive margin for fixed sidebar */}
      <div className="lg:ml-64 overflow-y-auto min-h-screen">
        {children}
      </div>
    </div>
  );
}
