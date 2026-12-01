import { Router } from "express";
import { protect, adminOnly, studentOnly } from "../middleware/authMiddleware";
import {
    submitContactMessage,
    getMyContactMessages,
    getAllContactMessages,
    replyToContactMessage,
    updateContactMessageStatus,
    deleteContactMessage,
} from "../controllers/contactController";

const router = Router();

// Public / Student submission directly to Admin
router.post("/", submitContactMessage);
router.get("/my-messages", protect, studentOnly, getMyContactMessages);

// Admin message management
router.get("/admin", protect, adminOnly, getAllContactMessages);
router.patch("/admin/:id/reply", protect, adminOnly, replyToContactMessage);
router.patch("/admin/:id/status", protect, adminOnly, updateContactMessageStatus);
router.delete("/admin/:id", protect, adminOnly, deleteContactMessage);

export default router;

