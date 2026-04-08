import { Request, Response } from "express";
import { catchAsyncError } from "../../utils/api.catcher";
import { ApiResponse } from "../../utils/api.response";
import * as uploadService from "./service";
import { getUnsignedUploadUrl, getCloudinaryCloudName } from "../../utils/cloudinary";
import { UploadRequest } from "./type";
import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} from "../../config/env.config";

/**
 * Test Cloudinary configuration
 */
export const testCloudinaryConfig = catchAsyncError(async (req: Request, res: Response) => {
  const config = {
    cloudName: CLOUDINARY_CLOUD_NAME,
    apiKey: CLOUDINARY_API_KEY ? "***" : "missing",
    apiSecret: CLOUDINARY_API_SECRET ? "***" : "missing",
    isConfigured: !!(CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET),
  };

  ApiResponse.success(res, config, "Cloudinary configuration status");
});

/**
 * Get Cloudinary upload info for unsigned uploads
 */
export const getCloudinaryUploadInfo = catchAsyncError(async (req: Request, res: Response) => {
  const uploadInfo = {
    uploadUrl: getUnsignedUploadUrl(),
    cloudName: getCloudinaryCloudName(),
  };

  ApiResponse.success(res, uploadInfo, "Cloudinary upload info retrieved successfully");
});

/**
 * Upload file to Cloudinary and save to database
 */
export const uploadFileToCloudinary = catchAsyncError(
  async (req: UploadRequest | any, res: Response) => {
    if (!req.file) {
      return ApiResponse.error(res, "No file uploaded", 400);
    }

    const { folder, resource_type, transformation, public_id } = req.body;
    const options = {
      folder,
      resource_type,
      transformation: transformation ? JSON.parse(transformation) : undefined,
      public_id,
      uploadedBy: req?.user?._id, // Include user ID from authenticated request
    };

    const result = await uploadService.uploadFileToCloudinaryService(req.file, options);
    ApiResponse.success(
      res,
      result,
      "File uploaded to Cloudinary and saved to database successfully"
    );
  }
);

/**
 * Delete file from Cloudinary and update database
 */
export const deleteFileFromCloudinary = catchAsyncError(async (req: Request | any, res: Response) => {
  const { uploadId } = req.params;
  const userId = req?.user?._id;

  if (!uploadId) {
    return ApiResponse.error(res, "Upload ID is required", 400);
  }

  if (!userId) {
    return ApiResponse.error(res, "User authentication required", 401);
  }

  try {
    const result = await uploadService.deleteFileFromCloudinaryService(uploadId, userId);
    if (result) {
      ApiResponse.success(
        res,
        { uploadId },
        "File deleted successfully"
      );
    } else {
      return ApiResponse.error(res, "Failed to delete file", 500);
    }
  } catch (error: any) {
    if (error.message.includes("not found")) {
      return ApiResponse.error(res, "Upload not found", 404);
    } else if (error.message.includes("permission")) {
      return ApiResponse.error(res, "You don't have permission to delete this file", 403);
    } else {
      return ApiResponse.error(res, error.message || "Failed to delete file", 500);
    }
  }
});

/**
 * Get upload by ID
 */
export const getUploadById = catchAsyncError(async (req: Request, res: Response) => {
  const { uploadId } = req.params;

  if (!uploadId) {
    return ApiResponse.error(res, "Upload ID is required", 400);
  }

  try {
    const upload = await uploadService.getUploadByIdService(uploadId);
    ApiResponse.success(res, { upload }, "Upload retrieved successfully");
  } catch (error) {
    return ApiResponse.error(res, "Upload not found", 404);
  }
});

/**
 * Get uploads by user
 */
export const getUploadsByUser = catchAsyncError(async (req: Request | any, res: Response) => {
  const userId = req?.user?._id;

  if (!userId) {
    return ApiResponse.error(res, "User ID is required", 400);
  }

  try {
    const uploads = await uploadService.getUploadsByUserService(userId);
    ApiResponse.success(res, { uploads }, "User uploads retrieved successfully");
  } catch (error) {
    return ApiResponse.error(res, "Failed to retrieve user uploads", 500);
  }
});

/**
 * Get upload by public ID
 */
export const getUploadByPublicId = catchAsyncError(async (req: Request, res: Response) => {
  const { publicId } = req.params;

  if (!publicId) {
    return ApiResponse.error(res, "Public ID is required", 400);
  }

  try {
    const upload = await uploadService.getUploadByPublicIdService(publicId);
    ApiResponse.success(res, { upload }, "Upload retrieved successfully");
  } catch (error) {
    return ApiResponse.error(res, "Upload not found", 404);
  }
});
