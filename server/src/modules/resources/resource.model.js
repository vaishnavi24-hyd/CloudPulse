
import mongoose from 'mongoose';

// Define the threshold configuration for each resource
const ThresholdSchema = new mongoose.Schema(
  {
    cpu: {
      type: Number,
      default: 90,
      min: 1,
      max: 100
    },
    memory: {
      type: Number,
      default: 85,
      min: 1,
      max: 100
    },
    disk: {
      type: Number,
      default: 95,
      min: 1,
      max: 100
    },
    networkIn: {
      type: Number,
      default: 90,
      min: 1,
      max: 100
    },
    networkOut: {
      type: Number,
      default: 90,
      min: 1,
      max: 100
    }
  },
  { _id: false }
);

// Main Resource schema
const ResourceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Resource name is required'],
      trim: true,
      minlength: 3,
      maxlength: 100
    },

    provider: {
      type: String,
      required: true,
      enum: ['AWS', 'Azure', 'OCI']
    },

    resourceType: {
      type: String,
      required: true,
      enum: ['Virtual Machine', 'Database', 'Web Server']
    },

    environment: {
      type: String,
      required: true,
      enum: ['Development', 'Testing', 'Production']
    },

    region: {
      type: String,
      required: true,
      trim: true
    },

    status: {
      type: String,
      enum: ['Healthy', 'Warning', 'Critical', 'Maintenance'],
      default: 'Healthy'
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ''
    },

    thresholds: {
      type: ThresholdSchema,
      default: () => ({})
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

// Avoid duplicate resource names within the same provider
ResourceSchema.index(
  { name: 1, provider: 1 },
  { unique: true }
);

const Resource = mongoose.model('Resource', ResourceSchema);

export default Resource;
