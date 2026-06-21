import { Navigate } from "react-router-dom";
import { useWallet } from "../context/WalletContext";

export const PublicRoute = ({ children }) => {
  const { isConnected, account, role } = useWallet();

  if (isConnected && role && (account || role === "admin")) {
    if (role === "admin") return <Navigate to="/dashboard" replace />;
    if (role === "landlord") return <Navigate to="/landlord/dashboard" replace />;
    if (role === "guest") return <Navigate to="/latestproperty" replace />;
  }

  return children;
};
