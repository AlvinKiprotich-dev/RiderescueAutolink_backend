import {
  uploadToCloudinary,
  deleteFromCloudinary,
  CloudinaryUploadOptions,
} from "../../utils/cloudinary";
import Upload, { IUpload } from "./model";

export interface UploadResult {
  url: string;
  key: string;
  public_id?: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  uploadId?: string;
}

export interface CloudinaryUploadServiceOptions {
  folder?: string;
  resource_type?: "image" | "video" | "raw" | "auto";
  transformation?: any;
  public_id?: string;
  overwrite?: boolean;
  invalidate?: boolean;
  uploadedBy?: string;
}

/**
 * Upload file to Cloudinary and save to database
 */
export const uploadFileToCloudinaryService = async (
  file: Express.Multer.File,
  options: CloudinaryUploadServiceOptions = {}
): Promise<UploadResult> => {
  const cloudinaryOptions: CloudinaryUploadOptions = {
    folder: options.folder || "riderescue",
    resource_type: options.resource_type || "auto",
    transformation: options.transformation,
    public_id: options.public_id,
    overwrite: options.overwrite || false,
    invalidate: options.invalidate || true,
  };

  const result = await uploadToCloudinary(file, cloudinaryOptions);

  // Save upload record to database
  const uploadData: Partial<IUpload> = {
    originalName: file.originalname,
    fileName: file.filename || file.originalname,
    filePath: file.path || result.url,
    fileSize: file.size,
    mimeType: file.mimetype,
    url: result.url,
    publicId: result.public_id,
    storageType: 'cloudinary',
    uploadedBy: options.uploadedBy,
    folder: options.folder || "riderescue",
    resourceType: options.resource_type || "auto",
    format: result.format,
    width: result.width,
    height: result.height,
    bytes: result.bytes,
    isDeleted: false,
  };

  const uploadRecord = await Upload.create(uploadData);

  return {
    url: result.url,
    key: result.public_id,
    public_id: result.public_id,
    format: result.format,
    bytes: result.bytes,
    width: result.width,
    height: result.height,
    uploadId: uploadRecord._id.toString(),
  };
};

/**
 * Delete file from Cloudinary and update database record
 */
export const deleteFileFromCloudinaryService = async (uploadId: string, userId: string): Promise<boolean> => {
  // Find the upload record in database
  const uploadRecord = await Upload.findById(uploadId);
  
  if (!uploadRecord) {
    throw new Error("Upload not found");
  }

  // Check if user owns the upload
  if (uploadRecord.uploadedBy.toString() !== userId.toString()) {
    throw new Error("You don't have permission to delete this file");
  }

  // Check if already deleted
  if (uploadRecord.isDeleted) {
    throw new Error("File already deleted");
  }

  let deleteResult = true;

  // If it's a Cloudinary upload, delete from Cloudinary
  if (uploadRecord.storageType === 'cloudinary' && uploadRecord.publicId) {
    try {
      deleteResult = await deleteFromCloudinary(uploadRecord.publicId);
    } catch (error) {
      // If Cloudinary deletion fails, still mark as deleted in database
      console.error('Failed to delete from Cloudinary:', error);
      deleteResult = true; // Continue with database deletion
    }
  }

  // Mark as deleted in database (soft delete)
  await Upload.findByIdAndUpdate(uploadId, { isDeleted: true });

  return deleteResult;
};

/**
 * Get upload by ID
 */
export const getUploadByIdService = async (uploadId: string): Promise<IUpload> => {
  const upload = await Upload.findById(uploadId);
  if (!upload) {
    throw new Error("Upload not found");
  }
  return upload;
};

/**
 * Get uploads by user
 */
export const getUploadsByUserService = async (userId: string): Promise<IUpload[]> => {
  return await Upload.find({ uploadedBy: userId, isDeleted: false }).sort({ createdAt: -1 });
};

/**
 * Get upload by public ID
 */
export const getUploadByPublicIdService = async (publicId: string): Promise<IUpload> => {
  const upload = await Upload.findOne({ publicId, isDeleted: false });
  if (!upload) {
    throw new Error("Upload not found");
  }
  return upload;
};
