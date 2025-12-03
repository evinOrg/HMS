import mongoose from "mongoose"

const doctorSchema = new mongoose.Schema(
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
        },

        phone: {
            type: String,
            required: true,
        },

        licenseNumber: {
            type: String,
            required: true,
            unique: true,
        },

        specialization: {
            type: String,
            required: true,
        },

        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            required: true,
        },

        qualifications: {
            type: String,
        },

        experience: {
            type: Number,
        },

        availableHours: {
            type: String,
        },

        age: {
            type: Number,
            required: true,
        },

        profileImageUrl: {
            type: String,
            default: "https://cdn-icons-png.flaticon.com/512/149/149071.png",
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
)

const Doctor = mongoose.model("Doctor", doctorSchema)

export default Doctor
