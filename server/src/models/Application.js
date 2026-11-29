import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    driveId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Drive',
      required: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Selected', 'Rejected'],
      default: 'Applied',
    },
    attendance: {
      type: String,
      enum: ['Unmarked', 'Present', 'Absent'],
      default: 'Unmarked',
    },
    wasAlreadyPlacedAtApply: {
      type: Boolean,
      default: false,
    },
    isLocked: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Unique compound index preventing duplicate applications
applicationSchema.index({ driveId: 1, studentId: 1 }, { unique: true });

const Application = mongoose.model('Application', applicationSchema);
export default Application;
