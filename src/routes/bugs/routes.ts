import { Router } from "express";
import * as bugReportController from "./controller";
import { protectedRoute } from "../../middleware/auth-user";

const router = Router();


// Protected routes
router.use(protectedRoute);

// User routes
router.post("/", bugReportController.createBugReport);
router.get("/my-reports", bugReportController.getUserBugReports);
router.get("/:id", bugReportController.getBugReportById);
router.put("/:id", bugReportController.updateBugReport);
router.delete("/:id", bugReportController.deleteBugReport);

// Admin routes (require admin role)
router.get("/", bugReportController.getAllBugReports);
router.patch("/:id/status", bugReportController.updateBugReportStatus);
router.get("/stats/overview", bugReportController.getBugReportStats);

export default router; 