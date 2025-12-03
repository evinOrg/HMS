import BedAssignment from "../models/bedAssignment.model.js"
import Ward from "../models/ward.model.js"
import User from "../models/user.model.js"
import { errorResponse, successResponse } from "../utils/error.js"

// Get all bed assignments
export const getAllBedAssignments = async (req, res) => {
    try {
        const assignments = await BedAssignment.find()
            .populate("patient", "name email phone age gender bloodGroup")
            .populate("ward", "name type department")
            .populate("assignedBy", "name email")
            .populate("appointment")
            .sort({ createdAt: -1 })

        return successResponse(res, "Bed assignments fetched successfully", assignments)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get bed assignments by doctor (assigned by doctor)
export const getBedAssignmentsByDoctor = async (req, res) => {
    try {
        const { doctorId } = req.params
        
        // First, get the doctor record to find their email
        const Doctor = (await import("../models/doctor.model.js")).default
        const doctor = await Doctor.findById(doctorId)
        
        if (!doctor) {
            return errorResponse(res, "Doctor not found", 404)
        }

        // Find the User account with the same email (doctors have User accounts)
        const doctorUser = await User.findOne({ email: doctor.email, role: "doctor" })
        
        if (!doctorUser) {
            return successResponse(res, "Bed assignments fetched successfully", [])
        }

        // Get bed assignments assigned by this user
        const assignments = await BedAssignment.find({
            assignedBy: doctorUser._id,
            status: "Active",
        })
            .populate("patient", "name email phone age gender bloodGroup")
            .populate({
                path: "ward",
                select: "name type department",
                populate: {
                    path: "department",
                    select: "name"
                }
            })
            .populate("assignedBy", "name email")
            .populate("appointment")
            .sort({ createdAt: -1 })

        return successResponse(res, "Bed assignments fetched successfully", assignments)
    } catch (error) {
        console.error("Error fetching bed assignments by doctor:", error)
        return errorResponse(res, error.message, 500)
    }
}

// Get bed assignment by ID
export const getBedAssignmentById = async (req, res) => {
    try {
        const assignment = await BedAssignment.findById(req.params.id)
            .populate("patient", "name email phone")
            .populate("ward", "name type department")
            .populate("assignedBy", "name email")
            .populate("appointment")

        if (!assignment) {
            return errorResponse(res, "Bed assignment not found", 404)
        }

        return successResponse(res, "Bed assignment fetched successfully", assignment)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get active bed assignments for a patient
export const getPatientBedAssignments = async (req, res) => {
    try {
        const assignments = await BedAssignment.find({
            patient: req.params.patientId,
            status: "Active",
        })
            .populate("ward", "name type")
            .populate("assignedBy", "name")

        return successResponse(res, "Patient bed assignments fetched successfully", assignments)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Create new bed assignment
export const createBedAssignment = async (req, res) => {
    try {
        const { patient, ward, bedNumber, appointment, notes, disease, condition } = req.body

        if (!patient || !ward || !bedNumber) {
            return errorResponse(res, "Please fill in all required fields", 400)
        }

        // Check if bed is already assigned
        const existingAssignment = await BedAssignment.findOne({
            ward,
            bedNumber,
            status: "Active",
        })

        if (existingAssignment) {
            return errorResponse(res, "This bed is already occupied", 400)
        }

        // Check if patient already has an active bed assignment
        const patientAssignment = await BedAssignment.findOne({
            patient,
            status: "Active",
        })

        if (patientAssignment) {
            return errorResponse(res, "Patient already has an active bed assignment", 400)
        }

        // Get ward to check available beds
        const wardData = await Ward.findById(ward)
        if (!wardData) {
            return errorResponse(res, "Ward not found", 404)
        }

        if (wardData.availableBeds <= 0) {
            return errorResponse(res, "No available beds in this ward", 400)
        }

        // Create bed assignment
        const assignment = new BedAssignment({
            patient,
            ward,
            bedNumber,
            appointment,
            assignedBy: req.user.id || req.user._id,
            notes,
            disease,
            condition,
        })

        await assignment.save()

        // Update ward available beds
        wardData.availableBeds -= 1
        await wardData.save()

        // Populate for response
        await assignment.populate("patient", "name email phone")
        await assignment.populate("ward", "name type")
        await assignment.populate("assignedBy", "name")

        return successResponse(res, "Bed assigned successfully", assignment, 201)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Discharge patient (update bed assignment status)
export const dischargePatient = async (req, res) => {
    try {
        const { dischargeDate, notes } = req.body

        const assignment = await BedAssignment.findById(req.params.id)

        if (!assignment) {
            return errorResponse(res, "Bed assignment not found", 404)
        }

        if (assignment.status === "Discharged") {
            return errorResponse(res, "Patient is already discharged", 400)
        }

        // Update assignment
        assignment.status = "Discharged"
        assignment.dischargeDate = dischargeDate || new Date()
        if (notes) assignment.notes = notes

        await assignment.save()

        // Update ward available beds
        const ward = await Ward.findById(assignment.ward)
        if (ward) {
            ward.availableBeds += 1
            await ward.save()
        }

        // Populate for response
        await assignment.populate("patient", "name email phone")
        await assignment.populate("ward", "name type")

        return successResponse(res, "Patient discharged successfully", assignment)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get available beds for a ward
export const getAvailableBeds = async (req, res) => {
    try {
        const ward = await Ward.findById(req.params.wardId)

        if (!ward) {
            return errorResponse(res, "Ward not found", 404)
        }

        // Get all active bed assignments for this ward
        const activeAssignments = await BedAssignment.find({
            ward: req.params.wardId,
            status: "Active",
        })

        const occupiedBedNumbers = activeAssignments.map((a) => a.bedNumber)
        const availableBeds = []

        // Generate list of available bed numbers
        for (let i = 1; i <= ward.totalBeds; i++) {
            const bedNumber = `Bed-${i}`
            if (!occupiedBedNumbers.includes(bedNumber)) {
                availableBeds.push(bedNumber)
            }
        }

        return successResponse(res, "Available beds fetched successfully", {
            ward: ward.name,
            totalBeds: ward.totalBeds,
            availableBeds: availableBeds,
            occupiedBeds: occupiedBedNumbers.length,
        })
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}



