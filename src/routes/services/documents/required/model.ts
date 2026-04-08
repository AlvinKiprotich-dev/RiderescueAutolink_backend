import mongoose, { Schema } from "mongoose";
import { IRequiredDocument } from "./type";
import { ServiceType } from "../../type";
import { DocumentType } from "../type";

const requiredDocumentSchema = new Schema<IRequiredDocument>(
  {
    serviceType: {
      type: String,
      enum: Object.values(ServiceType),
      required: true,
    },
    documentType: {
      type: String,
      enum: Object.values(DocumentType),
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    required: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
requiredDocumentSchema.index({ serviceType: 1 });
requiredDocumentSchema.index({ serviceType: 1, documentType: 1 }, { unique: true });
requiredDocumentSchema.index({ serviceType: 1, order: 1 });
requiredDocumentSchema.index({ serviceType: 1, isActive: 1 });

const RequiredDocument = mongoose.model<IRequiredDocument>(
  "RequiredDocument",
  requiredDocumentSchema
);

export default RequiredDocument; 