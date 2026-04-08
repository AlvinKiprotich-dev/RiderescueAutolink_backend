import { Request, Response } from "express";
import { catchAsyncError } from "../../../utils/api.catcher";
import { ApiResponse } from "../../../utils/api.response";
import * as documentService from "./service";
import { DocumentType } from "./type";
import { getServiceByIdService } from "../service";
import { getRequiredDocumentsForServiceType } from "./required/service";

/**
 * Create a service document
 */
export const createServiceDocument = catchAsyncError(async (req: Request, res: Response) => {
  const document = await documentService.createServiceDocumentService(req.body);
  ApiResponse.success(res, { document }, "Document created successfully");
});

/**
 * Get all documents for a service
 */
export const getServiceDocuments = catchAsyncError(async (req: Request, res: Response) => {
  const { serviceId } = req.params;

  const service = await getServiceByIdService(serviceId);

  const requiredDocuments = await getRequiredDocumentsForServiceType(service.type);

  const data = await documentService.getAllServiceDocumentsService(
    { service: serviceId },
    req.query
  );

  ApiResponse.success(res, { ...data, requiredDocuments, service }, "Documents fetched successfully");
});

/**
 * Get document by ID
 */
export const getServiceDocumentById = catchAsyncError(async (req: Request, res: Response) => {
  const { id } = req.params;
  const document = await documentService.getServiceDocumentByIdService(id);
  ApiResponse.success(res, { document }, "Document fetched successfully");
});

/**
 * Update service document
 */
export const updateServiceDocument = catchAsyncError(async (req: Request, res: Response) => {
  const { id } = req.params;
  const document = await documentService.updateServiceDocumentService(id, req.body);
  ApiResponse.success(res, { document }, "Document updated successfully");
});

/**
 * Verify service document
 */
export const verifyServiceDocument = catchAsyncError(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { verified } = req.body;
  
  const document = await documentService.updateServiceDocumentService(id, { verified });
  ApiResponse.success(res, { document }, `Document ${verified ? 'verified' : 'unverified'} successfully`);
});

/**
 * Delete service document
 */
export const deleteServiceDocument = catchAsyncError(async (req: Request, res: Response) => {
  const { id } = req.params;
  const document = await documentService.deleteServiceDocumentService(id);
  ApiResponse.success(res, { document }, "Document deleted successfully");
});

/**
 * Get all documents with pagination and filters
 */
export const getAllServiceDocuments = catchAsyncError(async (req: Request, res: Response) => {
  const data = await documentService.getAllServiceDocumentsService({}, req.query, [
    "service",
    "document",
  ]);
  ApiResponse.success(res, data, "Documents fetched successfully");
});
