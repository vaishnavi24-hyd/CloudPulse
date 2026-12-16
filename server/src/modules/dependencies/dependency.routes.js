
import express from 'express';

import {
  createDependency,
  getAllDependencies,
  getDependenciesByResource,
  deleteDependency,
  getImpactAnalysis
} from './dependency.controller.js';

const router = express.Router();

router.post('/', createDependency);
router.get('/', getAllDependencies);

// Keep these specific routes before /:id routes.
router.get('/resource/:resourceId', getDependenciesByResource);
router.get('/impact/:resourceId', getImpactAnalysis);

router.delete('/:id', deleteDependency);

export default router;
