import { Router } from "express";
import * as reviewController from "./controller";
import { protectedRoute } from "../../../middleware/auth-user";

const router = Router();

/**
 * @route GET /services/reviews
 * @desc Get all reviews
 * @access Public
 */
router.get("/", reviewController.getAllReviews);

/**
 * @route GET /services/reviews/:id
 * @desc Get review by ID
 * @access Public
 * @param {string} id - Review ID
 */
router.get("/:id", reviewController.getReviewById);

/**
 * @route GET /services/reviews/service/:serviceId
 * @desc Get reviews by service ID
 * @access Public
 * @param {string} serviceId - Service ID
 */
router.get("/service/:serviceId", reviewController.getReviewsByService);

/**
 * @route GET /services/reviews/stats/:serviceId
 * @desc Get review statistics for a service
 * @access Public
 * @param {string} serviceId - Service ID
 */
router.get("/stats/:serviceId", reviewController.getReviewStats);

//! PROTECTED ROUTES
router.use(protectedRoute);

/**
 * @route POST /services/reviews
 * @desc Create a new review
 * @access Private
 */
router.post("/", reviewController.createReview);

/**
 * @route PUT /services/reviews/:id
 * @desc Update review
 * @access Private
 * @param {string} id - Review ID
 */
router.put("/:id", reviewController.updateReview);

/**
 * @route DELETE /services/reviews/:id
 * @desc Delete review
 * @access Private
 * @param {string} id - Review ID
 */
router.delete("/:id", reviewController.deleteReview);

export default router; 