
import mongoose from 'mongoose';

const DependencySchema = new mongoose.Schema(
  {
    sourceResourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true
    },

    targetResourceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Resource',
      required: true
    },

    dependencyType: {
      type: String,
      enum: [
        'Application',
        'Database',
        'Network',
        'Storage',
        'Service'
      ],
      required: true
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: ''
    }
  },
  { timestamps: true }
);

// Prevent duplicate relationships.
DependencySchema.index(
  {
    sourceResourceId: 1,
    targetResourceId: 1
  },
  { unique: true }
);

// A resource cannot depend on itself.
DependencySchema.pre('validate', function () {
  if (
    this.sourceResourceId &&
    this.targetResourceId &&
    this.sourceResourceId.equals(this.targetResourceId)
  ) {
    this.invalidate(
      'targetResourceId',
      'A resource cannot depend on itself.'
    );
  }
});

const Dependency = mongoose.model(
  'Dependency',
  DependencySchema
);

export default Dependency;
