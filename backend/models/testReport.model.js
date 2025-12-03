import mongoose from "mongoose"

const testReportSchema = new mongoose.Schema(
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
        },

        labTechnician: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        requestedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        instructions: {
            type: String,
        },

        testName: {
            type: String,
            required: true,
        },

        testType: {
            type: String,
            enum: ["Blood Test", "Urine Test", "X-Ray", "CT Scan", "Ultrasound", "ECG", "Other"],
            required: true,
        },

        results: {
            type: String,
        },

        reportFile: {
            type: String,
        },

        normalRange: {
            type: String,
        },

        remarks: {
            type: String,
        },

        status: {
            type: String,
            enum: ["Pending", "In Progress", "Completed", "Sent to Patient", "Sent to Lab Technician"],
            default: "Pending",
        },

        testDate: {
            type: Date,
        },

        completionDate: {
            type: Date,
        },

        paymentStatus: {
            type: String,
            enum: ["Pending", "Paid", "Failed"],
            default: "Pending",
        },

        paymentDate: {
            type: Date,
        },

        cost: {
            type: Number,
            default: 500,
        },

        emailSentToPatient: {
            type: Boolean,
            default: false,
        },

        emailSentDate: {
            type: Date,
        },
    },
    { timestamps: true }
)

const TestReport = mongoose.model("TestReport", testReportSchema)

export default TestReport
