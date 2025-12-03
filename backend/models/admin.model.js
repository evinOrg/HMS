import mongoose from "mongoose"

const adminSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            default: "Hospital Admin",
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },
        password: {
            type: String,
            required: true,
        },
        role: {
            type: String,
            enum: ["admin"],
            default: "admin",
        },
        profileImageUrl: {
            type: String,
            default: null,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
)

const Admin = mongoose.model("Admin", adminSchema)

export default Admin
