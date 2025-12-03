import express from "express"
import {
    createRemedyChecklist,
    getChecklistByAppointment,
    getChecklistsForNurse,
    getPendingChecklists,
    getAllChecklistsForDoctor,
    markRemedyAsGiven,
    addPatientFeedback,
    assignNurseToChecklist,
    getChecklistById,
    claimChecklist,
    getUnassignedChecklists,
    updateRemedyChecklist,
} from "../controller/remedyChecklist.controller.js"

const router = express.Router()

router.post("/", createRemedyChecklist)
router.get("/pending", getPendingChecklists)
router.get("/unassigned", getUnassignedChecklists)
router.get("/doctor/:doctorId", getAllChecklistsForDoctor)
router.get("/appointment/:appointmentId", getChecklistByAppointment)
router.get("/nurse/:nurseId", getChecklistsForNurse)
router.get("/:checklistId", getChecklistById)
router.put("/:checklistId", updateRemedyChecklist)
router.put("/:checklistId/remedy/:remedyIndex/mark-given", markRemedyAsGiven)
router.put("/:checklistId/feedback", addPatientFeedback)
router.put("/:checklistId/assign-nurse", assignNurseToChecklist)
router.put("/:checklistId/claim", claimChecklist)

export default router

