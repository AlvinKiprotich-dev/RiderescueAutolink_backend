import { Router } from "express";
import * as brandController from "./controller";
import { protectedRoute } from "../../middleware/auth-user";

const router = Router();

/**
 * @route GET /brands
 * @desc Get all brands with pagination and filters
 * @access Public
 */
router.get("/", brandController.getAllBrands);

/**
 * @route GET /brands/:id
 * @desc Get brand by ID
 * @access Public
 * @param {string} id - Brand ID
 */
router.get("/:id", brandController.getBrandById);

//! PROTECTED ROUTES
router.use(protectedRoute);

/**
 * @route POST /brands
 * @desc Create a new brand
 * @access Private
 */
router.post("/", brandController.createBrand);

/**
 * @route PUT /brands/:id
 * @desc Update brand
 * @access Private
 * @param {string} id - Brand ID
 */
router.put("/:id", brandController.updateBrand);

/**
 * @route PATCH /brands/:id/toggle
 * @desc Toggle brand active status
 * @access Private
 * @param {string} id - Brand ID
 */
router.patch("/:id/toggle", brandController.toggleBrandStatus);

/**
 * @route DELETE /brands/:id
 * @desc Delete brand
 * @access Private
 * @param {string} id - Brand ID
 */
router.delete("/:id", brandController.deleteBrand);

export default router; 