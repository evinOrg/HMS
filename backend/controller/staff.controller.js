import Staff from "../models/staff.model.js"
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

// Get all staff
export const getAllStaff = async (req, res) => {
    try {
        const staff = await Staff.find()
            .populate("department", "name")
            .sort({ createdAt: -1 })

        return successResponse(res, "Staff members fetched successfully", staff)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get staff by ID
export const getStaffById = async (req, res) => {
    try {
        const staff = await Staff.findById(req.params.id).populate("department", "name")

        if (!staff) {
            return errorResponse(res, "Staff member not found", 404)
        }

        return successResponse(res, "Staff member fetched successfully", staff)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get staff by email
export const getStaffByEmail = async (req, res) => {
    try {
        const staff = await Staff.findOne({ email: req.params.email }).populate("department", "name")

        if (!staff) {
            return errorResponse(res, "Staff member not found", 404)
        }

        return successResponse(res, "Staff member fetched successfully", staff)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get staff by department
export const getStaffByDepartment = async (req, res) => {
    try {
        const staff = await Staff.find({
            department: req.params.departmentId,
            isActive: true,
        }).populate("department", "name")

        return successResponse(res, "Staff members fetched successfully", staff)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Create new staff member
export const createStaff = async (req, res) => {
    try {
        const {
            firstName,
            lastName,
            email,
            phone,
            password,
            specialization,
            licenseNumber,
            department,
            shift,
            age,
            staffRole = "nurse",
        } = req.body

        if (!firstName || !lastName || !email || !phone || !age) {
            return errorResponse(res, "Please fill in all required fields", 400)
        }

        // Check if staff member already exists
        const existingStaff = await Staff.findOne({ email })
        if (existingStaff) {
            return errorResponse(res, "Staff member with this email already exists", 400)
        }

        // Check if license number already exists (if provided)
        if (licenseNumber) {
            const existingLicense = await Staff.findOne({ licenseNumber })
            if (existingLicense) {
                return errorResponse(res, "License number already exists", 400)
            }
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email })
        if (existingUser) {
            return errorResponse(res, "User with this email already exists", 400)
        }

        // Use provided password or generate one
        const finalPassword = password || generateRandomPassword()
        const hashedPassword = bcryptjs.hashSync(finalPassword, 10)

        // Create user account
        const user = new User({
            name: `${firstName} ${lastName}`,
            email,
            password: hashedPassword,
            role: staffRole,
            phone,
            age,
            profileImageUrl: null,
        })

        await user.save()

        // Create staff record
        const staff = new Staff({
            firstName,
            lastName,
            email,
            phone,
            specialization,
            licenseNumber,
            department,
            shift,
            age,
            staffRole,
        })

        await staff.save()

        // Send credentials email
        const dashboardLink = `${process.env.FRONT_END_URL || "http://localhost:5173"}/login`
        const roleDisplay = staffRole === "nurse" ? "Nurse" : staffRole.replace(/_/g, " ").charAt(0).toUpperCase() + staffRole.replace(/_/g, " ").slice(1)
        const emailSent = await sendCredentialEmail(email, `${firstName} ${lastName}`, roleDisplay.toLowerCase(), finalPassword, dashboardLink, phone)

        // Return credentials with response
        const responseData = {
            staff,
            credentials: {
                email,
                password: finalPassword,
                role: staffRole,
                dashboardLink
            }
        }

        if (!emailSent) {
            console.warn("⚠️  Email sending failed for staff:", email)
            return successResponse(res, "Staff registered successfully. Credentials displayed in console and sent to admin panel.", responseData, 201)
        }

        return successResponse(res, "Staff registered successfully and credentials sent to email", responseData, 201)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update staff member
export const updateStaff = async (req, res) => {
    try {
        const staff = await Staff.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        }).populate("department", "name")

        if (!staff) {
            return errorResponse(res, "Staff member not found", 404)
        }

        // Update user account
        const user = await User.findOne({ email: staff.email })
        if (user) {
            user.name = `${staff.firstName} ${staff.lastName}`
            if (req.body.email) user.email = req.body.email
            if (req.body.phone) user.phone = req.body.phone
            if (req.body.age) user.age = req.body.age
            await user.save()
        }

        return successResponse(res, "Staff member updated successfully", staff)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Delete staff member
export const deleteStaff = async (req, res) => {
    try {
        const staff = await Staff.findById(req.params.id)

        if (!staff) {
            return errorResponse(res, "Staff member not found", 404)
        }

        // Delete user account
        await User.findOneAndDelete({ email: staff.email, role: staff.staffRole || "nurse" })

        // Delete staff record
        await Staff.findByIdAndDelete(req.params.id)

        return successResponse(res, "Staff member deleted successfully", staff)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

