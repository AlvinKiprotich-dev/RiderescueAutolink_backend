import { Request } from "express";

export interface UploadRequest extends Request {
  file?: Express.Multer.File;
  headers: Request['headers'];
  body: Request['body'];
}

export interface UploadResponse {
  url: string;
  key: string;
}

export interface CloudinaryUploadResponse {
  url: string;
  key: string;
  public_id: string;
  format: string;
  bytes: number;
  width?: number;
  height?: number;
}

export interface MultipleCloudinaryUploadResponse {
  files: CloudinaryUploadResponse[];
}

export interface DeleteResponse {
  key: string;
}

export interface CloudinaryDeleteResponse {
  publicId: string;
}

export interface MultipleCloudinaryDeleteResponse {
  publicIds: string[];
  successCount: number;
  failureCount: number;
  results: boolean[];
}
