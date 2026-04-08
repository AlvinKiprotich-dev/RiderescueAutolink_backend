import mongoose, { Schema } from "mongoose";
import { IBugReport, BugCategory, BugSeverity, BugStatus } from "./type";

const bugReportSchema = new Schema<IBugReport>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
      trim: true,
    },
    category: {
      type: String,
      enum: Object.values(BugCategory),
      required: true,
    },
    severity: {
      type: String,
      enum: Object.values(BugSeverity),
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(BugStatus),
      default: BugStatus.PENDING,
    },
    deviceInfo: {
      platform: {
        type: String,
        required: true,
      },
      version: {
        type: String,
        required: true,
      },
      model: {
        type: String,
      },
      os: {
        type: String,
      },
    },
    appVersion: {
      type: String,
    },
    stepsToReproduce: [{
      type: String,
      trim: true,
    }],
    attachments: [{
      type: String,
    }],
    adminNotes: {
      type: String,
      trim: true,
    },
    resolvedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

// Create indexes for better query performance
bugReportSchema.index({ user: 1 });
bugReportSchema.index({ category: 1 });
bugReportSchema.index({ severity: 1 });
bugReportSchema.index({ status: 1 });
bugReportSchema.index({ createdAt: -1 });
bugReportSchema.index({ user: 1, status: 1 });
bugReportSchema.index({ user: 1, category: 1 });

const BugReport = mongoose.model<IBugReport>("BugReport", bugReportSchema);

export default BugReport; 