import mongoose from "mongoose"

const appointmentSchema = new mongoose.Schema(
    {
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

        department: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Department",
            required: true,
        },

        appointmentDate: {
            type: Date,
            required: true,
        },

        timeSlot: {
            type: String,
            required: true,
        },

        status: {
            type: String,
            enum: ["Scheduled", "Completed", "Cancelled", "No-Show"],
            default: "Scheduled",
        },

        reason: {
            type: String,
        },

        notes: {
            type: String,
        },

        bookedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },

        bookingNumber: {
            type: Number,
            unique: true,
        },
    },
    { timestamps: true }
)

const Appointment = mongoose.model("Appointment", appointmentSchema)

export default Appointment
