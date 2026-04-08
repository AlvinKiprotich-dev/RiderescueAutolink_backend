import { Router } from "express";
import * as bookingController from "./controller";
import { protectedRoute } from "../../middleware/auth-user";

const router = Router();

//! PROTECTED ROUTES
router.use(protectedRoute);

/**
 * @route GET /serviceRequests
 * @desc Get all service requests
 * @access Private
 */
router.get("/", bookingController.getAllBookings);

/**
 * @route POST /serviceRequests 
 * @desc Create a new service request
 * @access Private
 */
router.post("/", bookingController.createBooking);

/**
 * @route GET /serviceRequests/user/{userId}
 * @desc Get service requests by user id
 * @access Private
 */
router.get("/user/me", bookingController.getBookingsByUser);

/**
 * @route GET /serviceRequests/service/{serviceId}
 * @desc Get service requests by service id
 * @access Private
 */
router.get("/service/:serviceId", bookingController.getBookingsByService);

/**
 * @route GET /serviceRequests/:id
 * @desc Get service request by ID
 * @access Private
 */
router.get("/:id", bookingController.getBookingById);

/**
 * @route PUT /serviceRequests/:id
 * @desc Update service request
 * @access Private
 */
router.put("/:id", bookingController.updateBooking);

/**
 * @route PATCH /serviceRequests/:id/status
 * @desc Update service request status
 * @access Private
 */
router.patch("/:id/status", bookingController.updateBookingStatus);

/**
 * @route DELETE /serviceRequests/:id
 * @desc Delete service request
 * @access Private
 */
router.delete("/:id", bookingController.deleteBooking);

/**
 * @route GET /serviceRequests/pairing/preview
 * @desc Get booking details by pairing code (preview)
 * @access Private
 */
router.get("/pairing/preview", bookingController.getBookingByPairingCode);

/**
 * @route POST /serviceRequests/pairing/accept
 * @desc Pair a booking with service provider using pairing code
 * @access Private
 */
router.post("/pairing/accept", bookingController.pairBooking);

export default router; 