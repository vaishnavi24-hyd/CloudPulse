
import { createHash } from 'node:crypto';

import Alert from './alert.model.js';
import { recordActivity } from '../audit/audit.service.js';

// Check CPU, memory and disk against configured thresholds.
export const evaluateResourceAlerts = async (resource, metrics) => {
  const metricNames = ['cpu', 'memory', 'disk'];
  const generatedAlerts = [];

  for (const metricName of metricNames) {
    const currentValue = metrics[metricName];
    const thresholdValue = resource.thresholds[metricName];

    // No alert if the threshold has not been exceeded.
    if (currentValue < thresholdValue) {
      continue;
    }

    // Critical if usage is at least 10 percentage points
    // above the configured threshold.
    const severity =
      currentValue >= thresholdValue + 10
        ? 'Critical'
        : 'Warning';

    // Generate a stable identifier for this issue.
    const fingerprint = createHash('sha256')
      .update(`${resource._id}:${metricName}:threshold-exceeded`)
      .digest('hex');

    const message =
      `${metricName.toUpperCase()} usage is ${currentValue}%, ` +
      `exceeding the configured threshold of ${thresholdValue}%.`;

    try {
      // Avoid creating another active alert for the same issue.
      const existingAlert = await Alert.findOne({
        fingerprint,
        status: { $in: ['Open', 'Acknowledged'] }
      });

      if (existingAlert) {
        continue;
      }

      const alert = await Alert.create({
        resourceId: resource._id,
        resourceName: resource.name,
        metricName,
        currentValue,
        thresholdValue,
        severity,
        message,
        fingerprint
      });

      generatedAlerts.push(alert);

      // Record alert generation in the audit trail.
      await recordActivity({
        action: 'ALERT_GENERATED',
        entityType: 'Alert',
        entityId: alert._id,
        resourceId: resource._id,
        description: `${severity} alert generated for ${resource.name}: ${message}`,
        severity,
        metadata: {
          metricName,
          currentValue,
          thresholdValue,
          resourceName: resource.name
        }
      });

    } catch (error) {
      // A concurrent request may have created the same alert.
      if (error.code === 11000) {
        continue;
      }

      throw error;
    }
  }

  return generatedAlerts;
};

// Retrieve alerts, optionally filtered by status or severity.
export const getAllAlerts = async (filters = {}) => {
  const query = {};

  if (filters.status) {
    query.status = filters.status;
  }

  if (filters.severity) {
    query.severity = filters.severity;
  }

  return Alert.find(query).sort({ createdAt: -1 });
};

// Retrieve one alert by ID.
export const getAlertById = async (alertId) => {
  return Alert.findById(alertId);
};

// Acknowledge an open alert.
export const acknowledgeAlert = async (alertId) => {
  const acknowledgedAlert = await Alert.findOneAndUpdate(
    { _id: alertId, status: 'Open' },
    {
      status: 'Acknowledged',
      acknowledgedAt: new Date()
    },
    { new: true, runValidators: true }
  );

  if (acknowledgedAlert) {
    await recordActivity({
      action: 'ALERT_ACKNOWLEDGED',
      entityType: 'Alert',
      entityId: acknowledgedAlert._id,
      resourceId: acknowledgedAlert.resourceId,
      description: `Alert for ${acknowledgedAlert.resourceName} was acknowledged.`,
      severity: acknowledgedAlert.severity,
      metadata: {
        metricName: acknowledgedAlert.metricName,
        currentValue: acknowledgedAlert.currentValue
      }
    });
  }

  return acknowledgedAlert;
};
