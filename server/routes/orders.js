const express = require('express');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Produce = require('../models/Produce');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

function generateOrderId() {
  return 'DH' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
}

router.get('/', protect, async (req, res) => {
  try {
    const query = req.user.role === 'consumer' ? { consumer: req.user.id } : { farmer: req.user.id };
    const orders = await Order.find(query)
      .populate('consumer', 'name email deliveryAddress')
      .populate('farmer', 'name village phone')
      .populate('items.produce', 'name unit')
      .sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('consumer', 'name email deliveryAddress')
      .populate('farmer', 'name village phone address')
      .populate('items.produce', 'name unit image');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const isConsumer = order.consumer._id.toString() === req.user.id;
    const isFarmer = order.farmer._id.toString() === req.user.id;
    if (!isConsumer && !isFarmer) return res.status(403).json({ success: false, message: 'Access denied' });
    res.json({ success: true, order });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', protect, restrictTo('consumer'), [
  body('items').isArray().withMessage('Items array required'),
  body('items.*.produceId').isMongoId(),
  body('items.*.quantity').isFloat({ min: 0.1 }),
  body('deliveryAddress').trim().notEmpty(),
  body('expectedDeliveryDate').optional().isISO8601(),
  body('razorpayOrderId').optional().trim(),
  body('razorpayPaymentId').optional().trim(),
  body('razorpaySignature').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const { items: itemsInput, deliveryAddress, expectedDeliveryDate, razorpayOrderId, razorpayPaymentId, razorpaySignature } = req.body;
    const orderItems = [];
    let farmerId = null;
    for (const it of itemsInput) {
      const produce = await Produce.findById(it.produceId).populate('farmer');
      if (!produce) return res.status(400).json({ success: false, message: 'Produce not found' });
      if (!produce.isAvailable) return res.status(400).json({ success: false, message: produce.name + ' is not available' });
      if (produce.quantityAvailable < it.quantity) return res.status(400).json({ success: false, message: 'Insufficient stock for ' + produce.name });
      if (farmerId && produce.farmer._id.toString() !== farmerId) return res.status(400).json({ success: false, message: 'All items must be from the same farmer' });
      farmerId = produce.farmer._id.toString();
      const pricePerUnit = produce.unit === 'dozen' ? produce.pricePerKg : produce.pricePerKg;
      const total = Math.round(pricePerUnit * it.quantity * 100) / 100;
      orderItems.push({ produce: produce._id, name: produce.name, quantity: it.quantity, unit: produce.unit, pricePerUnit, total });
    }
    const subtotal = orderItems.reduce((s, i) => s + i.total, 0);
    const total = Math.round(subtotal * 100) / 100;
    const order = await Order.create({
      orderId: generateOrderId(),
      consumer: req.user.id,
      farmer: farmerId,
      items: orderItems,
      subtotal,
      total,
      deliveryAddress,
      expectedDeliveryDate: expectedDeliveryDate || new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      razorpayOrderId: razorpayOrderId || undefined,
      razorpayPaymentId: razorpayPaymentId || undefined,
      razorpaySignature: razorpaySignature || undefined
    });
    for (const it of itemsInput) {
      await Produce.findByIdAndUpdate(it.produceId, { $inc: { quantityAvailable: -it.quantity } });
    }
    const populated = await Order.findById(order._id).populate('consumer', 'name email').populate('farmer', 'name village phone').populate('items.produce', 'name unit');
    res.status(201).json({ success: true, order: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id/status', protect, restrictTo('farmer'), [body('status').isIn(['Accepted', 'Rejected', 'Shipped', 'Delivered'])], async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.farmer.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Not your order' });
    order.status = req.body.status;
    await order.save();
    const populated = await Order.findById(order._id).populate('consumer', 'name email deliveryAddress').populate('farmer', 'name village').populate('items.produce', 'name unit');
    res.json({ success: true, order: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
