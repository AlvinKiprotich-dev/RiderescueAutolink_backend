import mongoose, { Schema } from "mongoose";
import { IReview } from "./type";

const reviewSchema = new Schema<IReview>(
  {
    service: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: function (v: number) {
          return Number.isInteger(v) && v >= 1 && v <= 5;
        },
        message: "Rating must be an integer between 1 and 5",
      },
    },
    comment: {
      type: String,
      required: true,
      trim: true,
      minlength: 10,
      maxlength: 500,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes
reviewSchema.index({ service: 1 });
reviewSchema.index({ user: 1 });
reviewSchema.index({ service: 1, user: 1 }, { unique: true }); // One review per user per service
reviewSchema.index({ service: 1, isActive: 1 });
reviewSchema.index({ rating: 1 });
reviewSchema.index({ createdAt: -1 });

const Review = mongoose.model<IReview>("Review", reviewSchema);

export default Review; 