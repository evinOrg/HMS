import express from "express"
import {
    createBill,
    getAllBills,
    getBillsByPatient,
    getBillById,
    markBillAsPaid,
    getBillStats,
    getBillByTestReport,
    getBillByPrescription,
} from "../controller/bill.controller.js"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()

router.get("/stats", verifyToken, getBillStats)
router.get("/", verifyToken, getAllBills)
router.post("/", verifyToken, createBill)
router.get("/patient/:patientId", verifyToken, getBillsByPatient)
router.get("/test-report/:testReportId", verifyToken, getBillByTestReport)
router.get("/prescription/:prescriptionId", verifyToken, getBillByPrescription)
router.get("/:billId", verifyToken, getBillById)
router.patch("/:billId/pay", verifyToken, markBillAsPaid)

export default router
