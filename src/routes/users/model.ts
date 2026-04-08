import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { IUser, UserRoles, UserStatus } from "./type";

// Main User schema definition
const userSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, default: "" },
    email: { type: String, trim: true, unique: true, required: true },
    password: { type: String, required: true, select: false },
    roles: {
      type: [String],
      enum: Object.values(UserRoles),
      default: [UserRoles.USER],
    },
    status: { type: String, enum: UserStatus, default: UserStatus.ACTIVE },
    phone: { type: String, trim: true, default: "" },
    address: { type: String, trim: true, default: "" },
    location: {
      type: { type: String, default: "Point" },
      coordinates: { type: [Number], default: [0, 0] },
    },
    avatar: { type: String, trim: true },
    isOnline: { type: Boolean, default: false },
    // Password reset fields
    resetPasswordToken: { type: String, select: false },
    resetPasswordExpiry: { type: Date, select: false },
  },
  { timestamps: true }
);

// Pre-save hook to hash the password before saving
userSchema.pre<IUser>("save", async function (next) {
  if (!this.isModified("password")) return next();

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error: any) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (
  candidatePassword: string
): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password);
};

// index for search
userSchema.index({ status: 1 });
userSchema.index({ roles: 1 });

// Create and export the User model
const User = mongoose.model<IUser>("User", userSchema) as mongoose.Model<IUser>;

export default User;
