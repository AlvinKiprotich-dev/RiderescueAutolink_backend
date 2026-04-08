import { Router } from "express";
import * as notificationController from "./controller";
import { protectedRoute } from "../../middleware/auth-user";

const router = Router();


//! PROTECTED ROUTES
router.use(protectedRoute);

//! ADMIN ROUTES  
//! GET ALL NOTIFICATIONS
router.get("/", notificationController.getAllNotifications);

/**
 * @route GET /notifications
 * @desc Get all notifications for the authenticated user
 * @access Private
 */
router.get("/user/me", notificationController.getUserNotifications);

/**
 * @route GET /notifications/unread-count
 * @desc Get unread notification count for the authenticated user
 * @access Private
 */
router.get("/unread-count", notificationController.getUnreadNotificationCount);

/**
 * @route GET /notifications/:id
 * @desc Get notification by ID
 * @access Private
 * @param {string} id - Notification ID
 */
router.get("/:id", notificationController.getNotificationById);

/**
 * @route PATCH /notifications/:id/read
 * @desc Mark notification as read
 * @access Private
 * @param {string} id - Notification ID
 */
router.patch("/:id/read", notificationController.markNotificationAsRead);

/**
 * @route PATCH /notifications/mark-all-read
 * @desc Mark all notifications as read for the authenticated user
 * @access Private
 */
router.patch("/mark-all-read", notificationController.markAllNotificationsAsRead);

/**
 * @route DELETE /notifications/:id
 * @desc Delete notification
 * @access Private
 * @param {string} id - Notification ID
 */
router.delete("/:id", notificationController.deleteNotification);

/**
 * @route POST /notifications
 * @desc Create and send a custom notification
 * @access Private (Admin)
 */
router.post("/", notificationController.createNotification);

export default router; 