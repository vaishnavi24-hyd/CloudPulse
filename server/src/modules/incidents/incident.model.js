
import mongoose from 'mongoose';

const IncidentNoteSchema = new mongoose.Schema(
  {
    message: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },
    addedBy: {
      type: String,
      default: 'System'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }
);

const IncidentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 150
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000
    },

    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true
    },

    alertId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Alert',
      default: null
    },

    severity: {
      type: String,
      enum: ['Low', 'Medium', 'High', 'Critical'],
      required: true
    },

    priority: {
      type: String,
      enum: ['P1', 'P2', 'P3', 'P4'],
      default: 'P3'
    },

    status: {
      type: String,
      enum: [
        'Open',
        'Investigating',
        'In Progress',
        'Resolved',
        'Closed'
      ],
      default: 'Open'
    },

    assignedTo: {
      type: String,
      trim: true,
      default: 'Unassigned'
    },

    notes: {
      type: [IncidentNoteSchema],
      default: []
    },

    recoveryAction: {
      type: String,
      trim: true,
      default: ''
    },

    resolvedAt: {
      type: Date,
      default: null
    }
  },
  { timestamps: true }
);

// Indexes for commonly queried incident fields.
IncidentSchema.index({ status: 1, createdAt: -1 });
IncidentSchema.index({ severity: 1 });
IncidentSchema.index({ resourceId: 1, createdAt: -1 });

const Incident = mongoose.model('Incident', IncidentSchema);

export default Incident;
