import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MainLayout } from "../Layouts/MainLayout";
import { Home } from "../pages/MainFlow/Home/Home";
import { AboutPage } from "../pages/MainFlow/About/About";
import ServicesPage from "../pages/MainFlow/Services/Services";
import LatestProperty from "../pages/Pages/latestproperty/LatestProperty";
import PropertyDetail from "../pages/Pages/propertydetail/PropertyDetail";
import BookingPage from "../components/bookingPage/bookingPage";
import { AuthPage } from "../pages/AuthFlow/authPage";

// Admin pages
import DashboardPage from "../pages/AdminFlow/dashboardPage";
import PropertiesManagement from "../pages/AdminFlow/PropertiesManagement";
import TenantsManagement from "../pages/AdminFlow/TenantsManagement";
import TransactionsManagement from "../pages/AdminFlow/TransactionsManagement";
import LandlordsManagement from "../pages/AdminFlow/LandlordsManagement";

// Landlord pages
import LandlordDashboard from "../pages/LandlordFlow/LandlordDashboard";
import LandlordProperties from "../pages/LandlordFlow/LandlordProperties";

import { PrivateRoute } from "./PrivateRoute";
import { PublicRoute } from "./PublicRoute";

export const AppRoutes = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          {/* Public pages */}
          <Route index element={<Home />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="services" element={<ServicesPage />} />
          <Route path="latestproperty" element={<LatestProperty />} />
          <Route path="propertydetail/:id" element={<PropertyDetail />} />
          <Route path="propertydetail" element={<PropertyDetail />} />
          <Route path="our-list" element={<BookingPage />} />

          {/* Auth — redirects logged-in users to their home */}
          <Route
            path="auth"
            element={
              <PublicRoute>
                <AuthPage />
              </PublicRoute>
            }
          />

          {/* ── Admin routes ── */}
          <Route
            path="dashboard"
            element={
              <PrivateRoute roles={["admin"]}>
                <DashboardPage />
              </PrivateRoute>
            }
          />
          <Route
            path="admin/properties"
            element={
              <PrivateRoute roles={["admin"]}>
                <PropertiesManagement />
              </PrivateRoute>
            }
          />
          <Route
            path="admin/landlords"
            element={
              <PrivateRoute roles={["admin"]}>
                <LandlordsManagement />
              </PrivateRoute>
            }
          />
          <Route
            path="admin/tenants"
            element={
              <PrivateRoute roles={["admin"]}>
                <TenantsManagement />
              </PrivateRoute>
            }
          />
          <Route
            path="admin/transactions"
            element={
              <PrivateRoute roles={["admin"]}>
                <TransactionsManagement />
              </PrivateRoute>
            }
          />

          {/* ── Landlord routes ── */}
          <Route
            path="landlord/dashboard"
            element={
              <PrivateRoute roles={["landlord"]}>
                <LandlordDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="landlord/properties"
            element={
              <PrivateRoute roles={["landlord"]}>
                <LandlordProperties />
              </PrivateRoute>
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};
