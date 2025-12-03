import express from "express"
import {
    getAllAppointments,
    getAppointmentById,
    getPatientAppointments,
    getDoctorAppointments,
    createAppointment,
    updateAppointment,
    cancelAppointment,
    getAppointmentStats,
} from "../controller/appointment.controller.js"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()

// Specific routes first
router.get("/stats", verifyToken, getAppointmentStats)
router.patch("/:id/cancel", verifyToken, cancelAppointment)
router.get("/patient/:patientId", verifyToken, getPatientAppointments)
router.get("/doctor/:doctorId", verifyToken, getDoctorAppointments)

// General routes last
router.get("/", verifyToken, getAllAppointments)
router.get("/:id", verifyToken, getAppointmentById)
router.post("/", verifyToken, createAppointment)
router.put("/:id", verifyToken, updateAppointment)

export default router
