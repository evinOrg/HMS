import express from "express"
import {
    getAllMedicines,
    getMedicineById,
    createMedicine,
    updateMedicine,
    deleteMedicine,
    updateMedicineQuantity,
    getLowStockMedicines,
} from "../controller/medicine.controller.js"

const router = express.Router()

router.get("/", getAllMedicines)
router.get("/low-stock", getLowStockMedicines)
router.get("/:id", getMedicineById)
router.post("/", createMedicine)
router.put("/:id", updateMedicine)
router.delete("/:id", deleteMedicine)
router.put("/:id/quantity", updateMedicineQuantity)

export default router
