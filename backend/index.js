import express from "express"
import cors from "cors"
import dotenv from "dotenv"
import mongoose from "mongoose"
import cookieParser from "cookie-parser"
import path from "path"

import authRoutes from "./routes/auth.route.js"
import userRoutes from "./routes/user.route.js"
import patientRoutes from "./routes/patient.route.js"
import doctorRoutes from "./routes/doctor.route.js"
import staffRoutes from "./routes/staff.route.js"
import appointmentRoutes from "./routes/appointment.route.js"
import departmentRoutes from "./routes/department.route.js"
import wardRoutes from "./routes/ward.route.js"
import prescriptionRoutes from "./routes/prescription.route.js"
import billRoutes from "./routes/bill.route.js"
import medicineRoutes from "./routes/medicine.route.js"
import testReportRoutes from "./routes/testReport.route.js"
import remedyChecklistRoutes from "./routes/remedyChecklist.route.js"
import bedAssignmentRoutes from "./routes/bedAssignment.route.js"
import dischargeSummaryRoutes from "./routes/dischargeSummary.route.js"
import { sendCredentialEmail } from "./utils/emailService.js"
import { fileURLToPath } from "url"

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("Database is connected")
  })
  .catch((err) => {
    console.log(err)
  })

const app = express()

// Middleware to handle cors
app.use(
  cors({
    origin: process.env.FRONT_END_URL || "http://localhost:5174",
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
    credentials: true,
  })
)

// Middleware to handle JSON object in req body
app.use(express.json())

app.use(cookieParser())

app.listen(3000, () => {
  console.log("Server is running on port 3000!")
})

app.use("/api/auth", authRoutes)
app.use("/api/users", userRoutes)
app.use("/api/patients", patientRoutes)
app.use("/api/doctors", doctorRoutes)
app.use("/api/staff", staffRoutes)
app.use("/api/appointments", appointmentRoutes)
app.use("/api/departments", departmentRoutes)
app.use("/api/wards", wardRoutes)
app.use("/api/prescriptions", prescriptionRoutes)
app.use("/api/bills", billRoutes)
app.use("/api/medicines", medicineRoutes)
app.use("/api/test-reports", testReportRoutes)
app.use("/api/remedy-checklists", remedyChecklistRoutes)
app.use("/api/bed-assignments", bedAssignmentRoutes)
app.use("/api/discharge-summaries", dischargeSummaryRoutes)

// Utility endpoint to test sending credential emails
app.post("/api/utils/test-email", express.json(), async (req, res) => {
  try {
    const { email, name, role, password, dashboardLink } = req.body

    if (!email || !name || !role || !password) {
      return res.status(400).json({ success: false, message: "email, name, role and password are required" })
    }

    const link = dashboardLink || `${process.env.FRONT_END_URL || "http://localhost:5173"}/login`

    const sent = await sendCredentialEmail(email, name, role, password, link)

    if (sent) {
      return res.status(200).json({ success: true, message: "Test email sent (or logged) successfully" })
    }

    return res.status(200).json({ success: true, message: "Test email not sent but credentials logged (fallback)" })
  } catch (error) {
    console.error("Test email endpoint error:", error)
    return res.status(500).json({ success: false, message: "Internal server error" })
  }
})

// serve static files from "uploads" folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500

  const message = err.message || "Internal Server Error"

  res.status(statusCode).json({
    success: false,
    statusCode,
    message,
  })
})
