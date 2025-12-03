import express from "express"
import { adminOnly, verifyToken } from "../utils/verifyUser.js"
import { getUserById, getUsers, updateUserProfile, updateUser, deleteUser } from "../controller/user.controller.js"

const router = express.Router()

// User mangement route
router.get("/get-users", verifyToken, adminOnly, getUsers)

router.get("/:id", verifyToken, getUserById)

router.put("/:id/profile", verifyToken, updateUserProfile)

router.put("/:id", verifyToken, adminOnly, updateUser)

router.delete("/:id", verifyToken, adminOnly, deleteUser)

export default router
