import mongoose, { Document, Schema } from "mongoose";

export interface ILocation extends Document {
    name: string;
    description: string;
    createdAt: Date;
    updatedAt: Date;
}

const locationSchema = new Schema<ILocation>(
    {
        name: {
            type: String,
            required: [true, "Location name is required"],
            unique: true,
            trim: true,
            maxlength: 150,
        },
        description: {
            type: String,
            trim: true,
            default: "",
            maxlength: 300,
        },
    },
    { timestamps: true }
);

const Location = mongoose.model<ILocation>("Location", locationSchema);
export default Location;

