import DischargeSummary from "../models/dischargeSummary.model.js"
import BedAssignment from "../models/bedAssignment.model.js"
import { errorResponse, successResponse } from "../utils/error.js"

// Create discharge summary
export const createDischargeSummary = async (req, res) => {
    try {
        const {
            bedAssignmentId,
            diagnosis,
            treatmentGiven,
            conditionOnDischarge,
            medicationsPrescribed,
            followUpInstructions,
            notes,
        } = req.body

        if (!bedAssignmentId || !diagnosis) {
            return errorResponse(res, "Bed assignment ID and diagnosis are required", 400)
        }

        // Get bed assignment
        const bedAssignment = await BedAssignment.findById(bedAssignmentId)
            .populate("patient")
            .populate("assignedBy")

        if (!bedAssignment) {
            return errorResponse(res, "Bed assignment not found", 404)
        }

        if (bedAssignment.status === "Discharged") {
            return errorResponse(res, "Patient is already discharged", 400)
        }

        // Generate summary number
        const summaryNumber = `DS-${Date.now()}-${bedAssignment._id.toString().slice(-6)}`

        // Create discharge summary
        const dischargeSummary = new DischargeSummary({
            bedAssignment: bedAssignmentId,
            patient: bedAssignment.patient._id,
            doctor: req.user._id,
            admissionDate: bedAssignment.admissionDate,
            dischargeDate: new Date(),
            diagnosis,
            treatmentGiven,
            conditionOnDischarge: conditionOnDischarge || "Stable",
            medicationsPrescribed: Array.isArray(medicationsPrescribed) ? medicationsPrescribed : [],
            followUpInstructions,
            notes,
            summaryNumber,
        })

        await dischargeSummary.save()

        // Discharge the patient
        bedAssignment.status = "Discharged"
        bedAssignment.dischargeDate = new Date()
        await bedAssignment.save()

        // Update ward available beds
        const Ward = (await import("../models/ward.model.js")).default
        const ward = await Ward.findById(bedAssignment.ward)
        if (ward) {
            ward.availableBeds += 1
            await ward.save()
        }

        // Populate for response
        await dischargeSummary.populate("patient", "name email phone")
        await dischargeSummary.populate("doctor", "name email")
        await dischargeSummary.populate("bedAssignment")

        return successResponse(res, "Discharge summary created successfully", dischargeSummary, 201)
    } catch (error) {
        console.error("Error creating discharge summary:", error)
        return errorResponse(res, error.message, 500)
    }
}

// Get discharge summary by ID
export const getDischargeSummaryById = async (req, res) => {
    try {
        const summary = await DischargeSummary.findById(req.params.id)
            .populate("patient", "name email phone age gender bloodGroup")
            .populate("doctor", "name email")
            .populate("bedAssignment")

        if (!summary) {
            return errorResponse(res, "Discharge summary not found", 404)
        }

        return successResponse(res, "Discharge summary fetched successfully", summary)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get discharge summaries by patient
export const getPatientDischargeSummaries = async (req, res) => {
    try {
        const summaries = await DischargeSummary.find({ patient: req.params.patientId })
            .populate("doctor", "name email")
            .populate("bedAssignment")
            .sort({ dischargeDate: -1 })

        return successResponse(res, "Discharge summaries fetched successfully", summaries)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get discharge summaries by doctor
export const getDoctorDischargeSummaries = async (req, res) => {
    try {
        const summaries = await DischargeSummary.find({ doctor: req.params.doctorId })
            .populate("patient", "name email phone")
            .populate("bedAssignment")
            .sort({ dischargeDate: -1 })

        return successResponse(res, "Discharge summaries fetched successfully", summaries)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get all discharge summaries
export const getAllDischargeSummaries = async (req, res) => {
    try {
        const summaries = await DischargeSummary.find()
            .populate("patient", "name email phone")
            .populate("doctor", "name email")
            .populate("bedAssignment")
            .sort({ dischargeDate: -1 })

        return successResponse(res, "Discharge summaries fetched successfully", summaries)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

