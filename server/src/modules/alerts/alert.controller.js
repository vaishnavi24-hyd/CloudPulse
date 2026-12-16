
import mongoose from 'mongoose';
import * as alertService from './alert.service.js';

// GET /api/alerts
// Retrieve all alerts with optional filters.
export const getAllAlerts = async (req, res, next) => {
  try {
    const { status, severity } = req.query;

    const allowedStatuses = ['Open', 'Acknowledged', 'Resolved'];
    const allowedSeverities = ['Warning', 'Critical'];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid alert status'
      });
    }

    if (severity && !allowedSeverities.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid alert severity'
      });
    }

    const alerts = await alertService.getAllAlerts({
      status,
      severity
    });

    res.status(200).json({
      success: true,
      count: alerts.length,
      data: alerts
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/alerts/:id
// Retrieve one alert by ID.
export const getAlertById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid alert ID'
      });
    }

    const alert = await alertService.getAlertById(id);

    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    res.status(200).json({
      success: true,
      data: alert
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/alerts/:id/acknowledge
// Acknowledge an open alert.
export const acknowledgeAlert = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid alert ID'
      });
    }

    const alert = await alertService.acknowledgeAlert(id);

    if (!alert) {
      return res.status(409).json({
        success: false,
        message: 'Alert not found or is no longer open'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Alert acknowledged successfully',
      data: alert
    });
  } catch (error) {
    next(error);
  }
};
