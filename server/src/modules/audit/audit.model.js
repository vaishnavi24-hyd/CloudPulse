
import mongoose from 'mongoose';

const AuditSchema = new mongoose.Schema(
  {
    action: {
      type: String,
      required: true,
      enum: [
        'RESOURCE_CREATED',
        'RESOURCE_UPDATED',
        'RESOURCE_DELETED',
        'ALERT_GENERATED',
        'ALERT_ACKNOWLEDGED',
        'INCIDENT_CREATED',
        'INCIDENT_UPDATED',
        'INCIDENT_NOTE_ADDED',
        'INCIDENT_RESOLVED',
        'DEPENDENCY_CREATED',
        'DEPENDENCY_DELETED',
        'RECOVERY_EXECUTED'
      ]
    },

    entityType: {
      type: String,
      required: true,
      enum: ['Resource', 'Alert', 'Incident', 'Dependency']
    },

    entityId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true
    },

    resourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      default: null
    },

    description: {
      type: String,
      required: true,
      trim: true,
      maxlength: 1000
    },

    performedBy: {
      type: String,
      default: 'System',
      trim: true
    },

    severity: {
      type: String,
      enum: ['Info', 'Warning', 'Critical'],
      default: 'Info'
    },

    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {}
    }
  },
  { timestamps: true }
);

AuditSchema.index({ createdAt: -1 });
AuditSchema.index({ entityType: 1, entityId: 1 });
AuditSchema.index({ action: 1 });

const Audit = mongoose.model('Audit', AuditSchema);

export default Audit;
