import { Document } from "mongoose";
import { IUser } from "../users/type";
import { IVehicle } from "../vehicles/type";
import { IService } from "../services/type";

export enum BookingStatus {
  PENDING = "pending",
  ACCEPTED = "accepted",
  REJECTED = "rejected",
  COMPLETED = "completed"
}

export interface IBooking extends Document {
  _id: string;
  user: IUser;
  service: IService;
  vehicle: IVehicle;
  issues: string[];
  description: string;
  status: BookingStatus;
  location: {
    type: string;
    coordinates: number[];
  };
  scheduledDate: Date;
  // Pairing fields
  isPaired: boolean;
  pairingCode: string;
  pairedAt?: Date;
  updatedAt: Date;
  createdAt: Date;
} 