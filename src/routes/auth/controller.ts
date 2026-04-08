import { Request, Response } from "express";
import { catchAsyncError } from "../../utils/api.catcher";
import { ApiResponse } from "../../utils/api.response";
import * as authService from "./service";
import generateTokenAndSetCookies from "../../utils/login-token";
import { OAuth2Client } from "google-auth-library";
import { GOOGLE_SERVER_CLIENT_ID } from "../../config/env.config";
import { UserRequest } from "../../types/global";

const client = new OAuth2Client(GOOGLE_SERVER_CLIENT_ID);

/**
 * Register new user
 */
export const registerUser = catchAsyncError(
  async (req: Request, res: Response) => {
    const { user } = await authService.registerUserService(req.body);
    // Generate token and set cookies
    const token = generateTokenAndSetCookies(user._id as any, res);
    ApiResponse.success(res, { user, token }, "Registration successful");
  }
);

/**
 * Login user
 */
export const loginUser = catchAsyncError(
  async (req: Request, res: Response) => {
    const { email, password } = req.body;
    const user = await authService.loginUserService(email, password);
    // Generate token and set cookies
    const token = generateTokenAndSetCookies(user._id as any, res);
    ApiResponse.success(res, { user, token }, "Login successful");
  }
);

/**
 * Google sign-in (login or register)
 */
export const googleSignIn = catchAsyncError(
  async (req: Request, res: Response) => {
    const { idToken } = req.body;
    if (!idToken) {
      return ApiResponse.error(res, "Google ID token is required", 400);
    }
    // Verify Google token
    const ticket = await client.verifyIdToken({
      idToken,
      audience: GOOGLE_SERVER_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return ApiResponse.error(res, "Invalid Google token", 400);
    }
    // Find or create user
    const { user } = await authService.googleSignInService(payload);
    // Generate token and set cookies
    const token = generateTokenAndSetCookies(user._id as any, res);
    ApiResponse.success(res, { user, token }, "Google sign-in successful");
  }
);

/**
 * Forgot password - send reset email
 */
export const forgotPassword = catchAsyncError(
  async (req: Request, res: Response) => {
    const { email } = req.body;
    if (!email) {
      return ApiResponse.error(res, "Email is required", 400);
    }

    const result = await authService.forgotPasswordService(email);
    ApiResponse.success(res, null, result.message);
  }
);

/**
 * Reset password with token
 */
export const resetPassword = catchAsyncError(
  async (req: Request, res: Response) => {
    const { token, newPassword } = req.body;
    
    if (!token) {
      return ApiResponse.error(res, "Reset token is required", 400);
    }
    
    if (!newPassword) {
      return ApiResponse.error(res, "New password is required", 400);
    }

    if (newPassword.length < 6) {
      return ApiResponse.error(res, "Password must be at least 6 characters long", 400);
    }

    const result = await authService.resetPasswordService(token, newPassword);
    ApiResponse.success(res, null, result.message);
  }
);

/**
 * Change password for authenticated user
 */
export const changePassword = catchAsyncError(
  async (req: UserRequest, res: Response) => {
    const { currentPassword, newPassword } = req.body;
    
    if (!currentPassword) {
      return ApiResponse.error(res, "Current password is required", 400);
    }
    
    if (!newPassword) {
      return ApiResponse.error(res, "New password is required", 400);
    }

    if (newPassword.length < 8) {
      return ApiResponse.error(res, "Password must be at least 8 characters long", 400);
    }

    // Check if new password contains required characters
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/;
    if (!passwordRegex.test(newPassword)) {
      return ApiResponse.error(res, "Password must contain at least one uppercase letter, one lowercase letter, and one number", 400);
    }

    const result = await authService.changePasswordService(
      req.user._id,
      currentPassword,
      newPassword
    );
    ApiResponse.success(res, null, result.message);
  }
); 