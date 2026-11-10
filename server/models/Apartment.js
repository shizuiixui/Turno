import mongoose from 'mongoose';

const memberSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Member name is required'],
      trim: true,
    },
    avatarColor: {
      type: String,
      default: '#F472B6',
    },
  },
  { _id: true }
);

const apartmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Apartment name is required'],
      trim: true,
    },
    code: {
      type: String,
      required: [true, 'Apartment join code is required'],
      unique: true,
      uppercase: true,
      trim: true,
    },
    members: {
      type: [memberSchema],
      default: [],
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const Apartment = mongoose.model('Apartment', apartmentSchema);
