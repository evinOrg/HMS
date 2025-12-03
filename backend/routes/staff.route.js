import express from "express"
import {
    getAllStaff,
    getStaffById,
    getStaffByEmail,
    getStaffByDepartment,
    createStaff,
    updateStaff,
    deleteStaff,
} from "../controller/staff.controller.js"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()

router.get("/", verifyToken, getAllStaff)
router.get("/by-email/:email", verifyToken, getStaffByEmail)
router.get("/:id", verifyToken, getStaffById)
router.get("/department/:departmentId", verifyToken, getStaffByDepartment)
router.post("/", verifyToken, createStaff)
router.put("/:id", verifyToken, updateStaff)
router.delete("/:id", verifyToken, deleteStaff)

export default router

