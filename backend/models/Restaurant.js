import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  email: { type: String, required: true },
  phone: String,
  address: String,
  logo: String,
  cuisine: [String],
  status: { type: String, enum: ['pending', 'approved', 'suspended'], default: 'pending' },
  plan: { type: String, enum: ['free', 'basic', 'pro'], default: 'free' },
  taxRate: { type: Number, default: 0 }, // percentage
  currency: { type: String, default: 'INR' },
  qrCode: String,
}, { timestamps: true });

export default mongoose.model('Restaurant', restaurantSchema);
