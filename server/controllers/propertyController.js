import cloudinary from '../config/cloudinary.js';
import Property from '../models/Property.js';

const uploadToCloudinary = async (file) => {
  const b64 = Buffer.from(file.buffer).toString('base64');
  const dataURI = `data:${file.mimetype};base64,${b64}`;
  const result = await cloudinary.uploader.upload(dataURI, {
    folder: 'realtive/properties',
    resource_type: 'image',
  });
  return result.secure_url;
};

export const createProperty = async (req, res, next) => {
  try {
    const { title, type, location, rent, beds, baths, area, description, features } = req.body;
    const imageUrls = await Promise.all((req.files || []).map(uploadToCloudinary));
    const property = await Property.create({
      title,
      type,
      location,
      rent: Number(rent),
      beds: Number(beds),
      baths: Number(baths),
      area: Number(area),
      description,
      features: JSON.parse(features || '[]'),
      images: imageUrls,
      landlordId: req.user._id,
      landlordName: req.user.name,
      status: 'pending',
    });
    res.status(201).json(property);
  } catch (err) {
    next(err);
  }
};

export const getProperties = async (req, res, next) => {
  try {
    const {
      search, type, minRent, maxRent,
      beds, baths, minArea, maxArea,
      features, sortBy,
      page = 1, limit = 9, status,
    } = req.query;

    const filter = {};

    if (!status) {
      filter.status = 'active';
    } else if (status === 'all') {
      // admin — no status filter
    } else {
      filter.status = status;
    }

    if (search) filter.$text = { $search: search };
    if (type) filter.type = type;

    if (minRent || maxRent) {
      filter.rent = {};
      if (minRent) filter.rent.$gte = Number(minRent);
      if (maxRent) filter.rent.$lte = Number(maxRent);
    }

    if (beds) filter.beds = { $gte: Number(beds) };
    if (baths) filter.baths = { $gte: Number(baths) };

    if (minArea || maxArea) {
      filter.area = {};
      if (minArea) filter.area.$gte = Number(minArea);
      if (maxArea) filter.area.$lte = Number(maxArea);
    }

    // features: comma-separated list — property must include ALL selected features
    if (features) {
      const featureList = features.split(',').map((f) => f.trim()).filter(Boolean);
      if (featureList.length) filter.features = { $all: featureList };
    }

    const sortMap = {
      newest:    { createdAt: -1 },
      priceAsc:  { rent: 1 },
      priceDesc: { rent: -1 },
      areaAsc:   { area: 1 },
      areaDesc:  { area: -1 },
    };
    const sort = sortMap[sortBy] || { createdAt: -1 };

    const skip = (Number(page) - 1) * Number(limit);
    const [properties, total] = await Promise.all([
      Property.find(filter).sort(sort).skip(skip).limit(Number(limit)),
      Property.countDocuments(filter),
    ]);

    res.json({
      properties,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
    });
  } catch (err) {
    next(err);
  }
};

export const getMyProperties = async (req, res, next) => {
  try {
    const properties = await Property.find({ landlordId: req.user._id }).sort({ createdAt: -1 });
    res.json({ properties });
  } catch (err) {
    next(err);
  }
};

export const getPropertyById = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ error: 'Property not found' });
    res.json(property);
  } catch (err) {
    next(err);
  }
};

export const updateProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ error: 'Property not found' });
    if (!property.landlordId.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { title, type, location, rent, beds, baths, area, description, features } = req.body;
    const newImageUrls = await Promise.all((req.files || []).map(uploadToCloudinary));

    const updateFields = {
      ...(title !== undefined && { title }),
      ...(type !== undefined && { type }),
      ...(location !== undefined && { location }),
      ...(rent !== undefined && { rent: Number(rent) }),
      ...(beds !== undefined && { beds: Number(beds) }),
      ...(baths !== undefined && { baths: Number(baths) }),
      ...(area !== undefined && { area: Number(area) }),
      ...(description !== undefined && { description }),
      ...(features !== undefined && { features: JSON.parse(features || '[]') }),
      images: newImageUrls.length > 0 ? newImageUrls : property.images,
    };

    const updatedProperty = await Property.findByIdAndUpdate(req.params.id, updateFields, { new: true });
    res.json(updatedProperty);
  } catch (err) {
    next(err);
  }
};

export const deleteProperty = async (req, res, next) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ error: 'Property not found' });
    if (!property.landlordId.equals(req.user._id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    await property.deleteOne();
    res.json({ message: 'Property deleted' });
  } catch (err) {
    next(err);
  }
};

export const approveProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: 'active' },
      { new: true }
    );
    if (!property) return res.status(404).json({ error: 'Property not found' });
    res.json(property);
  } catch (err) {
    next(err);
  }
};

export const rejectProperty = async (req, res, next) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { status: 'rejected' },
      { new: true }
    );
    if (!property) return res.status(404).json({ error: 'Property not found' });
    res.json(property);
  } catch (err) {
    next(err);
  }
};

export const getMyStats = async (req, res, next) => {
  try {
    const [total, pending, active] = await Promise.all([
      Property.countDocuments({ landlordId: req.user._id }),
      Property.countDocuments({ landlordId: req.user._id, status: 'pending' }),
      Property.countDocuments({ landlordId: req.user._id, status: 'active' }),
    ]);
    const revenueAgg = await Property.aggregate([
      { $match: { landlordId: req.user._id, status: 'active' } },
      { $group: { _id: null, total: { $sum: '$rent' } } },
    ]);
    res.json({ total, pending, active, monthlyRevenue: revenueAgg[0]?.total || 0 });
  } catch (err) {
    next(err);
  }
};
