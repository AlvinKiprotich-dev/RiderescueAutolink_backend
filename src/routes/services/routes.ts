import { Router } from "express";
import * as serviceController from "./controller";
import { protectedRoute } from "../../middleware/auth-user";
import documentsRouter from "./documents/routes";

const router = Router();

/**
 * @route GET /services
 * @desc Get all services
 * @access Public
 */
router.get("/request/near-me", serviceController.getAllServicesNearMe);

// Include documents routes BEFORE the /:id route
router.use("/documents", documentsRouter);

/**
 * @route GET /services/type/:type
 * @desc Get services by type
 * @access Public
 * @param {string} type - Service type (mechanic, garage, towing)
 */
// router.get("/type/:type", serviceController.getServicesByType);

/**
 * @route GET /services/:id
 * @desc Get service by ID
 * @access Public
 * @param {string} id - Service ID
 */
router.get("/:id", serviceController.getServiceById);

//! PROTECTED ROUTES
router.use(protectedRoute);

router.get("/", serviceController.getAllServices);

/**
 * @route POST /services/register
 * @desc Register a new service
 * @access Private
 */
router.post("/register", serviceController.registerService);

/**
 * @route GET /services/me/accounts
 * @desc Get service profile
 * @access Private
 */
router.get("/my/profiles", serviceController.getServiceProfile);

/**
 * @route PUT /services/:id
 * @desc Update service profile
 * @access Private
 * @param {string} id - Service ID
 */
router.put("/:id", serviceController.updateServiceProfile);

/**
 * @route PATCH /services/:id/status
 * @desc Update service status
 * @access Private
 * @param {string} id - Service ID
 */
router.patch("/:id/status", serviceController.updateServiceStatus);

/**
 * @route PATCH /services/:id/availability
 * @desc Update service availability
 * @access Private
 * @param {string} id - Service ID
 */
router.patch("/:id/availability", serviceController.updateServiceAvailability);

/**
 * @route PATCH /services/:id/pending-approval
 * @desc Mark service as pending approval
 * @access Private
 * @param {string} id - Service ID
 */
router.patch("/:id/pending-approval", serviceController.markServiceAsPendingApproval);

/**
 * @route DELETE /services/:id
 * @desc Delete service
 * @access Private
 * @param {string} id - Service ID
 */
router.delete("/:id", serviceController.deleteService);

export default router;
