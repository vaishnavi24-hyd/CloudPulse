
import {
  getAuditLogs as fetchAuditLogs,
  getAuditSummary as fetchAuditSummary
} from './audit.service.js';

export const getAuditLogs = async (req, res, next) => {
  try {
    const { action, entityType, severity, from, to, limit } = req.query;

    const validEntityTypes = [
      'Resource',
      'Alert',
      'Incident',
      'Dependency'
    ];

    const validSeverities = ['Info', 'Warning', 'Critical'];

    if (entityType && !validEntityTypes.includes(entityType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid entity type.'
      });
    }

    if (severity && !validSeverities.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid severity.'
      });
    }

    if (from && Number.isNaN(Date.parse(from))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid from date.'
      });
    }

    if (to && Number.isNaN(Date.parse(to))) {
      return res.status(400).json({
        success: false,
        message: 'Invalid to date.'
      });
    }

    const logs = await fetchAuditLogs({
      action,
      entityType,
      severity,
      from,
      to,
      limit
    });

    res.status(200).json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    next(error);
  }
};

export const getAuditSummary = async (req, res, next) => {
  try {
    const summary = await fetchAuditSummary();

    res.status(200).json({
      success: true,
      data: summary
    });
  } catch (error) {
    next(error);
  }
};
