
import mongoose from 'mongoose';

import Dependency from './dependency.model.js';
import Resource from '../resources/resource.model.js';
import { recordActivity } from '../audit/audit.service.js';

// Validate that both resources exist and are active.
const validateResources = async (sourceId, targetId) => {
  const [source, target] = await Promise.all([
    Resource.findOne({ _id: sourceId, isActive: true }),
    Resource.findOne({ _id: targetId, isActive: true })
  ]);

  if (!source) {
    const error = new Error('Source resource not found or inactive');
    error.statusCode = 404;
    throw error;
  }

  if (!target) {
    const error = new Error('Target resource not found or inactive');
    error.statusCode = 404;
    throw error;
  }

  if (sourceId.toString() === targetId.toString()) {
    const error = new Error('A resource cannot depend on itself');
    error.statusCode = 400;
    throw error;
  }

  return { source, target };
};

// Check whether adding source -> target would create a cycle.
const wouldCreateCycle = async (sourceId, targetId) => {
  const visited = new Set();
  const queue = [targetId.toString()];

  while (queue.length > 0) {
    const currentId = queue.shift();

    if (currentId === sourceId.toString()) {
      return true;
    }

    if (visited.has(currentId)) continue;
    visited.add(currentId);

    const outgoingDependencies = await Dependency.find({
      sourceResourceId: currentId
    }).select('targetResourceId');

    for (const dependency of outgoingDependencies) {
      const nextId = dependency.targetResourceId.toString();

      if (!visited.has(nextId)) {
        queue.push(nextId);
      }
    }
  }

  return false;
};

// Create a dependency relationship.
export const createDependency = async (dependencyData) => {
  const { sourceResourceId, targetResourceId } = dependencyData;

  const { source, target } = await validateResources(
    sourceResourceId,
    targetResourceId
  );

  const createsCycle = await wouldCreateCycle(
    sourceResourceId,
    targetResourceId
  );

  if (createsCycle) {
    const error = new Error(
      'This dependency would create a circular relationship'
    );
    error.statusCode = 400;
    throw error;
  }

  const dependency = await Dependency.create(dependencyData);

  await recordActivity({
    action: 'DEPENDENCY_CREATED',
    entityType: 'Dependency',
    entityId: dependency._id,
    resourceId: target._id,
    description: `${source.name} now depends on ${target.name}.`,
    metadata: {
      sourceResourceId: source._id,
      sourceResourceName: source.name,
      targetResourceId: target._id,
      targetResourceName: target.name,
      dependencyType: dependency.dependencyType
    }
  });

  return dependency;
};

// Retrieve all dependencies.
export const getAllDependencies = async () => {
  return Dependency.find()
    .populate('sourceResourceId', 'name provider environment status')
    .populate('targetResourceId', 'name provider environment status')
    .sort({ createdAt: -1 });
};

// Retrieve dependencies connected to a resource.
export const getDependenciesByResource = async (resourceId) => {
  return Dependency.find({
    $or: [
      { sourceResourceId: resourceId },
      { targetResourceId: resourceId }
    ]
  })
    .populate('sourceResourceId', 'name provider environment status')
    .populate('targetResourceId', 'name provider environment status');
};

// Delete a dependency relationship.
export const deleteDependency = async (dependencyId) => {
  const dependency = await Dependency.findByIdAndDelete(dependencyId);

  if (dependency) {
    const [source, target] = await Promise.all([
      Resource.findById(dependency.sourceResourceId),
      Resource.findById(dependency.targetResourceId)
    ]);

    await recordActivity({
      action: 'DEPENDENCY_DELETED',
      entityType: 'Dependency',
      entityId: dependency._id,
      resourceId: target?._id || null,
      description: `Dependency between ${source?.name || 'Unknown resource'} and ${target?.name || 'Unknown resource'} was deleted.`,
      metadata: {
        sourceResourceId: dependency.sourceResourceId,
        sourceResourceName: source?.name || 'Unknown resource',
        targetResourceId: dependency.targetResourceId,
        targetResourceName: target?.name || 'Unknown resource',
        dependencyType: dependency.dependencyType
      }
    });
  }

  return dependency;
};

// Find all resources that depend directly or indirectly
// on the resource that has failed.
export const getImpactAnalysis = async (resourceId) => {
  if (!mongoose.isValidObjectId(resourceId)) {
    const error = new Error('Invalid resource ID');
    error.statusCode = 400;
    throw error;
  }

  const failedResource = await Resource.findById(resourceId);

  if (!failedResource) {
    const error = new Error('Resource not found');
    error.statusCode = 404;
    throw error;
  }

  const visited = new Set([resourceId.toString()]);
  const queue = [resourceId.toString()];
  const affectedIds = [];

  while (queue.length > 0) {
    const currentId = queue.shift();

    // Find resources that depend on the current resource.
    const dependents = await Dependency.find({
      targetResourceId: currentId
    }).select('sourceResourceId');

    for (const dependency of dependents) {
      const dependentId = dependency.sourceResourceId.toString();

      if (!visited.has(dependentId)) {
        visited.add(dependentId);
        affectedIds.push(dependentId);
        queue.push(dependentId);
      }
    }
  }

  const affectedResources = await Resource.find({
    _id: { $in: affectedIds },
    isActive: true
  }).select('name provider resourceType environment status region');

  return {
    failedResource,
    totalAffected: affectedResources.length,
    affectedResources
  };
};
