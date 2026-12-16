
import express from 'express';

import {
  createIncident,
  getAllIncidents,
  getIncidentById,
  updateIncident,
  addIncidentNote,
  resolveIncident
} from './incident.controller.js';

const router = express.Router();

// Create a new incident.
router.post('/', createIncident);

// Retrieve all incidents.
router.get('/', getAllIncidents);

// Retrieve a specific incident.
router.get('/:id', getIncidentById);

// Update incident status, priority or assignment.
router.patch('/:id', updateIncident);

// Add an investigation note.
router.post('/:id/notes', addIncidentNote);

// Resolve an incident.
router.patch('/:id/resolve', resolveIncident);

export default router;
