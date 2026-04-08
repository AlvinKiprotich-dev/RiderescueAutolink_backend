import mongoose from "mongoose";
import { IRepresentative, RepresentativeRole, RepresentativeStatus } from "./type";

const representativeSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    service: { type: mongoose.Schema.Types.ObjectId, ref: "Service", required: true },
    role: { 
      type: String, 
      enum: Object.values(RepresentativeRole), 
      required: true 
    },
    status: { 
      type: String, 
      enum: Object.values(RepresentativeStatus), 
      default: RepresentativeStatus.ACTIVE 
    },
  },
  { timestamps: true }
);

// Indexes
representativeSchema.index({ user: 1 });
representativeSchema.index({ service: 1 });
representativeSchema.index({ status: 1 });
representativeSchema.index({ role: 1 });

// Compound index for unique user-garage combination
representativeSchema.index({ user: 1, service: 1 }, { unique: true });

const Representative = mongoose.model<IRepresentative>("Representative", representativeSchema);

export default Representative; 