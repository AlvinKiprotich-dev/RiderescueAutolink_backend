import { Document } from "mongoose";
import { ServiceType } from "../services/type";

export enum Category {
  MECHANICAL = "mechanical",
  ELECTRICAL = "electrical",
  DIAGNOSTIC = "diagnostic",
  OTHER = "other",
}

export interface IExpertise extends Document {
  _id: string;
  name: string;
  description?: string;
  category: Category;
  serviceTypes: ServiceType[];
  isActive: boolean;
  estimatedCost?: number;
  estimatedDurationHrs?: number;
  createdAt: Date;
  updatedAt: Date;
}