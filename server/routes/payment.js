const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');
const { body, validationResult } = require('express-validator');
const Order = require('../models/Order');
const Produce = require('../models/Produce');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_xxxx',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'xxxx'
});

router.post('/create-order', protect, restrictTo('consumer'),
  [
    body('items').isArray(),
    body('items.*.produceId').isMongoId(),
    body('items.*.quantity').isFloat({ min: 0.1 }),
    body('deliveryAddress').trim().notEmpty(),
    body('expectedDeliveryDate').optional().isISO8601()
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
      const { items: itemsInput, deliveryAddress, expectedDeliveryDate } = req.body;
      let total = 0;
      let farmerId = null;
      for (const it of itemsInput) {
        const produce = await Produce.findById(it.produceId);
        if (!produce || !produce.isAvailable || produce.quantityAvailable < it.quantity) {
          return res.status(400).json({ success: false, message: 'Invalid or insufficient produce' });
        }
        if (farmerId && produce.farmer.toString() !== farmerId) return res.status(400).json({ success: false, message: 'All items must be from the same farmer' });
        farmerId = produce.farmer.toString();
        const pricePerUnit = produce.unit === 'dozen' ? produce.pricePerKg : produce.pricePerKg;
        total += pricePerUnit * it.quantity;
      }
      const amountPaise = Math.round(total * 100);
      if (amountPaise < 100) return res.status(400).json({ success: false, message: 'Minimum amount Rs 1' });
      const razorpayOrder = await razorpay.orders.create({ amount: amountPaise, currency: 'INR', receipt: 'directharvest_' + Date.now() });
      res.json({
        success: true,
        razorpayOrderId: razorpayOrder.id,
        amount: amountPaise,
        currency: 'INR',
        keyId: process.env.RAZORPAY_KEY_ID,
        orderPayload: { items: itemsInput, deliveryAddress, expectedDeliveryDate }
      });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message || 'Payment creation failed' });
    }
  }
);

router.post('/verify', protect, restrictTo('consumer'),
  [
    body('razorpay_order_id').trim().notEmpty(),
    body('razorpay_payment_id').trim().notEmpty(),
    body('razorpay_signature').trim().notEmpty(),
    body('items').isArray(),
    body('deliveryAddress').trim().notEmpty(),
    body('expectedDeliveryDate').optional()
  ],
  async (req, res) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature, items, deliveryAddress, expectedDeliveryDate } = req.body;
      const sign = razorpay_order_id + '|' + razorpay_payment_id;
      const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'xxxx').update(sign).digest('hex');
      if (expected !== razorpay_signature) return res.status(400).json({ success: false, message: 'Payment verification failed' });
      const orderItems = [];
      let farmerId = null;
      for (const it of items) {
        const produce = await Produce.findById(it.produceId).populate('farmer');
        if (!produce || !produce.isAvailable || produce.quantityAvailable < it.quantity) return res.status(400).json({ success: false, message: 'Invalid or insufficient produce' });
        farmerId = produce.farmer._id.toString();
        const pricePerUnit = produce.unit === 'dozen' ? produce.pricePerKg : produce.pricePerKg;
        orderItems.push({ produce: produce._id, name: produce.name, quantity: it.quantity, unit: produce.unit, pricePerUnit, total: Math.round(pricePerUnit * it.quantity * 100) / 100 });
      }
      const total = orderItems.reduce(function (s, i) { return s + i.total; }, 0);
      const orderId = 'DH' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
      const order = await Order.create({
        orderId,
        consumer: req.user.id,
        farmer: farmerId,
        items: orderItems,
        subtotal: total,
        total,
        deliveryAddress,
        expectedDeliveryDate: expectedDeliveryDate ? new Date(expectedDeliveryDate) : new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
        razorpayOrderId: razorpay_order_id,
        razorpayPaymentId: razorpay_payment_id,
        razorpaySignature: razorpay_signature,
        status: 'Placed'
      });
      for (const it of items) {
        await Produce.findByIdAndUpdate(it.produceId, { $inc: { quantityAvailable: -it.quantity } });
      }
      const populated = await Order.findById(order._id).populate('consumer', 'name email').populate('farmer', 'name village phone').populate('items.produce', 'name unit');
      res.json({ success: true, order: populated });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  }
);

module.exports = router;
