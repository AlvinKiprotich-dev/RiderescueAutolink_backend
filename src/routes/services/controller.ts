import { Request, Response } from "express";
import { catchAsyncError } from "../../utils/api.catcher";
import { ApiResponse } from "../../utils/api.response";
import * as serviceService from "./service";
import * as notificationService from "../notifications/service";

export const registerService = catchAsyncError(async (req: Request | any, res: Response) => {
  const serviceData = {
    ...req.body,
    user: req.user._id.toString(),
  };
  const service = await serviceService.createServiceService(serviceData);
  ApiResponse.success(res, { service }, "Service registered successfully");
});

/**
 * @route GET /services/request/near-me
 * @desc Get all services near me
 * @access Public
 */
export const getAllServicesNearMe = catchAsyncError(async (req: Request, res: Response) => {
  const data = await serviceService.getAllServicesNearMeService({
    filter: { isAvailable: true, status: "approved" },
    query: req.query,
    populate: [],
    select: [
      "-user",
      "-__v",
      "-createdAt",
      "-updatedAt",
      "-brandOfExpertise",
      "-areaOfExpertise",
      "-country",
      "-city",
      "-address",
      "-status",
    ],
  });
  ApiResponse.success(res, data, "Services near you fetched successfully");
});

export const getAllServices = catchAsyncError(async (req: Request, res: Response) => {
  const data = await serviceService.getAllServicesService({
    filter: {},
    query: req.query,
    populate: ["user"],
    select: [],
  });
  ApiResponse.success(res, data, "Services fetched successfully");
});

export const getServiceProfile = catchAsyncError(async (req: Request | any, res: Response) => {
  const data = await serviceService.getAllServicesService({
    filter: { user: req.user._id.toString() },
    query: req.query,
    populate: ["user"],
    select: [],
  });
  ApiResponse.success(res, data, "Service profile fetched successfully");
});

export const getServiceById = catchAsyncError(async (req: Request, res: Response) => {
  const service = await serviceService.getServiceByIdService(req.params.id);
  ApiResponse.success(res, { service }, "Service fetched successfully");
});

export const updateServiceProfile = catchAsyncError(async (req: Request | any, res: Response) => {
  const service = await serviceService.updateServiceService(req.params.id, req.body);
  ApiResponse.success(res, { service }, "Service updated successfully");
});

export const updateServiceStatus = catchAsyncError(async (req: Request, res: Response) => {
  const { status } = req.body;

  const service = await serviceService.updateServiceStatusService(req.params.id, status);

  // Send notification based on status change
  if (status === "approved") {
    try {
      await notificationService.sendServiceApprovedNotification(
        service.user._id.toString(),
        service._id.toString(),
        service.name
      );
    } catch (error) {
      console.error("Failed to send approval notification:", error);
    }
  } else if (status === "rejected") {
    try {
      await notificationService.sendServiceRejectedNotification(
        service.user._id.toString(),
        service._id.toString(),
        service.name,
        req.body.reason || "Service requirements not met"
      );
    } catch (error) {
      console.error("Failed to send rejection notification:", error);
    }
  }

  ApiResponse.success(res, { service }, "Service status updated successfully");
});

export const markServiceAsPendingApproval = catchAsyncError(async (req: Request | any, res: Response) => {
  const service = await serviceService.markServiceAsPendingApproval(req.params.id);
  ApiResponse.success(res, { service }, "Service marked as pending approval successfully");
});

export const updateServiceAvailability = catchAsyncError(
  async (req: Request | any, res: Response) => {
    const { isAvailable } = req.body;

    const service = await serviceService.updateServiceAvailabilityService(
      req.params.id,
      req.user._id.toString(),
      isAvailable
    );
    ApiResponse.success(res, { service }, "Service availability updated successfully");
  }
);

export const deleteService = catchAsyncError(async (req: Request, res: Response) => {
  const service = await serviceService.deleteServiceService(req.params.id);
  ApiResponse.success(res, { service }, "Service deleted successfully");
});
