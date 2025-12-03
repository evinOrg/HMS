import Prescription from "../models/prescription.model.js"
import Bill from "../models/bill.model.js"
import TestReport from "../models/testReport.model.js"
import RemedyChecklist from "../models/remedyChecklist.model.js"
import { errorResponse, successResponse } from "../utils/error.js"

// Get all prescriptions
export const getAllPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.find()
            .populate("patient", "name email phone")
            .populate("doctor", "firstName lastName specialization")
            .sort({ createdAt: -1 })

        return successResponse(
            res,
            "Prescriptions fetched successfully",
            prescriptions
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get prescription by ID
export const getPrescriptionById = async (req, res) => {
    try {
        const prescription = await Prescription.findById(req.params.id)
            .populate("patient", "name email phone")
            .populate("doctor", "firstName lastName specialization")

        if (!prescription) {
            return errorResponse(res, "Prescription not found", 404)
        }

        return successResponse(
            res,
            "Prescription fetched successfully",
            prescription
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get prescriptions for a patient
export const getPatientPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.find({
            patient: req.params.patientId,
        })
            .populate("doctor", "firstName lastName specialization")
            .sort({ issueDate: -1 })

        return successResponse(
            res,
            "Prescriptions fetched successfully",
            prescriptions
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get prescriptions by doctor
export const getDoctorPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.find({
            doctor: req.params.doctorId,
        })
            .populate("patient", "name email phone")
            .sort({ issueDate: -1 })

        return successResponse(
            res,
            "Prescriptions fetched successfully",
            prescriptions
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Create new prescription
export const createPrescription = async (req, res) => {
    try {
        const {
            appointment,
            patient,
            doctor,
            medications,
            diagnosis,
            notes,
            expiryDate,
            labTests,
            remedies,
        } = req.body

        if (!patient || !doctor || !medications || !diagnosis) {
            return errorResponse(res, "Please fill in all required fields", 400)
        }

        const prescription = new Prescription({
            appointment,
            patient,
            doctor,
            medications: Array.isArray(medications) ? medications : [],
            diagnosis,
            notes,
            expiryDate,
            labTests: Array.isArray(labTests) ? labTests : [],
            remedies: Array.isArray(remedies) ? remedies : [],
            status: "Active",
        })

        await prescription.save()

        // Create test reports for lab tests if any
        if (Array.isArray(labTests) && labTests.length > 0) {
            try {
                for (const labTest of labTests) {
                    if (labTest.testName && labTest.testType) {
                        const testReport = new TestReport({
                            appointment: appointment || null,
                            patient,
                            doctor,
                            testName: labTest.testName,
                            testType: labTest.testType,
                            instructions: labTest.instructions || "",
                            status: "Sent to Lab Technician",
                            requestedBy: req.user.id || req.user._id,
                            testDate: new Date(),
                            cost: 500, // Default cost
                        })

                        await testReport.save()

                        // Create bill for lab test
                        try {
                            const invoiceNumber = `INV-LAB-${testReport._id}-${Date.now()}`
                            const bill = new Bill({
                                testReport: testReport._id,
                                patient,
                                appointment: appointment || null,
                                billType: "Lab Test",
                                amount: 500,
                                totalAmount: 500,
                                invoiceNumber,
                            })
                            await bill.save()
                        } catch (billError) {
                            console.log("Bill creation for lab test failed:", billError.message)
                        }
                    }
                }
            } catch (testReportError) {
                console.log("Test report creation failed:", testReportError.message)
                // Continue even if test report creation fails
            }
        }

        // Create bill for prescription (calculate based on medications)
        try {
            // Calculate total amount based on medications count (default 200 per medicine)
            const medicineCount = Array.isArray(medications) ? medications.length : 0
            const prescriptionAmount = medicineCount > 0 ? medicineCount * 200 : 300

            const invoiceNumber = `INV-PRES-${prescription._id}-${Date.now()}`
            const bill = new Bill({
                prescription: prescription._id,
                patient,
                appointment: appointment || null,
                billType: "Medicine",
                amount: prescriptionAmount,
                totalAmount: prescriptionAmount,
                invoiceNumber,
            })
            await bill.save()
        } catch (billError) {
            console.log("Bill creation for prescription failed:", billError.message)
        }

        // Create remedy checklist if remedies are provided
        if (Array.isArray(remedies) && remedies.length > 0) {
            try {
                const remedyChecklist = new RemedyChecklist({
                    appointment: appointment || null,
                    patient,
                    doctor,
                    remedies: remedies.filter((r) => r.name.trim()),
                    status: "Pending",
                })
                await remedyChecklist.save()
                console.log("Remedy checklist created successfully:", remedyChecklist._id)
            } catch (remedyError) {
                console.log("Remedy checklist creation failed:", remedyError.message)
                // Continue even if remedy checklist creation fails
            }
        }

        // Populate for response
        await prescription.populate("patient", "name email phone")
        await prescription.populate("doctor", "firstName lastName specialization")

        return successResponse(
            res,
            "Prescription created successfully",
            prescription,
            201
        )
    } catch (error) {
        console.error("Error creating prescription:", error)
        return errorResponse(res, error.message, 500)
    }
}

// Update prescription
export const updatePrescription = async (req, res) => {
    try {
        const prescription = await Prescription.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true,
            }
        )

        if (!prescription) {
            return errorResponse(res, "Prescription not found", 404)
        }

        return successResponse(
            res,
            "Prescription updated successfully",
            prescription
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Delete prescription
export const deletePrescription = async (req, res) => {
    try {
        const prescription = await Prescription.findByIdAndDelete(req.params.id)

        if (!prescription) {
            return errorResponse(res, "Prescription not found", 404)
        }

        return successResponse(
            res,
            "Prescription deleted successfully",
            prescription
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Send prescription to pharmacist
export const sendToPharmacist = async (req, res) => {
    try {
        const prescription = await Prescription.findByIdAndUpdate(
            req.params.id,
            {
                status: "Sent to Pharmacist",
                sentToPharmacist: true,
                sentToPharmacistDate: new Date(),
            },
            { new: true }
        )
            .populate("patient", "name email phone")
            .populate("doctor", "firstName lastName specialization")

        if (!prescription) {
            return errorResponse(res, "Prescription not found", 404)
        }

        return successResponse(
            res,
            "Prescription sent to pharmacist successfully",
            prescription
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get prescriptions for pharmacist
export const getPharmacistPrescriptions = async (req, res) => {
    try {
        const prescriptions = await Prescription.find({
            status: { $in: ["Sent to Pharmacist", "Active", "Partially Available", "Ready for Dispense"] },
        })
            .populate("patient", "name email phone firstName lastName")
            .populate("doctor", "firstName lastName specialization")
            .sort({ sentToPharmacistDate: -1, createdAt: -1 })

        return successResponse(
            res,
            "Prescriptions fetched successfully",
            prescriptions
        )
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Process prescription - check availability and calculate bill
export const processPrescription = async (req, res) => {
    try {
        const { prescriptionId } = req.params
        const { unavailableMedicines, availableMedicines } = req.body

        const prescription = await Prescription.findById(prescriptionId)
            .populate("patient", "name email phone firstName lastName")
            .populate("doctor", "firstName lastName specialization")

        if (!prescription) {
            return errorResponse(res, "Prescription not found", 404)
        }

        // Update prescription with availability status
        prescription.unavailableMedicines = unavailableMedicines || []
        prescription.availableMedicines = availableMedicines || []
        prescription.status = unavailableMedicines?.length > 0 ? "Partially Available" : "Ready for Dispense"
        await prescription.save()

        // Calculate bill based on available medicines
        const Medicine = (await import("../models/medicine.model.js")).default
        let totalAmount = 0
        const billItems = []

        for (const med of availableMedicines || []) {
            const medicine = await Medicine.findOne({ name: med.name })
            if (medicine && medicine.pricePerPiece) {
                const quantity = parseInt(med.quantity) || 1
                const itemTotal = medicine.pricePerPiece * quantity
                totalAmount += itemTotal
                billItems.push({
                    description: `${med.name} (${med.dosage})`,
                    quantity,
                    price: medicine.pricePerPiece,
                    total: itemTotal,
                })
            }
        }

        // Update or create bill
        const Bill = (await import("../models/bill.model.js")).default
        let bill = await Bill.findOne({ prescription: prescriptionId })

        if (bill) {
            bill.items = billItems
            bill.amount = totalAmount
            bill.totalAmount = totalAmount
            await bill.save()
        } else {
            const invoiceNumber = `INV-PRES-${prescriptionId}-${Date.now()}`
            bill = new Bill({
                prescription: prescriptionId,
                patient: prescription.patient._id,
                appointment: prescription.appointment || null,
                billType: "Medicine",
                items: billItems,
                amount: totalAmount,
                totalAmount: totalAmount,
                invoiceNumber,
            })
            await bill.save()
        }

        await bill.populate("patient", "name email phone")
        await bill.populate("prescription")

        return successResponse(res, "Prescription processed successfully", {
            prescription,
            bill,
            unavailableMedicines: unavailableMedicines || [],
        })
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Mark prescription as dispensed
export const markPrescriptionDispensed = async (req, res) => {
    try {
        const { prescriptionId } = req.params

        const prescription = await Prescription.findByIdAndUpdate(
            prescriptionId,
            {
                status: "Dispensed",
                dispensedBy: req.user._id,
                dispensedDate: new Date(),
            },
            { new: true }
        )
            .populate("patient", "name email phone firstName lastName")
            .populate("doctor", "firstName lastName specialization")

        if (!prescription) {
            return errorResponse(res, "Prescription not found", 404)
        }

        return successResponse(res, "Prescription marked as dispensed", prescription)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}
