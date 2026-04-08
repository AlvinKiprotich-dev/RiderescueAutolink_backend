import User from "../users/model";
import { IUser } from "../users/type";
import { ApiError } from "../../utils/api.errors";
import { emailService } from "../../utils/email.service";
import { FRONTEND_URL, RESET_PASSWORD_PATH } from "../../config/env.config";
import crypto from "crypto";
import { render } from "@react-email/components";
import PasswordResetEmail from "../../emails/reset-password";

/**
 * Register new user
 */
export const registerUserService = async (
  userData: IUser
): Promise<{
  user: IUser;
}> => {
  const existingUser = await User.findOne({ email: userData.email });
  if (existingUser) {
    throw new ApiError(400, "Email already exists");
  }

  // Create user
  const user = await User.create(userData);

  if (!user) {
    throw new ApiError(500, "An unexpected error occurred");
  }

  // Update user with selected org
  await user.save();

  let userWithoutPassword = user.toObject() as any;
  delete userWithoutPassword.password;

  return { user: userWithoutPassword };
};

/**
 * Login user
 */
export const loginUserService = async (email: string, password: string): Promise<IUser> => {
  const user = await User.findOne({ email }).select("+password");
  if (!user) {
    throw new ApiError(404, "Invalid email or password");
  }

  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    throw new ApiError(401, "Invalid email or password");
  }

  let userWithoutPassword = user.toObject() as any;
  delete userWithoutPassword.password;

  return userWithoutPassword;
};

/**
 * Google sign-in (login or register)
 */
export const googleSignInService = async (payload: any): Promise<{ user: IUser }> => {
  const email = payload.email;
  let user = await User.findOne({ email });

  if (!user) {
    // Create new user
    user = await User.create({
      name: (payload.name || [payload.given_name, payload.family_name].filter(Boolean).join(' ')).trim(),
      email: payload.email,
      password: Math.random().toString(36), // random password, not used
      avatar: payload.picture,
      isOnline: true,
    });
    await user.save();
  } else {
    // Optionally update user details if changed
    let updated = false;
    if (payload.picture && user.avatar !== payload.picture) {
      user.avatar = payload.picture;
      updated = true;
    }
    if (payload.name && user.name !== payload.name) {
      user.name = payload.name;
      updated = true;
    }
    if (updated) await user.save();
  }
  let userWithoutPassword = user.toObject() as any;
  delete userWithoutPassword.password;
  return { user: userWithoutPassword };
};

/**
 * Forgot password - send reset email
 */
export const forgotPasswordService = async (email: string): Promise<{ message: string }> => {
  const user = await User.findOne({ email });
  if (!user) {
    // Don't reveal if email exists or not for security
    return { message: "Unable to send password reset email. Please try again later or make sure you have an account with us." };
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenExpiry = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

  // Save reset token to user
  user.resetPasswordToken = resetToken;
  user.resetPasswordExpiry = resetTokenExpiry;
  await user.save();

  // Create reset link using environment variables
  const resetLink = `${FRONTEND_URL}/${RESET_PASSWORD_PATH}?token=${resetToken}`;

  // Send email
  const template = await createPasswordResetTemplate(user.email, resetLink, "24 hours");
  const emailResult = await emailService.sendTemplateEmail(user.email, template);

  if (!emailResult.success) {
    throw new ApiError(500, "Failed to send password reset email");
  }

  return { message: "If an account with that email exists, a password reset link has been sent." };
};

/**
 * Reset password with token
 */
export const resetPasswordService = async (token: string, newPassword: string): Promise<{ message: string }> => {
  const user = await User.findOne({
    resetPasswordToken: token,
    resetPasswordExpiry: { $gt: Date.now() }
  });

  if (!user) {
    throw new ApiError(400, "Invalid or expired reset token");
  }

  // Update password
  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpiry = undefined;
  await user.save();

  return { message: "Password has been reset successfully" };
};

/**
 * Change password for authenticated user
 */
export const changePasswordService = async (
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<{ message: string }> => {
  // Find user with password field
  const user = await User.findById(userId).select("+password");
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  // Verify current password
  const isCurrentPasswordValid = await user.comparePassword(currentPassword);
  if (!isCurrentPasswordValid) {
    throw new ApiError(401, "Current password is incorrect");
  }

  // Check if new password is same as current
  const isNewPasswordSame = await user.comparePassword(newPassword);
  if (isNewPasswordSame) {
    throw new ApiError(400, "New password must be different from current password");
  }

  // Update password
  user.password = newPassword;
  await user.save();

  return { message: "Password changed successfully" };
};

/**
 * Create password reset email template
 */
const createPasswordResetTemplate = async (userEmail: string, resetLink: string, expiryTime: string) => {
  const html = await render(PasswordResetEmail({
    userEmail,
    resetLink,
    expiryTime
  }));

  return {
    subject: "Reset your RideRescue AutoLink password",
    html
  };
}; 