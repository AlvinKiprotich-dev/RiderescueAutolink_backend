import mongoose, { Schema } from "mongoose";
import { IService, ServiceStatus, ServiceType } from "./type";

const serviceSchema = new Schema<IService>(
  {
    type: {
      type: String,
      enum: Object.values(ServiceType),
      required: true,
    },
    isAvailable: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: Object.values(ServiceStatus),
      default: ServiceStatus.ONBOARDING,
    },
    name: {
      type: String,
      required: true,
    },
    about: {
      type: String,
      required: true,
    },
    photo: {
      type: String,
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    phone: {
      type: String,
      required: true,
      select: false, // Sensitive field
    },
    email: {
      type: String,
      required: false,
      select: false, // Sensitive field
    },
    address: {
      type: String,
      required: true,
    },
    city: {
      type: String,
      required: true,
    },
    country: {
      type: String,
      required: true,
    },
    geoLocation: {
      type: {
        type: String,
        enum: ["Point"],
        required: true,
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
        validate: {
          validator: function (v: number[]) {
            return (
              v.length === 2 &&
              v[0] >= -180 &&
              v[0] <= 180 && // longitude
              v[1] >= -90 &&
              v[1] <= 90
            ); // latitude
          },
          message: "Coordinates must be [longitude, latitude] with valid ranges",
        },
      },
    },
    brandOfExpertise: [
      {
        type: String,
        required: true,
      },
    ],
    areaOfExpertise: [
      {
        type: String,
        required: true,
      },
    ],
    rating: {
      type: Number,
      default: 0,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
    // New fields from onboarding form
    gender: {
      type: String,
      // enum: ["Male", "Female", "Other"],
      select: false, // Sensitive field
    },
    dateOfBirth: {
      type: String,
      select: false, // Sensitive field
    },
    companyName: {
      type: String,
    },
    vehicleMake: {
      type: String,
    },
    vehicleModel: {
      type: String,
    },
    vehicleYear: {
      type: String,
    },
  },
  {
    timestamps: true,
  }
);

// Create 2dsphere index for geospatial queries
serviceSchema.index({ geoLocation: "2dsphere" });
serviceSchema.index({ parmanentLocation: "2dsphere" });

// Create compound index for type and status
serviceSchema.index({ type: 1, status: 1 });

// Create index for user
serviceSchema.index({ user: 1 });

// user and service type unique
serviceSchema.index({ user: 1, type: 1 }, { unique: true });

const Service = mongoose.model<IService>("Service", serviceSchema);

export default Service;
