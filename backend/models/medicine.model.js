import mongoose from "mongoose"

const medicineSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
        },

        genericName: {
            type: String,
        },

        strength: {
            type: String,
            required: true,
        },

        quantity: {
            type: Number,
            required: true,
            default: 0,
        },

        manufacturer: {
            type: String,
        },

        expiryDate: {
            type: Date,
        },

        cost: {
            type: Number,
            required: true,
        },

        pricePerPiece: {
            type: Number,
            required: true,
        },

        sellingPrice: {
            type: Number,
            required: true,
        },

        category: {
            type: String,
            enum: ["Tablet", "Capsule", "Syrup", "Injection", "Ointment", "Drops", "Other"],
            required: true,
        },

        description: {
            type: String,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
)

const Medicine = mongoose.model("Medicine", medicineSchema)

export default Medicine
