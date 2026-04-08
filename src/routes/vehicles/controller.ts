import { Request, Response } from "express";
import { catchAsyncError } from "../../utils/api.catcher";
import { ApiResponse } from "../../utils/api.response";
import * as vehicleService from "./service";

/**
 * Create new vehicle
 */
export const createVehicle = catchAsyncError(
  async (req: Request | any, res: Response) => {
    const vehicleData = {
      ...req.body,
      owner: req.user._id,
    };

    // Ensure status is not explicitly set to null
    if (vehicleData.status === null || vehicleData.status === undefined) {
      delete vehicleData.status; // Let the model default handle it
    }

    const vehicle = await vehicleService.createVehicleService(vehicleData);
    ApiResponse.success(res, { vehicle }, "Vehicle created successfully");
  }
);

/**
 * Get all vehicles
 */
export const getAllVehicles = catchAsyncError(
  async (req: Request | any, res: Response) => {
    const data = await vehicleService.getAllVehiclesService({
      filter: {},
      query: req.query,
      populate: ["owner"],
      select: ["-__v"],
    });
    ApiResponse.success(res, data, "Vehicles fetched successfully");
  }
);

/**
 * Get vehicle by ID
 */
export const getVehicleById = catchAsyncError(
  async (req: Request | any, res: Response) => {
    // Verify if the user owns the vehicle
    await vehicleService.verifyVehicleOwnership(req.params.id, req?.user?._id);

    const vehicle = await vehicleService.getVehicleByIdService({
      id: req.params.id,
      select: ["-owner", "-createdAt", "-updatedAt", "-__v"],
    });
    ApiResponse.success(res, { vehicle }, "Vehicle fetched successfully");
  }
);

/**
 * Get vehicles by user
 */
export const getVehiclesByUser = catchAsyncError(
  async (req: Request | any, res: Response) => {
    const data = await vehicleService.getAllVehiclesService({
      filter: { owner: req?.user?._id },
      query: req.query,
      select: ["-owner", "-createdAt", "-updatedAt", "-__v"],
    });
    ApiResponse.success(res, data, "User vehicles fetched successfully");
  }
);

/**
 * Update vehicle
 */
export const updateVehicle = catchAsyncError(
  async (req: Request | any, res: Response) => {
    // Verify if the user owns the vehicle
    await vehicleService.verifyVehicleOwnership(req.params.id, req?.user?._id);

    const vehicle = await vehicleService.updateVehicleService(
      req.params.id,
      req.body
    );
    ApiResponse.success(res, { vehicle }, "Vehicle updated successfully");
  }
);

/**
 * Update vehicle status
 */
export const updateVehicleStatus = catchAsyncError(
  async (req: Request | any, res: Response) => {
    // Verify if the user owns the vehicle
    await vehicleService.verifyVehicleOwnership(req.params.id, req?.user?._id);

    const vehicle = await vehicleService.updateVehicleStatusService(
      req.params.id,
      req.body.status
    );
    ApiResponse.success(res, { vehicle }, "Status updated successfully");
  }
);

/**
 * Update vehicle documents
 */
export const updateVehicleDocuments = catchAsyncError(
  async (req: Request | any, res: Response) => {
    // Verify if the user owns the vehicle
    await vehicleService.verifyVehicleOwnership(req.params.id, req?.user?._id);

    const vehicle = await vehicleService.updateVehicleDocumentsService(
      req.params.id,
      req.body
    );
    ApiResponse.success(res, { vehicle }, "Documents updated successfully");
  }
);

/**
 * Update vehicle insurance
 */
export const updateVehicleInsurance = catchAsyncError(
  async (req: Request | any, res: Response) => {
    // Verify if the user owns the vehicle
    await vehicleService.verifyVehicleOwnership(req.params.id, req?.user?._id);

    const vehicle = await vehicleService.updateVehicleInsuranceService(
      req.params.id,
      req.body
    );
    ApiResponse.success(res, { vehicle }, "Insurance updated successfully");
  }
);

/**
 * Delete vehicle
 */
export const deleteVehicle = catchAsyncError(
  async (req: Request | any, res: Response) => {
    // Verify if the user owns the vehicle
    await vehicleService.verifyVehicleOwnership(req.params.id, req?.user?._id);

    const vehicle = await vehicleService.deleteVehicleService(req.params.id);
    ApiResponse.success(res, { vehicle }, "Vehicle deleted successfully");
  }
);
