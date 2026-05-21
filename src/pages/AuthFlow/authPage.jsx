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
  const { setAccount, setIsConnected, setRole, setToken, token } = useWallet();

  const [mode, setMode] = useState('login');
  const [selectedRole, setSelectedRole] = useState('guest');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [linkingWallet, setLinkingWallet] = useState(false);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const endpoint = mode === 'register' ? '/auth/register' : '/auth/login';
      const body = mode === 'register'
        ? { name: form.name, email: form.email, password: form.password, role: selectedRole }
        : { email: form.email, password: form.password };

      const data = await api.post(endpoint, body);

      setToken(data.token);
      setRole(data.user.role);
      setAccount(data.user.walletAddress || null);
      setIsConnected(!!data.user.walletAddress);

      toast.success(mode === 'register' ? 'Account created!' : 'Welcome back!');
      navigate(ROLE_ROUTES[data.user.role] || '/latestproperty');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleConnectWallet = async () => {
    if (!window.ethereum) {
      toast.error('MetaMask not detected. Please install it.');
      return;
    }
    setLinkingWallet(true);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      await provider.send('eth_requestAccounts', []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();

      await api.put('/auth/wallet/link', { walletAddress: address });

      setAccount(address);
      setIsConnected(true);
      toast.success('Wallet connected!');
    } catch (err) {
      toast.error(err.message || 'Failed to connect wallet');
    } finally {
      setLinkingWallet(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white font-['Instrument_Serif']">
      <div className="w-full max-w-md border rounded-2xl p-8 shadow-sm">
        <h2 className="text-3xl text-center text-[#683829] mb-3">Welcome to Realtive</h2>
        <p className="text-center text-sm text-gray-500 mb-6">
          Decentralized Property Rental Management
        </p>

        <div className="flex gap-2 mb-6">
          {['login', 'register'].map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                mode === m
                  ? 'bg-[#683829] text-white'
                  : 'border text-gray-600 hover:border-[#683829]'
              }`}
            >
              {m === 'login' ? 'Sign In' : 'Register'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {mode === 'register' && (
            <input
              name="name"
              type="text"
              placeholder="Full name"
              value={form.name}
              onChange={handleChange}
              required
              className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#683829]"
            />
          )}
          <input
            name="email"
            type="email"
            placeholder="Email address"
            value={form.email}
            onChange={handleChange}
            required
            className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#683829]"
          />
          <input
            name="password"
            type="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            required
            className="border rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-[#683829]"
          />

          {mode === 'register' && (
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
          )}

          <button
            type="submit"
            disabled={loading}
            className="bg-[#683829] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#4e2a1e] transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {token && (
          <div className="mt-6 pt-6 border-t">
            <p className="text-xs text-gray-500 text-center mb-3">
              Link your MetaMask wallet for on-chain actions
            </p>
            <button
              onClick={handleConnectWallet}
              disabled={linkingWallet}
              className="w-full border rounded-lg py-2 text-sm text-[#683829] hover:border-[#683829] hover:bg-[#f5ede8] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {linkingWallet ? 'Connecting…' : 'Connect MetaMask'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
