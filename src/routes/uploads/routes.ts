import express from "express";
import multer from "multer";
import {
  testCloudinaryConfig,
  getCloudinaryUploadInfo,
  uploadFileToCloudinary,
  deleteFileFromCloudinary,
  getUploadById,
  getUploadsByUser,
  getUploadByPublicId,
} from "./controller";
import { protectedRoute } from "../../middleware/auth-user";

const router = express.Router();

//! PROTECTED ROUTES
router.use(protectedRoute);

// Set up multer for file upload with size limits
// Set up multer for file upload with size limits
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
  },
  fileFilter: (req, file, cb) => {
    
    // Accept images and documents
    if (
      file.mimetype.startsWith("image/") ||
      file.mimetype === "application/pdf" ||
      file.mimetype === "application/msword" ||
      file.mimetype === "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type: ${file.mimetype}. Only images and documents are allowed.`));
    }
  },
});

/**
 * @route POST /api/upload/cloudinary
 * @desc Upload a file to Cloudinary and save to database
 * @access Private
 * @body {file} - File to upload (multipart/form-data)
 * @body {folder} - Optional folder name
 * @body {resource_type} - Optional resource type (image, video, raw, auto)
 * @body {transformation} - Optional transformation JSON string
 * @body {public_id} - Optional public ID
 */
router.post("/cloudinary", upload.single("file"), uploadFileToCloudinary);

/**
 * @route GET /api/upload/cloudinary/test
 * @desc Test Cloudinary configuration
 * @access Private
 */
router.get("/cloudinary/test", testCloudinaryConfig);

/**
 * @route GET /api/upload/cloudinary/info
 * @desc Get Cloudinary upload info for unsigned uploads
 * @access Private
 */
router.get("/cloudinary/info", getCloudinaryUploadInfo);

/**
 * @route DELETE /api/upload/:uploadId
 * @desc Delete a file from Cloudinary and update database
 * @access Private
 * @param {string} uploadId - Upload ID from database
 */
router.delete("/:uploadId", deleteFileFromCloudinary);

/**
 * @route GET /api/upload/:uploadId
 * @desc Get upload by ID
 * @access Private
 * @param {string} uploadId - Upload ID
 */
router.get("/:uploadId", getUploadById);

/**
 * @route GET /api/upload/user/uploads
 * @desc Get uploads by authenticated user
 * @access Private
 */
router.get("/user/uploads", getUploadsByUser);

/**
 * @route GET /api/upload/public/:publicId
 * @desc Get upload by public ID
 * @access Private
 * @param {string} publicId - Public ID of the file
 */
router.get("/public/:publicId", getUploadByPublicId);

export default router;
