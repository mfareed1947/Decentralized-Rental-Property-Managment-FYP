import mongoose from 'mongoose';

const propertySchema = new mongoose.Schema({
  title:        { type: String, required: true, trim: true },
  type:         { type: String, enum: ['Residential', 'Commercial', 'Luxury', 'Land'], required: true },
  location:     { type: String, required: true, trim: true },
  rent:         { type: Number, required: true, min: 0 },
  beds:         { type: Number, default: 0, min: 0 },
  baths:        { type: Number, default: 0, min: 0 },
  area:         { type: Number, default: 0, min: 0 },
  description:  { type: String, default: '' },
  features:     [{ type: String }],
  images:       [{ type: String }],
  status:       { type: String, enum: ['pending', 'active', 'inactive', 'rejected'], default: 'pending' },
  landlordId:   { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  landlordName: { type: String, required: true },
}, { timestamps: true });

propertySchema.index({ title: 'text', location: 'text' });

export default mongoose.model('Property', propertySchema);
