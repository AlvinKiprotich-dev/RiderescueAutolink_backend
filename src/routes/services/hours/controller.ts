import { Request, Response } from "express";
import { catchAsyncError } from "../../../utils/api.catcher";
import { ApiResponse } from "../../../utils/api.response";
import * as workingHoursService from "./service";

/**
 * Create working hours for a service
 */
export const createWorkingHours = catchAsyncError(async (req: Request, res: Response) => {
  const workingHours = await workingHoursService.createWorkingHoursService(req.body);
  ApiResponse.success(res, { workingHours }, "Working hours created successfully");
});

/**
 * Get working hours by service ID
 */
export const getWorkingHoursByService = catchAsyncError(async (req: Request, res: Response) => {
  const { serviceId } = req.params;
  const workingHours = await workingHoursService.getWorkingHoursByServiceService(serviceId);

  ApiResponse.success(res, { workingHours }, "Working hours fetched successfully");
});

/**
 * Update working hours
 */
export const updateWorkingHours = catchAsyncError(async (req: Request, res: Response) => {
  const { serviceId } = req.params;
  const workingHours = await workingHoursService.updateWorkingHoursService(serviceId, req.body);
  ApiResponse.success(res, { workingHours }, "Working hours updated successfully");
});

/**
 * Delete working hours
 */
export const deleteWorkingHours = catchAsyncError(async (req: Request, res: Response) => {
  const { serviceId } = req.params;
  const workingHours = await workingHoursService.deleteWorkingHoursService(serviceId);
  ApiResponse.success(res, { workingHours }, "Working hours deleted successfully");
});

/**
 * Check if a service is currently open
 */
export const isServiceOpen = catchAsyncError(async (req: Request, res: Response) => {
  const { serviceId } = req.params;
  const isOpen = await workingHoursService.isServiceOpenService(serviceId);
  ApiResponse.success(res, { isOpen }, "Service availability checked successfully");
});
