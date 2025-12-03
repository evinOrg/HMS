import Doctor from "../models/doctor.model.js"
import User from "../models/user.model.js"
import Department from "../models/department.model.js"
import { errorResponse, successResponse } from "../utils/error.js"
import { sendCredentialEmail } from "../utils/emailService.js"
import bcryptjs from "bcryptjs"

// Generate random password
const generateRandomPassword = () => {
    const length = 12
    const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%"
    let password = ""
    for (let i = 0; i < length; i++) {
        password += charset.charAt(Math.floor(Math.random() * charset.length))
    }
    return password
}

// Get all doctors
export const getAllDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.find()
            .populate("department", "name")
            .sort({ createdAt: -1 })

        return successResponse(res, "Doctors fetched successfully", doctors)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get doctor by email
export const getDoctorByEmail = async (req, res) => {
    try {
        const { email } = req.params
        const doctor = await Doctor.findOne({ email }).populate("department", "name")

        if (!doctor) {
            return errorResponse(res, "Doctor not found", 404)
        }

        return successResponse(res, "Doctor fetched successfully", doctor)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get doctor by ID
export const getDoctorById = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id).populate(
            "department",
            "name"
        )

        if (!doctor) {
            return errorResponse(res, "Doctor not found", 404)
        }

        return successResponse(res, "Doctor fetched successfully", doctor)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get doctors by department
export const getDoctorsByDepartment = async (req, res) => {
    try {
        const doctors = await Doctor.find({
            department: req.params.departmentId,
            isActive: true,
        }).populate("department", "name")

        return successResponse(res, "Doctors fetched successfully", doctors)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Create new doctor
export const createDoctor = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            email,
            phone,
            password,
            licenseNumber,
            specialization,
            department,
            qualifications,
            experience,
            availableHours,
            age,
        } = req.body

        if (
            !firstName ||
            !lastName ||
            !email ||
            !phone ||
            !password ||
            !licenseNumber ||
            !specialization ||
            !department ||
            !age
        ) {
            return errorResponse(res, "Please fill in all required fields", 400)
        }

        const existingDoctor = await Doctor.findOne({ email })
        if (existingDoctor) {
            return errorResponse(res, "Doctor with this email already exists", 400)
        }

        const existingLicense = await Doctor.findOne({ licenseNumber })
        if (existingLicense) {
            return errorResponse(res, "License number already exists", 400)
        }

        // Check if email already exists in User collection
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return errorResponse(res, "Email already exists in the system", 400)
        }

        // Use provided password
        const hashedPassword = bcryptjs.hashSync(password, 10)

        // Create User account for doctor
        const doctorUser = new User({
            name: `${firstName} ${lastName}`,
            email,
            password: hashedPassword,
            role: "doctor",
            profileImageUrl: null,
        })

        await doctorUser.save()

        // Create Doctor record
        const doctor = new Doctor({
            firstName,
            lastName,
            email,
            phone,
            licenseNumber,
            specialization,
            department,
            qualifications,
            experience,
            availableHours,
            age,
        })

        await doctor.save()

        // Send email with credentials
        const dashboardLink = `${process.env.FRONT_END_URL || "http://localhost:5173"}/login`
        const emailSent = await sendCredentialEmail(email, `${firstName} ${lastName}`, "doctor", password, dashboardLink, phone)

        // Return credentials with response
        const responseData = {
            doctor,
            credentials: {
                email,
                password,
                role: "doctor",
                dashboardLink
            }
        }

        if (!emailSent) {
            console.warn("⚠️  Email sending failed for doctor:", email)
            return successResponse(res, "Doctor registered successfully. Credentials displayed in console and sent to admin panel.", responseData, 201)
        }

        return successResponse(res, "Doctor registered successfully and credentials sent to email", responseData, 201)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update doctor
export const updateDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        })

        if (!doctor) {
            return errorResponse(res, "Doctor not found", 404)
        }

        return successResponse(res, "Doctor updated successfully", doctor)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Delete doctor
export const deleteDoctor = async (req, res) => {
    try {
        const doctor = await Doctor.findById(req.params.id)

        if (!doctor) {
            return errorResponse(res, "Doctor not found", 404)
        }

        // Also delete the associated User account
        await User.findOneAndDelete({ email: doctor.email, role: "doctor" })

        // Delete the doctor record
        await Doctor.findByIdAndDelete(req.params.id)

        return successResponse(res, "Doctor deleted successfully", doctor)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}
