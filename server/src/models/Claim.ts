
import mongoose, { Document, Schema } from "mongoose";

export type ClaimStatus =
    | "pending"
    | "verification_requested"
    | "response_submitted"
    | "approved"
    | "rejected"
    | "completed";

export interface IVerificationAttachment {
    url: string;
    publicId: string;
}

export interface IVerificationMessage {
    sender: mongoose.Types.ObjectId;
    senderRole: "admin" | "user";
    message: string;
    attachments: IVerificationAttachment[];
    createdAt: Date;
}

export type ClaimType = "claim" | "match";

export interface IClaim extends Document {
    claimType: ClaimType;
    foundItem?: mongoose.Types.ObjectId;
    lostItem?: mongoose.Types.ObjectId;
    claimedBy: mongoose.Types.ObjectId;

    explanation: string;
    contactPhone?: string;
    incidentDate?: Date;
    incidentLocation?: string;
    ownershipEvidence: IVerificationAttachment[];

    status: ClaimStatus;

    verificationMessages: IVerificationMessage[];
    verificationRequestedAt?: Date;
    lastResponseAt?: Date;

    reviewedBy?: mongoose.Types.ObjectId;
    reviewedAt?: Date;
    rejectionReason?: string;

    completedBy?: mongoose.Types.ObjectId;
    completedAt?: Date;
    returnNotes?: string;

    createdAt: Date;
    updatedAt: Date;
}

const attachmentSchema = new Schema<IVerificationAttachment>(
    {
        url: {
            type: String,
            required: true,
        },
        publicId: {
            type: String,
            required: true,
        },
    },
    { _id: false }
);

const verificationMessageSchema =
    new Schema<IVerificationMessage>(
        {
            sender: {
                type: Schema.Types.ObjectId,
                ref: "User",
                required: true,
            },
            senderRole: {
                type: String,
                enum: ["admin", "user"],
                required: true,
            },
            message: {
                type: String,
                required: true,
                trim: true,
            },
            attachments: {
                type: [attachmentSchema],
                default: [],
            },
            createdAt: {
                type: Date,
                default: Date.now,
            },
        },
        { _id: true }
    );

const claimSchema = new Schema<IClaim>(
    {
        claimType: {
            type: String,
            enum: ["claim", "match"],
            default: "claim",
        },
        foundItem: {
            type: Schema.Types.ObjectId,
            ref: "FoundItem",
            required: false,
        },
        lostItem: {
            type: Schema.Types.ObjectId,
            ref: "LostItem",
            required: false,
        },
        claimedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        explanation: {
            type: String,
            required: true,
            trim: true,
        },
        contactPhone: {
            type: String,
            trim: true,
        },
        incidentDate: {
            type: Date,
        },
        incidentLocation: {
            type: String,
            trim: true,
        },
        ownershipEvidence: {
            type: [attachmentSchema],
            default: [],
        },

        status: {
            type: String,
            enum: [
                "pending",
                "verification_requested",
                "response_submitted",
                "approved",
                "rejected",
                "completed",
            ],
            default: "pending",
        },

        verificationMessages: {
            type: [verificationMessageSchema],
            default: [],
        },
        verificationRequestedAt: Date,
        lastResponseAt: Date,

        reviewedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        reviewedAt: Date,
        rejectionReason: String,

        completedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        completedAt: Date,
        returnNotes: String,
    },
    {
        timestamps: true,
    }
);

// Prevent the same user from submitting multiple active claims
// for the same found item or match reports for the same lost item.
claimSchema.index(
    { foundItem: 1, claimedBy: 1 },
    {
        unique: true,
        partialFilterExpression: { foundItem: { $type: "objectId" } },
    }
);
claimSchema.index(
    { lostItem: 1, claimedBy: 1 },
    {
        unique: true,
        partialFilterExpression: { lostItem: { $type: "objectId" } },
    }
);

claimSchema.index({ status: 1, createdAt: -1 });
claimSchema.index({ claimedBy: 1, createdAt: -1 });
claimSchema.index({ foundItem: 1 });
claimSchema.index({ lostItem: 1 });

const Claim = mongoose.model<IClaim>("Claim", claimSchema);

export default Claim;
