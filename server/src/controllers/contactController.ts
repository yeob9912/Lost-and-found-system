import { Request, Response } from "express";
import jwt from "jsonwebtoken";
import { AuthRequest } from "../middleware/authMiddleware";
import Message from "../models/Message";
import User from "../models/User";
import Notification from "../models/Notification";
import { logActivity } from "../utils/logActivity";

const extractOptionalUserId = (req: Request): string | undefined => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith("Bearer ")) return undefined;
        const token = authHeader.split(" ")[1];
        const secret = process.env.JWT_SECRET || "secret";
        const decoded = jwt.verify(token, secret) as { userId?: string };
        return decoded?.userId;
    } catch {
        return undefined;
    }
};

// PUBLIC / STUDENT: Submit a contact message directly to Admin
export const submitContactMessage = async (req: Request, res: Response) => {
    try {
        const { fullName, email, subject, message } = req.body || {};

        if (!fullName || !String(fullName).trim()) {
            return res.status(400).json({ success: false, message: "Full name is required." });
        }
        if (!email || !String(email).trim() || !String(email).includes("@")) {
            return res.status(400).json({ success: false, message: "Please provide a valid email address." });
        }
        if (!subject || !String(subject).trim()) {
            return res.status(400).json({ success: false, message: "Please select a subject." });
        }
        if (!message || String(message).trim().length < 10) {
            return res.status(400).json({
                success: false,
                message: "Message must be at least 10 characters long.",
            });
        }

        const senderId = extractOptionalUserId(req);

        const created = await Message.create({
            sender: senderId,
            fullName: String(fullName).trim(),
            email: String(email).trim().toLowerCase(),
            subject: String(subject).trim(),
            message: String(message).trim(),
            status: "New",
        });

        // Notify all administrators immediately
        const admins = await User.find({ role: "admin" }).select("_id");
        await Promise.all(
            admins.map((admin) =>
                Notification.create({
                    recipient: admin._id,
                    sender: senderId,
                    title: `New Support Message: ${created.subject}`,
                    message: `From ${created.fullName} (${created.email}): ${created.message.slice(0, 110)}${created.message.length > 110 ? "..." : ""}`,
                    type: "CONTACT_MESSAGE_RECEIVED",
                    relatedEntityType: "Message",
                    relatedEntityId: created._id,
                    isRead: false,
                }).catch((e) => console.error("Contact notification error:", e))
            )
        );

        await logActivity({
            actorId: senderId,
            actorName: created.fullName,
            action: `Sent support inquiry "${created.subject}" to Admin`,
            module: "Contact Messages",
            type: "Create",
        });

        return res.status(201).json({
            success: true,
            message: "Your message has been delivered directly to the FindBack administration team.",
            contactMessage: created,
        });
    } catch (error) {
        console.error("submitContactMessage error:", error);
        return res.status(500).json({ success: false, message: "Failed to deliver your message." });
    }
};

// STUDENT: View own submitted contact messages & admin replies
export const getMyContactMessages = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            return res.status(401).json({ success: false, message: "Authentication required." });
        }

        const messages = await Message.find({ sender: userId })
            .populate("repliedBy", "fullName")
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, messages });
    } catch (error) {
        console.error("getMyContactMessages error:", error);
        return res.status(500).json({ success: false, message: "Failed to fetch your messages." });
    }
};

// ADMIN: List all contact messages
export const getAllContactMessages = async (req: AuthRequest, res: Response) => {
    try {
        const { status = "All", search = "" } = req.query as Record<string, string>;
        const filter: Record<string, unknown> = {};

        if (status && status !== "All") {
            filter.status = status;
        }
        if (search.trim()) {
            filter.$or = [
                { fullName: { $regex: search.trim(), $options: "i" } },
                { email: { $regex: search.trim(), $options: "i" } },
                { subject: { $regex: search.trim(), $options: "i" } },
                { message: { $regex: search.trim(), $options: "i" } },
            ];
        }

        const messages = await Message.find(filter)
            .populate("sender", "fullName email studentId")
            .populate("repliedBy", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({ success: true, messages });
    } catch (error) {
        console.error("getAllContactMessages error:", error);
        return res.status(500).json({ success: false, message: "Failed to fetch contact messages." });
    }
};

// ADMIN: Reply to a contact message
export const replyToContactMessage = async (req: AuthRequest, res: Response) => {
    try {
        const adminId = req.user?.userId;
        const { id } = req.params;
        const { reply, status = "Replied" } = req.body || {};

        if (!reply || !String(reply).trim()) {
            return res.status(400).json({ success: false, message: "Please write a reply message." });
        }

        const nextStatus = ["Replied", "Resolved"].includes(status) ? status : "Replied";

        const updated = await Message.findByIdAndUpdate(
            id,
            {
                adminReply: String(reply).trim(),
                status: nextStatus,
                repliedBy: adminId,
                repliedAt: new Date(),
            },
            { new: true }
        )
            .populate("sender", "fullName email studentId")
            .populate("repliedBy", "fullName email");

        if (!updated) {
            return res.status(404).json({ success: false, message: "Message not found." });
        }

        // Notify student if they were logged in when sending
        const senderObj = updated.sender as unknown as { _id?: { toString(): string } } | undefined;
        const recipientId = senderObj?._id ? senderObj._id.toString() : updated.sender?.toString();
        if (recipientId) {
            await Notification.create({
                recipient: recipientId,
                sender: adminId,
                title: `Admin Reply: ${updated.subject}`,
                message: updated.adminReply || "An administrator replied to your support message.",
                type: "CONTACT_MESSAGE_REPLIED",
                relatedEntityType: "Message",
                relatedEntityId: updated._id,
                isRead: false,
            }).catch((e) => console.error("Contact reply notification error:", e));
        }

        await logActivity({
            actorId: adminId,
            action: `Replied to contact message "${updated.subject}" from ${updated.fullName}`,
            module: "Contact Messages",
            type: nextStatus === "Resolved" ? "Resolve" : "Update",
        });

        return res.status(200).json({
            success: true,
            message: "Reply saved and sent.",
            contactMessage: updated,
        });
    } catch (error) {
        console.error("replyToContactMessage error:", error);
        return res.status(500).json({ success: false, message: "Failed to reply to message." });
    }
};

// ADMIN: Update status of a contact message
export const updateContactMessageStatus = async (req: AuthRequest, res: Response) => {
    try {
        const adminId = req.user?.userId;
        const { id } = req.params;
        const { status } = req.body || {};

        if (!["New", "In Progress", "Replied", "Resolved"].includes(status)) {
            return res.status(400).json({ success: false, message: "Invalid status value." });
        }

        const updated = await Message.findByIdAndUpdate(id, { status }, { new: true })
            .populate("sender", "fullName email studentId")
            .populate("repliedBy", "fullName email");

        if (!updated) {
            return res.status(404).json({ success: false, message: "Message not found." });
        }

        await logActivity({
            actorId: adminId,
            action: `Updated contact message "${updated.subject}" status to ${status}`,
            module: "Contact Messages",
            type: status === "Resolved" ? "Resolve" : "Update",
        });

        return res.status(200).json({
            success: true,
            message: `Message marked as ${status}.`,
            contactMessage: updated,
        });
    } catch (error) {
        console.error("updateContactMessageStatus error:", error);
        return res.status(500).json({ success: false, message: "Failed to update message status." });
    }
};

// ADMIN: Delete a contact message
export const deleteContactMessage = async (req: AuthRequest, res: Response) => {
    try {
        const adminId = req.user?.userId;
        const { id } = req.params;

        const deleted = await Message.findByIdAndDelete(id);
        if (!deleted) {
            return res.status(404).json({ success: false, message: "Message not found." });
        }

        await logActivity({
            actorId: adminId,
            action: `Deleted contact message "${deleted.subject}" from ${deleted.fullName}`,
            module: "Contact Messages",
            type: "Delete",
        });

        return res.status(200).json({ success: true, message: "Message deleted." });
    } catch (error) {
        console.error("deleteContactMessage error:", error);
        return res.status(500).json({ success: false, message: "Failed to delete message." });
    }
};

