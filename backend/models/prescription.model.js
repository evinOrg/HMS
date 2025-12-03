import mongoose from "mongoose"

const prescriptionSchema = new mongoose.Schema(
    {
        appointment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment",
        },

        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            required: true,
        },

        medications: [
            {
                name: String,
                dosage: String,
                frequency: String,
                duration: String,
                instructions: String,
            },
        ],

        labTests: [
            {
                testName: String,
                testType: String,
                instructions: String,
            },
        ],

        remedies: [
            {
                name: String,
                dosage: String,
                frequency: String,
                duration: String,
                description: String,
            },
        ],

        diagnosis: {
            type: String,
            required: true,
        },

        notes: {
            type: String,
        },

        status: {
            type: String,
            enum: ["Active", "Completed", "Expired", "Cancelled", "Sent to Pharmacist", "Partially Available", "Ready for Dispense", "Dispensed"],
            default: "Active",
        },

        unavailableMedicines: [
            {
                name: String,
                dosage: String,
                reason: String,
            },
        ],

        availableMedicines: [
            {
                name: String,
                dosage: String,
                quantity: Number,
                price: Number,
            },
        ],

        sentToPharmacist: {
            type: Boolean,
            default: false,
        },

        sentToPharmacistDate: {
            type: Date,
        },

        dispensedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        dispensedDate: {
            type: Date,
        },

        issueDate: {
            type: Date,
            default: Date.now,
        },

        expiryDate: {
            type: Date,
        },
    },
    { timestamps: true }
)

const Prescription = mongoose.model("Prescription", prescriptionSchema)

export default Prescription
