import { useState } from 'react';
import { ethers } from 'ethers';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useWallet } from '../../context/WalletContext';
import { api } from '../../utils/api';

const ROLE_ROUTES = {
  admin: '/dashboard',
  landlord: '/landlord/dashboard',
  guest: '/latestproperty',
};

export function AuthPage() {
  const navigate = useNavigate();
  const { setAccount, setIsConnected, setRole, setToken } = useWallet();

  const [mode, setMode] = useState('login');         // 'login' | 'register' | 'admin'
  const [selectedRole, setSelectedRole] = useState('guest');
  const [form, setForm] = useState({ name: '', email: '' });
  const [adminForm, setAdminForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const getWalletAddress = async () => {
    if (!window.ethereum) {
      toast.error('MetaMask not detected. Please install it.');
      return null;
    }
    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send('eth_requestAccounts', []);
    const signer = await provider.getSigner();
    return await signer.getAddress();
  };

  const applySession = (data) => {
    setToken(data.token);
    setRole(data.user.role);
    setAccount(data.user.walletAddress || null);
    setIsConnected(!!data.user.walletAddress);
    navigate(ROLE_ROUTES[data.user.role] || '/latestproperty');
  };

  const handleWalletLogin = async () => {
    setLoading(true);
    try {
      const address = await getWalletAddress();
      if (!address) return;
      const data = await api.post('/auth/wallet-login', { walletAddress: address });
      toast.success('Welcome back!');
      applySession(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!form.name || !form.email) {
      toast.error('Please fill in your name and email first.');
      return;
    }
    setLoading(true);
    try {
      const address = await getWalletAddress();
      if (!address) return;
      const data = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        walletAddress: address,
        role: selectedRole,
      });
      toast.success('Account created!');
      applySession(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api.post('/auth/admin-login', adminForm);
      toast.success('Welcome, Admin!');
      applySession(data);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white font-['Instrument_Serif']">
      <div className="w-full max-w-md border rounded-2xl p-8 shadow-sm">
        <h2 className="text-3xl text-center text-[#683829] mb-2">Welcome to Realtive</h2>
        <p className="text-center text-sm text-gray-500 mb-6">
          Decentralized Property Rental Management
        </p>

        {/* Mode tabs */}
        <div className="flex gap-2 mb-6">
          {[
            { key: 'login', label: 'Sign In' },
            { key: 'register', label: 'Register' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setMode(key)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                mode === key
                  ? 'bg-[#683829] text-white'
                  : 'border text-gray-600 hover:border-[#683829]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Login — MetaMask only */}
        {mode === 'login' && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-500 text-center">
              Connect your MetaMask wallet to sign in
            </p>
            <button
              onClick={handleWalletLogin}
              disabled={loading}
              className="bg-[#683829] text-white py-3 rounded-lg text-sm font-medium hover:bg-[#4e2a1e] transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? 'Connecting…' : '🦊 Connect MetaMask'}
            </button>
          </div>
        )}

        {/* Register — name + email + role + MetaMask */}
        {mode === 'register' && (
          <div className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Full name"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#683829]"
            />
            <input
              type="email"
              placeholder="Email address (for records)"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#683829]"
            />
            <div className="flex gap-2">
              {['guest', 'landlord'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelectedRole(r)}
                  className={`flex-1 py-2 rounded-lg text-sm border transition ${
                    selectedRole === r
                      ? 'border-[#683829] bg-[#f5ede8] text-[#683829]'
                      : 'text-gray-600 hover:border-[#683829]'
                  }`}
                >
                  {r.charAt(0).toUpperCase() + r.slice(1)}
                </button>
              ))}
            </div>
            <button
              onClick={handleRegister}
              disabled={loading}
              className="bg-[#683829] text-white py-3 rounded-lg text-sm font-medium hover:bg-[#4e2a1e] transition disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? 'Connecting…' : '🦊 Connect MetaMask & Register'}
            </button>
          </div>
        )}

        {/* Admin login — email + password */}
        {mode === 'admin' && (
          <form onSubmit={handleAdminLogin} className="flex flex-col gap-4">
            <input
              type="email"
              placeholder="Admin email"
              value={adminForm.email}
              onChange={(e) => setAdminForm((p) => ({ ...p, email: e.target.value }))}
              required
              className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#683829]"
            />
            <input
              type="password"
              placeholder="Password"
              value={adminForm.password}
              onChange={(e) => setAdminForm((p) => ({ ...p, password: e.target.value }))}
              required
              className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#683829]"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-[#683829] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#4e2a1e] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading ? 'Please wait…' : 'Sign In as Admin'}
            </button>
          </form>
        )}

        {/* Admin toggle */}
        <p className="text-center text-xs text-gray-400 mt-6">
          {mode === 'admin' ? (
            <button onClick={() => setMode('login')} className="text-[#683829] hover:underline">
              ← Back to user login
            </button>
          ) : (
            <button onClick={() => setMode('admin')} className="hover:text-[#683829] hover:underline">
              Admin login
            </button>
          )}
        </p>
      </div>
    </div>
  );
}
