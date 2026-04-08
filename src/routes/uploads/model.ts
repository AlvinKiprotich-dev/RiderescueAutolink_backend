import mongoose, { Schema, Document } from "mongoose";

export interface IUpload extends Document {
  _id: string;
  originalName: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  mimeType: string;
  url: string;
  publicId?: string;
  storageType: 'local' | 'cloudinary';
  uploadedBy: any;
  folder?: string;
  resourceType?: string;
  format?: string;
  width?: number;
  height?: number;
  bytes?: number;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const uploadSchema = new Schema<IUpload>(
  {
    originalName: {
      type: String,
      required: true,
    },
    fileName: {
      type: String,
      required: true,
    },
    filePath: {
      type: String,
      required: true,
    },
    fileSize: {
      type: Number,
      required: true,
    },
    mimeType: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      required: false,
    },
    storageType: {
      type: String,
      enum: ['local', 'cloudinary'],
      required: true,
    },
    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    folder: {
      type: String,
      required: false,
    },
    resourceType: {
      type: String,
      required: false,
    },
    format: {
      type: String,
      required: false,
    },
    width: {
      type: Number,
      required: false,
    },
    height: {
      type: Number,
      required: false,
    },
    bytes: {
      type: Number,
      required: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
uploadSchema.index({ uploadedBy: 1 });
uploadSchema.index({ storageType: 1 });
uploadSchema.index({ publicId: 1 });
uploadSchema.index({ isDeleted: 1 });
uploadSchema.index({ createdAt: 1 });

const Upload = mongoose.model<IUpload>("Upload", uploadSchema);

export default Upload;
