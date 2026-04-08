import { Router } from "express";
import * as expertiseController from "./controller";
import { protectedRoute } from "../../middleware/auth-user";

const router = Router();

/**
 * @route GET /expertise
 * @desc Get all expertise with pagination and filters
 * @access Public
 */
router.get("/", expertiseController.getAllExpertise);

/**
 * @route GET /expertise/:id
 * @desc Get expertise by ID
 * @access Public
 * @param {string} id - Expertise ID
 */
router.get("/:id", expertiseController.getExpertiseById);

//! PROTECTED ROUTES
router.use(protectedRoute);

/**
 * @route POST /expertise
 * @desc Create a new expertise
 * @access Private
 */
router.post("/", expertiseController.createExpertise);

/**
 * @route PUT /expertise/:id
 * @desc Update expertise
 * @access Private
 * @param {string} id - Expertise ID
 */
router.put("/:id", expertiseController.updateExpertise);

/**
 * @route PATCH /expertise/:id/toggle
 * @desc Toggle expertise active status
 * @access Private
 * @param {string} id - Expertise ID
 */
router.patch("/:id/toggle", expertiseController.toggleExpertiseStatus);

/**
 * @route DELETE /expertise/:id
 * @desc Delete expertise
 * @access Private
 * @param {string} id - Expertise ID
 */
router.delete("/:id", expertiseController.deleteExpertise);

export default router; 