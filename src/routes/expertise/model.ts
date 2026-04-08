import mongoose, { Schema } from "mongoose";
import { Category, IExpertise } from "./type";
import { ServiceType } from "../services/type";

const expertiseSchema = new Schema<IExpertise>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    category: {
      type: String,
      required: true,
      enum: Object.values(Category),
      default: Category.MECHANICAL,
    },
    serviceTypes: {
      type: [String],
      required: true,
      enum: Object.values(ServiceType),
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    estimatedCost: {
      type: Number,
      min: 0,
    },
    estimatedDurationHrs: {
      type: Number,
      min: 0.1,
      max: 72,
      comment: "Duration in hours",
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
expertiseSchema.index({ name: 1 }, { unique: true });
expertiseSchema.index({ category: 1 });
expertiseSchema.index({ serviceTypes: 1 });
expertiseSchema.index({ isActive: 1 });
expertiseSchema.index({ serviceTypes: 1, category: 1 });
expertiseSchema.index({ name: "text", description: "text" });

const Expertise = mongoose.model<IExpertise>("Expertise", expertiseSchema);

export default Expertise;
