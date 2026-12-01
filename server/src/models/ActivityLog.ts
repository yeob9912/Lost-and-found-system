import mongoose, { Document, Schema } from "mongoose";

export type ActivityModule =
    | "Users"
    | "Lost Items"
    | "Found Items"
    | "Claims"
    | "Abuse Reports"
    | "Contact Messages"
    | "Categories"
    | "Locations"
    | "Settings";

export type ActivityType = "Create" | "Update" | "Delete" | "Register" | "Resolve";

export interface IActivityLog extends Document {
    actor?: mongoose.Types.ObjectId;
    actorName: string;
    action: string;
    module: ActivityModule;
    type: ActivityType;
    createdAt: Date;
    updatedAt: Date;
}

const activityLogSchema = new Schema<IActivityLog>(
    {
        actor: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: false,
        },
        actorName: {
            type: String,
            required: true,
            trim: true,
            default: "System",
        },
        action: {
            type: String,
            required: true,
            trim: true,
        },
        module: {
            type: String,
            enum: [
                "Users",
                "Lost Items",
                "Found Items",
                "Claims",
                "Abuse Reports",
                "Contact Messages",
                "Categories",
                "Locations",
                "Settings",
            ],
            required: true,
        },
        type: {
            type: String,
            enum: ["Create", "Update", "Delete", "Register", "Resolve"],
            required: true,
        },
    },
    { timestamps: true }
);

activityLogSchema.index({ createdAt: -1 });
activityLogSchema.index({ module: 1, createdAt: -1 });

const ActivityLog = mongoose.model<IActivityLog>("ActivityLog", activityLogSchema);
export default ActivityLog;

