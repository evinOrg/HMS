import express from "express"
import { verifyToken } from "../utils/verifyUser.js"
import {
    getAllBedAssignments,
    getBedAssignmentById,
    getPatientBedAssignments,
    getBedAssignmentsByDoctor,
    createBedAssignment,
    dischargePatient,
    getAvailableBeds,
} from "../controller/bedAssignment.controller.js"

const router = express.Router()

router.get("/", verifyToken, getAllBedAssignments)
router.get("/patient/:patientId", verifyToken, getPatientBedAssignments)
router.get("/doctor/:doctorId", verifyToken, getBedAssignmentsByDoctor)
router.get("/ward/:wardId/available", verifyToken, getAvailableBeds)
router.get("/:id", verifyToken, getBedAssignmentById)
router.post("/", verifyToken, createBedAssignment)
router.put("/:id/discharge", verifyToken, dischargePatient)

export default router



