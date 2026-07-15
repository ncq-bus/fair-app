import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80, unique: true },
    likedItems: [{ shopId: String, itemId: String }],
    ridePurchases: [{
      rideId: String,
      rideName: String,
      amount: Number,
      paymentMethod: { type: String, enum: ['qr', 'direct'] },
      receiptNumber: String,
      purchasedAt: { type: Date, default: Date.now }
    }]
  },
  { timestamps: true }
);

export const Profile = mongoose.model('Profile', profileSchema);
