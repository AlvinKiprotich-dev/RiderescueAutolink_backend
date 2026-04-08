import { Request, Response } from "express";
import { catchAsyncError } from "../../../utils/api.catcher";
import { ApiResponse } from "../../../utils/api.response";
import * as reviewService from "./service";

export const createReview = catchAsyncError(async (req: Request | any, res: Response) => {
  const reviewData = {
    ...req.body,
    user: req.user._id.toString(),
  };
  const review = await reviewService.createReviewService(reviewData);
  ApiResponse.success(res, { review }, "Review created successfully");
});

export const getAllReviews = catchAsyncError(async (req: Request, res: Response) => {
  const data = await reviewService.getAllReviewsService({}, req.query);
  ApiResponse.success(res, data, "Reviews fetched successfully");
});

export const getReviewById = catchAsyncError(async (req: Request, res: Response) => {
  const review = await reviewService.getReviewByIdService(req.params.id);
  ApiResponse.success(res, { review }, "Review fetched successfully");
});

export const getReviewsByService = catchAsyncError(async (req: Request, res: Response) => {
  const data = await reviewService.getReviewsByServiceService(req.params.serviceId, req.query);
  ApiResponse.success(res, data, "Service reviews fetched successfully");
});

export const getReviewStats = catchAsyncError(async (req: Request, res: Response) => {
  const stats = await reviewService.getReviewStatsService(req.params.serviceId);
  ApiResponse.success(res, { stats }, "Review statistics fetched successfully");
});

export const updateReview = catchAsyncError(async (req: Request | any, res: Response) => {
  const review = await reviewService.updateReviewService(
    req.params.id,
    req.user._id.toString(),
    req.body
  );
  ApiResponse.success(res, { review }, "Review updated successfully");
});

export const deleteReview = catchAsyncError(async (req: Request | any, res: Response) => {
  const review = await reviewService.deleteReviewService(req.params.id, req.user._id.toString());
  ApiResponse.success(res, { review }, "Review deleted successfully");
}); 