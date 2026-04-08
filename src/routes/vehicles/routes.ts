import { Router } from "express";
import * as vehicleController from "./controller";
import { protectedRoute } from "../../middleware/auth-user";

const router = Router();

//! PROTECTED ROUTES
router.use(protectedRoute);

/**
 * @route GET /vehicles
 * @desc Get all vehicles
 * @access Private
 */
router.get("/", vehicleController.getAllVehicles);

/**
 * @route POST /vehicles
 * @desc Create a new vehicle
 * @access Private
 */
router.post("/", vehicleController.createVehicle);

/**
 * @route GET /vehicles/user
 * @desc Get vehicles by user
 * @access Private
 */
router.get("/user", vehicleController.getVehiclesByUser);

/**
 * @route GET /vehicles/:id
 * @desc Get vehicle by ID
 * @access Private
 */
router.get("/:id", vehicleController.getVehicleById);

/**
 * @route PUT /vehicles/:id
 * @desc Update vehicle
 * @access Private
 */
router.put("/:id", vehicleController.updateVehicle);

/**
 * @route PATCH /vehicles/:id/status
 * @desc Update vehicle status
 * @access Private
 */
router.patch("/:id/status", vehicleController.updateVehicleStatus);

/**
 * @route PATCH /vehicles/:id/insurance
 * @desc Update vehicle insurance
 * @access Private
 */
router.patch("/:id/insurance", vehicleController.updateVehicleInsurance);

/**
 * @route PATCH /vehicles/:id/documents
 * @desc Update vehicle documents
 * @access Private
 */
router.patch("/:id/documents", vehicleController.updateVehicleDocuments);
/**
 * @route DELETE /vehicles/:id
 * @desc Delete vehicle
 * @access Private
 */
router.delete("/:id", vehicleController.deleteVehicle);

export default router;
