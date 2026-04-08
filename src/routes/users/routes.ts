import { Router } from "express";
import * as userController from "./controller";
import { protectedRoute } from "../../middleware/auth-user";

const router = Router();

//! PROTECTED ROUTES
router.use(protectedRoute);

/**
 * @route GET /users
 * @desc Get all users
 * @access Private
 */
router.get("/", userController.getAllUsers);

/**
 * @route GET /users/profile/me
 * @desc Get user profile
 * @access Private
 */
router.get("/profile/me", userController.getUserProfile);

/**
 * @route PUT /users/profile/me
 * @desc Update user profile
 * @access Private
 */
router.put("/profile/me", userController.updateUserProfile);

export default router;
