import mongoose from 'mongoose';

const supplySchema = new mongoose.Schema(
  {
    apartmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Apartment',
      required: [true, 'Apartment ID is required'],
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Supply name is required'],
      trim: true,
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
    },
    status: {
      type: String,
      enum: ['in_stock', 'running_low', 'need_to_buy'],
      default: 'in_stock',
    },
    lastRestockedBy: {
      type: String,
      default: null,
      trim: true,
    },
    lastRestockedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export const Supply = mongoose.model('Supply', supplySchema);
