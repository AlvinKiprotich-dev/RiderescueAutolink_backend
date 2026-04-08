import { Router } from "express";
import * as requiredDocumentController from "./controller";
import { protectedRoute } from "../../../../middleware/auth-user";

const router = Router();

//! PROTECTED ROUTES
router.use(protectedRoute);

/**
 * @route GET /
 * @desc Get all required document configurations
 * @access Private
 */
router.get("/", requiredDocumentController.getAllRequiredDocuments);

/**
 * @route GET /:id
 * @desc Get required document configuration by ID
 * @access Private
 * @param {string} id - Configuration ID
 */
router.get("/:id", requiredDocumentController.getRequiredDocumentById);

/**
 * @route GET /service/:serviceId
 * @desc Get required documents for a specific service by its ID
 * @access Private
 * @param {string} serviceId - Service ID
 */
router.get("/service/:serviceId", requiredDocumentController.getRequiredDocumentsForService);

/**
 * @route POST /
 * @desc Create or update required document configuration
 * @access Private
 */
router.post("/", requiredDocumentController.createRequiredDocument);

/**
 * @route PUT /:id
 * @desc Update required document configuration
 * @access Private
 * @param {string} id - Configuration ID
 */
router.put("/:id", requiredDocumentController.updateRequiredDocument);

/**
 * @route DELETE /:id
 * @desc Delete required document configuration
 * @access Private
 * @param {string} id - Configuration ID
 */
router.delete("/:id", requiredDocumentController.deleteRequiredDocument);

export default router;
