import mongoose from "mongoose"

const dischargeSummarySchema = new mongoose.Schema(
    {
        bedAssignment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "BedAssignment",
            required: true,
        },
        
        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        
        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        
        admissionDate: {
            type: Date,
            required: true,
        },
        
        dischargeDate: {
            type: Date,
            required: true,
        },
        
        diagnosis: {
            type: String,
            required: true,
        },
        
        treatmentGiven: {
            type: String,
        },
        
        conditionOnDischarge: {
            type: String,
            enum: ["Stable", "Improved", "Critical", "Recovered"],
            default: "Stable",
        },
        
        medicationsPrescribed: [
            {
                name: String,
                dosage: String,
                frequency: String,
                duration: String,
            },
        ],
        
        followUpInstructions: {
            type: String,
        },
        
        notes: {
            type: String,
        },
        
        summaryNumber: {
            type: String,
            unique: true,
        },
    },
    { timestamps: true }
)

const DischargeSummary = mongoose.model("DischargeSummary", dischargeSummarySchema)

export default DischargeSummary

