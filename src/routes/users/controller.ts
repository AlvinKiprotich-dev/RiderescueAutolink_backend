import { Request, Response } from "express";
import { catchAsyncError } from "../../utils/api.catcher";
import { ApiResponse } from "../../utils/api.response";
import * as userService from "./service";

/**
 * Get all users
 */
export const getAllUsers = catchAsyncError(async (req: Request, res: Response) => {
  const data = await userService.getAllUsersService({
    filter: {},
    query: req.query,
    populate: [],
    select: [],
  });
  ApiResponse.success(res, data, "Users fetched successfully");
});

/**
 * Get user profile
 */
export const getUserProfile = catchAsyncError(async (req: Request | any, res: Response) => {
  const user = await userService.getUserByIdService(req.user._id);
  ApiResponse.success(res, { user }, "User profile fetched successfully");
});

/**
 * Update user profile
 */
export const updateUserProfile = catchAsyncError(async (req: Request | any, res: Response) => {
  const user = await userService.updateUserService(req.user._id, req.body);
  ApiResponse.success(res, { user }, "Profile updated successfully");
});
