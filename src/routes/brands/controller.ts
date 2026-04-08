import { Request, Response } from "express";
import { catchAsyncError } from "../../utils/api.catcher";
import { ApiResponse } from "../../utils/api.response";
import * as brandService from "./service";

/**
 * Create a new brand
 */
export const createBrand = catchAsyncError(async (req: Request, res: Response) => {
  const brand = await brandService.createBrandService(req.body);
  ApiResponse.success(res, { brand }, "Brand created successfully");
});

/**
 * Get all brands with pagination and filters
 */
export const getAllBrands = catchAsyncError(async (req: Request, res: Response) => {
  const data = await brandService.getAllBrandsService(req.query);
  ApiResponse.success(res, data, "Brands fetched successfully");
});

/**
 * Get brand by ID
 */
export const getBrandById = catchAsyncError(async (req: Request, res: Response) => {
  const brand = await brandService.getBrandByIdService(req.params.id);
  ApiResponse.success(res, { brand }, "Brand fetched successfully");
});

/**
 * Update brand
 */
export const updateBrand = catchAsyncError(async (req: Request, res: Response) => {
  const brand = await brandService.updateBrandService(req.params.id, req.body);
  ApiResponse.success(res, { brand }, "Brand updated successfully");
});

/**
 * Delete brand
 */
export const deleteBrand = catchAsyncError(async (req: Request, res: Response) => {
  const brand = await brandService.deleteBrandService(req.params.id);
  ApiResponse.success(res, { brand }, "Brand deleted successfully");
});

/**
 * Toggle brand status
 */
export const toggleBrandStatus = catchAsyncError(async (req: Request, res: Response) => {
  const brand = await brandService.toggleBrandStatusService(req.params.id);
  ApiResponse.success(res, { brand }, "Brand status updated successfully");
}); 