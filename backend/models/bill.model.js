import mongoose from "mongoose"

const billSchema = new mongoose.Schema(
    {
        appointment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment",
        },
        
        testReport: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TestReport",
        },
        
        prescription: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Prescription",
        },

        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },

        billType: {
            type: String,
            enum: ["Consultation", "Lab Test", "Medicine", "Other"],
            default: "Consultation",
        },

        items: [
            {
                description: String,
                quantity: Number,
                price: Number,
                total: Number,
            },
        ],

        amount: {
            type: Number,
            default: 300,
            required: true,
        },

        taxPercentage: {
            type: Number,
            default: 0,
        },

        taxAmount: {
            type: Number,
            default: 0,
        },

        totalAmount: {
            type: Number,
            required: true,
        },

        paymentStatus: {
            type: String,
            enum: ["Pending", "Completed", "Failed", "Refunded"],
            default: "Pending",
        },

        paymentDate: {
            type: Date,
        },

        paymentMethod: {
            type: String,
            enum: ["Cash", "Card", "UPI", "NetBanking", "Pending"],
            default: "Pending",
        },

        invoiceNumber: {
            type: String,
            unique: true,
        },

        tokenNumber: {
            type: String,
        },

        dueDate: {
            type: Date,
        },

        generatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Staff",
        },

        notes: {
            type: String,
        },
    },
    { timestamps: true }
)

const Bill = mongoose.model("Bill", billSchema)

export default Bill
