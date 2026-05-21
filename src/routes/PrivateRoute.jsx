import { Navigate } from "react-router-dom";
import { useWallet } from "../context/WalletContext";

export const PrivateRoute = ({ children, roles }) => {
  const { isConnected, account, role, token } = useWallet();

  const isAuthenticated = token || (isConnected && account);
  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (roles && !roles.includes(role)) {
    if (role === "admin") return <Navigate to="/dashboard" replace />;
    if (role === "landlord") return <Navigate to="/landlord/dashboard" replace />;
    return <Navigate to="/latestproperty" replace />;
  }

  return children;
};
