import Review from "./model";
import { IReview } from "./type";
import { ApiError } from "../../../utils/api.errors";
import { ApiFeatures } from "../../../utils/api.features";
import { updateServiceRatingService } from "../service";
import mongoose from "mongoose";

/**
 * Create a new review
 */
export const createReviewService = async (reviewData: IReview): Promise<IReview> => {
  // Check if user already reviewed this service
  const existingReview = await Review.findOne({
    service: reviewData.service,
    user: reviewData.user,
  });

  if (existingReview) {
    throw new ApiError(400, "You have already reviewed this service");
  }

  const review = await Review.create(reviewData);

  if (!review) {
    throw new ApiError(400, "Failed to create review");
  }

  // Update service rating and review count
  await updateServiceRatingService(reviewData.service, "increment");

  return review;
};

/**
 * Get all reviews with pagination and filters
 */
export const getAllReviewsService = async (filter: any = {}, query: any = {}): Promise<any> => {
  const apiFeatures = new ApiFeatures(
    Review.find(filter).populate("user", "firstName lastName avatar").populate("service", "name type"),
    query
  )
    .search()
    .filteration()
    .fields()
    .sort()
    .pagination();

  const reviews = await apiFeatures.getPaginatedData<IReview>("reviews");
  return reviews;
};

/**
 * Get review by ID
 */
export const getReviewByIdService = async (id: string): Promise<IReview> => {
  const review = await Review.findById(id)
    .populate("user", "firstName lastName avatar")
    .populate("service", "name type");

  if (!review) {
    throw new ApiError(404, "Review not found");
  }

  return review;
};

/**
 * Get reviews by service ID
 */
export const getReviewsByServiceService = async (serviceId: string, query: any = {}): Promise<any> => {
  const apiFeatures = new ApiFeatures(
    Review.find({ service: serviceId, isActive: true })
      .populate("user", "firstName lastName avatar")
      .populate("service", "name type"),
    query
  )
    .search()
    .filteration()
    .fields()
    .sort()
    .pagination();

  const reviews = await apiFeatures.getPaginatedData<IReview>("reviews");
  return reviews;
};

/**
 * Update review
 */
export const updateReviewService = async (
  id: string,
  userId: string,
  updateData: IReview
): Promise<IReview> => {
  await Review.findOneAndUpdate(
    { _id: id, user: userId },
    updateData,
    { new: true, runValidators: true }
  );
  const review = await Review.findOne({ _id: id, user: userId })
    .populate("user", "firstName lastName avatar")
    .populate("service", "name type");
  if (!review) {
    throw new ApiError(404, "Review not found");
  }
  // If rating was updated, recalculate service rating
  if (updateData.rating !== undefined) {
    await updateServiceRatingService(review.service.toString(), "recalculate");
  }
  return review.toObject() as IReview;
};

/**
 * Delete review
 */
export const deleteReviewService = async (id: string, userId: string): Promise<IReview> => {
  const review = await Review.findOne({ _id: id, user: userId });
  if (!review) {
    throw new ApiError(404, "Review not found");
  }
  await Review.deleteOne({ _id: id, user: userId });
  // Update service rating and review count
  await updateServiceRatingService(review.service.toString(), "decrement");
  return review.toObject() as IReview;
};

/**
 * Get review statistics for a service
 */
export const getReviewStatsService = async (serviceId: string): Promise<any> => {
  const stats = await Review.aggregate([
    { $match: { service: new mongoose.Types.ObjectId(serviceId), isActive: true } },
    {
      $group: {
        _id: null,
        totalReviews: { $sum: 1 },
        averageRating: { $avg: "$rating" },
        ratingDistribution: {
          $push: "$rating"
        }
      }
    }
  ]);

  if (stats.length === 0) {
    return {
      totalReviews: 0,
      averageRating: 0,
      ratingDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    };
  }

  const stat = stats[0];
  const ratingDistribution = stat.ratingDistribution.reduce((acc: any, rating: number) => {
    acc[rating] = (acc[rating] || 0) + 1;
    return acc;
  }, {});

  return {
    totalReviews: stat.totalReviews,
    averageRating: Math.round(stat.averageRating * 10) / 10, // Round to 1 decimal place
    ratingDistribution
  };
}; 