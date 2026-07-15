import mongoose from 'mongoose';

const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80, unique: true }
  },
  { timestamps: true }
);

export const Profile = mongoose.model('Profile', profileSchema);
