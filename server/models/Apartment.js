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
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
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
    ownerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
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
