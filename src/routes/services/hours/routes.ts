import { Router } from "express";
import * as workingHoursController from "./controller";
import { protectedRoute } from "../../../middleware/auth-user";

const router = Router();

/**
 * @route GET /working-hours/:serviceId
 * @desc Get working hours by service ID
 * @access Public
 * @param {string} serviceId - Service ID
 */
router.get("/:serviceId", workingHoursController.getWorkingHoursByService);

/**
 * @route GET /working-hours/:serviceId/is-open
 * @desc Check if a service is currently open
 * @access Public
 * @param {string} serviceId - Service ID
 */
router.get("/:serviceId/is-open", workingHoursController.isServiceOpen);

//! PROTECTED ROUTES
router.use(protectedRoute);

/**
 * @route POST /working-hours
 * @desc Create working hours for a service
 * @access Private
 */
router.post("/", workingHoursController.createWorkingHours);

/**
 * @route PUT /working-hours/:serviceId
 * @desc Update working hours
 * @access Private
 * @param {string} serviceId - Service ID
 */
router.put("/:serviceId", workingHoursController.updateWorkingHours);

/**
 * @route DELETE /working-hours/:serviceId
 * @desc Delete working hours
 * @access Private
 * @param {string} serviceId - Service ID
 */
router.delete("/:serviceId", workingHoursController.deleteWorkingHours);

export default router; 