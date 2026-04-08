import { Document } from "mongoose";

export enum ServiceStatus {
  ONBOARDING = "onboarding",
  PENDING = "pending-approval",
  APPROVED = "approved",
  SUSPENDED = "suspended",
  REJECTED = "rejected-approval",
}

export enum ServiceType {
  MECHANIC = "mechanic",
  GARAGE = "garage",
  TOWING = "towing",
}

export interface IService extends Document {
  _id: string;
  type: ServiceType;
  isAvailable: boolean;
  status: ServiceStatus;
  name: string;
  about: string;
  photo: string;
  user: any;
  phone: string;
  email: string;
  address: string;
  city: string;
  country: string;
  geoLocation: {
    type: string;
    coordinates: number[];
  };
  brandOfExpertise: string[];
  areaOfExpertise: string[];
  rating: number;
  reviewCount: number;
  // New fields from onboarding form
  gender?: string;
  dateOfBirth?: string;
  companyName?: string;
  vehicleMake?: string;
  vehicleModel?: string;
  vehicleYear?: string;
  createdAt: Date;
  updatedAt: Date;
}
