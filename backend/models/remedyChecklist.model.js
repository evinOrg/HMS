import mongoose from "mongoose"

const remedyChecklistSchema = new mongoose.Schema(
    {
        appointment: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Appointment",
            required: true,
        },

        patient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Patient",
            required: true,
        },

        doctor: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Doctor",
            required: true,
        },

        nurse: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Staff",
        },

        remedies: [
            {
                name: String,
                dosage: String,
                frequency: String,
                duration: String,
                description: String,
                type: {
                    type: String,
                    enum: ["Injection", "Wound Dressing", "Oral Medication", "Topical", "Other"],
                    default: "Other",
                },
                isGiven: {
                    type: Boolean,
                    default: false,
                },
                givenTime: Date,
                notes: String,
            },
        ],

        status: {
            type: String,
            enum: ["Pending", "In Progress", "Completed"],
            default: "Pending",
        },

        completionDate: {
            type: Date,
        },

        patientFeedback: {
            rating: {
                type: Number,
                min: 1,
                max: 5,
            },
            comments: String,
            feedbackDate: Date,
        },
    },
    { timestamps: true }
)

const RemedyChecklist = mongoose.model("RemedyChecklist", remedyChecklistSchema)

export default RemedyChecklist
