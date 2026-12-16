
import mongoose from 'mongoose';
import * as dependencyService from './dependency.service.js';

// POST /api/dependencies
export const createDependency = async (req, res, next) => {
  try {
    const {
      sourceResourceId,
      targetResourceId,
      dependencyType,
      description
    } = req.body;

    if (!sourceResourceId || !targetResourceId || !dependencyType) {
      return res.status(400).json({
        success: false,
        message: 'Source resource, target resource and dependency type are required'
      });
    }

    if (
      !mongoose.isValidObjectId(sourceResourceId) ||
      !mongoose.isValidObjectId(targetResourceId)
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid source or target resource ID'
      });
    }

    const allowedTypes = [
      'Application',
      'Database',
      'Network',
      'Storage',
      'Service'
    ];

    if (!allowedTypes.includes(dependencyType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid dependency type'
      });
    }

    const dependency = await dependencyService.createDependency({
      sourceResourceId,
      targetResourceId,
      dependencyType,
      description
    });

    res.status(201).json({
      success: true,
      message: 'Dependency created successfully',
      data: dependency
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dependencies
export const getAllDependencies = async (req, res, next) => {
  try {
    const dependencies = await dependencyService.getAllDependencies();

    res.status(200).json({
      success: true,
      count: dependencies.length,
      data: dependencies
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dependencies/resource/:resourceId
export const getDependenciesByResource = async (req, res, next) => {
  try {
    const { resourceId } = req.params;

    if (!mongoose.isValidObjectId(resourceId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid resource ID'
      });
    }

    const dependencies =
      await dependencyService.getDependenciesByResource(resourceId);

    res.status(200).json({
      success: true,
      count: dependencies.length,
      data: dependencies
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /api/dependencies/:id
export const deleteDependency = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid dependency ID'
      });
    }

    const dependency = await dependencyService.deleteDependency(id);

    if (!dependency) {
      return res.status(404).json({
        success: false,
        message: 'Dependency not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Dependency deleted successfully',
      data: dependency
    });
  } catch (error) {
    next(error);
  }
};

// GET /api/dependencies/impact/:resourceId
export const getImpactAnalysis = async (req, res, next) => {
  try {
    const { resourceId } = req.params;

    const impact = await dependencyService.getImpactAnalysis(resourceId);

    res.status(200).json({
      success: true,
      message: 'Dependency impact analysis completed',
      data: impact
    });
  } catch (error) {
    next(error);
  }
};
