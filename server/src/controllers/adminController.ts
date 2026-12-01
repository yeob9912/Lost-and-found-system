import { Response } from "express";
import { AuthRequest } from "../middleware/authMiddleware";
import User from "../models/User";
import Category from "../models/Category";
import Location from "../models/Location";
import ActivityLog from "../models/ActivityLog";
import LostItem from "../models/LostItem";
import FoundItem from "../models/FoundItem";
import Claim from "../models/Claim";
import { logActivity } from "../utils/logActivity";

const DEFAULT_CATEGORIES = [
    { name: "Electronics", description: "Phones, laptops, chargers, flash drives, and calculators" },
    { name: "Documents", description: "Student IDs, passports, certificates, and notebooks" },
    { name: "Bags & Luggage", description: "Backpacks, handbags, wallets, and pouches" },
    { name: "Clothing & Shoes", description: "Jackets, sweaters, hats, sunglasses, and footwear" },
    { name: "Accessories", description: "Watches, jewelry, eyeglasses, keys, and water bottles" },
    { name: "Books & Stationery", description: "Textbooks, novels, binders, and calculators" },
];

const DEFAULT_LOCATIONS = [
    { name: "Main Library", description: "ASTU Main Library building (all floors)" },
    { name: "Student Cafeteria", description: "Main student cafeteria and dining halls" },
    { name: "Student Dormitory Block A & B", description: "Student residential and hostel zones" },
    { name: "Academic Building Blocks (B500)", description: "Lecture halls, classrooms and labs" },
    { name: "Sports Complex & Stadium", description: "Football field, basketball court, and gym" },
    { name: "Administration Building", description: "Registrar, ICT center, and dean offices" },
];

// GET /api/admin/users  — list all users (admin only)
export const getAllUsers = async (req: AuthRequest, res: Response) => {
    try {
        const { search = "", role = "", page = "1", limit = "20" } = req.query as Record<string, string>;

        const filter: Record<string, unknown> = {};
        if (role && role !== "all") filter.role = role;
        if (search) {
            filter.$or = [
                { fullName: { $regex: search, $options: "i" } },
                { email: { $regex: search, $options: "i" } },
                { studentId: { $regex: search, $options: "i" } },
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);
        const [users, total] = await Promise.all([
            User.find(filter)
                .select("-password -profileImagePublicId")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(parseInt(limit)),
            User.countDocuments(filter),
        ]);

        return res.status(200).json({ success: true, users, total, page: parseInt(page), limit: parseInt(limit) });
    } catch (err) {
        console.error("getAllUsers error:", err);
        return res.status(500).json({ success: false, message: "Failed to fetch users." });
    }
};

// PATCH /api/admin/users/:id/role  — promote/demote
export const updateUserRole = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { role } = req.body;
        const normalizedRole = typeof role === "string" ? role.trim().toLowerCase() : "";

        if (!["student", "admin"].includes(normalizedRole)) {
            return res.status(400).json({ success: false, message: "Invalid role. Role must be 'student' or 'admin'." });
        }

        const user = await User.findByIdAndUpdate(id, { role: normalizedRole }, { new: true }).select("-password");
        if (!user) return res.status(404).json({ success: false, message: "User not found." });

        await logActivity({
            actorId: req.user?.userId,
            action: `Changed role of "${user.fullName}" to ${normalizedRole}`,
            module: "Users",
            type: "Update",
        });

        return res.status(200).json({ success: true, user, message: `User role updated to ${normalizedRole}.` });
    } catch (err) {
        console.error("updateUserRole error:", err);
        return res.status(500).json({ success: false, message: "Failed to update role." });
    }
};

// DELETE /api/admin/users/:id  — remove a user
export const deleteUser = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;

        // Prevent self-deletion
        if (req.user?.userId === id) {
            return res.status(400).json({ success: false, message: "You cannot delete your own account." });
        }

        const user = await User.findByIdAndDelete(id);
        if (!user) return res.status(404).json({ success: false, message: "User not found." });

        await logActivity({
            actorId: req.user?.userId,
            action: `Deleted user account "${user.fullName}" (${user.email})`,
            module: "Users",
            type: "Delete",
        });

        return res.status(200).json({ success: true, message: "User deleted successfully." });
    } catch (err) {
        console.error("deleteUser error:", err);
        return res.status(500).json({ success: false, message: "Failed to delete user." });
    }
};

// GET /api/admin/stats  — dashboard summary numbers and dynamic analytics
export const getAdminStats = async (_req: AuthRequest, res: Response) => {
    try {
        const LostItem = (await import("../models/LostItem")).default;
        const FoundItem = (await import("../models/FoundItem")).default;
        const Claim = (await import("../models/Claim")).default;

        const [
            totalUsers,
            totalLost,
            pendingLost,
            totalFound,
            pendingFound,
            totalClaims,
            pendingClaims,
            lostStatusCount,
            foundStatusCount,
            claimedStatusCount,
            lostReturnedCount,
            foundReturnedCount,
            claimCompletedCount,
        ] = await Promise.all([
            User.countDocuments(),
            LostItem.countDocuments(),
            LostItem.countDocuments({ approvalStatus: "pending" }),
            FoundItem.countDocuments(),
            FoundItem.countDocuments({ approvalStatus: "pending" }),
            Claim.countDocuments(),
            Claim.countDocuments({ status: "pending" }),
            LostItem.countDocuments({ status: "lost" }),
            FoundItem.countDocuments({ status: "available" }),
            Claim.countDocuments({ status: { $in: ["pending", "verification_requested", "response_submitted", "approved"] } }),
            LostItem.countDocuments({ status: "returned" }),
            FoundItem.countDocuments({ status: "returned" }),
            Claim.countDocuments({ status: "completed" }),
        ]);

        const returnedStatusCount = lostReturnedCount + foundReturnedCount + claimCompletedCount;

        // Dynamic 6-month recovery trend aggregation from database
        const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const now = new Date();
        const trendPromises = [];
        const monthLabels: string[] = [];

        for (let i = 5; i >= 0; i--) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const start = new Date(d.getFullYear(), d.getMonth(), 1);
            const end = new Date(d.getFullYear(), d.getMonth() + 1, 0, 23, 59, 59, 999);
            const label = `${monthNames[d.getMonth()]} ${d.getFullYear()}`;
            monthLabels.push(label);

            trendPromises.push(
                Promise.all([
                    LostItem.countDocuments({ status: "returned", updatedAt: { $gte: start, $lte: end } }),
                    FoundItem.countDocuments({ status: "returned", updatedAt: { $gte: start, $lte: end } }),
                    Claim.countDocuments({ status: "completed", updatedAt: { $gte: start, $lte: end } }),
                ])
            );
        }

        const trendResults = await Promise.all(trendPromises);
        const recoveryTrends = trendResults.map(([lCount, fCount, cCount], idx) => ({
            period: monthLabels[idx],
            recoveries: lCount + fCount + cCount,
        }));

        return res.status(200).json({
            success: true,
            stats: {
                totalUsers,
                totalLost,
                pendingLost,
                totalFound,
                pendingFound,
                totalItems: totalLost + totalFound,
                totalClaims,
                pendingClaims,
                lostVsFound: {
                    lost: totalLost,
                    found: totalFound,
                },
                statusDistribution: [
                    { status: "Lost", count: lostStatusCount, color: "#F43F5E" },
                    { status: "Found", count: foundStatusCount, color: "#F59E0B" },
                    { status: "Claimed", count: claimedStatusCount, color: "#0EA5E9" },
                    { status: "Returned", count: returnedStatusCount, color: "#10B981" },
                ],
                recoveryTrends,
            },
        });
    } catch (err) {
        console.error("getAdminStats error:", err);
        return res.status(500).json({ success: false, message: "Failed to fetch stats." });
    }
};

// ─── Categories ───────────────────────────────────────────────────────────────

export const getCategories = async (_req: AuthRequest, res: Response) => {
    try {
        let categories = await Category.find().sort({ createdAt: -1 });
        if (categories.length === 0) {
            await Category.insertMany(DEFAULT_CATEGORIES, { ordered: false }).catch(() => {});
            categories = await Category.find().sort({ createdAt: -1 });
        }

        const [lostItems, foundItems] = await Promise.all([
            LostItem.find().select("category"),
            FoundItem.find().select("category"),
        ]);

        const countMap = new Map<string, number>();
        [...lostItems, ...foundItems].forEach((item) => {
            const key = (item.category || "").trim().toLowerCase();
            if (key) countMap.set(key, (countMap.get(key) || 0) + 1);
        });

        const enriched = categories.map((cat) => ({
            _id: cat._id,
            id: cat._id.toString(),
            name: cat.name,
            description: cat.description,
            count: countMap.get(cat.name.trim().toLowerCase()) || 0,
            createdAt: cat.createdAt,
        }));

        return res.status(200).json({ success: true, categories: enriched });
    } catch (err) {
        console.error("getCategories error:", err);
        return res.status(500).json({ success: false, message: "Failed to fetch categories." });
    }
};

export const createCategory = async (req: AuthRequest, res: Response) => {
    try {
        const { name, description = "" } = req.body || {};
        if (!name || !String(name).trim()) {
            return res.status(400).json({ success: false, message: "Category name is required." });
        }

        const existing = await Category.findOne({ name: { $regex: `^${String(name).trim()}$`, $options: "i" } });
        if (existing) {
            return res.status(409).json({ success: false, message: "A category with this name already exists." });
        }

        const category = await Category.create({
            name: String(name).trim(),
            description: String(description).trim(),
        });

        await logActivity({
            actorId: req.user?.userId,
            action: `Created item category "${category.name}"`,
            module: "Categories",
            type: "Create",
        });

        return res.status(201).json({
            success: true,
            message: `Category "${category.name}" created.`,
            category: { _id: category._id, id: category._id.toString(), name: category.name, description: category.description, count: 0 },
        });
    } catch (err) {
        console.error("createCategory error:", err);
        return res.status(500).json({ success: false, message: "Failed to create category." });
    }
};

export const updateCategory = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { name, description = "" } = req.body || {};
        if (!name || !String(name).trim()) {
            return res.status(400).json({ success: false, message: "Category name is required." });
        }

        const category = await Category.findByIdAndUpdate(
            id,
            { name: String(name).trim(), description: String(description).trim() },
            { new: true }
        );
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found." });
        }

        await logActivity({
            actorId: req.user?.userId,
            action: `Updated item category "${category.name}"`,
            module: "Categories",
            type: "Update",
        });

        return res.status(200).json({
            success: true,
            message: `Category "${category.name}" updated.`,
            category,
        });
    } catch (err) {
        console.error("updateCategory error:", err);
        return res.status(500).json({ success: false, message: "Failed to update category." });
    }
};

export const deleteCategory = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const category = await Category.findByIdAndDelete(id);
        if (!category) {
            return res.status(404).json({ success: false, message: "Category not found." });
        }

        await logActivity({
            actorId: req.user?.userId,
            action: `Deleted item category "${category.name}"`,
            module: "Categories",
            type: "Delete",
        });

        return res.status(200).json({ success: true, message: `Category "${category.name}" deleted.` });
    } catch (err) {
        console.error("deleteCategory error:", err);
        return res.status(500).json({ success: false, message: "Failed to delete category." });
    }
};

// ─── Locations ────────────────────────────────────────────────────────────────

export const getLocations = async (_req: AuthRequest, res: Response) => {
    try {
        let locations = await Location.find().sort({ createdAt: -1 });
        if (locations.length === 0) {
            await Location.insertMany(DEFAULT_LOCATIONS, { ordered: false }).catch(() => {});
            locations = await Location.find().sort({ createdAt: -1 });
        }

        const [lostItems, foundItems] = await Promise.all([
            LostItem.find().select("location"),
            FoundItem.find().select("foundLocation"),
        ]);

        const allLocations = [
            ...lostItems.map((i) => (i.location || "").toLowerCase()),
            ...foundItems.map((i) => (i.foundLocation || "").toLowerCase()),
        ];

        const enriched = locations.map((loc) => {
            const needle = loc.name.trim().toLowerCase();
            const reports = allLocations.filter((l) => l.includes(needle) || needle.includes(l)).length;
            return {
                _id: loc._id,
                id: loc._id.toString(),
                name: loc.name,
                description: loc.description,
                reports,
                createdAt: loc.createdAt,
            };
        });

        return res.status(200).json({ success: true, locations: enriched });
    } catch (err) {
        console.error("getLocations error:", err);
        return res.status(500).json({ success: false, message: "Failed to fetch locations." });
    }
};

export const createLocation = async (req: AuthRequest, res: Response) => {
    try {
        const { name, description = "" } = req.body || {};
        if (!name || !String(name).trim()) {
            return res.status(400).json({ success: false, message: "Location name is required." });
        }

        const existing = await Location.findOne({ name: { $regex: `^${String(name).trim()}$`, $options: "i" } });
        if (existing) {
            return res.status(409).json({ success: false, message: "A location with this name already exists." });
        }

        const location = await Location.create({
            name: String(name).trim(),
            description: String(description).trim(),
        });

        await logActivity({
            actorId: req.user?.userId,
            action: `Added campus location "${location.name}"`,
            module: "Locations",
            type: "Create",
        });

        return res.status(201).json({
            success: true,
            message: `Location "${location.name}" added.`,
            location: { _id: location._id, id: location._id.toString(), name: location.name, description: location.description, reports: 0 },
        });
    } catch (err) {
        console.error("createLocation error:", err);
        return res.status(500).json({ success: false, message: "Failed to create location." });
    }
};

export const updateLocation = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const { name, description = "" } = req.body || {};
        if (!name || !String(name).trim()) {
            return res.status(400).json({ success: false, message: "Location name is required." });
        }

        const location = await Location.findByIdAndUpdate(
            id,
            { name: String(name).trim(), description: String(description).trim() },
            { new: true }
        );
        if (!location) {
            return res.status(404).json({ success: false, message: "Location not found." });
        }

        await logActivity({
            actorId: req.user?.userId,
            action: `Updated campus location "${location.name}"`,
            module: "Locations",
            type: "Update",
        });

        return res.status(200).json({
            success: true,
            message: `Location "${location.name}" updated.`,
            location,
        });
    } catch (err) {
        console.error("updateLocation error:", err);
        return res.status(500).json({ success: false, message: "Failed to update location." });
    }
};

export const deleteLocation = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const location = await Location.findByIdAndDelete(id);
        if (!location) {
            return res.status(404).json({ success: false, message: "Location not found." });
        }

        await logActivity({
            actorId: req.user?.userId,
            action: `Deleted campus location "${location.name}"`,
            module: "Locations",
            type: "Delete",
        });

        return res.status(200).json({ success: true, message: `Location "${location.name}" deleted.` });
    } catch (err) {
        console.error("deleteLocation error:", err);
        return res.status(500).json({ success: false, message: "Failed to delete location." });
    }
};

// ─── Activity Logs ────────────────────────────────────────────────────────────

export const getActivityLogs = async (req: AuthRequest, res: Response) => {
    try {
        const { module = "All", search = "", limit = "100" } = req.query as Record<string, string>;
        const filter: Record<string, unknown> = {};
        if (module && module !== "All") {
            filter.module = module;
        }
        if (search.trim()) {
            filter.$or = [
                { actorName: { $regex: search.trim(), $options: "i" } },
                { action: { $regex: search.trim(), $options: "i" } },
                { module: { $regex: search.trim(), $options: "i" } },
            ];
        }

        const logs = await ActivityLog.find(filter)
            .sort({ createdAt: -1 })
            .limit(Math.min(parseInt(limit) || 100, 300));

        return res.status(200).json({ success: true, logs });
    } catch (err) {
        console.error("getActivityLogs error:", err);
        return res.status(500).json({ success: false, message: "Failed to fetch activity logs." });
    }
};

export const deleteActivityLog = async (req: AuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const deleted = await ActivityLog.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: "Activity log not found." });
        }
        return res.status(200).json({ success: true, message: "Activity log deleted." });
    } catch (err) {
        console.error("deleteActivityLog error:", err);
        return res.status(500).json({ success: false, message: "Failed to delete activity log." });
    }
};

