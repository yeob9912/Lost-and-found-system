
import { Router } from "express";

import {
    createLostItem,
    getLostItems,
    getLostItemById,
    getMyLostItems,
    updateLostItem,
    deleteLostItem,
    getAllLostItemReports,
    approveLostItem,
    rejectLostItem,
    confirmLostItemReturn,
    toggleLostItemVisibility,
} from "../controllers/lostItemController";

import upload from "../middleware/uploadMiddleware";
import { protect, adminOnly, studentOnly } from "../middleware/authMiddleware";

const router = Router();

// PUBLIC ROUTES

// Get approved Lost Items
router.get("/", getLostItems);

// AUTHENTICATED STUDENT ROUTES (Admins manage lost items via admin routes)

// Important: Put /my-items before /:id
router.get("/my-items", protect, studentOnly, getMyLostItems);

// Submit a new Lost Item report
router.post(
    "/",
    protect,
    studentOnly,
    upload.single("image"),
    createLostItem
);

// Update own report
router.put(
    "/:id",
    protect,
    studentOnly,
    upload.single("image"),
    updateLostItem
);

// Delete own report
router.delete("/:id", protect, studentOnly, deleteLostItem);

// ADMIN ROUTES

// Get all reports, including pending and rejected
router.get(
    "/admin/reports",
    protect,
    adminOnly,
    getAllLostItemReports
);

// Approve a report
router.patch(
    "/admin/:id/approve",
    protect,
    adminOnly,
    approveLostItem
);

// Reject a report
router.patch(
    "/admin/:id/reject",
    protect,
    adminOnly,
    rejectLostItem
);

// Confirm successful return
router.patch(
    "/admin/:id/confirm-return",
    protect,
    adminOnly,
    confirmLostItemReturn
);

// Admin: toggle public visibility (hide / show on public Lost Items page)
router.patch(
    "/admin/:id/visibility",
    protect,
    adminOnly,
    toggleLostItemVisibility
);

// Admin: delete any lost item report
router.delete(
    "/admin/:id",
    protect,
    adminOnly,
    deleteLostItem
);

// Get one approved public item
router.get("/:id", getLostItemById);

export default router;
