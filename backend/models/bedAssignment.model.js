import mongoose from "mongoose"

const bedAssignmentSchema = new mongoose.Schema(
    {
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        ward: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Ward",
            required: true,
        },

        bedNumber: {
            type: String,
            required: true,
        },

        assignedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        appointment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment",
        },

        admissionDate: {
            type: Date,
            default: Date.now,
        },

        dischargeDate: {
            type: Date,
        },

        status: {
            type: String,
            enum: ["Active", "Discharged"],
            default: "Active",
        },

        notes: {
            type: String,
        },
        
        disease: {
            type: String,
        },
        
        condition: {
            type: String,
        },
    },
    { timestamps: true }
)

const BedAssignment = mongoose.model("BedAssignment", bedAssignmentSchema)

export default BedAssignment



