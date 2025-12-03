import mongoose from "mongoose"

const patientSchema = new mongoose.Schema(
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

        dateOfBirth: {
            type: Date,
            required: true,
        },

        gender: {
            type: String,
            enum: ["Male", "Female", "Other"],
            required: true,
        },

        address: {
            type: String,
        },

        bloodType: {
            type: String,
            enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
        },

        medicalHistory: {
            type: String,
        },

        allergies: {
            type: String,
        },

        emergencyContact: {
            name: String,
            phone: String,
            relationship: String,
        },

        profileImageUrl: {
            type: String,
            default: "https://cdn-icons-png.flaticon.com/512/149/149071.png",
        },

        registeredBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    },
    { timestamps: true }
)

const Patient = mongoose.model("Patient", patientSchema)

export default Patient
