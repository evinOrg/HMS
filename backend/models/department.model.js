import mongoose from "mongoose"

const departmentSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
        },

        description: {
            type: String,
        },

        head: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
        },

        phone: {
            type: String,
        },

        location: {
            type: String,
        },

        staffCount: {
            type: Number,
            default: 0,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
)

const Department = mongoose.model("Department", departmentSchema)

export default Department
