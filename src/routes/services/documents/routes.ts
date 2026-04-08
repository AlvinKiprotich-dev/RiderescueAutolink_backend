import { Router } from "express";
import * as documentController from "./controller";
import { protectedRoute } from "../../../middleware/auth-user";

const router = Router();

/**
 * @route GET /documents
 * @desc Get all documents with pagination and filters
 * @access Public
 */
router.get("/", documentController.getAllServiceDocuments);

/**
 * @route GET /documents/:id
 * @desc Get document by ID
 * @access Public
 * @param {string} id - Document ID
 */
// router.get("/:id", documentController.getServiceDocumentById);

/**
 * @route GET /documents/service/:serviceId
 * @desc Get all documents for a service
 * @access Public
 * @param {string} serviceId - Service ID
 */
router.get("/service/:serviceId", documentController.getServiceDocuments);

//! PROTECTED ROUTES
router.use(protectedRoute);

/**
 * @route POST /documents
 * @desc Create a service document
 * @access Private
 */
router.post("/", documentController.createServiceDocument);

/**
 * @route PUT /documents/:id
 * @desc Update service document
 * @access Private
 * @param {string} id - Document ID
 */
router.put("/:id", documentController.updateServiceDocument);

/**
 * @route PATCH /documents/:id
 * @desc Update service document (for verification)
 * @access Private
 * @param {string} id - Document ID
 */
router.patch("/:id", documentController.verifyServiceDocument);

/**
 * @route DELETE /documents/:id
 * @desc Delete service document
 * @access Private
 * @param {string} id - Document ID
 */
router.delete("/:id", documentController.deleteServiceDocument);

export default router;
