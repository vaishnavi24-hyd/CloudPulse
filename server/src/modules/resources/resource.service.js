
import Resource from './resource.model.js';
import { recordActivity } from '../audit/audit.service.js';

// Create a new resource
export const createResource = async (resourceData) => {
  const resource = await Resource.create(resourceData);

  await recordActivity({
    action: 'RESOURCE_CREATED',
    entityType: 'Resource',
    entityId: resource._id,
    resourceId: resource._id,
    description: `Resource ${resource.name} was created.`,
    metadata: {
      provider: resource.provider,
      resourceType: resource.resourceType,
      environment: resource.environment
    }
  });

  return resource;
};

// Get all active resources
export const getAllResources = async (filters = {}) => {
  const query = { isActive: true };

  if (filters.provider) {
    query.provider = filters.provider;
  }

  if (filters.resourceType) {
    query.resourceType = filters.resourceType;
  }

  if (filters.environment) {
    query.environment = filters.environment;
  }

  if (filters.status) {
    query.status = filters.status;
  }

  return Resource.find(query).sort({ createdAt: -1 });
};

// Get a resource by ID
export const getResourceById = async (resourceId) => {
  return Resource.findOne({
    _id: resourceId,
    isActive: true
  });
};

// Update a resource
export const updateResource = async (resourceId, updateData) => {
  const updatedResource = await Resource.findOneAndUpdate(
    { _id: resourceId, isActive: true },
    updateData,
    {
      new: true,
      runValidators: true
    }
  );

  if (updatedResource) {
    await recordActivity({
      action: 'RESOURCE_UPDATED',
      entityType: 'Resource',
      entityId: updatedResource._id,
      resourceId: updatedResource._id,
      description: `Resource ${updatedResource.name} was updated.`,
      metadata: {
        provider: updatedResource.provider,
        resourceType: updatedResource.resourceType,
        environment: updatedResource.environment
      }
    });
  }

  return updatedResource;
};

// Soft delete a resource
export const deleteResource = async (resourceId) => {
  const deletedResource = await Resource.findOneAndUpdate(
    { _id: resourceId, isActive: true },
    { isActive: false },
    { new: true }
  );

  if (deletedResource) {
    await recordActivity({
      action: 'RESOURCE_DELETED',
      entityType: 'Resource',
      entityId: deletedResource._id,
      resourceId: deletedResource._id,
      description: `Resource ${deletedResource.name} was deactivated.`
    });
  }

  return deletedResource;
};
