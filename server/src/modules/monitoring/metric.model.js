
import mongoose from 'mongoose';

const MetricSchema = new mongoose.Schema(
  {
    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true,
      index: true
    },

    cpu: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    memory: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    disk: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    networkIn: {
      type: Number,
      required: true,
      min: 0
    },

    networkOut: {
      type: Number,
      required: true,
      min: 0
    },

    availability: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    sampledAt: {
      type: Date,
      default: Date.now,
      required: true
    }
  },
  {
    timestamps: true
  }
);

// Efficient historical metric retrieval
MetricSchema.index({
  resourceId: 1,
  sampledAt: -1
});

const Metric = mongoose.model('Metric', MetricSchema);

export default Metric;
