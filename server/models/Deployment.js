const mongoose = require('mongoose');

const statusHistoryEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['pending', 'running', 'successful', 'failed'],
      required: true,
    },
    changedAt: { type: Date, default: Date.now },
    changedBy: { type: String, trim: true },
    notes: { type: String, trim: true },
  },
  { _id: false }
);

const deploymentSchema = new mongoose.Schema(
  {
    releaseRevision: { type: Number, default: 0 },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: [true, 'Project reference is required'],
      index: true,
    },
    version: {
      type: String,
      required: [true, 'Version is required'],
      trim: true,
    },
    environment: {
      type: String,
      enum: ['development', 'staging', 'production'],
      required: [true, 'Environment is required'],
      index: true,
    },
    branch: {
      type: String,
      required: [true, 'Branch is required'],
      trim: true,
      default: 'main',
    },
    commitHash: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ['pending', 'running', 'successful', 'failed'],
      default: 'pending',
      index: true,
    },
    triggeredBy: {
      type: String,
      trim: true,
    },
    notes: {
      type: String,
      trim: true,
    },
    startedAt: { type: Date },
    completedAt: { type: Date },
    statusHistory: [statusHistoryEntrySchema],
  },
  { timestamps: true, optimisticConcurrency: true }
);

deploymentSchema.index({ project: 1, environment: 1 });
deploymentSchema.index({ status: 1, createdAt: -1 });

const Deployment = mongoose.model('Deployment', deploymentSchema);
module.exports = Deployment;
