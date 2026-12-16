
import Audit from './audit.model.js';

export const logActivity = async (activityData) => {
  return Audit.create(activityData);
};

export const getAuditLogs = async (filters = {}) => {
  const query = {};

  if (filters.action) query.action = filters.action;
  if (filters.entityType) query.entityType = filters.entityType;
  if (filters.severity) query.severity = filters.severity;
  if (filters.resourceId) query.resourceId = filters.resourceId;

  const limit = Math.min(Math.max(Number(filters.limit) || 50, 1), 200);

  return Audit.find(query)
    .populate('resourceId', 'name provider resourceType')
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();
};

export const getAuditSummary = async () => {
  const summary = await Audit.aggregate([
    {
      $group: {
        _id: '$action',
        count: { $sum: 1 }
      }
    },
    {
      $sort: { count: -1 }
    }
  ]);

  const totalActivities = await Audit.countDocuments();

  return {
    totalActivities,
    activityBreakdown: summary
  };
};

export const recordActivity = async (event) => {
  try {
    await logActivity(event);
  } catch (error) {
    console.error('Audit logging failed:', error.message);
  }
};

