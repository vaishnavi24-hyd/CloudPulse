
import mongoose from 'mongoose';
import * as incidentService from './incident.service.js';

// POST /api/incidents
// Create a new incident.
export const createIncident = async (req, res, next) => {
  try {
    const {
      title,
      description,
      resourceId,
      alertId,
      severity,
      priority,
      assignedTo
    } = req.body;

    // Validate required fields.
    if (!title || !description || !resourceId || !severity) {
      return res.status(400).json({
        success: false,
        message: 'Title, description, resourceId and severity are required'
      });
    }

    if (!mongoose.isValidObjectId(resourceId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resource ID'
      });
    }

    if (alertId && !mongoose.isValidObjectId(alertId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid alert ID'
      });
    }

    const allowedSeverities = [
      'Low',
      'Medium',
      'High',
      'Critical'
    ];

    const allowedPriorities = ['P1', 'P2', 'P3', 'P4'];

    if (!allowedSeverities.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident severity'
      });
    }

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident priority'
      });
    }

    const incident = await incidentService.createIncident({
      title,
      description,
      resourceId,
      alertId,
      severity,
      priority,
      assignedTo
    });

    res.status(201).json({
      success: true,
      message: 'Incident created successfully',
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents
// Retrieve all incidents with optional filters.
export const getAllIncidents = async (req, res, next) => {
  try {
    const { status, severity, priority } = req.query;

    const allowedStatuses = [
      'Open',
      'Investigating',
      'In Progress',
      'Resolved',
      'Closed'
    ];

    const allowedSeverities = [
      'Low',
      'Medium',
      'High',
      'Critical'
    ];

    const allowedPriorities = ['P1', 'P2', 'P3', 'P4'];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident status'
      });
    }

    if (severity && !allowedSeverities.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident severity'
      });
    }

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident priority'
      });
    }

    const incidents = await incidentService.getAllIncidents({
      status,
      severity,
      priority
    });

    res.status(200).json({
      success: true,
      count: incidents.length,
      data: incidents
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/incidents/:id
// Retrieve a specific incident.
export const getIncidentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident ID'
      });
    }

    const incident = await incidentService.getIncidentById(id);

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    res.status(200).json({
      success: true,
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/incidents/:id
// Update status, priority or assignment.
export const updateIncident = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident ID'
      });
    }

    const incident = await incidentService.updateIncident(
      id,
      req.body
    );

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Incident updated successfully',
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

// POST /api/incidents/:id/notes
// Add an investigation note.
export const addIncidentNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { message, addedBy } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident ID'
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Investigation note cannot be empty'
      });
    }

    const incident = await incidentService.addIncidentNote(id, {
      message,
      addedBy
    });

    if (!incident) {
      return res.status(404).json({
        success: false,
        message: 'Incident not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Investigation note added successfully',
      data: incident
    });
  } catch (error) {
    next(error);
  }
};

// PATCH /api/incidents/:id/resolve
// Resolve an incident with a recovery action.
export const resolveIncident = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { recoveryAction } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid incident ID'
      });
    }

    if (!recoveryAction || !recoveryAction.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Recovery action is required'
      });
    }

    const incident = await incidentService.resolveIncident(
      id,
      recoveryAction
    );

    if (!incident) {
      return res.status(409).json({
        success: false,
        message: 'Incident not found or already resolved'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Incident resolved successfully',
      data: incident
    });
  } catch (error) {
    next(error);
  }
};
