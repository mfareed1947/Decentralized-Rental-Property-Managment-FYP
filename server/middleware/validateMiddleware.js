export const validateRegister = (req, res, next) => {
  const { name, email, walletAddress, role } = req.body;
  if (!name || !email || !walletAddress || !role) {
    return res.status(400).json({ error: 'name, email, walletAddress, and role are required' });
  }
  if (!['guest', 'landlord'].includes(role)) {
    return res.status(400).json({ error: 'role must be guest or landlord' });
  }
  next();
};

export const validateWalletLogin = (req, res, next) => {
  const { walletAddress } = req.body;
  if (!walletAddress) {
    return res.status(400).json({ error: 'walletAddress is required' });
  }
  next();
};

export const validateAdminLogin = (req, res, next) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }
  next();
};
