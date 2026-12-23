const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
    },
    repositoryUrl: {
      type: String,
      trim: true,
    },
    defaultBranch: {
      type: String,
      default: 'main',
      trim: true,
    },
    supportedEnvironments: {
      type: [String],
      enum: ['development', 'staging', 'production'],
      default: ['development', 'staging', 'production'],
    },
  },
  { timestamps: true }
);

projectSchema.index({ name: 1 });

const Project = mongoose.model('Project', projectSchema);
module.exports = Project;
