import mongoose, { Schema, Document } from "mongoose";
import { IServiceDocument, DocumentType } from "./type";

const serviceDocumentSchema = new Schema<IServiceDocument>(
  {
    type: {
      type: String,
      enum: Object.values(DocumentType),
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    url: {
      type: String,
      required: true,
    },
    service: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    document: {
      type: Schema.Types.ObjectId,
      ref: "RequiredDocument",
      required: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
serviceDocumentSchema.index({ service: 1 });
serviceDocumentSchema.index({ type: 1 });
serviceDocumentSchema.index({ service: 1, type: 1, document: 1 }, { unique: true });

const ServiceDocument = mongoose.model<IServiceDocument>("Document", serviceDocumentSchema);

export default ServiceDocument; 