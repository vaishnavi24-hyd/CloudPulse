
import Incident from './incident.model.js';
import Resource from '../resources/resource.model.js';
import Alert from '../alerts/alert.model.js';
import { recordActivity } from '../audit/audit.service.js';

// Convert incident severity to the audit model's supported severity values.
const getAuditSeverity = (severity) => {
  if (severity === 'Critical') return 'Critical';
  if (severity === 'High' || severity === 'Medium') return 'Warning';
  return 'Info';
};

// 1. Create a new incident.
export const createIncident = async (incidentData) => {
  const resource = await Resource.findOne({
    _id: incidentData.resourceId,
    isActive: true
  });

  if (!resource) {
    throw new Error('Resource not found or inactive');
  }

  // If the incident originates from an alert, validate the alert.
  if (incidentData.alertId) {
    const alert = await Alert.findById(incidentData.alertId);

    if (!alert) {
      throw new Error('Alert not found');
    }

    if (alert.resourceId.toString() !== incidentData.resourceId.toString()) {
      throw new Error('Alert does not belong to the specified resource');
    }

    // Prevent multiple active incidents for the same alert.
    const existingIncident = await Incident.findOne({
      alertId: incidentData.alertId,
      status: { $nin: ['Resolved', 'Closed'] }
    });

    if (existingIncident) {
      return existingIncident;
    }
  }

  const incident = await Incident.create(incidentData);

  await recordActivity({
    action: 'INCIDENT_CREATED',
    entityType: 'Incident',
    entityId: incident._id,
    resourceId: resource._id,
    description: `Incident "${incident.title}" was created for resource ${resource.name}.`,
    severity: getAuditSeverity(incident.severity),
    metadata: {
      incidentSeverity: incident.severity,
      priority: incident.priority,
      resourceName: resource.name,
      alertId: incident.alertId
    }
  });

  return incident;
};

// 2. Retrieve all incidents with optional filters.
export const getAllIncidents = async (filters = {}) => {
  const query = {};

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.severity) {
    query.severity = filters.severity;
  }

  if (filters.priority) {
    query.priority = filters.priority;
  }

  return Incident.find(query)
    .populate('resourceId', 'name provider environment region')
    .populate('alertId', 'metricName severity currentValue status')
    .sort({ createdAt: -1 });
};

// 3. Retrieve one incident by ID.
export const getIncidentById = async (incidentId) => {
  return Incident.findById(incidentId)
    .populate('resourceId', 'name provider environment region')
    .populate('alertId', 'metricName severity currentValue status');
};

// 4. Update incident status or assignment.
export const updateIncident = async (incidentId, updateData) => {
  const allowedFields = ['status', 'priority', 'assignedTo'];
  const updates = {};

  for (const field of allowedFields) {
    if (updateData[field] !== undefined) {
      updates[field] = updateData[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new Error('No valid incident fields provided for update');
  }

  if (updates.status === 'Resolved' || updates.status === 'Closed') {
    throw new Error(
      'Use the resolveIncident operation with a recovery action'
    );
  }

  const updatedIncident = await Incident.findByIdAndUpdate(
    incidentId,
    { $set: updates },
    { new: true, runValidators: true }
  );

  if (updatedIncident) {
    await recordActivity({
      action: 'INCIDENT_UPDATED',
      entityType: 'Incident',
      entityId: updatedIncident._id,
      resourceId: updatedIncident.resourceId,
      description: `Incident "${updatedIncident.title}" was updated.`,
      severity: getAuditSeverity(updatedIncident.severity),
      metadata: {
        updatedFields: Object.keys(updates),
        status: updatedIncident.status,
        priority: updatedIncident.priority,
        assignedTo: updatedIncident.assignedTo
      }
    });
  }

  return updatedIncident;
};

// 5. Add an investigation note.
export const addIncidentNote = async (incidentId, noteData) => {
  const updatedIncident = await Incident.findByIdAndUpdate(
    incidentId,
    {
      $push: {
        notes: {
          message: noteData.message,
          addedBy: noteData.addedBy || 'Engineer',
          createdAt: new Date()
        }
      }
    },
    { new: true, runValidators: true }
  );

  if (updatedIncident) {
    await recordActivity({
      action: 'INCIDENT_NOTE_ADDED',
      entityType: 'Incident',
      entityId: updatedIncident._id,
      resourceId: updatedIncident.resourceId,
      description: `A new investigation note was added to incident "${updatedIncident.title}".`,
      severity: getAuditSeverity(updatedIncident.severity),
      metadata: {
        addedBy: noteData.addedBy || 'Engineer',
        note: noteData.message
      }
    });
  }

  return updatedIncident;
};

// 6. Resolve an incident and its associated alert.
export const resolveIncident = async (incidentId, recoveryAction) => {
  if (!recoveryAction || !recoveryAction.trim()) {
    throw new Error('Recovery action is required to resolve an incident');
  }

  const resolvedIncident = await Incident.findOneAndUpdate(
    {
      _id: incidentId,
      status: { $nin: ['Resolved', 'Closed'] }
    },
    {
      $set: {
        status: 'Resolved',
        recoveryAction: recoveryAction.trim(),
        resolvedAt: new Date()
      }
    },
    { new: true, runValidators: true }
  );

  if (!resolvedIncident) {
    return null;
  }

  // Automatically resolve the linked alert, if one exists.
  if (resolvedIncident.alertId) {
    await Alert.findOneAndUpdate(
      {
        _id: resolvedIncident.alertId,
        status: { $in: ['Open', 'Acknowledged'] }
      },
      {
        $set: {
          status: 'Resolved',
          resolvedAt: new Date()
        }
      },
      { new: true, runValidators: true }
    );
  }

  // Record incident resolution.
  await recordActivity({
    action: 'INCIDENT_RESOLVED',
    entityType: 'Incident',
    entityId: resolvedIncident._id,
    resourceId: resolvedIncident.resourceId,
    description: `Incident "${resolvedIncident.title}" was resolved.`,
    severity: getAuditSeverity(resolvedIncident.severity),
    metadata: {
      resolvedAt: resolvedIncident.resolvedAt,
      recoveryAction: resolvedIncident.recoveryAction
    }
  });

  // Record the recovery action separately.
  await recordActivity({
    action: 'RECOVERY_EXECUTED',
    entityType: 'Incident',
    entityId: resolvedIncident._id,
    resourceId: resolvedIncident.resourceId,
    description: `Recovery action executed for incident "${resolvedIncident.title}".`,
    severity: getAuditSeverity(resolvedIncident.severity),
    metadata: {
      recoveryAction: resolvedIncident.recoveryAction
    }
  });

  return resolvedIncident;
};
