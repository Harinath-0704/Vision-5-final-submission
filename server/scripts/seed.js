/**
 * Seed script: creates demo farmers and produce for Farmdirect
 * Run: node scripts/seed.js (from server folder, with MONGODB_URI set)
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Produce = require('../models/Produce');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/directharvest';

const farmers = [
  { name: 'Ramesh Kumar', email: 'farmer1@directharvest.com', password: 'farmer123', role: 'farmer', village: 'Palampur', address: 'Village Palampur, District Kangra' },
  { name: 'Sita Devi', email: 'farmer2@directharvest.com', password: 'farmer123', role: 'farmer', village: 'Nagrota', address: 'Village Nagrota' },
  { name: 'Vijay Singh', email: 'farmer3@directharvest.com', password: 'farmer123', role: 'farmer', village: 'Jawali', address: 'Jawali Block' }
];

const produceList = [
  { name: 'Tomatoes', category: 'Vegetables', pricePerKg: 50, quantityAvailable: 100, unit: 'kg' },
  { name: 'Onions', category: 'Vegetables', pricePerKg: 40, quantityAvailable: 80, unit: 'kg' },
  { name: 'Bananas', category: 'Fruits', pricePerKg: 70, quantityAvailable: 50, unit: 'dozen' },
  { name: 'Mangoes', category: 'Fruits', pricePerKg: 80, quantityAvailable: 60, unit: 'kg' },
  { name: 'Potatoes', category: 'Vegetables', pricePerKg: 35, quantityAvailable: 120, unit: 'kg' },
  { name: 'Wheat', category: 'Grains', pricePerKg: 25, quantityAvailable: 200, unit: 'kg' },
  { name: 'Rice', category: 'Grains', pricePerKg: 45, quantityAvailable: 150, unit: 'kg' },
  { name: 'Apples', category: 'Fruits', pricePerKg: 90, quantityAvailable: 40, unit: 'kg' }
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Connected to MongoDB');

    await User.deleteMany({ email: /@directharvest\.com$/ });
    await Produce.deleteMany({});

    const createdFarmers = [];
    for (const f of farmers) {
      const user = await User.create(f);
      createdFarmers.push(user);
      console.log('Created farmer:', user.name);
    }

    const now = new Date();
    const from = new Date(now);
    const to = new Date(now);
    to.setDate(to.getDate() + 30);

    for (let i = 0; i < produceList.length; i++) {
      const p = produceList[i];
      const farmer = createdFarmers[i % createdFarmers.length];
      await Produce.create({
        farmer: farmer._id,
        name: p.name,
        category: p.category,
        pricePerKg: p.pricePerKg,
        quantityAvailable: p.quantityAvailable,
        unit: p.unit || 'kg',
        availabilityFrom: from,
        availabilityTo: to,
        isAvailable: true
      });
      console.log('Created produce:', p.name, 'by', farmer.name);
    }

    console.log('Seed completed. Demo farmers: farmer1@directharvest.com / farmer123 (same for farmer2, farmer3)');
  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

seed();
