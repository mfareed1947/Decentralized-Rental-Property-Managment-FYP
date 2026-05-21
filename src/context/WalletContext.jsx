import React, { createContext, useState, useContext, useEffect } from "react";

const WalletContext = createContext();

export const WalletProvider = ({ children }) => {
  const [account, setAccount] = useState(() => {
    const savedAccount = localStorage.getItem("walletAccount");
    return savedAccount ? JSON.parse(savedAccount) : null;
  });
  const [isConnected, setIsConnected] = useState(() => {
    const savedConnected = localStorage.getItem("walletConnected");
    return savedConnected ? JSON.parse(savedConnected) : false;
  });
  const [role, setRole] = useState(() => {
    const savedRole = localStorage.getItem("walletRole");
    return savedRole ? JSON.parse(savedRole) : null;
  });
  const [token, setToken] = useState(() => {
    const savedToken = localStorage.getItem('authToken');
    return savedToken ? JSON.parse(savedToken) : null;
  });

  useEffect(() => {
    localStorage.setItem("walletAccount", JSON.stringify(account));
  }, [account]);

  useEffect(() => {
    localStorage.setItem("walletConnected", JSON.stringify(isConnected));
  }, [isConnected]);

  useEffect(() => {
    localStorage.setItem("walletRole", JSON.stringify(role));
  }, [role]);

  useEffect(() => {
    localStorage.setItem('authToken', JSON.stringify(token));
  }, [token]);

  return (
    <WalletContext.Provider value={{ account, setAccount, isConnected, setIsConnected, role, setRole, token, setToken }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) {
    throw new Error("useWallet must be used within WalletProvider");
  }
  return context;
};