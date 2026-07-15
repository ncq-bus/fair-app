import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';

const app = express();
const port = process.env.PORT || 3000;
const rides = [
  { id: 'sky-wheel', name: 'Sky Wheel', category: 'Family', price: 6, duration: '8 min', description: 'A calm view over the fairground.' },
  { id: 'comet-coaster', name: 'Comet Coaster', category: 'Thrill', price: 9, duration: '3 min', description: 'Fast turns and a bright night-time run.' },
  { id: 'carousel', name: 'Golden Carousel', category: 'Family', price: 4, duration: '5 min', description: 'Classic painted horses for every age.' }
];
const shops = [
  { id: 'sweet-spot', name: 'Sweet Spot', category: 'Treats', items: [{ id: 'candy-cloud', name: 'Candy cloud', price: 3 }, { id: 'toffee-apple', name: 'Toffee apple', price: 4 }] },
  { id: 'fair-bites', name: 'Fair Bites', category: 'Food', items: [{ id: 'loaded-fries', name: 'Loaded fries', price: 6 }, { id: 'veggie-wrap', name: 'Veggie wrap', price: 7 }] },
  { id: 'prize-pavilion', name: 'Prize Pavilion', category: 'Games', items: [{ id: 'ring-toss', name: 'Ring toss', price: 3 }, { id: 'duck-dash', name: 'Duck dash', price: 3 }] }
];
const profileName = (value) => decodeURIComponent(value).trim();
const safeProfile = (profile) => ({ id: profile.id, name: profile.name, likedItems: profile.likedItems || [], ridePurchases: profile.ridePurchases || [] });

app.use(cors());
app.use(express.json());
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/api/explore', (_req, res) => res.json({ rides, shops }));

app.post('/api/profiles', async (req, res, next) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (!name) return res.status(400).json({ message: 'A name is required.' });
    const profile = await Profile.findOneAndUpdate({ name }, { $setOnInsert: { name } }, { new: true, upsert: true, runValidators: true });
    return res.status(201).json(safeProfile(profile));
  } catch (error) { return next(error); }
});

app.get('/api/profiles/:name', async (req, res, next) => {
  try {
    const profile = await Profile.findOne({ name: profileName(req.params.name) });
    if (!profile) return res.status(404).json({ message: 'Profile not found.' });
    return res.json(safeProfile(profile));
  } catch (error) { return next(error); }
});

app.put('/api/profiles/:name/likes', async (req, res, next) => {
  try {
    const { shopId, itemId } = req.body || {};
    const shop = shops.find((candidate) => candidate.id === shopId);
    if (!shop?.items.some((candidate) => candidate.id === itemId)) return res.status(400).json({ message: 'That shop item is not available.' });
    const profile = await Profile.findOne({ name: profileName(req.params.name) });
    if (!profile) return res.status(404).json({ message: 'Profile not found.' });
    const index = profile.likedItems.findIndex((like) => like.shopId === shopId && like.itemId === itemId);
    if (index >= 0) profile.likedItems.splice(index, 1); else profile.likedItems.push({ shopId, itemId });
    await profile.save();
    return res.json(safeProfile(profile));
  } catch (error) { return next(error); }
});

app.post('/api/profiles/:name/rides/:rideId/purchases', async (req, res, next) => {
  try {
    const ride = rides.find((candidate) => candidate.id === req.params.rideId);
    const paymentMethod = req.body?.paymentMethod;
    if (!ride || !['qr', 'direct'].includes(paymentMethod)) return res.status(400).json({ message: 'The ride or payment method is not valid.' });
    const profile = await Profile.findOne({ name: profileName(req.params.name) });
    if (!profile) return res.status(404).json({ message: 'Profile not found.' });
    const receiptNumber = `FAIR-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
    profile.ridePurchases.push({ rideId: ride.id, rideName: ride.name, amount: ride.price, paymentMethod, receiptNumber });
    await profile.save();
    const receipt = profile.ridePurchases[profile.ridePurchases.length - 1];
    return res.status(201).json({ receipt, profile: safeProfile(profile) });
  } catch (error) { return next(error); }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.name === 'ValidationError' ? 400 : 500).json({ message: error.name === 'ValidationError' ? 'Please enter a name of 80 characters or fewer.' : 'Something went wrong.' });
});

async function start() {
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`API listening on port ${port}`));
}
start().catch((error) => { console.error('Could not connect to MongoDB:', error); process.exit(1); });
