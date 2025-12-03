import Patient from "../models/patient.model.js"
import User from "../models/user.model.js"
import { errorResponse, successResponse } from "../utils/error.js"

// Get all patients
export const getAllPatients = async (req, res) => {
    try {
        const patients = await Patient.find()
            .populate("registeredBy", "name email")
            .sort({ createdAt: -1 })

        return successResponse(res, "Patients fetched successfully", patients)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get patient by ID
export const getPatientById = async (req, res) => {
    try {
        const patient = await Patient.findById(req.params.id).populate(
            "registeredBy",
            "name email"
        )

        if (!patient) {
            return errorResponse(res, "Patient not found", 404)
        }

        return successResponse(res, "Patient fetched successfully", patient)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Create new patient
export const createPatient = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            email,
            phone,
            dateOfBirth,
            gender,
            address,
            bloodType,
            medicalHistory,
            allergies,
            emergencyContact,
        } = req.body

        if (!firstName || !lastName || !email || !phone || !dateOfBirth || !gender) {
            return errorResponse(res, "Please fill in all required fields", 400)
        }

        const existingPatient = await Patient.findOne({ email })
        if (existingPatient) {
            return errorResponse(res, "Patient with this email already exists", 400)
        }

        const patient = new Patient({
            firstName,
            lastName,
            email,
            phone,
            dateOfBirth,
            gender,
            address,
            bloodType,
            medicalHistory,
            allergies,
            emergencyContact,
            registeredBy: req.user._id,
        })

        await patient.save()

        return successResponse(res, "Patient registered successfully", patient, 201)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update patient
export const updatePatient = async (req, res) => {
    try {
        const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        })

        if (!patient) {
            return errorResponse(res, "Patient not found", 404)
        }

        return successResponse(res, "Patient updated successfully", patient)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Delete patient
export const deletePatient = async (req, res) => {
    try {
        const patient = await Patient.findByIdAndDelete(req.params.id)

        if (!patient) {
            return errorResponse(res, "Patient not found", 404)
        }

        return successResponse(res, "Patient deleted successfully", patient)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get patient dashboard data
export const getPatientDashboardData = async (req, res) => {
    try {
        // Count patients from User model with role="patient"
        const totalPatients = await User.countDocuments({ role: "patient" })
        const malePatients = await User.countDocuments({ role: "patient", gender: "Male" })
        const femalePatients = await User.countDocuments({ role: "patient", gender: "Female" })

        const dashboardData = {
            totalPatients,
            malePatients,
            femalePatients,
            otherPatients: totalPatients - malePatients - femalePatients,
        }

        return successResponse(
            res,
            "Dashboard data fetched successfully",
            dashboardData
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}
