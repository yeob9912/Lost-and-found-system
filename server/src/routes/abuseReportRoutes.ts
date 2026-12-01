import { Router } from "express";
import { protect, adminOnly, studentOnly } from "../middleware/authMiddleware";
import {
    createAbuseReport,
    getMyAbuseReports,
    getAllAbuseReports,
    updateAbuseReportStatus,
    deleteAbuseReport,
} from "../controllers/abuseReportController";

const router = Router();

// Student routes
router.post("/", protect, studentOnly, createAbuseReport);
router.get("/my-reports", protect, studentOnly, getMyAbuseReports);

// Admin routes
router.get("/admin", protect, adminOnly, getAllAbuseReports);
router.patch("/admin/:id/status", protect, adminOnly, updateAbuseReportStatus);
router.delete("/admin/:id", protect, adminOnly, deleteAbuseReport);

export default router;

