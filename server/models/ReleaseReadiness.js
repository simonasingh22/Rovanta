const mongoose = require('mongoose');

const checklistItemSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    critical: { type: Boolean, default: false },
    completed: { type: Boolean, default: false },
    verificationNotes: { type: String, trim: true },
  },
  { _id: false }
);

const releaseReadinessSchema = new mongoose.Schema(
  {
    releaseRevision: { type: Number, default: 0 },
    deployment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Deployment',
      required: [true, 'Deployment reference is required'],
      unique: true,
      index: true,
    },
    checklist: [checklistItemSchema],
    readinessScore: { type: Number, default: 0, min: 0, max: 100 },
    readinessOutcome: {
      type: String,
      enum: ['Ready', 'At Risk', 'Blocked'],
      default: 'Blocked',
    },
    evaluatedAt: { type: Date },
  },
  { timestamps: true, optimisticConcurrency: true }
);

const ReleaseReadiness = mongoose.model('ReleaseReadiness', releaseReadinessSchema);
module.exports = ReleaseReadiness;
