import mongoose from "mongoose";
import { IBooking, BookingStatus } from "./type";

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Vehicle",
      required: true,
    },
    issues: {
      type: [String],
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: Object.values(BookingStatus),
      default: BookingStatus.PENDING,
    },
    location: {
      type: {
        type: String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    scheduledDate: {
      type: Date,
      default: Date.now,
    },
    // Pairing fields
    isPaired: {
      type: Boolean,
      default: false,
    },
    pairingCode: {
      type: String,
      required: true,
    },
    pairedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

// Indexes
bookingSchema.index({ user: 1 });
bookingSchema.index({ service: 1 });
bookingSchema.index({ vehicle: 1 });
bookingSchema.index({ status: 1 });
bookingSchema.index({ location: "2dsphere" });
bookingSchema.index({ pairingCode: 1 });

const Booking = mongoose.model<IBooking>("Booking", bookingSchema);

export default Booking; 