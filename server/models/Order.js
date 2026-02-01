const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  produce: { type: mongoose.Schema.Types.ObjectId, ref: 'Produce', required: true },
  name: { type: String, required: true },
  quantity: { type: Number, required: true, min: 0.1 },
  unit: { type: String, default: 'kg' },
  pricePerUnit: { type: Number, required: true },
  total: { type: Number, required: true }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  orderId: { type: String, required: true, unique: true },
  consumer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  subtotal: { type: Number, required: true },
  total: { type: Number, required: true },
  deliveryAddress: { type: String, required: true },
  expectedDeliveryDate: { type: Date },
  status: {
    type: String,
    enum: ['Placed', 'Accepted', 'Rejected', 'Shipped', 'Delivered'],
    default: 'Placed'
  },
  razorpayOrderId: { type: String },
  razorpayPaymentId: { type: String },
  razorpaySignature: { type: String }
}, { timestamps: true });

orderSchema.index({ consumer: 1 });
orderSchema.index({ farmer: 1 });
orderSchema.index({ status: 1 });

module.exports = mongoose.model('Order', orderSchema);
