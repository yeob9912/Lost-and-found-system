import { Request, Response } from "express";
import mongoose from "mongoose";

import Claim from "../models/Claim";
import FoundItem from "../models/FoundItem";
import LostItem from "../models/LostItem";
import User from "../models/User";
import Notification from "../models/Notification";
import cloudinary from "../config/cloudinary";
import { logActivity } from "../utils/logActivity";

// Ensure partial unique indexes match updated Claim schema
Claim.syncIndexes().catch((err) => {
    console.warn("Claim index sync notice:", err?.message || err);
});

interface AuthRequest extends Request {
    user?: {
        userId?: string;
        id?: string;
        _id?: string;
        role?: string;
    };
}

const getUserId = (req: AuthRequest): string => {
    return req.user?.userId || req.user?.id || req.user?._id || "";
};

const isAdmin = (req: AuthRequest): boolean => {
    return req.user?.role === "admin";
};

type ClaimNotificationType =
    | "CLAIM_SUBMITTED"
    | "CLAIM_APPROVED"
    | "CLAIM_REJECTED"
    | "FOUND_MATCH_SUBMITTED"
    | "FOUND_MATCH_APPROVED"
    | "FOUND_MATCH_REJECTED"
    | "VERIFICATION_REQUESTED"
    | "VERIFICATION_RESPONSE_SUBMITTED"
    | "ITEM_RETURNED";

const sendNotification = async (
    userId: string,
    title: string,
    message: string,
    relatedId: string,
    type: ClaimNotificationType = "CLAIM_SUBMITTED",
    relatedEntityType: "Claim" | "FoundMatch" = "Claim"
) => {
    try {
        await Notification.create({
            recipient: userId,
            title,
            message,
            type,
            relatedEntityType,
            relatedEntityId: relatedId,
            isRead: false,
        });
    } catch (error) {
        console.error("Claim notification error:", error);
    }
};

const uploadEvidence = async (files: Express.Multer.File[]) => {
    const uploaded: { url: string; publicId: string }[] = [];

    for (const file of files) {
        try {
            const result = await new Promise<{
                url: string;
                publicId: string;
            }>((resolve, reject) => {
                const stream = cloudinary.uploader.upload_stream(
                    {
                        folder: "astu-lost-and-found/claim-evidence",
                        resource_type: "image",
                    },
                    (error, res) => {
                        if (error || !res) {
                            return reject(error || new Error("Upload failed"));
                        }
                        resolve({
                            url: res.secure_url,
                            publicId: res.public_id,
                        });
                    }
                );

                stream.end(file.buffer);
            });

            uploaded.push(result);
        } catch (err) {
            // Fall back to base64 data URI when Cloudinary is unavailable locally
            console.warn("Cloudinary evidence upload fallback:", (err as Error)?.message || err);
            const mime = file.mimetype || "image/png";
            const base64 = file.buffer.toString("base64");
            uploaded.push({
                url: `data:${mime};base64,${base64}`,
                publicId: "local-inline",
            });
        }
    }

    return uploaded;
};

const deleteEvidence = async (files: { publicId: string }[]) => {
    await Promise.all(
        files
            .filter((f) => f.publicId && f.publicId !== "local-inline")
            .map(async (file) => {
                try {
                    await cloudinary.uploader.destroy(file.publicId);
                } catch (error) {
                    console.error("Evidence deletion error:", error);
                }
            })
    );
};

// USER: Submit a claim request (for FoundItem) or found-match report (for LostItem)
export const createClaim = async (req: AuthRequest, res: Response) => {
    let uploadedEvidence: { url: string; publicId: string }[] = [];

    try {
        const userId = getUserId(req);
        const body = req.body || {};
        const rawMode = String(body.claimType || body.mode || "claim").toLowerCase();
        const isMatch = rawMode === "match";

        const foundItemId = isMatch ? undefined : body.foundItemId || body.itemId || body.item;
        const lostItemId = isMatch ? body.lostItemId || body.itemId || body.item : undefined;
        const explanation = body.explanation || body.description || body.claimMessage;
        const contactPhone = body.contactPhone || body.phoneNumber;
        const incidentDate = body.incidentDate || body.date;
        const incidentLocation = body.incidentLocation || body.location;

        if (!userId) {
            return res.status(401).json({ message: "Authentication required." });
        }

        const targetId = isMatch ? lostItemId : foundItemId;
        if (!targetId || !mongoose.Types.ObjectId.isValid(String(targetId))) {
            return res.status(400).json({
                message: isMatch ? "Invalid lost-item ID." : "Invalid found-item ID.",
            });
        }

        if (!explanation || !String(explanation).trim()) {
            return res.status(400).json({
                message: isMatch
                    ? "Please describe how and where you found this item."
                    : "Please explain why you believe this item belongs to you.",
            });
        }

        const files = (req.files as Express.Multer.File[]) || [];

        if (isMatch) {
            const lostItem = await LostItem.findOne({
                _id: lostItemId,
                approvalStatus: "approved",
                status: { $in: ["lost", "match_found"] },
            });

            if (!lostItem) {
                return res.status(404).json({
                    message: "This lost item is not open for match reports.",
                });
            }

            const existingMatch = await Claim.findOne({
                lostItem: lostItemId,
                claimedBy: userId,
                status: { $nin: ["rejected", "completed"] },
            });

            if (existingMatch) {
                return res.status(409).json({
                    message: "You have already submitted an active match report for this lost item.",
                });
            }

            uploadedEvidence = await uploadEvidence(files);

            const parsedDate = incidentDate ? new Date(incidentDate) : undefined;
            const claim = await Claim.create({
                claimType: "match",
                lostItem: lostItemId,
                claimedBy: userId,
                explanation: String(explanation).trim(),
                contactPhone: contactPhone ? String(contactPhone).trim() : undefined,
                incidentDate: parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate : undefined,
                incidentLocation: incidentLocation ? String(incidentLocation).trim() : undefined,
                ownershipEvidence: uploadedEvidence,
                status: "pending",
            });

            // Sync total submitted claim/match count on the lost item
            const totalLostClaims = await Claim.countDocuments({ lostItem: lostItem._id });
            lostItem.claimCount = totalLostClaims;
            await lostItem.save();

            const admins = await User.find({ role: "admin" }).select("_id");
            await Promise.all([
                ...admins.map((admin) =>
                    sendNotification(
                        admin._id.toString(),
                        "New Found Match Reported",
                        `A student reported finding a match for lost item "${lostItem.name}".`,
                        claim._id.toString(),
                        "FOUND_MATCH_SUBMITTED",
                        "FoundMatch"
                    )
                ),
                lostItem.reportedBy.toString() !== userId
                    ? sendNotification(
                          lostItem.reportedBy.toString(),
                          "Possible Match Reported",
                          `Someone reported finding your lost item "${lostItem.name}". Admin verification is underway.`,
                          claim._id.toString(),
                          "FOUND_MATCH_SUBMITTED",
                          "FoundMatch"
                      )
                    : Promise.resolve(),
            ]);

            await logActivity({
                actorId: userId,
                action: `Reported a found match for lost item "${lostItem.name}"`,
                module: "Claims",
                type: "Create",
            });

            return res.status(201).json({
                message: "Match report submitted successfully. Waiting for admin verification.",
                claim,
            });
        }

        // Standard Found Item Claim: allow multiple students to submit claims on available or claimed items
        const foundItem = await FoundItem.findOne({
            _id: foundItemId,
            approvalStatus: "approved",
            status: { $in: ["available", "claimed"] },
            isHidden: { $ne: true },
        });

        if (!foundItem) {
            return res.status(404).json({
                message: "This found item is not available for claiming.",
            });
        }

        const existingClaim = await Claim.findOne({
            foundItem: foundItemId,
            claimedBy: userId,
            status: { $nin: ["rejected", "completed"] },
        });

        if (existingClaim) {
            return res.status(409).json({
                message: "You already have an active claim for this item.",
            });
        }

        uploadedEvidence = await uploadEvidence(files);

        const parsedDate = incidentDate ? new Date(incidentDate) : undefined;
        const claim = await Claim.create({
            claimType: "claim",
            foundItem: foundItemId,
            claimedBy: userId,
            explanation: String(explanation).trim(),
            contactPhone: contactPhone ? String(contactPhone).trim() : undefined,
            incidentDate: parsedDate && !isNaN(parsedDate.getTime()) ? parsedDate : undefined,
            incidentLocation: incidentLocation ? String(incidentLocation).trim() : undefined,
            ownershipEvidence: uploadedEvidence,
            status: "pending",
        });

        // Automatically mark found item as Claimed and sync total submitted claim count
        const totalSubmittedClaims = await Claim.countDocuments({ foundItem: foundItem._id });
        foundItem.status = "claimed";
        foundItem.claimCount = totalSubmittedClaims;
        await foundItem.save();

        const admins = await User.find({ role: "admin" }).select("_id");
        await Promise.all(
            admins.map((admin) =>
                sendNotification(
                    admin._id.toString(),
                    "New Claim Request",
                    `A student has submitted a claim for "${foundItem.name}".`,
                    claim._id.toString(),
                    "CLAIM_SUBMITTED",
                    "Claim"
                )
            )
        );

        await logActivity({
            actorId: userId,
            action: `Submitted ownership claim for found item "${foundItem.name}"`,
            module: "Claims",
            type: "Create",
        });

        return res.status(201).json({
            message: "Claim request submitted successfully. Waiting for admin review.",
            claim,
        });
    } catch (error) {
        await deleteEvidence(uploadedEvidence);
        console.error("Create claim error:", error);
        return res.status(500).json({ message: "Failed to submit claim request." });
    }
};

// USER: View own claims & match reports
export const getMyClaims = async (req: AuthRequest, res: Response) => {
    try {
        const userId = getUserId(req);

        if (!userId) {
            return res.status(401).json({ message: "Authentication required." });
        }

        const claims = await Claim.find({ claimedBy: userId })
            .populate("foundItem", "name category foundLocation foundDate image status description")
            .populate("lostItem", "name category location date image status description")
            .populate("reviewedBy", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({ claims });
    } catch (error) {
        console.error("Get my claims error:", error);
        return res.status(500).json({ message: "Failed to retrieve your claims." });
    }
};

// USER or ADMIN: View a claim and its conversation
export const getClaimById = async (req: AuthRequest, res: Response) => {
    try {
        const userId = getUserId(req);
        const { id } = req.params;

        if (!userId) {
            return res.status(401).json({ message: "Authentication required." });
        }

        if (!mongoose.Types.ObjectId.isValid(id as string)) {
            return res.status(400).json({ message: "Invalid claim ID." });
        }

        const claim = await Claim.findById(id)
            .populate("foundItem")
            .populate("lostItem")
            .populate("claimedBy", "fullName email studentId phone")
            .populate("reviewedBy", "fullName email")
            .populate("verificationMessages.sender", "fullName email");

        if (!claim) {
            return res.status(404).json({ message: "Claim not found." });
        }

        if (!isAdmin(req) && claim.claimedBy._id.toString() !== userId) {
            return res.status(403).json({ message: "You are not allowed to view this claim." });
        }

        return res.status(200).json({ claim });
    } catch (error) {
        console.error("Get claim error:", error);
        return res.status(500).json({ message: "Failed to retrieve claim." });
    }
};

// USER: Reply to admin with additional information/evidence
export const replyToClaim = async (req: AuthRequest, res: Response) => {
    let uploadedEvidence: { url: string; publicId: string }[] = [];

    try {
        const userId = getUserId(req);
        const { id } = req.params;
        const { message } = req.body || {};

        if (!userId) {
            return res.status(401).json({ message: "Authentication required." });
        }

        if (!mongoose.Types.ObjectId.isValid(id as string)) {
            return res.status(400).json({ message: "Invalid claim ID." });
        }

        const claim = await Claim.findById(id);

        if (!claim) {
            return res.status(404).json({ message: "Claim not found." });
        }

        if (claim.claimedBy.toString() !== userId) {
            return res.status(403).json({ message: "Only the claimant can reply." });
        }

        if (!["verification_requested", "response_submitted"].includes(claim.status)) {
            return res.status(400).json({
                message: "You can reply only when additional verification has been requested.",
            });
        }

        const files = (req.files as Express.Multer.File[]) || [];

        if (!message?.trim() && files.length === 0) {
            return res.status(400).json({
                message: "Please provide a message or supporting evidence.",
            });
        }

        uploadedEvidence = await uploadEvidence(files);

        claim.verificationMessages.push({
            sender: new mongoose.Types.ObjectId(userId),
            senderRole: "user",
            message: message?.trim() || "Additional evidence submitted.",
            attachments: uploadedEvidence,
            createdAt: new Date(),
        });

        claim.status = "response_submitted";
        claim.lastResponseAt = new Date();

        await claim.save();

        const admins = await User.find({ role: "admin" }).select("_id");
        await Promise.all(
            admins.map((admin) =>
                sendNotification(
                    admin._id.toString(),
                    "Claim Verification Response",
                    "A claimant has submitted additional verification information.",
                    claim._id.toString(),
                    "VERIFICATION_RESPONSE_SUBMITTED"
                )
            )
        );

        await logActivity({
            actorId: userId,
            action: `Submitted verification response for claim #${claim._id.toString().slice(-6).toUpperCase()}`,
            module: "Claims",
            type: "Update",
        });

        return res.status(200).json({
            message: "Your verification response was submitted successfully.",
            claim,
        });
    } catch (error) {
        await deleteEvidence(uploadedEvidence);
        console.error("Reply to claim error:", error);
        return res.status(500).json({ message: "Failed to submit verification response." });
    }
};

// ADMIN: View all claim requests
export const getAllClaims = async (req: AuthRequest, res: Response) => {
    try {
        if (!isAdmin(req)) {
            return res.status(403).json({ message: "Admin access required." });
        }

        const { status } = req.query as Record<string, string>;
        const filter: Record<string, unknown> = {};
        if (status && status !== "all") {
            filter.status = status;
        }

        const claims = await Claim.find(filter)
            .populate("foundItem", "name category foundLocation foundDate image status reportedBy")
            .populate("lostItem", "name category location date image status reportedBy")
            .populate("claimedBy", "fullName email studentId phone")
            .populate("reviewedBy", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({ claims });
    } catch (error) {
        console.error("Get all claims error:", error);
        return res.status(500).json({ message: "Failed to retrieve claim requests." });
    }
};

// ADMIN: Request more ownership verification
export const requestClaimVerification = async (req: AuthRequest, res: Response) => {
    try {
        const adminId = getUserId(req);
        const { id } = req.params;
        const { message } = req.body || {};

        if (!isAdmin(req) || !adminId) {
            return res.status(403).json({ message: "Admin access required." });
        }

        if (!message?.trim()) {
            return res.status(400).json({
                message: "Please explain what additional evidence is required.",
            });
        }

        const claim = await Claim.findById(id);
        if (!claim) {
            return res.status(404).json({ message: "Claim not found." });
        }

        if (!["pending", "response_submitted"].includes(claim.status)) {
            return res.status(400).json({
                message: "Additional verification cannot be requested at this stage.",
            });
        }

        claim.verificationMessages.push({
            sender: new mongoose.Types.ObjectId(adminId),
            senderRole: "admin",
            message: message.trim(),
            attachments: [],
            createdAt: new Date(),
        });

        claim.status = "verification_requested";
        claim.verificationRequestedAt = new Date();
        await claim.save();

        await sendNotification(
            claim.claimedBy.toString(),
            "Additional Verification Required",
            message.trim(),
            claim._id.toString(),
            "VERIFICATION_REQUESTED"
        );

        await logActivity({
            actorId: adminId,
            action: `Requested additional verification for claim #${claim._id.toString().slice(-6).toUpperCase()}`,
            module: "Claims",
            type: "Update",
        });

        return res.status(200).json({
            message: "Additional verification requested successfully.",
            claim,
        });
    } catch (error) {
        console.error("Request claim verification error:", error);
        return res.status(500).json({ message: "Failed to request additional verification." });
    }
};

// ADMIN: Approve a claim or found-match report
export const approveClaim = async (req: AuthRequest, res: Response) => {
    try {
        const adminId = getUserId(req);
        const { id } = req.params;

        if (!isAdmin(req) || !adminId) {
            return res.status(403).json({ message: "Admin access required." });
        }

        const claim = await Claim.findById(id);
        if (!claim) {
            return res.status(404).json({ message: "Claim not found." });
        }

        if (!["pending", "verification_requested", "response_submitted"].includes(claim.status)) {
            return res.status(400).json({
                message: "This claim cannot be approved at its current stage.",
            });
        }

        if (claim.claimType === "match" && claim.lostItem) {
            const lostItem = await LostItem.findOne({
                _id: claim.lostItem,
                approvalStatus: "approved",
                status: { $in: ["lost", "match_found"] },
            });

            if (!lostItem) {
                return res.status(409).json({
                    message: "This lost item is no longer active.",
                });
            }

            const otherApproved = await Claim.findOne({
                lostItem: claim.lostItem,
                _id: { $ne: claim._id },
                status: { $in: ["approved", "completed"] },
            });

            if (otherApproved) {
                return res.status(409).json({
                    message: "Another match has already been approved for this item.",
                });
            }

            claim.status = "approved";
            claim.reviewedBy = new mongoose.Types.ObjectId(adminId);
            claim.reviewedAt = new Date();
            lostItem.status = "match_found";

            await claim.save();
            await lostItem.save();

            await sendNotification(
                claim.claimedBy.toString(),
                "Found Match Approved",
                `Your match report for "${lostItem.name}" was verified. Please coordinate handover with Campus Security / Admin.`,
                claim._id.toString(),
                "FOUND_MATCH_APPROVED",
                "FoundMatch"
            );

            await sendNotification(
                lostItem.reportedBy.toString(),
                "Match Verified for Your Lost Item",
                `Great news! A match for your lost item "${lostItem.name}" has been verified by admin. Please prepare to collect it.`,
                claim._id.toString(),
                "FOUND_MATCH_APPROVED",
                "FoundMatch"
            );

            await logActivity({
                actorId: adminId,
                action: `Approved match report for lost item "${lostItem.name}"`,
                module: "Claims",
                type: "Update",
            });

            return res.status(200).json({
                message: "Match approved successfully. Owner notified for handover.",
                claim,
            });
        }

        // Standard Found Item Claim
        const foundItem = await FoundItem.findOne({
            _id: claim.foundItem,
            approvalStatus: "approved",
            status: { $in: ["available", "claimed"] },
        });

        if (!foundItem) {
            return res.status(409).json({
                message: "This found item is no longer active.",
            });
        }

        const otherApprovedClaim = await Claim.findOne({
            foundItem: claim.foundItem,
            _id: { $ne: claim._id },
            status: { $in: ["approved", "completed"] },
        });

        if (otherApprovedClaim) {
            return res.status(409).json({
                message: "Another claim has already been approved for this item.",
            });
        }

        claim.status = "approved";
        claim.reviewedBy = new mongoose.Types.ObjectId(adminId);
        claim.reviewedAt = new Date();
        foundItem.status = "claimed";

        await claim.save();
        await foundItem.save();

        await sendNotification(
            claim.claimedBy.toString(),
            "Claim Approved",
            `Your claim for "${foundItem.name}" has been approved. Please follow the handover instructions from the university.`,
            claim._id.toString(),
            "CLAIM_APPROVED",
            "Claim"
        );

        await sendNotification(
            foundItem.reportedBy.toString(),
            "Claim Approved",
            `A claim for your found item "${foundItem.name}" has been approved. Please coordinate with the university for the handover.`,
            claim._id.toString(),
            "CLAIM_APPROVED",
            "Claim"
        );

        await logActivity({
            actorId: adminId,
            action: `Approved claim for found item "${foundItem.name}"`,
            module: "Claims",
            type: "Update",
        });

        return res.status(200).json({
            message: "Claim approved successfully. Physical handover is still required.",
            claim,
        });
    } catch (error) {
        console.error("Approve claim error:", error);
        return res.status(500).json({ message: "Failed to approve claim." });
    }
};

// ADMIN: Reject a claim or match report
export const rejectClaim = async (req: AuthRequest, res: Response) => {
    try {
        const adminId = getUserId(req);
        const { id } = req.params;
        const { reason } = req.body || {};

        if (!isAdmin(req) || !adminId) {
            return res.status(403).json({ message: "Admin access required." });
        }

        if (!reason?.trim()) {
            return res.status(400).json({ message: "Please provide a rejection reason." });
        }

        const claim = await Claim.findById(id);
        if (!claim) {
            return res.status(404).json({ message: "Claim not found." });
        }

        if (!["pending", "verification_requested", "response_submitted"].includes(claim.status)) {
            return res.status(400).json({
                message: "This claim cannot be rejected at its current stage.",
            });
        }

        claim.status = "rejected";
        claim.rejectionReason = reason.trim();
        claim.reviewedBy = new mongoose.Types.ObjectId(adminId);
        claim.reviewedAt = new Date();
        await claim.save();

        // If a found item has zero remaining active/approved claims, revert status from claimed to available
        // while preserving the submitted claimCount total.
        if (claim.claimType !== "match" && claim.foundItem) {
            const activeCount = await Claim.countDocuments({
                foundItem: claim.foundItem,
                status: { $in: ["pending", "verification_requested", "response_submitted", "approved"] },
            });
            if (activeCount === 0) {
                await FoundItem.findOneAndUpdate(
                    { _id: claim.foundItem, status: "claimed" },
                    { status: "available" }
                );
            }
        }

        const isMatch = claim.claimType === "match";
        await sendNotification(
            claim.claimedBy.toString(),
            isMatch ? "Match Report Rejected" : "Claim Request Rejected",
            `Your ${isMatch ? "match report" : "claim"} was rejected. Reason: ${reason.trim()}`,
            claim._id.toString(),
            isMatch ? "FOUND_MATCH_REJECTED" : "CLAIM_REJECTED",
            isMatch ? "FoundMatch" : "Claim"
        );

        await logActivity({
            actorId: adminId,
            action: `Rejected ${isMatch ? "match report" : "claim"} #${claim._id.toString().slice(-6).toUpperCase()}`,
            module: "Claims",
            type: "Update",
        });

        return res.status(200).json({
            message: isMatch ? "Match report rejected successfully." : "Claim rejected successfully.",
            claim,
        });
    } catch (error) {
        console.error("Reject claim error:", error);
        return res.status(500).json({ message: "Failed to reject claim." });
    }
};

// ADMIN: Confirm physical handover
export const completeClaim = async (req: AuthRequest, res: Response) => {
    try {
        const adminId = getUserId(req);
        const { id } = req.params;
        const { returnNotes } = req.body || {};

        if (!isAdmin(req) || !adminId) {
            return res.status(403).json({ message: "Admin access required." });
        }

        const claim = await Claim.findById(id);
        if (!claim) {
            return res.status(404).json({ message: "Claim not found." });
        }

        if (claim.status !== "approved") {
            return res.status(400).json({ message: "Only an approved claim can be completed." });
        }

        if (claim.claimType === "match" && claim.lostItem) {
            const lostItem = await LostItem.findOne({
                _id: claim.lostItem,
                approvalStatus: "approved",
            });

            if (!lostItem) {
                return res.status(409).json({
                    message: "The lost item record was not found.",
                });
            }

            lostItem.status = "returned";
            lostItem.returnedTo = lostItem.reportedBy;
            lostItem.returnedBy = new mongoose.Types.ObjectId(adminId);
            lostItem.returnedAt = new Date();
            lostItem.returnNotes = returnNotes;

            claim.status = "completed";
            claim.completedBy = new mongoose.Types.ObjectId(adminId);
            claim.completedAt = new Date();
            claim.returnNotes = returnNotes;

            await lostItem.save();
            await claim.save();

            await sendNotification(
                claim.claimedBy.toString(),
                "Match Handover Completed",
                `Thank you! The lost item "${lostItem.name}" has been marked as returned to its owner.`,
                claim._id.toString(),
                "ITEM_RETURNED",
                "FoundMatch"
            );

            await sendNotification(
                lostItem.reportedBy.toString(),
                "Lost Item Returned",
                `Your lost item "${lostItem.name}" has been marked as returned.`,
                claim._id.toString(),
                "ITEM_RETURNED",
                "FoundMatch"
            );

            await logActivity({
                actorId: adminId,
                action: `Completed handover for lost item "${lostItem.name}"`,
                module: "Claims",
                type: "Resolve",
            });

            return res.status(200).json({
                message: "Match handover completed and lost item marked as returned.",
                claim,
                lostItem,
            });
        }

        const foundItem = await FoundItem.findOne({
            _id: claim.foundItem,
            status: "claimed",
            approvalStatus: "approved",
        });

        if (!foundItem) {
            return res.status(409).json({
                message: "The found item is not in the expected handover state.",
            });
        }

        foundItem.status = "returned";
        foundItem.returnedTo = claim.claimedBy;
        foundItem.returnedBy = new mongoose.Types.ObjectId(adminId);
        foundItem.returnedAt = new Date();
        foundItem.returnNotes = returnNotes;

        claim.status = "completed";
        claim.completedBy = new mongoose.Types.ObjectId(adminId);
        claim.completedAt = new Date();
        claim.returnNotes = returnNotes;

        await foundItem.save();
        await claim.save();

        await sendNotification(
            claim.claimedBy.toString(),
            "Item Handover Completed",
            `The item "${foundItem.name}" has been handed over to you successfully.`,
            claim._id.toString(),
            "ITEM_RETURNED",
            "Claim"
        );

        await sendNotification(
            foundItem.reportedBy.toString(),
            "Item Returned",
            `The found item "${foundItem.name}" has been successfully returned to its owner.`,
            claim._id.toString(),
            "ITEM_RETURNED",
            "Claim"
        );

        await logActivity({
            actorId: adminId,
            action: `Completed physical handover for found item "${foundItem.name}"`,
            module: "Claims",
            type: "Resolve",
        });

        return res.status(200).json({
            message: "Claim completed and item handover confirmed.",
            claim,
            foundItem,
        });
    } catch (error) {
        console.error("Complete claim error:", error);
        return res.status(500).json({ message: "Failed to complete claim." });
    }
};
