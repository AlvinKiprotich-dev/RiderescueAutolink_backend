import { Request, Response } from "express";
import { catchAsyncError } from "../../utils/api.catcher";
import { ApiResponse } from "../../utils/api.response";
import * as expertiseService from "./service";

/**
 * Create a new expertise
 */
export const createExpertise = catchAsyncError(async (req: Request, res: Response) => {
  const expertise = await expertiseService.createExpertiseService(req.body);
  ApiResponse.success(res, { expertise }, "Expertise created successfully");
});

/**
 * Get all expertise with pagination and filters
 */
export const getAllExpertise = catchAsyncError(async (req: Request, res: Response) => {
  const data = await expertiseService.getAllExpertiseService(req.query);
  ApiResponse.success(res, data, "Expertise fetched successfully");
});

/**
 * Get expertise by ID
 */
export const getExpertiseById = catchAsyncError(async (req: Request, res: Response) => {
  const expertise = await expertiseService.getExpertiseByIdService(req.params.id);
  ApiResponse.success(res, { expertise }, "Expertise fetched successfully");
});

/**
 * Update expertise
 */
export const updateExpertise = catchAsyncError(async (req: Request, res: Response) => {
  const expertise = await expertiseService.updateExpertiseService(req.params.id, req.body);
  ApiResponse.success(res, { expertise }, "Expertise updated successfully");
});

/**
 * Delete expertise
 */
export const deleteExpertise = catchAsyncError(async (req: Request, res: Response) => {
  const expertise = await expertiseService.deleteExpertiseService(req.params.id);
  ApiResponse.success(res, { expertise }, "Expertise deleted successfully");
});

/**
 * Toggle expertise status
 */
export const toggleExpertiseStatus = catchAsyncError(async (req: Request, res: Response) => {
  const expertise = await expertiseService.toggleExpertiseStatusService(req.params.id);
  ApiResponse.success(res, { expertise }, "Expertise status updated successfully");
});
