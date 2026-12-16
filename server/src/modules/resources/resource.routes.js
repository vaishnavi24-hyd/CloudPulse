
import express from 'express';

import {
  createResource,
  getAllResources,
  getResourceById,
  updateResource,
  deleteResource
} from './resource.controller.js';

const router = express.Router();

// Create a new resource
router.post('/', createResource);

// Get all resources (supports filters)
router.get('/', getAllResources);

// Get a resource by ID
router.get('/:id', getResourceById);

// Update a resource
router.put('/:id', updateResource);

// Deactivate a resource
router.delete('/:id', deleteResource);

export default router;
