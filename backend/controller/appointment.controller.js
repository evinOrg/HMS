import Appointment from "../models/appointment.model.js"
import Patient from "../models/patient.model.js"
import User from "../models/user.model.js"
import Doctor from "../models/doctor.model.js"
import Bill from "../models/bill.model.js"
import { errorResponse, successResponse } from "../utils/error.js"
import { sendAppointmentConfirmationEmail } from "../utils/emailService.js"

// Get all appointments
export const getAllAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find()
            .populate("patient", "name email phone age gender bloodGroup address")
            .populate("doctor", "firstName lastName specialization")
            .populate("department", "name")
            .sort({ appointmentDate: -1 })

        return successResponse(res, "Appointments fetched successfully", appointments)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get appointment by ID
export const getAppointmentById = async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id)
            .populate("patient", "name email phone age gender bloodGroup address")
            .populate("doctor", "firstName lastName specialization")
            .populate("department", "name")

        if (!appointment) {
            return errorResponse(res, "Appointment not found", 404)
        }

        return successResponse(res, "Appointment fetched successfully", appointment)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get appointments for a patient
export const getPatientAppointments = async (req, res) => {
    try {
        const appointments = await Appointment.find({ patient: req.params.patientId })
            .populate("doctor", "firstName lastName specialization")
            .populate("department", "name")
            .sort({ appointmentDate: -1 })

        return successResponse(res, "Appointments fetched successfully", appointments)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get appointments for a doctor
export const getDoctorAppointments = async (req, res) => {
    try {
        const doctorId = req.params.doctorId

        // Validate doctorId is a valid MongoDB ObjectId
        if (!doctorId.match(/^[0-9a-fA-F]{24}$/)) {
            return errorResponse(res, "Invalid doctor ID format", 400)
        }

        const appointments = await Appointment.find({ doctor: doctorId })
            .populate("patient", "name email phone age gender bloodGroup address")
            .populate("doctor", "firstName lastName specialization")
            .populate("department", "name")
            .sort({ appointmentDate: -1 })

        return successResponse(res, "Appointments fetched successfully", appointments)
    } catch (error) {
        console.error("Error fetching doctor appointments:", error)
        return errorResponse(res, error.message, 500)
    }
}

// Create new appointment
export const createAppointment = async (req, res) => {
    try {
        const {
            patient,
            doctor,
            department,
            appointmentDate,
            reason,
            notes,
        } = req.body

        if (!patient || !doctor || !department || !appointmentDate) {
            return errorResponse(res, "Please fill in all required fields", 400)
        }

        // Get the last booking number and increment
        const lastAppointment = await Appointment.findOne({}).sort({ bookingNumber: -1 }).exec()
        const bookingNumber = (lastAppointment?.bookingNumber || 0) + 1

        // Get all appointments for this doctor on this date to calculate time slot
        const appointmentDateOnly = new Date(appointmentDate)
        appointmentDateOnly.setHours(0, 0, 0, 0)

        const nextDay = new Date(appointmentDateOnly)
        nextDay.setDate(nextDay.getDate() + 1)

        const appointmentsOnDate = await Appointment.find({
            doctor,
            appointmentDate: {
                $gte: appointmentDateOnly,
                $lt: nextDay,
            },
        }).sort({ createdAt: 1 })

        // Calculate time slot: First appointment at 10:00, then add 5 minutes for each subsequent one
        const startHour = 10
        const startMinute = 0
        const slotIndex = appointmentsOnDate.length
        const totalMinutes = startHour * 60 + startMinute + slotIndex * 5
        const hours = Math.floor(totalMinutes / 60)
        const minutes = totalMinutes % 60
        const timeSlot = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`

        const appointment = new Appointment({
            patient,
            doctor,
            department,
            appointmentDate: appointmentDateOnly,
            timeSlot,
            reason,
            notes,
            bookedBy: req.user._id,
            bookingNumber,
        })

        const savedAppointment = await appointment.save()

        // Populate for response
        await savedAppointment.populate("patient", "name email phone age gender bloodGroup")
        await savedAppointment.populate("doctor", "firstName lastName specialization")

        // Create bill automatically
        try {
            const invoiceNumber = `INV-${savedAppointment._id}-${Date.now()}`
            const bill = new Bill({
                appointment: savedAppointment._id,
                patient,
                billType: "Consultation",
                amount: 300,
                totalAmount: 300,
                invoiceNumber,
            })
            await bill.save()
        } catch (billError) {
            console.log("Bill creation failed but appointment created:", billError.message)
        }

        // Send confirmation email
        try {
            const patientData = await User.findById(patient).select("email name")
            if (patientData && patientData.email) {
                await sendAppointmentConfirmationEmail(
                    patientData.email,
                    patientData.name || "Patient",
                    bookingNumber,
                    timeSlot,
                    appointmentDate,
                    savedAppointment.reason
                )
            }
        } catch (emailError) {
            console.log("Email sending failed but appointment created:", emailError.message)
        }

        return successResponse(
            res,
            "Appointment scheduled successfully",
            savedAppointment,
            201
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update appointment
export const updateAppointment = async (req, res) => {
    try {
        const { status, notes, reason } = req.body
        
        const updateData = {}
        if (status) updateData.status = status
        if (notes !== undefined) updateData.notes = notes
        if (reason !== undefined) updateData.reason = reason

        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true,
            }
        )
            .populate("patient", "name email phone age gender bloodGroup address")
            .populate("doctor", "firstName lastName specialization")
            .populate("department", "name")

        if (!appointment) {
            return errorResponse(res, "Appointment not found", 404)
        }

        return successResponse(res, "Appointment updated successfully", appointment)
    } catch (error) {
        console.error("Error updating appointment:", error)
        return errorResponse(res, error.message, 500)
    }
}

// Cancel appointment
export const cancelAppointment = async (req, res) => {
    try {
        const appointment = await Appointment.findByIdAndUpdate(
            req.params.id,
            { status: "Cancelled" },
            { new: true }
        )
            .populate("patient", "name email phone age gender bloodGroup")
            .populate("doctor", "firstName lastName specialization")
            .populate("department", "name")

        if (!appointment) {
            return errorResponse(res, "Appointment not found", 404)
        }

        return successResponse(res, "Appointment cancelled successfully", appointment)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get appointment statistics
export const getAppointmentStats = async (req, res) => {
    try {
        const total = await Appointment.countDocuments()
        const scheduled = await Appointment.countDocuments({
            status: "Scheduled",
        })
        const completed = await Appointment.countDocuments({
            status: "Completed",
        })
        const cancelled = await Appointment.countDocuments({
            status: "Cancelled",
        })

        const stats = {
            total,
            scheduled,
            completed,
            cancelled,
        }

        return successResponse(res, "Statistics fetched successfully", stats)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}
