import Ward from "../models/ward.model.js"
import BedAssignment from "../models/bedAssignment.model.js"
import { errorResponse, successResponse } from "../utils/error.js"

// Get all wards
export const getAllWards = async (req, res) => {
    try {
        const wards = await Ward.find()
            .populate("department", "name")
            .sort({ createdAt: -1 })

        return successResponse(res, "Wards fetched successfully", wards)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get ward by ID
export const getWardById = async (req, res) => {
    try {
        const ward = await Ward.findById(req.params.id).populate("department", "name")

        if (!ward) {
            return errorResponse(res, "Ward not found", 404)
        }

        return successResponse(res, "Ward fetched successfully", ward)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get wards by department
export const getWardsByDepartment = async (req, res) => {
    try {
        const wards = await Ward.find({
            department: req.params.departmentId,
            isActive: true,
        }).populate("department", "name")

        return successResponse(res, "Wards fetched successfully", wards)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Create new ward
export const createWard = async (req, res) => {
    try {
        const {
            name,
            department,
            totalBeds,
            availableBeds,
            type,
            costPerDay,
            description,
        } = req.body

        if (!name || !department || !totalBeds || !type) {
            return errorResponse(res, "Please fill in all required fields", 400)
        }

        const existingWard = await Ward.findOne({ name })
        if (existingWard) {
            return errorResponse(res, "Ward with this name already exists", 400)
        }

        const ward = new Ward({
            name,
            department,
            totalBeds,
            availableBeds: availableBeds || totalBeds,
            type,
            costPerDay,
            description,
        })

        await ward.save()

        return successResponse(res, "Ward created successfully", ward, 201)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update ward
export const updateWard = async (req, res) => {
    try {
        const ward = await Ward.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        })

        if (!ward) {
            return errorResponse(res, "Ward not found", 404)
        }

        return successResponse(res, "Ward updated successfully", ward)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Delete ward
export const deleteWard = async (req, res) => {
    try {
        const ward = await Ward.findByIdAndDelete(req.params.id)

        if (!ward) {
            return errorResponse(res, "Ward not found", 404)
        }

        return successResponse(res, "Ward deleted successfully", ward)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get ward statistics
export const getWardStats = async (req, res) => {
    try {
        const wards = await Ward.find()

        let totalBeds = 0
        let occupiedBeds = 0

        // Count actual occupied beds from bed assignments
        const activeAssignments = await BedAssignment.countDocuments({ status: "Active" })

        wards.forEach((ward) => {
            totalBeds += ward.totalBeds
        })

        occupiedBeds = activeAssignments
        const availableBeds = totalBeds - occupiedBeds
        const occupancyRate = totalBeds > 0 ? ((occupiedBeds / totalBeds) * 100).toFixed(2) : 0

        const stats = {
            totalWards: wards.length,
            totalBeds,
            availableBeds,
            occupiedBeds,
            occupancyRate: parseFloat(occupancyRate),
        }

        return successResponse(res, "Statistics fetched successfully", stats)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}
