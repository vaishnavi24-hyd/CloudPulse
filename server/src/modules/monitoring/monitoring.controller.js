
import mongoose from 'mongoose';
import * as monitoringService from './monitoring.service.js';

// POST /api/monitoring/collect
export const collectMetrics = async (req, res, next) => {
  try {
    const scenario = req.query.scenario || 'normal';

    const allowedScenarios = [
      'normal',
      'warning',
      'critical'
    ];

    if (!allowedScenarios.includes(scenario)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid scenario. Use normal, warning or critical.'
      });
    }

    const results = await monitoringService.collectMetrics(scenario);

    res.status(201).json({
      success: true,
      message: 'Monitoring metrics collected successfully',
      scenario,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/monitoring/latest
export const getLatestMetrics = async (req, res, next) => {
  try {
    const results = await monitoringService.getLatestMetrics();

    res.status(200).json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/monitoring/history/:resourceId
export const getMetricHistory = async (req, res, next) => {
  try {
    const { resourceId } = req.params;

    if (!mongoose.isValidObjectId(resourceId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resource ID'
      });
    }

    const limit = Math.min(
      Math.max(Number.parseInt(req.query.limit, 10) || 50, 1),
      200
    );

    const history = await monitoringService.getMetricHistory(
      resourceId,
      limit
    );

    res.status(200).json({
      success: true,
      count: history.length,
      data: history
    });
  } catch (error) {
    next(error);
  }
};
