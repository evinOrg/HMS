import Department from "../models/department.model.js"
import { errorResponse, successResponse } from "../utils/error.js"

// Get all departments
export const getAllDepartments = async (req, res) => {
    try {
        const departments = await Department.find()
            .populate("head", "firstName lastName specialization")
            .sort({ createdAt: -1 })

        return successResponse(res, "Departments fetched successfully", departments)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get department by ID
export const getDepartmentById = async (req, res) => {
    try {
        const department = await Department.findById(req.params.id).populate(
            "head",
            "firstName lastName specialization"
        )

        if (!department) {
            return errorResponse(res, "Department not found", 404)
        }

        return successResponse(res, "Department fetched successfully", department)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Create new department
export const createDepartment = async (req, res) => {
    try {
        const { name, description, head, phone, location, staffCount } = req.body

        if (!name) {
            return errorResponse(res, "Department name is required", 400)
        }

        const existingDept = await Department.findOne({ name })
        if (existingDept) {
            return errorResponse(res, "Department already exists", 400)
        }

        const department = new Department({
            name,
            description,
            head: head && head.trim() !== "" ? head : null,
            phone,
            location,
            staffCount,
        })

        await department.save()

        return successResponse(
            res,
            "Department created successfully",
            department,
            201
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update department
export const updateDepartment = async (req, res) => {
    try {
        const updateData = { ...req.body }

        // Handle empty head field - convert to null instead of empty string
        if (updateData.head && updateData.head.trim() === "") {
            updateData.head = null
        }

        const department = await Department.findByIdAndUpdate(
            req.params.id,
            updateData,
            {
                new: true,
                runValidators: true,
            }
        )

        if (!department) {
            return errorResponse(res, "Department not found", 404)
        }

        return successResponse(res, "Department updated successfully", department)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Delete department
export const deleteDepartment = async (req, res) => {
    try {
        const department = await Department.findByIdAndDelete(req.params.id)

        if (!department) {
            return errorResponse(res, "Department not found", 404)
        }

        return successResponse(res, "Department deleted successfully", department)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}
