import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem', required: true },
  name: String,
  price: Number,
  quantity: { type: Number, required: true, min: 1 },
});

const orderSchema = new mongoose.Schema({
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  table: { type: mongoose.Schema.Types.ObjectId, ref: 'Table' },
  items: [orderItemSchema],
  type: { type: String, enum: ['dine-in', 'takeaway', 'delivery'], default: 'dine-in' },
  status: {
    type: String,
    enum: ['pending', 'preparing', 'ready', 'served', 'paid', 'cancelled'],
    default: 'pending',
  },
  subtotal: Number,
  taxAmount: Number,
  discount: { type: Number, default: 0 },
  total: Number,
  paymentMethod: { type: String, enum: ['cash', 'card', 'upi', 'online'], default: 'cash' },
  paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
  notes: String,
  invoiceNumber: String,
}, { timestamps: true });

// Auto-generate invoice number
orderSchema.pre('save', function (next) {
  if (!this.invoiceNumber) {
    this.invoiceNumber = `INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }
  next();
});

export default mongoose.model('Order', orderSchema);
