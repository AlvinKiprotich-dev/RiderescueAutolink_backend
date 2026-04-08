import { v2 as cloudinary } from "cloudinary";
import { ApiError } from "./api.errors";
import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
} from "../config/env.config";

// Configure Cloudinary
cloudinary.config({
  cloud_name: CLOUDINARY_CLOUD_NAME,
  api_key: CLOUDINARY_API_KEY,
  api_secret: CLOUDINARY_API_SECRET,
});

export interface CloudinaryUploadResult {
  url: string;
  public_id: string;
  secure_url: string;
  format: string;
  resource_type: string;
  bytes: number;
  width?: number;
  height?: number;
}

export interface CloudinaryUploadOptions {
  folder?: string;
  resource_type?: "image" | "video" | "raw" | "auto";
  transformation?: any;
  public_id?: string;
  overwrite?: boolean;
  invalidate?: boolean;
}

/**
 * Upload a single file to Cloudinary (signed upload)
 */
export const uploadToCloudinary = async (
  file: Express.Multer.File,
  options: CloudinaryUploadOptions = {}
): Promise<CloudinaryUploadResult> => {
  try {
    // Validate Cloudinary configuration
    if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
      throw new Error("Cloudinary configuration is incomplete. Please check your environment variables.");
    }


    const uploadOptions = {
      folder: options.folder || "riderescue",
      resource_type: options.resource_type || "auto",
      transformation: options.transformation,
      public_id: options.public_id,
      overwrite: options.overwrite || false,
      invalidate: options.invalidate || true,
    };

    // Convert buffer to base64
    const base64File = `data:${file.mimetype};base64,${file.buffer.toString("base64")}`;

    const result = await cloudinary.uploader.upload(base64File, uploadOptions);

    return {
      url: result.secure_url,
      public_id: result.public_id,
      secure_url: result.secure_url,
      format: result.format,
      resource_type: result.resource_type,
      bytes: result.bytes,
      width: result.width,
      height: result.height,
    };
  } catch (error) {
    console.error("Cloudinary upload error:", error);
    
    if (error instanceof Error) {
      throw new ApiError(
        500,
        `Failed to upload file to Cloudinary: ${error.message}`
      );
    } else {
      throw new ApiError(
        500,
        `Failed to upload file to Cloudinary: ${String(error)}`
      );
    }
  }
};

/**
 * Get Cloudinary upload URL for unsigned uploads
 */
export const getUnsignedUploadUrl = (): string => {
  return `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/auto/upload`;
};

/**
 * Get Cloudinary cloud name for unsigned uploads
 */
export const getCloudinaryCloudName = (): string => {
  return CLOUDINARY_CLOUD_NAME;
};

/**
 * Delete a file from Cloudinary
 */
export const deleteFromCloudinary = async (publicId: string): Promise<boolean> => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === "ok";
  } catch (error) {
    throw new ApiError(
      500,
      `Failed to delete file from Cloudinary: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
};

/**
 * Get Cloudinary URL with transformations
 */
export const getCloudinaryUrl = (publicId: string, transformations?: any): string => {
  return cloudinary.url(publicId, transformations);
};

/**
 * Validate if a URL is from Cloudinary
 */
export const isCloudinaryUrl = (url: string): boolean => {
  return url.includes("res.cloudinary.com");
};

/**
 * Extract public ID from Cloudinary URL
 */
export const extractPublicIdFromUrl = (url: string): string | null => {
  try {
    const urlParts = url.split("/");
    const uploadIndex = urlParts.findIndex((part) => part === "upload");
    if (uploadIndex === -1) return null;

    const publicIdParts = urlParts.slice(uploadIndex + 2);
    const publicId = publicIdParts.join("/").split(".")[0];
    return publicId;
  } catch (error) {
    return null;
  }
};
