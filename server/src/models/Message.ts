import mongoose, { Document, Schema } from "mongoose";

export type ContactMessageStatus = "New" | "In Progress" | "Replied" | "Resolved";

export interface IMessage extends Document {
    sender?: mongoose.Types.ObjectId;
    fullName: string;
    email: string;
    subject: string;
    message: string;
    status: ContactMessageStatus;
    adminReply?: string;
    repliedBy?: mongoose.Types.ObjectId;
    repliedAt?: Date;
    createdAt: Date;
    updatedAt: Date;
}

const messageSchema = new Schema<IMessage>(
    {
        sender: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: false,
        },
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
            maxlength: 100,
        },
        email: {
            type: String,
            required: [true, "Email address is required"],
            trim: true,
            lowercase: true,
            maxlength: 254,
        },
        subject: {
            type: String,
            required: [true, "Subject is required"],
            trim: true,
            maxlength: 150,
        },
        message: {
            type: String,
            required: [true, "Message is required"],
            trim: true,
            minlength: 10,
            maxlength: 2000,
        },
        status: {
            type: String,
            enum: ["New", "In Progress", "Replied", "Resolved"],
            default: "New",
        },
        adminReply: {
            type: String,
            trim: true,
            maxlength: 2000,
        },
        repliedBy: {
            type: Schema.Types.ObjectId,
            ref: "User",
        },
        repliedAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

messageSchema.index({ status: 1, createdAt: -1 });
messageSchema.index({ sender: 1, createdAt: -1 });

const Message = mongoose.model<IMessage>("Message", messageSchema);
export default Message;

