import { Response } from "express";
import mongoose from "mongoose";
import { AuthRequest } from "../middleware/authMiddleware";
import AbuseReport from "../models/AbuseReport";
import LostItem from "../models/LostItem";
import FoundItem from "../models/FoundItem";
import User from "../models/User";
import Notification from "../models/Notification";
import { logActivity } from "../utils/logActivity";

// STUDENT: Submit a new abuse report against an item post or user
export const createAbuseReport = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: "Authentication required." });
        }

        const { targetType = "Other", targetId, targetLabel, reason, details, abuserName } = req.body || {};

        if (!reason || !String(reason).trim()) {
            return res.status(400).json({ success: false, message: "Please select or enter a reason for the report." });
        }

        if (!details || !String(details).trim()) {
            return res.status(400).json({ success: false, message: "Please provide details explaining the issue." });
        }

        let resolvedTargetLabel = targetLabel ? String(targetLabel).trim() : "Reported Content";
        let resolvedAbuserName = abuserName ? String(abuserName).trim() : "Unknown User";
        let reportedUserId: mongoose.Types.ObjectId | undefined;

        if (targetId && mongoose.Types.ObjectId.isValid(String(targetId))) {
            if (targetType === "LostItem") {
                const item = await LostItem.findById(targetId).populate("reportedBy", "fullName");
                if (item) {
                    resolvedTargetLabel = `Lost Item Post: ${item.name}`;
                    const owner = item.reportedBy as unknown as { _id?: mongoose.Types.ObjectId; fullName?: string } | null;
                    if (owner?._id) reportedUserId = owner._id;
                    if (owner?.fullName) resolvedAbuserName = owner.fullName;
                }
            } else if (targetType === "FoundItem") {
                const item = await FoundItem.findById(targetId).populate("reportedBy", "fullName");
                if (item) {
                    resolvedTargetLabel = `Found Item Post: ${item.name}`;
                    const owner = item.reportedBy as unknown as { _id?: mongoose.Types.ObjectId; fullName?: string } | null;
                    if (owner?._id) reportedUserId = owner._id;
                    if (owner?.fullName) resolvedAbuserName = owner.fullName;
                }
            }
        }

        const report = await AbuseReport.create({
            reporter: userId,
            reportedUser: reportedUserId,
            abuserName: resolvedAbuserName,
            targetType: ["LostItem", "FoundItem", "Claim", "User", "Other"].includes(targetType) ? targetType : "Other",
            targetId: targetId ? String(targetId) : undefined,
            targetLabel: resolvedTargetLabel,
            reason: String(reason).trim(),
            details: String(details).trim(),
            status: "Pending",
        });

        const admins = await User.find({ role: "admin" }).select("_id");
        await Promise.all(
            admins.map((admin) =>
                Notification.create({
                    recipient: admin._id,
                    sender: userId,
                    title: "New Abuse Report",
                    message: `A student flagged "${resolvedTargetLabel}" for: ${String(reason).trim()}.`,
                    type: "ABUSE_REPORT_SUBMITTED",
                    relatedEntityType: "AbuseReport",
                    relatedEntityId: report._id,
                    isRead: false,
                }).catch((e) => console.error("Abuse notification error:", e))
            )
        );

        await logActivity({
            actorId: userId,
            action: `Reported abuse on ${resolvedTargetLabel} (${String(reason).trim()})`,
            module: "Abuse Reports",
            type: "Create",
        });

        return res.status(201).json({
            success: true,
            message: "Abuse report submitted. Campus administrators will review it shortly.",
            report,
        });
    } catch (error) {
        console.error("createAbuseReport error:", error);
        return res.status(500).json({ success: false, message: "Failed to submit abuse report." });
    }
};

// STUDENT: List current user's abuse reports
export const getMyAbuseReports = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: "Authentication required." });
        }

        const reports = await AbuseReport.find({ reporter: userId }).sort({ createdAt: -1 });
        return res.status(200).json({ success: true, reports });
    } catch (error) {
        console.error("getMyAbuseReports error:", error);
        return res.status(500).json({ success: false, message: "Failed to fetch your abuse reports." });
    }
};

// ADMIN: List all abuse reports
export const getAllAbuseReports = async (req: AuthRequest, res: Response) => {
    try {
        const { status, search = "" } = req.query as Record<string, string>;
        const filter: Record<string, unknown> = {};

        if (status && status !== "All") {
            filter.status = status;
        }
        if (search.trim()) {
            filter.$or = [
                { abuserName: { $regex: search.trim(), $options: "i" } },
                { targetLabel: { $regex: search.trim(), $options: "i" } },
                { reason: { $regex: search.trim(), $options: "i" } },
                { details: { $regex: search.trim(), $options: "i" } },
            ];
        }

        const reports = await AbuseReport.find(filter)
            .populate("reporter", "fullName email studentId")
            .populate("reportedUser", "fullName email studentId")
            .populate("reviewedBy", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, reports });
    } catch (error) {
        console.error("getAllAbuseReports error:", error);
        return res.status(500).json({ success: false, message: "Failed to fetch abuse reports." });
    }
};

// ADMIN: Update abuse report status
export const updateAbuseReportStatus = async (req: AuthRequest, res: Response) => {
    try {
        const adminId = req.user?.userId;
        const { id } = req.params;
        const { status, resolutionNote } = req.body || {};

        if (!["Pending", "Under Review", "Resolved", "Dismissed"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status value." });
        }

        const report = await AbuseReport.findByIdAndUpdate(
            id,
            {
                status,
                reviewedBy: adminId,
                reviewedAt: new Date(),
                ...(resolutionNote !== undefined ? { resolutionNote: String(resolutionNote).trim() } : {}),
            },
            { new: true }
        )
            .populate("reporter", "fullName email studentId")
            .populate("reportedUser", "fullName email studentId");

        if (!report) {
            return res.status(404).json({ success: false, message: "Abuse report not found." });
        }

        if (status === "Resolved" || status === "Dismissed") {
            const reporterId = (report.reporter as unknown as { _id?: mongoose.Types.ObjectId })?._id || report.reporter;
            if (reporterId) {
                await Notification.create({
                    recipient: reporterId,
                    sender: adminId,
                    title: `Abuse Report ${status}`,
                    message: `Your abuse report regarding "${report.targetLabel}" has been marked as ${status}.`,
                    type: "ABUSE_REPORT_UPDATED",
                    relatedEntityType: "AbuseReport",
                    relatedEntityId: report._id,
                    isRead: false,
                }).catch((e) => console.error("Abuse status notification error:", e));
            }
        }

        await logActivity({
            actorId: adminId,
            action: `Marked abuse report on "${report.targetLabel}" as ${status}`,
            module: "Abuse Reports",
            type: status === "Resolved" ? "Resolve" : "Update",
        });

        return res.status(200).json({
            success: true,
            message: `Abuse report updated to ${status}.`,
            report,
        });
    } catch (error) {
        console.error("updateAbuseReportStatus error:", error);
        return res.status(500).json({ success: false, message: "Failed to update abuse report." });
    }
};

// ADMIN: Delete abuse report
export const deleteAbuseReport = async (req: AuthRequest, res: Response) => {
    try {
        const adminId = req.user?.userId;
        const { id } = req.params;

        const report = await AbuseReport.findByIdAndDelete(id);
        if (!report) {
            return res.status(404).json({ success: false, message: "Abuse report not found." });
        }

        await logActivity({
            actorId: adminId,
            action: `Deleted abuse report for "${report.targetLabel}"`,
            module: "Abuse Reports",
            type: "Delete",
        });

        return res.status(200).json({ success: true, message: "Abuse report removed." });
    } catch (error) {
        console.error("deleteAbuseReport error:", error);
        return res.status(500).json({ success: false, message: "Failed to delete abuse report." });
    }
};

