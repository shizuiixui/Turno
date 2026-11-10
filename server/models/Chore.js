import mongoose from 'mongoose';

const completionHistorySchema = new mongoose.Schema(
  {
    completedBy: {
      type: String,
      required: true,
    },
    completedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

const choreSchema = new mongoose.Schema(
  {
    apartmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Apartment',
      required: [true, 'Apartment ID is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Chore title is required'],
      trim: true,
    },
    icon: {
      type: String,
      default: 'trash',
      trim: true,
    },
    frequency: {
      type: String,
      enum: ['daily', 'every_3_days', 'weekly', 'biweekly'],
      default: 'weekly',
    },
    currentAssignee: {
      type: String,
      required: [true, 'Current assignee is required'],
      trim: true,
    },
    rotationOrder: {
      type: [String],
      default: [],
    },
    dueDate: {
      type: Date,
      default: Date.now,
    },
    history: {
      type: [completionHistorySchema],
      default: [],
    },
  },
  { timestamps: true }
);

export const Chore = mongoose.model('Chore', choreSchema);
