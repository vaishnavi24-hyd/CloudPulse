
import mongoose from 'mongoose';

const AlertSchema = new mongoose.Schema(
  {
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
      index: true
    },

    resourceName: {
      type: String,
      required: true
    },

    metricName: {
      type: String,
      required: true,
      enum: ['cpu', 'memory', 'disk']
    },

    currentValue: {
      type: Number,
      required: true
    },

    thresholdValue: {
      type: Number,
      required: true
    },

    severity: {
      type: String,
      enum: ['Warning', 'Critical'],
      required: true
    },

    message: {
      type: String,
      required: true
    },

    status: {
      type: String,
      enum: ['Open', 'Acknowledged', 'Resolved'],
      default: 'Open'
    },

    fingerprint: {
      type: String,
      required: true
    },

    acknowledgedAt: {
      type: Date,
      default: null
    },

    resolvedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Prevent duplicate active alerts for the same resource and metric.
AlertSchema.index(
  { fingerprint: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: { $in: ['Open', 'Acknowledged'] }
    }
  }
);

const Alert = mongoose.model('Alert', AlertSchema);

export default Alert;
