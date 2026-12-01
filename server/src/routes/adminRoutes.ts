import { Router } from "express";
import { protect, adminOnly } from "../middleware/authMiddleware";
import {
    getAllUsers,
    updateUserRole,
    deleteUser,
    getAdminStats,
    getCategories,
    createCategory,
    updateCategory,
    deleteCategory,
    getLocations,
    createLocation,
    updateLocation,
    deleteLocation,
    getActivityLogs,
    deleteActivityLog,
} from "../controllers/adminController";

const router = Router();

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// Dashboard stats
router.get("/stats", getAdminStats);

// User management
router.get("/users", getAllUsers);
router.patch("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);

// Categories management
router.get("/categories", getCategories);
router.post("/categories", createCategory);
router.patch("/categories/:id", updateCategory);
router.delete("/categories/:id", deleteCategory);

// Locations management
router.get("/locations", getLocations);
router.post("/locations", createLocation);
router.patch("/locations/:id", updateLocation);
router.delete("/locations/:id", deleteLocation);

// Activity logs
router.get("/activity-logs", getActivityLogs);
router.delete("/activity-logs/:id", deleteActivityLog);

export default router;
