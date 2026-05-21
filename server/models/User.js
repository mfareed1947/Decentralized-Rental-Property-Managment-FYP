import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name:          { type: String, required: true, trim: true },
  email:         { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:      { type: String },
  walletAddress: { type: String, unique: true, sparse: true, lowercase: true },
  role:          { type: String, enum: ['guest', 'landlord', 'admin'], required: true },
  status:        { type: String, enum: ['active', 'inactive', 'blocked'], default: 'active' },
  kycStatus:     { type: String, enum: ['pending', 'verified', 'rejected'], default: 'pending' },
  phone:         { type: String },
  rating:        { type: Number, default: 0 },
  verified:      { type: Boolean, default: false },
}, { timestamps: true });

userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

export default mongoose.model('User', userSchema);
