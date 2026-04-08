import { Document } from "mongoose";
import { ServiceType } from "../../type";
import { DocumentType } from "../type";

// Required documents configuration based on service type
export interface IRequiredDocument extends Document {
  _id: string;
  serviceType: ServiceType;
  documentType: DocumentType;
  name: string;
  description: string;
  required: boolean;
  order: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
