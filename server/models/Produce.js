const mongoose = require('mongoose');

const produceSchema = new mongoose.Schema({
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  category: { type: String, enum: ['Vegetables', 'Fruits', 'Grains'], required: true },
  pricePerKg: { type: Number, required: true, min: 0 },
  quantityAvailable: { type: Number, required: true, min: 0, default: 0 },
  unit: { type: String, enum: ['kg', 'dozen', 'unit'], default: 'kg' },
  availabilityFrom: { type: Date, required: true },
  availabilityTo: { type: Date, required: true },
  image: { type: String, default: '' },
  description: { type: String, trim: true },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

produceSchema.index({ farmer: 1 });
produceSchema.index({ category: 1 });
produceSchema.index({ isAvailable: 1 });

module.exports = mongoose.model('Produce', produceSchema);
