import mongoose from 'mongoose';

const tableSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  number: { type: Number, required: true },
  capacity: { type: Number, default: 4 },
  qrCode: String, // base64 or URL
  status: { type: String, enum: ['available', 'occupied', 'reserved'], default: 'available' },
}, { timestamps: true });

tableSchema.index({ restaurant: 1, number: 1 }, { unique: true });

export default mongoose.model('Table', tableSchema);
