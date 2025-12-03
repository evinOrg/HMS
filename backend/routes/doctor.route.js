import express from "express"
import {
    getAllDoctors,
    getDoctorById,
    getDoctorByEmail,
    getDoctorsByDepartment,
    createDoctor,
    updateDoctor,
    deleteDoctor,
} from "../controller/doctor.controller.js"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()

router.get("/", verifyToken, getAllDoctors)
router.get("/by-email/:email", verifyToken, getDoctorByEmail)
router.get("/department/:departmentId", verifyToken, getDoctorsByDepartment)
router.get("/:id", verifyToken, getDoctorById)
router.post("/", verifyToken, createDoctor)
router.put("/:id", verifyToken, updateDoctor)
router.delete("/:id", verifyToken, deleteDoctor)

export default router
