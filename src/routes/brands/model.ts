import mongoose, { Schema } from "mongoose";
import { BrandCategory, IBrand } from "./type";

const brandSchema = new Schema<IBrand>(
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
    logo: {
      type: String,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    category: {
      type: String,
      required: true,
      enum: Object.values(BrandCategory),
      default: BrandCategory.AUTOMOTIVE,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
brandSchema.index({ name: 1 }, { unique: true });
brandSchema.index({ category: 1 });
brandSchema.index({ isActive: 1 });
brandSchema.index({ name: "text", description: "text" });

const Brand = mongoose.model<IBrand>("Brand", brandSchema);

export default Brand;
