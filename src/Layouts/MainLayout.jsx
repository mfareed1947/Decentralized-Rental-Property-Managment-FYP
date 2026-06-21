import Header from "../components/Header";
import { Outlet, useLocation } from "react-router-dom";

export const MainLayout = () => {
  const location = useLocation();
  const isAdminRoute =
    location.pathname.startsWith("/admin") ||
    location.pathname === "/dashboard" ||
    location.pathname.startsWith("/landlord");

  return (
    <div>
      {!isAdminRoute && (
        <>
          <div>top socails header</div>
          <Header />
        </>
      )}
      <main className="page-content w-full">
        <Outlet />
      </main>
    </div>
  );
};
