import React, { useState } from "react";
import Logo from "./images/Logo.png";
import { Link, useNavigate } from "react-router-dom";
import { FaArrowRight } from "react-icons/fa";
import { useWallet } from "../context/WalletContext";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isPagesOpen, setIsPagesOpen] = useState(false);
  const navigate = useNavigate();
  const { isConnected, account, role, logout } = useWallet();

  const handleLogout = () => {
    logout();
    navigate('/auth');
  };

  const getRedirectPath = () => {
    if (role === "host") return "/dashboard";
    if (role === "guest") return "/latestproperty";
    return "/auth";
  };

  const formatAddress = (address) => {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  const navigations = [
    { id: "home", label: "Home", path: "/" },
    { id: "properties", label: "Latest Properties", path: "/latestproperty" },
    { id: "about", label: "About", path: "/about" },
    { id: "services", label: "Services", path: "/services" },
  ];

  return (
    <header className="fixed top-0 mb-1 w-full bg-white border-b border-gray-200 z-50 font-serif px-5 py-2 md:px-5 md:py-3">
      <div className="flex justify-between items-center">
        {/* Logo */}
        <div className="flex items-center">
          {/* <img src={Logo} alt="Logo" className="w-[105px] h-[24.5px]" /> */}
        </div>

        {/* Desktop Nav */}
        <nav className={`hidden md:flex gap-10 items-center`}>
          {navigations.map((n, idx) =>
            n.children ? (
              <div key={idx} className="relative group">
                <span className="cursor-pointer uppercase text-[13px] leading-[20.8px]">
                  {n.label}
                </span>
                <div className="absolute top-full left-0 bg-white min-w-[180px] rounded-md shadow-[0_8px_20px_rgba(0,0,0,0.12)] opacity-0 invisible group-hover:opacity-100 group-hover:visible translate-y-[6px] group-hover:translate-y-0 transition-all mt-2 z-[999]">
                  {n.children.map((child, i) => (
                    <Link
                      key={i}
                      to={child.path}
                      className="block px-4 py-2 text-[12px] uppercase text-[#070000] hover:text-[#976751] hover:bg-gray-100"
                    >
                      {child.label}
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={idx}
                to={n.path}
                className="uppercase text-[13px] leading-[20.8px] text-[#070000] hover:text-[#976751]"
              >
                {n.label}
              </Link>
            )
          )}
        </nav>

        {/* CTA Button */}
        {isConnected ? (
          <div className="hidden md:flex items-center gap-2">
            <Link
              to={getRedirectPath()}
              className="flex items-center justify-center gap-[12px] px-4 h-[36px] bg-[#976751] hover:bg-[#5f2e20] text-white text-[11px] uppercase font-sans font-medium whitespace-nowrap"
            >
              {account ? formatAddress(account) : "Admin"} <FaArrowRight />
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center justify-center h-[36px] px-3 border border-[#976751] text-[#976751] hover:bg-[#976751] hover:text-white text-[11px] uppercase font-sans font-medium transition-colors"
            >
              Logout
            </button>
          </div>
        ) : (
          <button
            onClick={() => navigate('/auth')}
            className="hidden md:flex items-center justify-center gap-[20px] w-[150px] h-[36px] bg-[#976751] hover:bg-[#5f2e20] text-white text-[11px] uppercase font-sans font-medium"
          >
            Connect Wallet <FaArrowRight />
          </button>
        )}

        {/* Mobile Menu Toggle */}
        <button
          className="md:hidden text-2xl"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? "✕" : "☰"}
        </button>
      </div>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <nav className="md:hidden flex flex-col gap-4 mt-2 border-t border-gray-200 p-4">
          {navigations.map((n, idx) =>
            n.children ? (
              <div key={idx}>
                <div
                  className="flex justify-between items-center uppercase text-[12px] cursor-pointer"
                  onClick={() => setIsPagesOpen(!isPagesOpen)}
                >
                  <span>{n.label}</span>
                  <span>{isPagesOpen ? "▲" : "▼"}</span>
                </div>
                {isPagesOpen && (
                  <div className="flex flex-col ml-4 mt-2 gap-1">
                    {n.children.map((child, i) => (
                      <Link
                        key={i}
                        to={child.path}
                        className="uppercase text-[12px] text-[#070000] hover:text-[#976751]"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <Link
                key={idx}
                to={n.path}
                className="uppercase text-[12px] text-[#070000] hover:text-[#976751]"
                onClick={() => setIsMenuOpen(false)}
              >
                {n.label}
              </Link>
            )
          )}

          {isConnected ? (
            <div className="mt-3 flex flex-col gap-2">
              <Link
                to={getRedirectPath()}
                className="flex justify-center items-center gap-[20px] w-full h-[36px] bg-[#976751] hover:bg-[#5f2e20] text-white text-[11px] uppercase font-sans font-medium"
                onClick={() => setIsMenuOpen(false)}
              >
                {account ? formatAddress(account) : "Admin"} <FaArrowRight />
              </Link>
              <button
                onClick={() => { handleLogout(); setIsMenuOpen(false); }}
                className="flex justify-center items-center w-full h-[36px] border border-[#976751] text-[#976751] hover:bg-[#976751] hover:text-white text-[11px] uppercase font-sans font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                navigate('/auth');
                setIsMenuOpen(false);
              }}
              className="mt-3 flex justify-center items-center gap-[20px] w-full h-[36px] bg-[#976751] hover:bg-[#5f2e20] text-white text-[11px] uppercase font-sans font-medium"
            >
              Connect Wallet <FaArrowRight />
            </button>
          )}
        </nav>
      )}
    </header>
  );
};

export default Header;
