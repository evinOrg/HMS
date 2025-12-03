import express from "express"
import {
    getAllPrescriptions,
    getPrescriptionById,
    getPatientPrescriptions,
    getDoctorPrescriptions,
    createPrescription,
    updatePrescription,
    deletePrescription,
    sendToPharmacist,
    getPharmacistPrescriptions,
    processPrescription,
    markPrescriptionDispensed,
} from "../controller/prescription.controller.js"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()

router.get("/", verifyToken, getAllPrescriptions)
router.get("/pharmacist", verifyToken, getPharmacistPrescriptions)
router.get("/:id", verifyToken, getPrescriptionById)
router.get("/patient/:patientId", verifyToken, getPatientPrescriptions)
router.get("/doctor/:doctorId", verifyToken, getDoctorPrescriptions)
router.post("/", verifyToken, createPrescription)
router.put("/:id", verifyToken, updatePrescription)
router.put("/:id/send-to-pharmacist", verifyToken, sendToPharmacist)
router.put("/:prescriptionId/process", verifyToken, processPrescription)
router.put("/:prescriptionId/dispense", verifyToken, markPrescriptionDispensed)
router.delete("/:id", verifyToken, deletePrescription)

export default router
