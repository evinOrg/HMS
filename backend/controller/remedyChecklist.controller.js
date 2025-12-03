import RemedyChecklist from "../models/remedyChecklist.model.js"
import Appointment from "../models/appointment.model.js"
import { errorResponse, successResponse } from "../utils/error.js"

// Create remedy checklist
export const createRemedyChecklist = async (req, res) => {
    try {
        const { appointmentId, remedies } = req.body

        if (!appointmentId || !remedies || remedies.length === 0) {
            return errorResponse(res, "Appointment ID and remedies are required", 400)
        }

        const appointment = await Appointment.findById(appointmentId)
            .populate("patient")
            .populate("doctor")

        if (!appointment) {
            return errorResponse(res, "Appointment not found", 404)
        }

        const checklist = new RemedyChecklist({
            appointment: appointmentId,
            patient: appointment.patient._id,
            doctor: appointment.doctor._id,
            remedies,
        })

        await checklist.save()
        return successResponse(res, "Remedy checklist created", checklist, 201)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get checklist by appointment
export const getChecklistByAppointment = async (req, res) => {
    try {
        const { appointmentId } = req.params
        const checklist = await RemedyChecklist.findOne({ appointment: appointmentId })
            .populate("patient")
            .populate("doctor")
            .populate("nurse")

        if (!checklist) {
            return errorResponse(res, "Checklist not found", 404)
        }

        return successResponse(res, "Checklist fetched", checklist)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update remedy checklist
export const updateRemedyChecklist = async (req, res) => {
    try {
        const { checklistId } = req.params
        const { remedies } = req.body

        const checklist = await RemedyChecklist.findByIdAndUpdate(
            checklistId,
            { remedies },
            { new: true }
        )
            .populate("patient")
            .populate("doctor")
            .populate("nurse")
            .populate("appointment")

        if (!checklist) {
            return errorResponse(res, "Checklist not found", 404)
        }

        return successResponse(res, "Checklist updated successfully", checklist)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Nurse claims/accepts a checklist
export const claimChecklist = async (req, res) => {
    try {
        const { checklistId } = req.params
        const { nurseId } = req.body

        if (!nurseId) {
            return errorResponse(res, "Nurse ID is required", 400)
        }

        const checklist = await RemedyChecklist.findByIdAndUpdate(
            checklistId,
            {
                nurse: nurseId,
                status: "In Progress"
            },
            { new: true }
        )
            .populate("patient")
            .populate("doctor")
            .populate("nurse")
            .populate("appointment")

        if (!checklist) {
            return errorResponse(res, "Checklist not found", 404)
        }

        return successResponse(res, "Checklist claimed successfully", checklist)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get unassigned checklists
export const getUnassignedChecklists = async (req, res) => {
    try {
        const checklists = await RemedyChecklist.find({
            nurse: null,
            status: { $ne: "Completed" }
        })
            .populate("patient")
            .populate("doctor")
            .populate("appointment")
            .sort({ createdAt: -1 })

        return successResponse(res, "Unassigned checklists fetched", checklists)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get checklists for nurse (both assigned and unassigned)
export const getChecklistsForNurse = async (req, res) => {
    try {
        const { nurseId } = req.params
        // Get checklists assigned to this nurse or checklists without a nurse assigned
        const checklists = await RemedyChecklist.find({
            $or: [
                { nurse: nurseId },
                { nurse: null }
            ]
        })
            .populate("patient")
            .populate("doctor")
            .populate("nurse")
            .populate("appointment")
            .sort({ createdAt: -1 })

        return successResponse(res, "Checklists fetched", checklists)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get pending checklists
export const getPendingChecklists = async (req, res) => {
    try {
        const checklists = await RemedyChecklist.find({ status: { $ne: "Completed" } })
            .populate("patient")
            .populate("doctor")
            .populate("nurse")
            .populate("appointment")
            .sort({ createdAt: -1 })

        return successResponse(res, "Pending checklists fetched", checklists)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get all checklists for a doctor
export const getAllChecklistsForDoctor = async (req, res) => {
    try {
        const { doctorId } = req.params
        const checklists = await RemedyChecklist.find({ doctor: doctorId })
            .populate("patient")
            .populate("doctor")
            .populate("nurse")
            .populate("appointment")
            .sort({ createdAt: -1 })

        return successResponse(res, "All checklists fetched", checklists)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Mark remedy as given
export const markRemedyAsGiven = async (req, res) => {
    try {
        const { checklistId, remedyIndex } = req.params
        const { notes } = req.body

        const checklist = await RemedyChecklist.findById(checklistId)
        if (!checklist) {
            return errorResponse(res, "Checklist not found", 404)
        }

        checklist.remedies[remedyIndex].isGiven = true
        checklist.remedies[remedyIndex].givenTime = new Date()
        checklist.remedies[remedyIndex].notes = notes

        // Check if all remedies are given
        const allGiven = checklist.remedies.every((r) => r.isGiven)
        if (allGiven) {
            checklist.status = "Completed"
            checklist.completionDate = new Date()
        } else {
            checklist.status = "In Progress"
        }

        await checklist.save()
        return successResponse(res, "Remedy marked as given", checklist)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Add patient feedback
export const addPatientFeedback = async (req, res) => {
    try {
        const { checklistId } = req.params
        const { rating, comments } = req.body

        if (!rating || !comments) {
            return errorResponse(res, "Rating and comments are required", 400)
        }

        const checklist = await RemedyChecklist.findByIdAndUpdate(
            checklistId,
            {
                patientFeedback: {
                    rating,
                    comments,
                    feedbackDate: new Date(),
                },
            },
            { new: true }
        )

        if (!checklist) {
            return errorResponse(res, "Checklist not found", 404)
        }

        return successResponse(res, "Feedback added successfully", checklist)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Assign nurse to checklist
export const assignNurseToChecklist = async (req, res) => {
    try {
        const { checklistId } = req.params
        const { nurseId } = req.body

        const checklist = await RemedyChecklist.findByIdAndUpdate(
            checklistId,
            { nurse: nurseId },
            { new: true }
        ).populate("patient").populate("doctor").populate("nurse")

        if (!checklist) {
            return errorResponse(res, "Checklist not found", 404)
        }

        return successResponse(res, "Nurse assigned successfully", checklist)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get checklist by ID
export const getChecklistById = async (req, res) => {
    try {
        const { checklistId } = req.params
        const checklist = await RemedyChecklist.findById(checklistId)
            .populate("patient")
            .populate("doctor")
            .populate("nurse")
            .populate("appointment")

        if (!checklist) {
            return errorResponse(res, "Checklist not found", 404)
        }

        return successResponse(res, "Checklist fetched", checklist)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}
