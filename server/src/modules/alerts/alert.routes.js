
import express from 'express';

import {
  getAllAlerts,
  getAlertById,
  acknowledgeAlert
} from './alert.controller.js';

const router = express.Router();

// Retrieve all alerts.
router.get('/', getAllAlerts);

// Retrieve alerts by ID.
router.get('/:id', getAlertById);

// Acknowledge an alert.
router.patch('/:id/acknowledge', acknowledgeAlert);

export default router;
