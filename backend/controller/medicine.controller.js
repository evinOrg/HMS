import Medicine from "../models/medicine.model.js"
import { errorResponse, successResponse } from "../utils/error.js"

// Get all medicines
export const getAllMedicines = async (req, res) => {
    try {
        const medicines = await Medicine.find({ isActive: true }).sort({ name: 1 })
        return successResponse(res, "Medicines fetched successfully", medicines)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get medicine by ID
export const getMedicineById = async (req, res) => {
    try {
        const medicine = await Medicine.findById(req.params.id)
        if (!medicine) {
            return errorResponse(res, "Medicine not found", 404)
        }
        return successResponse(res, "Medicine fetched successfully", medicine)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Create new medicine
export const createMedicine = async (req, res) => {
    try {
        const { name, genericName, strength, quantity, manufacturer, expiryDate, cost, pricePerPiece, sellingPrice, category, description } = req.body

        if (!name || !strength || !cost || !pricePerPiece || !sellingPrice || !category) {
            return errorResponse(res, "Please fill in all required fields", 400)
        }

        const existingMedicine = await Medicine.findOne({ name: name.toLowerCase() })
        if (existingMedicine) {
            return errorResponse(res, "Medicine already exists", 400)
        }

        const medicine = new Medicine({
            name,
            genericName,
            strength,
            quantity: quantity || 0,
            manufacturer,
            expiryDate,
            cost,
            pricePerPiece,
            sellingPrice,
            category,
            description,
        })

        await medicine.save()
        return successResponse(res, "Medicine created successfully", medicine, 201)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update medicine
export const updateMedicine = async (req, res) => {
    try {
        const { id } = req.params
        const updates = req.body

        const medicine = await Medicine.findByIdAndUpdate(id, updates, { new: true })
        if (!medicine) {
            return errorResponse(res, "Medicine not found", 404)
        }

        return successResponse(res, "Medicine updated successfully", medicine)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Delete medicine (soft delete)
export const deleteMedicine = async (req, res) => {
    try {
        const { id } = req.params
        const medicine = await Medicine.findByIdAndUpdate(id, { isActive: false }, { new: true })

        if (!medicine) {
            return errorResponse(res, "Medicine not found", 404)
        }

        return successResponse(res, "Medicine deleted successfully", medicine)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update medicine quantity
export const updateMedicineQuantity = async (req, res) => {
    try {
        const { id } = req.params
        const { quantity } = req.body

        const medicine = await Medicine.findByIdAndUpdate(id, { quantity }, { new: true })
        if (!medicine) {
            return errorResponse(res, "Medicine not found", 404)
        }

        return successResponse(res, "Medicine quantity updated successfully", medicine)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get low stock medicines
export const getLowStockMedicines = async (req, res) => {
    try {
        const medicines = await Medicine.find({ isActive: true, quantity: { $lt: 10 } })
        return successResponse(res, "Low stock medicines fetched", medicines)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}
