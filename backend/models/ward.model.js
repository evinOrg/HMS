import mongoose from "mongoose"

const wardSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
        },

        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            required: true,
        },

        totalBeds: {
            type: Number,
            required: true,
        },

        availableBeds: {
            type: Number,
            required: true,
        },

        type: {
            type: String,
            enum: ["General", "ICU", "Private", "Semi-Private"],
            required: true,
        },

        costPerDay: {
            type: Number,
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

const Ward = mongoose.model("Ward", wardSchema)

export default Ward
