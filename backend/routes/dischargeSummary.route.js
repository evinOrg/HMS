import express from "express"
import {
    createDischargeSummary,
    getDischargeSummaryById,
    getPatientDischargeSummaries,
    getDoctorDischargeSummaries,
    getAllDischargeSummaries,
} from "../controller/dischargeSummary.controller.js"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()

router.post("/", verifyToken, createDischargeSummary)
router.get("/", verifyToken, getAllDischargeSummaries)
router.get("/patient/:patientId", verifyToken, getPatientDischargeSummaries)
router.get("/doctor/:doctorId", verifyToken, getDoctorDischargeSummaries)
router.get("/:id", verifyToken, getDischargeSummaryById)

export default router

