import User from '../models/User.js';
import { hashPassword, comparePassword } from '../utils/hashPassword.js';
import { generateToken } from '../utils/generateToken.js';

const userPayload = (user, token) => ({
  token,
  user: {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    walletAddress: user.walletAddress ?? null,
  },
});

// Guest/landlord register — wallet required, no password
export const register = async (req, res, next) => {
  try {
    const { name, email, walletAddress, role } = req.body;

    const existingEmail = await User.findOne({ email });
    if (existingEmail) return res.status(400).json({ error: 'Email already registered' });

    const existingWallet = await User.findOne({ walletAddress: walletAddress.toLowerCase() });
    if (existingWallet) return res.status(400).json({ error: 'Wallet already registered' });

    const user = await User.create({ name, email, walletAddress: walletAddress.toLowerCase(), role });
    const token = generateToken(user._id, user.role);
    res.status(201).json(userPayload(user, token));
  } catch (err) {
    next(err);
  }
};

// Guest/landlord login — wallet only
export const walletLogin = async (req, res, next) => {
  try {
    const { walletAddress } = req.body;
    const user = await User.findOne({ walletAddress: walletAddress.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'No account found for this wallet. Please register first.' });
    }
    const token = generateToken(user._id, user.role);
    res.json(userPayload(user, token));
  } catch (err) {
    next(err);
  }
};

// Admin login — email + password only
export const adminLogin = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || user.role !== 'admin' || !user.password) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const match = await comparePassword(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });
    const token = generateToken(user._id, user.role);
    res.json(userPayload(user, token));
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res) => {
  res.json(req.user);
};
