import express from "express"
import { verifyToken } from "../utils/verifyUser.js"
import {
    createTestReport,
    getTestReportsByPatient,
    getTestReportsByLabTechnician,
    getTestReportsByDoctor,
    getPendingTestReports,
    getAllTestReports,
    updateTestReportResults,
    updateTestReportPaymentStatus,
    sendResultsToPatient,
    getTestReportById,
    assignTestReportToLabTechnician,
    deleteTestReport,
} from "../controller/testReport.controller.js"
import { getAvailableTests } from "../utils/labTestPricing.js"

const router = express.Router()

// Route to get all available lab tests with pricing
router.get("/pricing/all", (req, res) => {
    try {
        const tests = getAvailableTests()
        return res.status(200).json({
            success: true,
            message: "Lab test pricing fetched successfully",
            data: tests,
        })
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        })
    }
})

router.post("/", verifyToken, createTestReport)
router.get("/pending", verifyToken, getPendingTestReports)
router.get("/patient/:patientId", verifyToken, getTestReportsByPatient)
router.get("/doctor/:doctorId", verifyToken, getTestReportsByDoctor)
router.get("/lab-technician/:labTechnicianId", verifyToken, getTestReportsByLabTechnician)
router.get("/", verifyToken, getAllTestReports)
router.get("/:reportId", verifyToken, getTestReportById)
router.put("/:reportId/results", verifyToken, updateTestReportResults)
router.put("/:reportId/assign", verifyToken, assignTestReportToLabTechnician)
router.put("/:reportId/payment", verifyToken, updateTestReportPaymentStatus)
router.put("/:reportId/send-results", verifyToken, sendResultsToPatient)
router.delete("/:reportId", verifyToken, deleteTestReport)

export default router
