import { Document } from "mongoose";
import { IService } from "../../services/type";
import { IUser } from "../../users/type";

export interface IRepresentative extends Document {
  user: IUser;
  service: IService;
  role: RepresentativeRole;
  status: RepresentativeStatus;
  createdAt?: Date;
  updatedAt?: Date;
}

export enum RepresentativeRole {
  OWNER = "owner",
  MANAGER = "manager",
  STAFF = "staff"
}

export enum RepresentativeStatus {
  ACTIVE = "active",
  INACTIVE = "inactive",
  SUSPENDED = "suspended"
} 