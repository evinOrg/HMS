import mongoose from "mongoose"

const staffSchema = new mongoose.Schema(
    {
        firstName: {
            type: String,
            required: true,
        },
        lastName: {
            type: String,
            required: true,
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
        },
        phone: {
            type: String,
            required: true,
        },
        specialization: {
            type: String,
            enum: ["General", "ICU", "Pediatrics", "Orthopedics", "Cardiology", "Emergency"],
            default: "General",
        },
        licenseNumber: {
            type: String,
            unique: true,
            sparse: true,
        },
        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            required: false,
        },
        shift: {
            type: String,
            enum: ["Morning", "Evening", "Night"],
            default: "Morning",
        },
        age: {
            type: Number,
            required: true,
        },
        staffRole: {
            type: String,
            enum: ["nurse", "pharmacist", "lab_technician", "billing_staff"],
            default: "nurse",
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        profileImageUrl: {
            type: String,
            default: null,
        },
    },
    { timestamps: true }
)

const Staff = mongoose.model("Staff", staffSchema)

export default Staff

