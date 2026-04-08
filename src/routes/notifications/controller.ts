import { Request, Response } from "express";
import { catchAsyncError } from "../../utils/api.catcher";
import { ApiResponse } from "../../utils/api.response";
import * as notificationService from "./service";

export const createNotification = catchAsyncError(async (req: Request, res: Response) => {
  const notification = await notificationService.createNotificationService(req.body);
  ApiResponse.success(res, { notification }, "Notification sent successfully");
});

export const getAllNotifications = catchAsyncError(async (req: Request | any, res: Response) => {
  const data = await notificationService.getNotificationsService({}, req.query);
  ApiResponse.success(res, data, "Notifications fetched successfully");
});

export const getUserNotifications = catchAsyncError(async (req: Request | any, res: Response) => {
  const data = await notificationService.getNotificationsService({
    user: req.user._id,
   }, req.query);
  ApiResponse.success(res, data, "Notifications fetched successfully");
});

export const getNotificationById = catchAsyncError(async (req: Request, res: Response) => {
  const notification = await notificationService.getNotificationByIdService(req.params.id);
  ApiResponse.success(res, { notification }, "Notification fetched successfully");
});

export const markNotificationAsRead = catchAsyncError(async (req: Request | any, res: Response) => {
  const notification = await notificationService.markNotificationAsReadService(
    req.params.id,
    req.user._id as string
  );
  ApiResponse.success(res, { notification }, "Notification marked as read");
});

export const markAllNotificationsAsRead = catchAsyncError(async (req: Request | any, res: Response) => {
  await notificationService.markAllNotificationsAsReadService(req.user._id as string);
  ApiResponse.success(res, {}, "All notifications marked as read");
});

export const deleteNotification = catchAsyncError(async (req: Request | any, res: Response) => {
  const notification = await notificationService.deleteNotificationService(
    req.params.id,
    req.user._id as string
  );
  ApiResponse.success(res, { notification }, "Notification deleted successfully");
});

export const getUnreadNotificationCount = catchAsyncError(async (req: Request | any, res: Response) => {
    const count = await notificationService.getUnreadNotificationCountService(req.user._id as string);
  ApiResponse.success(res, { count }, "Unread notification count fetched successfully");
});

