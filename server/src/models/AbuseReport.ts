import mongoose, { Document, Schema } from "mongoose";

export type AbuseReportStatus = "Pending" | "Under Review" | "Resolved" | "Dismissed";
export type AbuseTargetType = "LostItem" | "FoundItem" | "Claim" | "User" | "Other";

export interface IAbuseReport extends Document {
    reporter: mongoose.Types.ObjectId;
    reportedUser?: mongoose.Types.ObjectId;
    abuserName: string;
    targetType: AbuseTargetType;
    targetId?: string;
    targetLabel: string;
    reason: string;
    details: string;
    status: AbuseReportStatus;
    reviewedBy?: mongoose.Types.ObjectId;
    reviewedAt?: Date;
    resolutionNote?: string;
    createdAt: Date;
    updatedAt: Date;
}

const abuseReportSchema = new Schema<IAbuseReport>(
    {
        reporter: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        reportedUser: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: false,
        },
        abuserName: {
            type: String,
            trim: true,
            default: "Unknown User",
        },
        targetType: {
            type: String,
            enum: ["LostItem", "FoundItem", "Claim", "User", "Other"],
            default: "Other",
        },
        targetId: {
            type: String,
            trim: true,
        },
        targetLabel: {
            type: String,
            required: true,
            trim: true,
        },
        reason: {
            type: String,
            required: true,
            trim: true,
            maxlength: 200,
        },
        details: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000,
        },
        status: {
            type: String,
            enum: ["Pending", "Under Review", "Resolved", "Dismissed"],
            default: "Pending",
        },
        reviewedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        reviewedAt: Date,
        resolutionNote: {
            type: String,
            trim: true,
        },
    },
    { timestamps: true }
);

abuseReportSchema.index({ status: 1, createdAt: -1 });
abuseReportSchema.index({ reporter: 1, createdAt: -1 });

const AbuseReport = mongoose.model<IAbuseReport>("AbuseReport", abuseReportSchema);
export default AbuseReport;

