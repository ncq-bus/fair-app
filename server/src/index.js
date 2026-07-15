import 'dotenv/config';
import cors from 'cors';
import express from 'express';
import mongoose from 'mongoose';
import { Profile } from './models/Profile.js';

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/profiles', async (req, res, next) => {
  try {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    if (!name) return res.status(400).json({ message: 'A name is required.' });

    const profile = await Profile.findOneAndUpdate(
      { name },
      { $setOnInsert: { name } },
      { new: true, upsert: true, runValidators: true }
    );
    res.status(201).json({ id: profile.id, name: profile.name });
  } catch (error) {
    next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(error.name === 'ValidationError' ? 400 : 500).json({
    message: error.name === 'ValidationError' ? 'Please enter a name of 80 characters or fewer.' : 'Something went wrong.'
  });
});

async function start() {
  await mongoose.connect(process.env.MONGODB_URI);
  app.listen(port, () => console.log(`API listening on port ${port}`));
}

start().catch((error) => {
  console.error('Could not connect to MongoDB:', error);
  process.exit(1);
});
