
import express from 'express';
import cors from 'cors';

import resourceRoutes from './modules/resources/resource.routes.js';
import monitoringRoutes from './modules/monitoring/monitoring.routes.js';
import alertRoutes from './modules/alerts/alert.routes.js';
import incidentRoutes from './modules/incidents/incident.routes.js';
import dependencyRoutes from './modules/dependencies/dependency.routes.js';
import auditRoutes from './modules/audit/audit.routes.js';

import {
  notFound,
  errorHandler
} from './middleware/error.middleware.js';

const app = express();

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));

app.use(express.json({ limit: '10mb' }));

// API Routes
app.use('/api/resources', resourceRoutes);
app.use('/api/monitoring', monitoringRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/dependencies', dependencyRoutes);
app.use('/api/audit', auditRoutes);

// Health check API
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'CloudPulse backend is running!',
    service: 'CloudPulse API',
    timestamp: new Date().toISOString()
  });
});

// Handle unknown routes
app.use(notFound);

// Centralized error handler (must be last)
app.use(errorHandler);

export default app;
