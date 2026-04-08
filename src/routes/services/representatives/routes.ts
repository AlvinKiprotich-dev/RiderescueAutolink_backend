import { Router } from "express";
import * as representativeController from "./controller";
import { protectedRoute } from "../../../middleware/auth-user";

const router = Router();

//! PROTECTED ROUTES
router.use(protectedRoute);

/**
 * @route POST /representatives
 * @desc Create a new representative
 * @access Private
 */
router.post("/", representativeController.createRepresentative);

/**
 * @route GET /representatives
 * @desc Get all representatives
 * @access Private
 */
router.get("/", representativeController.getAllRepresentatives);

/**
 * @route GET /representatives/garage/:garageId
 * @desc Get representatives by garage
 * @access Private
 */
router.get("/garage/:garageId", representativeController.getRepresentativesByGarage);

/**
 * @route GET /representatives/user
 * @desc Get representatives by user
 * @access Private
 */
router.get("/user", representativeController.getRepresentativesByUser);

/**
 * @route PUT /representatives/:id
 * @desc Update representative
 * @access Private
 */
router.put("/:id", representativeController.updateRepresentative);

/**
 * @route PATCH /representatives/:id/status
 * @desc Update representative status
 * @access Private
 */
router.patch("/:id/status", representativeController.updateRepresentativeStatus);

/**
 * @route DELETE /representatives/:id
 * @desc Delete representative
 * @access Private
 */
router.delete("/:id", representativeController.deleteRepresentative);

export default router; 