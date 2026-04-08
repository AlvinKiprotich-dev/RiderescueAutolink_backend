import mongoose from "mongoose";
import { IVehicle, VehicleType, VehicleStatus } from "./type";

const vehicleSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    name: { type: String },
    make: { type: String, required: true },
    model: { type: String, required: true },
    year: { type: Number, required: true },
    numberPlate: { type: String, required: true },
    vin: { type: String, required: true },
    color: { type: String, required: true },
    type: {
      type: String,
      enum: Object.values(VehicleType),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(VehicleStatus),
      default: VehicleStatus.GOOD_CONDITION,
    },
    insuranceCompany: { type: String },
    insurancePolicyExpirationDate: { type: Date },
  },
  { timestamps: true }
);

// Indexes
vehicleSchema.index({ owner: 1 });
vehicleSchema.index({ status: 1 });
vehicleSchema.index({ type: 1 });
vehicleSchema.index({ make: 1 });
vehicleSchema.index({ model: 1 });
vehicleSchema.index({ year: 1 });
vehicleSchema.index({ vin: 1 }, { unique: true });
vehicleSchema.index({ numberPlate: 1 }, { unique: true });

const Vehicle = mongoose.model<IVehicle>("Vehicle", vehicleSchema);

export default Vehicle;
