import express from "express"
import {
    getAllWards,
    getWardById,
    getWardsByDepartment,
    createWard,
    updateWard,
    deleteWard,
    getWardStats,
} from "../controller/ward.controller.js"
import { verifyToken } from "../utils/verifyUser.js"

const router = express.Router()

router.get("/stats", verifyToken, getWardStats)
router.get("/", verifyToken, getAllWards)
router.get("/:id", verifyToken, getWardById)
router.get("/department/:departmentId", verifyToken, getWardsByDepartment)
router.post("/", verifyToken, createWard)
router.put("/:id", verifyToken, updateWard)
router.delete("/:id", verifyToken, deleteWard)

export default router
