import { Request, Response } from "express";
import { catchAsyncError } from "../../../utils/api.catcher";
import { ApiResponse } from "../../../utils/api.response";
import * as representativeService from "./service";

/**
 * Create new representative
 */
export const createRepresentative = catchAsyncError(
  async (req: Request | any, res: Response) => {
    const representativeData = {
      ...req.body,
      userId: req.user._id,
    };

    const representative = await representativeService.createRepresentativeService(representativeData);
    ApiResponse.success(res, { representative }, "Representative created successfully");
  }
);

/**
 * Get all representatives
 */
export const getAllRepresentatives = catchAsyncError(
  async (req: Request, res: Response) => {
    const representatives = await representativeService.getAllRepresentativesService(req.query);
    ApiResponse.success(res, { representatives }, "Representatives fetched successfully");
  }
);

/**
 * Get representatives by garage
 */
export const getRepresentativesByGarage = catchAsyncError(
  async (req: Request, res: Response) => {
    const representatives = await representativeService.getRepresentativesByGarageIdService(
      req.params.garageId
    );
    ApiResponse.success(res, { representatives }, "Garage representatives fetched successfully");
  }
);

/**
 * Get representatives by user
 */
export const getRepresentativesByUser = catchAsyncError(
  async (req: Request | any, res: Response) => {
    const representatives = await representativeService.getRepresentativesByUserIdService(
      req.user._id
    );
    ApiResponse.success(res, { representatives }, "User representatives fetched successfully");
  }
);

/**
 * Update representative
 */
export const updateRepresentative = catchAsyncError(
  async (req: Request, res: Response) => {
    const representative = await representativeService.updateRepresentativeService(
      req.params.id,
      req.body
    );
    ApiResponse.success(res, { representative }, "Representative updated successfully");
  }
);

/**
 * Update representative status
 */
export const updateRepresentativeStatus = catchAsyncError(
  async (req: Request, res: Response) => {
    const representative = await representativeService.updateRepresentativeStatusService(
      req.params.id,
      req.body.status
    );
    ApiResponse.success(res, { representative }, "Status updated successfully");
  }
);

/**
 * Delete representative
 */
export const deleteRepresentative = catchAsyncError(
  async (req: Request, res: Response) => {
    const representative = await representativeService.deleteRepresentativeService(req.params.id);
    ApiResponse.success(res, { representative }, "Representative deleted successfully");
  }
); 