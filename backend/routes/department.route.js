import express from "express"
import {
    getAllDepartments,
    getDepartmentById,
    createDepartment,
    updateDepartment,
    deleteDepartment,
} from "../controller/department.controller.js"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()

router.get("/", verifyToken, getAllDepartments)
router.get("/:id", verifyToken, getDepartmentById)
router.post("/", verifyToken, createDepartment)
router.put("/:id", verifyToken, updateDepartment)
router.delete("/:id", verifyToken, deleteDepartment)

export default router
