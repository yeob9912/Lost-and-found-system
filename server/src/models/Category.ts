import mongoose, { Document, Schema } from "mongoose";

export interface ICategory extends Document {
    name: string;
    description: string;
    createdAt: Date;
    updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
    {
        name: {
            type: String,
            required: [true, "Category name is required"],
            unique: true,
            trim: true,
            maxlength: 100,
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

const Category = mongoose.model<ICategory>("Category", categorySchema);
export default Category;

