
import Resource from '../resources/resource.model.js';
import Metric from './metric.model.js';
import { evaluateResourceAlerts } from '../alerts/alert.service.js';

// Generate simulated infrastructure telemetry.
const generateMetrics = (scenario = 'normal') => {
  if (scenario === 'critical') {
    return {
      cpu: 99,
      memory: 96,
      disk: 98,
      networkIn: 450,
      networkOut: 350,
      availability: 99.2
    };
  }

  if (scenario === 'warning') {
    return {
      cpu: 94,
      memory: 88,
      disk: 80,
      networkIn: 250,
      networkOut: 180,
      availability: 99.7
    };
  }

  return {
    cpu: Number((Math.random() * 80 + 10).toFixed(2)),
    memory: Number((Math.random() * 70 + 20).toFixed(2)),
    disk: Number((Math.random() * 60 + 20).toFixed(2)),
    networkIn: Number((Math.random() * 500 + 10).toFixed(2)),
    networkOut: Number((Math.random() * 400 + 10).toFixed(2)),
    availability: Number((Math.random() * 0.5 + 99.5).toFixed(2))
  };
};

// Evaluate resource health using configured thresholds.
const evaluateHealth = (metrics, thresholds) => {
  const critical =
    metrics.cpu >= thresholds.cpu + 10 ||
    metrics.memory >= thresholds.memory + 10 ||
    metrics.disk >= thresholds.disk + 10;

  if (critical) {
    return 'Critical';
  }

  const warning =
    metrics.cpu >= thresholds.cpu ||
    metrics.memory >= thresholds.memory ||
    metrics.disk >= thresholds.disk;

  return warning ? 'Warning' : 'Healthy';
};

// Collect metrics for all active infrastructure resources.
export const collectMetrics = async (scenario = 'normal') => {
  const resources = await Resource.find({ isActive: true });

  const results = [];

  for (const resource of resources) {
    // Generate simulated readings.
    const metrics = generateMetrics(scenario);

    // Evaluate current resource health.
    const health = evaluateHealth(metrics, resource.thresholds);

    // Store telemetry in MongoDB.
    const savedMetric = await Metric.create({
      resourceId: resource._id,
      ...metrics
    });

    // Generate alerts when configured thresholds are exceeded.
    const alerts = await evaluateResourceAlerts(resource, metrics);

    // Update resource health status.
    await Resource.findByIdAndUpdate(
      resource._id,
      { status: health },
      { new: true, runValidators: true }
    );

    results.push({
      resourceId: resource._id,
      resourceName: resource.name,
      health,
      metrics: savedMetric,
      alerts
    });
  }

  return results;
};

// Retrieve the latest metrics for all active resources.
export const getLatestMetrics = async () => {
  const resources = await Resource.find({ isActive: true });

  const results = await Promise.all(
    resources.map(async (resource) => {
      const latestMetric = await Metric.findOne({
        resourceId: resource._id
      }).sort({ sampledAt: -1 });

      return {
        resourceId: resource._id,
        resourceName: resource.name,
        status: resource.status,
        metrics: latestMetric
      };
    })
  );

  return results;
};

// Retrieve historical metrics for a specific resource.
export const getMetricHistory = async (resourceId, limit = 50) => {
  return Metric.find({ resourceId })
    .sort({ sampledAt: -1 })
    .limit(limit);
};
