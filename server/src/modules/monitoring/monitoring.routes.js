
import express from 'express';

import {
  collectMetrics,
  getLatestMetrics,
  getMetricHistory
} from './monitoring.controller.js';

const router = express.Router();

// Generate and store new metric readings
router.post('/collect', collectMetrics);

// Retrieve latest metrics
router.get('/latest', getLatestMetrics);

// Retrieve historical metrics for a resource
router.get('/history/:resourceId', getMetricHistory);

export default router;
