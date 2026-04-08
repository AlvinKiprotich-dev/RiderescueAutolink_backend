import Service from "./model";
import { IService, ServiceStatus, ServiceType } from "./type";
import { ApiError } from "../../utils/api.errors";
import { ApiFeatures } from "../../utils/api.features";
import { addUserRoleService } from "../users/service";
import { UserRoles } from "../users/type";
import Review from "./reviews/model";

/**
 * Create a new service
 */
export const createServiceService = async (serviceData: Partial<IService>): Promise<IService> => {
  const existingService = await Service.findOne({
    user: serviceData.user,
    type: serviceData.type,
  });

  if (existingService) {
    throw new ApiError(400, "User already has a service of this type");
  }

  // Set initial status to onboarding
  const serviceWithStatus = {
    ...serviceData,
    status: ServiceStatus.ONBOARDING,
  };

  const service = await Service.create(serviceWithStatus);

  if (!service) {
    throw new ApiError(400, "Failed to create service");
  }

  // Add appropriate role based on service type
  let userRole: UserRoles;
  switch (serviceData.type) {
    case ServiceType.MECHANIC:
      userRole = UserRoles.MECHANIC;
      break;
    case ServiceType.GARAGE:
      userRole = UserRoles.GARAGE_OWNER;
      break;
    case ServiceType.TOWING:
      userRole = UserRoles.TOWING_COMPANY;
      break;
    default:
      userRole = UserRoles.USER;
  }

  await addUserRoleService(serviceData.user, userRole);

  return service;
};

/**
 * Get all services with pagination and filters
 */
export const getAllServicesService = async (options: {
  filter: any;
  query: any;
  populate: any[];
  select: string[];
}): Promise<any> => {
  const apiFeatures = new ApiFeatures(
    Service.find(options.filter).select(options.select).populate(options.populate),
    options.query
  )
    .search()
    .filteration()
    .fields()
    .sort()
    .pagination();

  const services = await apiFeatures.getPaginatedData<IService>("services");
  return services;
};

export const getAllServicesNearMeService = async (options: {
  filter: any;
  query: any;
  populate: any[];
  select: string[];
}): Promise<any> => {
  const apiFeatures = new ApiFeatures(
    Service.find(options.filter).select(options.select).populate(options.populate),
    options.query
  )
    .sort()
    .filteration()
    .fields()
    .geospatial()
    .search()
    .pagination();

  const services = await apiFeatures.getPaginatedData<IService>("services");
  return services;
};

/**
 * Get service by ID
 */
export const getServiceByIdService = async (id: string): Promise<IService> => {
  const service = await Service.findById(id).populate("user");
  if (!service) {
    throw new ApiError(404, "Service not found");
  }
  return service;
};

/**
 * Update service
 */
export const updateServiceService = async (
  id: string,
  updateData: Partial<IService>
): Promise<IService> => {
  const service = await Service.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  }).populate("user");

  if (!service) {
    throw new ApiError(404, "Service not found");
  }

  return service;
};

/**
 * Delete service
 */
export const deleteServiceService = async (id: string): Promise<IService> => {
  const service = await Service.findByIdAndDelete(id);
  if (!service) {
    throw new ApiError(404, "Service not found");
  }
  return service;
};

/**
 * Update service status
 */
export const updateServiceStatusService = async (
  id: string,
  status: ServiceStatus
): Promise<IService> => {
  const service = await Service.findByIdAndUpdate(
    id,
    { status },
    { new: true, runValidators: true }
  ).populate("user");

  if (!service) {
    throw new ApiError(404, "Service not found");
  }

  return service;
};

/**
 * Mark service as pending approval
 */
export const markServiceAsPendingApproval = async (id: string): Promise<IService> => {
  return await updateServiceStatusService(id, ServiceStatus.PENDING);
};

/**
 * Get service by user ID
 */
export const getServiceByUserIdService = async (userId: string): Promise<IService | null> => {
  const service = await Service.findOne({ user: userId }).populate("user");
  return service;
};

/**
 * Update service availability
 */
export const updateServiceAvailabilityService = async (
  id: string,
  userId: string | any,
  isAvailable: boolean
): Promise<IService> => {
  const service = await Service.findOneAndUpdate(
    { _id: id, user: userId },
    { isAvailable },
    { new: true, runValidators: true }
  ).populate("user");

  if (!service) {
    throw new ApiError(404, "Service not found");
  }

  return service;
};

/**
 * Update service rating and review count
 */
export const updateServiceRatingService = async (
  serviceId: string,
  action: "increment" | "decrement" | "recalculate"
): Promise<void> => {
  let newRating = 0;
  let newReviewCount = 0;
  const mongoose = require("mongoose");

  if (action === "recalculate") {
    // Calculate new rating from all active reviews
    const reviewStats = await Review.aggregate([
      { $match: { service: new mongoose.Types.ObjectId(serviceId), isActive: true } },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageRating: { $avg: "$rating" },
        },
      },
    ]);

    if (reviewStats.length > 0) {
      newRating = Math.round(reviewStats[0].averageRating * 10) / 10; // Round to 1 decimal
      newReviewCount = reviewStats[0].totalReviews;
    }
  } else {
    // Get current service data
    const service = await Service.findById(serviceId);
    if (!service) {
      throw new ApiError(404, "Service not found");
    }

    newReviewCount = action === "increment" ? service.reviewCount + 1 : service.reviewCount - 1;

    // Always recalculate the average
    const reviewStats = await Review.aggregate([
      { $match: { service: new mongoose.Types.ObjectId(serviceId), isActive: true } },
      {
        $group: {
          _id: null,
          totalReviews: { $sum: 1 },
          averageRating: { $avg: "$rating" },
        },
      },
    ]);

    if (reviewStats.length > 0) {
      newRating = Math.round(reviewStats[0].averageRating * 10) / 10;
    }
  }

  // Update service with new rating and review count
  await Service.findByIdAndUpdate(serviceId, {
    rating: newRating,
    reviewCount: newReviewCount,
  });
};
