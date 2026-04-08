import mongoose, { Schema, Document } from "mongoose";
import { IWorkingHours } from "./type";

const workingHoursSchema = new Schema<IWorkingHours>(
  {
    monday: {
      start: { type: String, required: true },
      end: { type: String, required: true },
    },
    tuesday: {
      start: { type: String, required: true },
      end: { type: String, required: true },
    },
    wednesday: {
      start: { type: String, required: true },
      end: { type: String, required: true },
    },
    thursday: {
      start: { type: String, required: true },
      end: { type: String, required: true },
    },
    friday: {
      start: { type: String, required: true },
      end: { type: String, required: true },
    },
    saturday: {
      start: { type: String, required: true },
      end: { type: String, required: true },
    },
    sunday: {
      start: { type: String, required: true },
      end: { type: String, required: true },
    },
    service: {
      type: Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

// Create index for service
workingHoursSchema.index({ service: 1 }, { unique: true });

const WorkingHours = mongoose.model<IWorkingHours>("WorkingHours", workingHoursSchema);

export default WorkingHours;
