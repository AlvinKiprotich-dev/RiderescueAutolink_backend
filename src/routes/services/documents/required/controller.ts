import { Request, Response } from "express";
import { catchAsyncError } from "../../../../utils/api.catcher";
import { ApiResponse } from "../../../../utils/api.response";
import * as requiredDocumentService from "./service";

/**
 * Get required documents for a specific service by its ID
 */
export const getRequiredDocumentsForService = catchAsyncError(
  async (req: Request, res: Response) => {
    const { serviceId } = req.params;
    const requiredDocuments = await requiredDocumentService.getRequiredDocumentsForService(
      serviceId
    );
    ApiResponse.success(res, requiredDocuments, "Required documents fetched successfully");
  }
);

/**
 * Get required document configuration by ID
 */
export const getRequiredDocumentById = catchAsyncError(async (req: Request, res: Response) => {
  const { id } = req.params;
  const config = await requiredDocumentService.getRequiredDocumentByIdService(id);
  ApiResponse.success(res, { config }, "Required document configuration fetched successfully");
});

/**
 * Create or update required document configuration
 */
export const createRequiredDocument = catchAsyncError(async (req: Request, res: Response) => {
  const config = await requiredDocumentService.createRequiredDocumentService(req.body);
  ApiResponse.success(res, { config }, "Required document configuration created successfully");
});

/**
 * Update required document configuration
 */
export const updateRequiredDocument = catchAsyncError(async (req: Request, res: Response) => {
  const { id } = req.params;
  const config = await requiredDocumentService.updateRequiredDocumentService(id, req.body);
  ApiResponse.success(res, { config }, "Required document configuration updated successfully");
}); 

/**
 * Get all required document configurations
 */
export const getAllRequiredDocuments = catchAsyncError(async (req: Request, res: Response) => {
  const data = await requiredDocumentService.getAllRequiredDocumentsService(req.query);
  ApiResponse.success(res, data, "Required document configurations fetched successfully");
});

/**
 * Delete required document configuration
 */
export const deleteRequiredDocument = catchAsyncError(async (req: Request, res: Response) => {
  const { id } = req.params;
  const config = await requiredDocumentService.deleteRequiredDocumentService(id);
  ApiResponse.success(res, { config }, "Required document configuration deleted successfully");
});
