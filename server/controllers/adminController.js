import Property from '../models/Property.js';
import User from '../models/User.js';

export const getAdminStats = async (req, res, next) => {
  try {
    const [totalProperties, pendingProperties, activeProperties, totalLandlords] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ status: 'pending' }),
      Property.countDocuments({ status: 'active' }),
      User.countDocuments({ role: 'landlord' }),
    ]);

    const revenueAgg = await Property.aggregate([
      { $match: { status: 'active' } },
      { $group: { _id: null, total: { $sum: '$rent' } } },
    ]);
    const monthlyRevenue = revenueAgg[0]?.total || 0;

    res.json({ totalProperties, pendingProperties, activeProperties, totalLandlords, monthlyRevenue });
  } catch (err) {
    next(err);
  }
};

export const getLandlords = async (req, res, next) => {
  try {
    const landlords = await User.find({ role: 'landlord' })
      .select('-password')
      .sort({ createdAt: -1 });

    const landlordIds = landlords.map((l) => l._id);
    const propertyCounts = await Property.aggregate([
      { $match: { landlordId: { $in: landlordIds } } },
      { $group: { _id: '$landlordId', count: { $sum: 1 }, revenue: { $sum: '$rent' } } },
    ]);
    const countMap = {};
    propertyCounts.forEach((p) => { countMap[p._id.toString()] = p; });

    const result = landlords.map((l) => {
      const stats = countMap[l._id.toString()] || { count: 0, revenue: 0 };
      return {
        _id: l._id,
        name: l.name,
        email: l.email,
        walletAddress: l.walletAddress,
        status: l.status,
        kycStatus: l.kycStatus,
        createdAt: l.createdAt,
        properties: stats.count,
        monthlyRevenue: stats.revenue,
      };
    });

    res.json({ landlords: result });
  } catch (err) {
    next(err);
  }
};

export const updateLandlordStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    if (!['active', 'blocked'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).select('-password');
    if (!user) return res.status(404).json({ error: 'User not found' });
    res.json(user);
  } catch (err) {
    next(err);
  }
};
