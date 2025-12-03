import express from "express"
import {
    getAllPatients,
    getPatientById,
    createPatient,
    updatePatient,
    deletePatient,
    getPatientDashboardData,
} from "../controller/patient.controller.js"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()

router.get("/dashboard-data", verifyToken, getPatientDashboardData)
router.get("/", verifyToken, getAllPatients)
router.get("/:id", verifyToken, getPatientById)
router.post("/", verifyToken, createPatient)
router.put("/:id", verifyToken, updatePatient)
router.delete("/:id", verifyToken, deletePatient)

export default router
