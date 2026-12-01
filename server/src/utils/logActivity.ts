import mongoose from "mongoose";
import ActivityLog, { ActivityModule, ActivityType } from "../models/ActivityLog";
import User from "../models/User";

interface LogActivityInput {
    actorId?: string;
    actorName?: string;
    action: string;
    module: ActivityModule;
    type: ActivityType;
}

/**
 * Safely write an entry to the admin audit trail without interrupting callers.
 */
export async function logActivity({
    actorId,
    actorName,
    action,
    module,
    type,
}: LogActivityInput): Promise<void> {
    try {
        let resolvedName = actorName?.trim() || "";
        if (!resolvedName && actorId && mongoose.Types.ObjectId.isValid(actorId)) {
            const user = await User.findById(actorId).select("fullName role");
            if (user) {
                resolvedName = user.role === "admin" ? `${user.fullName} (Admin)` : user.fullName;
            }
        }
        await ActivityLog.create({
            actor: actorId && mongoose.Types.ObjectId.isValid(actorId) ? new mongoose.Types.ObjectId(actorId) : undefined,
            actorName: resolvedName || "System",
            action,
            module,
            type,
        });
    } catch (error) {
        console.error("logActivity error:", error);
    }
}

