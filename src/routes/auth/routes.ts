import { Router } from "express";
import * as authController from "./controller";
import { protectedRoute } from "../../middleware/auth-user";

const router = Router();

/**
 * @route POST /auth/signup
 * @desc Register a new user
 * @access Public
 */
router.post("/signup", authController.registerUser);

/**
 * @route POST /auth/login
 * @desc Login a user
 * @access Public
 */
router.post("/login", authController.loginUser);

/**
 * @route POST /auth/google
 * @desc Google sign-in (login or register)
 * @access Public
 */
router.post("/google", authController.googleSignIn);

/**
 * @route POST /auth/forgot-password
 * @desc Send password reset email
 * @access Public
 */
router.post("/forgot-password", authController.forgotPassword);

/**
 * @route POST /auth/reset-password
 * @desc Reset password with token
 * @access Public
 */
router.post("/reset-password", authController.resetPassword);

/**
 * @route PUT /auth/change-password
 * @desc Change password for authenticated user
 * @access Private
 */
router.put("/change-password", protectedRoute, authController.changePassword);

export default router; 