import mongoose from 'mongoose';

const driveSchema = new mongoose.Schema(
  {
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    companyName: {
      type: String,
      required: [true, 'Company name is required'],
      trim: true,
    },
    roleTitle: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
    },
    ctc: {
      type: Number,
      required: [true, 'CTC is required'],
      min: [0, 'CTC must be a positive number'],
    },
    driveType: {
      type: String,
      enum: ['Criteria', 'Open'],
      required: [true, 'Drive type is required'],
    },
    minCgpa: {
      type: Number,
      default: 0,
      min: 0,
      max: 10,
    },
    maxBacklogs: {
      type: Number,
      default: 0,
      min: 0,
    },
    allowedBranches: {
      type: [String],
      default: [],
    },
    deadline: {
      type: Date,
      required: [true, 'Deadline is required'],
    },
    logistics: {
      venue: { type: String, default: '' },
      scheduleNotes: { type: String, default: '' },
    },
    status: {
      type: String,
      enum: ['Draft', 'Open', 'Closed', 'Published'],
      default: 'Draft',
    },
  },
  { timestamps: true }
);

// Compound indexes for efficient querying
driveSchema.index({ status: 1, deadline: 1 });
driveSchema.index({ recruiterId: 1 });

const Drive = mongoose.model('Drive', driveSchema);
export default Drive;
