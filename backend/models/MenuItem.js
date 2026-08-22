import mongoose from 'mongoose';

const menuItemSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  name: { type: String, required: true, trim: true },
  description: String,
  category: { type: String, required: true },
  price: { type: Number, required: true },
  image: String,
  isAvailable: { type: Boolean, default: true },
  isVeg: { type: Boolean, default: false },
  tags: [String],
}, { timestamps: true });

export default mongoose.model('MenuItem', menuItemSchema);
