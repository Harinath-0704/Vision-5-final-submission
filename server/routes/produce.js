const express = require('express');
const { body, validationResult } = require('express-validator');
const Produce = require('../models/Produce');
const { protect, restrictTo } = require('../middleware/auth');

const router = express.Router();

function haversine(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// Farmer's own produce list
router.get('/my', protect, restrictTo('farmer'), async (req, res) => {
  try {
    const produce = await Produce.find({ farmer: req.user.id }).populate('farmer', 'name village').sort({ createdAt: -1 });
    res.json({ success: true, produce });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search, lat, lng, maxDistance } = req.query;
    const filter = { isAvailable: true };
    if (category) filter.category = category;
    if (minPrice != null) filter.pricePerKg = Object.assign(filter.pricePerKg || {}, { $gte: Number(minPrice) });
    if (maxPrice != null) filter.pricePerKg = Object.assign(filter.pricePerKg || {}, { $lte: Number(maxPrice) });
    if (search) filter.name = new RegExp(search, 'i');
    let produce = await Produce.find(filter).populate('farmer', 'name village address location').sort({ createdAt: -1 }).lean();
    if (lat != null && lng != null && produce.length) {
      const uLat = parseFloat(lat);
      const uLng = parseFloat(lng);
      produce = produce.map((p) => {
        const coords = p.farmer && p.farmer.location && p.farmer.location.coordinates;
        const distance = coords && coords.length === 2 ? haversine(uLat, uLng, coords[1], coords[0]) : (2 + Math.random() * 8);
        return Object.assign({}, p, { distance: Math.round(distance * 10) / 10 });
      });
      produce.sort((a, b) => a.distance - b.distance);
      if (maxDistance != null) produce = produce.filter((p) => p.distance <= Number(maxDistance));
    } else {
      produce = produce.map((p) => Object.assign({}, p, { distance: (2 + Math.random() * 8).toFixed(1) }));
    }
    res.json({ success: true, produce });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const produce = await Produce.findById(req.params.id).populate('farmer', 'name village address location');
    if (!produce) return res.status(404).json({ success: false, message: 'Produce not found' });
    const p = produce.toObject();
    p.distance = (2 + Math.random() * 8).toFixed(1);
    res.json({ success: true, produce: p });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.post('/', protect, restrictTo('farmer'), [
  body('name').trim().notEmpty(),
  body('category').isIn(['Vegetables', 'Fruits', 'Grains']),
  body('pricePerKg').isFloat({ min: 0 }),
  body('quantityAvailable').isFloat({ min: 0 }),
  body('availabilityFrom').isISO8601(),
  body('availabilityTo').isISO8601(),
  body('unit').optional().isIn(['kg', 'dozen', 'unit']),
  body('image').optional().trim(),
  body('description').optional().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ success: false, errors: errors.array() });
    const produce = await Produce.create(Object.assign({}, req.body, { farmer: req.user.id }));
    await produce.populate('farmer', 'name village');
    res.status(201).json({ success: true, produce });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.put('/:id', protect, restrictTo('farmer'), async (req, res) => {
  try {
    const produce = await Produce.findById(req.params.id);
    if (!produce) return res.status(404).json({ success: false, message: 'Produce not found' });
    if (produce.farmer.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Not your produce' });
    const allowed = ['name', 'category', 'pricePerKg', 'quantityAvailable', 'availabilityFrom', 'availabilityTo', 'isAvailable', 'image', 'description'];
    allowed.forEach((k) => { if (req.body[k] !== undefined) produce[k] = req.body[k]; });
    await produce.save();
    await produce.populate('farmer', 'name village');
    res.json({ success: true, produce });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.delete('/:id', protect, restrictTo('farmer'), async (req, res) => {
  try {
    const produce = await Produce.findById(req.params.id);
    if (!produce) return res.status(404).json({ success: false, message: 'Produce not found' });
    if (produce.farmer.toString() !== req.user.id) return res.status(403).json({ success: false, message: 'Not your produce' });
    await produce.deleteOne();
    res.json({ success: true, message: 'Produce deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
