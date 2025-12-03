import Bill from "../models/bill.model.js"
import Appointment from "../models/appointment.model.js"
import User from "../models/user.model.js"
import { errorResponse, successResponse } from "../utils/error.js"
import { sendPaymentConfirmationEmail } from "../utils/emailService.js"

// Create a new bill
export const createBill = async (req, res) => {
    try {
        const { appointment, patient, amount, paymentMethod, notes } = req.body

        if (!appointment || !patient) {
            return errorResponse(res, "Appointment and Patient are required", 400)
        }

        // Generate invoice number
        const invoiceNumber = `INV-${Date.now()}`

        const billAmount = amount || 300
        const bill = new Bill({
            appointment,
            patient,
            amount: billAmount,
            totalAmount: billAmount,
            paymentMethod,
            invoiceNumber,
            notes,
        })

        const savedBill = await bill.save()
        await savedBill.populate("appointment")
        await savedBill.populate("patient", "name email phone")

        return successResponse(res, "Bill created successfully", savedBill, 201)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get all bills
export const getAllBills = async (req, res) => {
    try {
        const bills = await Bill.find()
            .populate("appointment", "appointmentDate timeSlot status department bookingNumber reason")
            .populate("testReport", "testName testType")
            .populate("prescription", "diagnosis medications status")
            .populate("patient", "name email phone firstName lastName")
            .sort({ createdAt: -1 })

        return successResponse(res, "All bills fetched successfully", bills)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get all bills for a patient
export const getBillsByPatient = async (req, res) => {
    try {
        const { patientId } = req.params

        const bills = await Bill.find({ patient: patientId })
            .populate("appointment", "appointmentDate timeSlot status department bookingNumber reason")
            .populate("testReport", "testName testType")
            .populate("prescription", "diagnosis")
            .populate("patient", "name email phone")
            .sort({ createdAt: -1 })

        return successResponse(res, "Bills fetched successfully", bills)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get bill by test report
export const getBillByTestReport = async (req, res) => {
    try {
        const { testReportId } = req.params

        const bill = await Bill.findOne({ testReport: testReportId })
            .populate("testReport")
            .populate("patient", "name email phone")

        if (!bill) {
            return errorResponse(res, "Bill not found for this test report", 404)
        }

        return successResponse(res, "Bill fetched successfully", bill)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get bill by prescription
export const getBillByPrescription = async (req, res) => {
    try {
        const { prescriptionId } = req.params

        const bill = await Bill.findOne({ prescription: prescriptionId })
            .populate("prescription")
            .populate("patient", "name email phone")

        if (!bill) {
            return errorResponse(res, "Bill not found for this prescription", 404)
        }

        return successResponse(res, "Bill fetched successfully", bill)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get bill by ID
export const getBillById = async (req, res) => {
    try {
        const { billId } = req.params

        const bill = await Bill.findById(billId)
            .populate("appointment")
            .populate("patient", "name email phone")

        if (!bill) {
            return errorResponse(res, "Bill not found", 404)
        }

        return successResponse(res, "Bill fetched successfully", bill)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Mark bill as paid
export const markBillAsPaid = async (req, res) => {
    try {
        const { billId } = req.params
        const { paymentMethod } = req.body

        // Generate token number (format: TOK-YYYYMMDD-XXXX)
        const now = new Date()
        const dateStr = now.toISOString().slice(0, 10).replace(/-/g, "")
        const randomNum = Math.floor(1000 + Math.random() * 9000)
        const tokenNumber = `TOK-${dateStr}-${randomNum}`

        const bill = await Bill.findByIdAndUpdate(
            billId,
            {
                paymentStatus: "Completed",
                paymentDate: new Date(),
                paymentMethod,
                tokenNumber,
            },
            { new: true }
        )
            .populate("appointment")
            .populate("patient", "name email phone")
            .populate("testReport")

        if (!bill) {
            return errorResponse(res, "Bill not found", 404)
        }

        // Send payment confirmation email with token number
        try {
            const patientData = await User.findById(bill.patient._id).select("email name")
            if (patientData && patientData.email) {
                await sendPaymentConfirmationEmail(
                    patientData.email,
                    patientData.name || "Patient",
                    bill.invoiceNumber,
                    bill.amount,
                    bill.appointment?.appointmentDate,
                    bill.appointment?.timeSlot,
                    bill.appointment?.bookingNumber,
                    tokenNumber
                )
            }
        } catch (emailError) {
            console.log("Payment confirmation email failed but bill updated:", emailError.message)
        }

        // If this is a lab test bill, send test results to patient and doctor
        if (bill.testReport) {
            try {
                const TestReport = (await import("../models/testReport.model.js")).default
                const report = await TestReport.findById(bill.testReport)
                    .populate("patient", "name email phone firstName lastName")
                    .populate("doctor", "firstName lastName specialization email")

                if (report && report.status === "Completed" && !report.emailSentToPatient) {
                    const patient = report.patient
                    const patientName = patient?.name || `${patient?.firstName || ""} ${patient?.lastName || ""}`.trim() || "Patient"
                    const patientEmail = patient?.email

                    const doctor = report.doctor
                    const doctorName = doctor ? `${doctor.firstName || ""} ${doctor.lastName || ""}`.trim() : "Your Doctor"
                    const doctorEmail = doctor?.email

                    if (patientEmail || doctorEmail) {
                        const transporter = (await import("../utils/emailService.js")).default

                        const htmlContent = `
                            <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
                                <div style="background-color: white; padding: 30px; border-radius: 8px; max-width: 600px; margin: 0 auto;">
                                    <h2 style="color: #0066cc; margin-bottom: 20px;">Lab Test Results</h2>
                                    
                                    <p>Dear <strong>${patientName}</strong>,</p>
                                    
                                    <p>Your lab test results are ready. Please find the details below:</p>
                                    
                                    <div style="background-color: #f0f0f0; padding: 20px; border-left: 4px solid #0066cc; margin: 20px 0; border-radius: 4px;">
                                        <p style="margin: 10px 0;"><strong>Test Name:</strong> ${report.testName}</p>
                                        <p style="margin: 10px 0;"><strong>Test Type:</strong> ${report.testType}</p>
                                        ${report.normalRange ? `<p style="margin: 10px 0;"><strong>Normal Range:</strong> ${report.normalRange}</p>` : ""}
                                        <p style="margin: 10px 0;"><strong>Results:</strong></p>
                                        <div style="background-color: white; padding: 10px; border-radius: 4px; margin: 10px 0;">
                                            ${report.results || "N/A"}
                                        </div>
                                        ${report.remarks ? `<p style="margin: 10px 0;"><strong>Remarks:</strong> ${report.remarks}</p>` : ""}
                                        <p style="margin: 10px 0;"><strong>Test Date:</strong> ${new Date(report.testDate).toLocaleDateString()}</p>
                                    </div>
                                    
                                    <div style="background-color: #fffacd; padding: 15px; border-left: 4px solid #ffa500; margin: 20px 0; border-radius: 4px;">
                                        <p style="margin: 0;"><strong>⚠️ Important:</strong> Please consult your doctor for further guidance and interpretation of these results.</p>
                                    </div>
                                    
                                    <p>You can also view these results in your patient dashboard at any time.</p>
                                    
                                    <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
                                        This is an automated email. Please do not reply to this message.
                                    </p>
                                </div>
                            </div>
                        `

                        // Send to patient
                        if (patientEmail) {
                            const patientMailOptions = {
                                from: process.env.EMAIL_USER || "evinbabu.official@gmail.com",
                                to: patientEmail,
                                subject: `Lab Test Results - ${report.testName}`,
                                html: htmlContent,
                            }

                            await transporter.sendMail(patientMailOptions)
                            console.log(`✅ Lab test results email sent to patient: ${patientEmail}`)
                        }

                        // Send to doctor with additional context
                        if (doctorEmail) {
                            const doctorHtmlContent = `
                                <div style="font-family: Arial, sans-serif; padding: 20px; background-color: #f5f5f5;">
                                    <div style="background-color: white; padding: 30px; border-radius: 8px; max-width: 600px; margin: 0 auto;">
                                        <h2 style="color: #0066cc; margin-bottom: 20px;">Lab Test Results - Patient Report</h2>
                                        
                                        <p>Dear <strong>Dr. ${doctorName}</strong>,</p>
                                        
                                        <p>Lab test results for your patient are now available:</p>
                                        
                                        <div style="background-color: #f0f0f0; padding: 20px; border-left: 4px solid #0066cc; margin: 20px 0; border-radius: 4px;">
                                            <p style="margin: 10px 0;"><strong>Patient Name:</strong> ${patientName}</p>
                                            <p style="margin: 10px 0;"><strong>Test Name:</strong> ${report.testName}</p>
                                            <p style="margin: 10px 0;"><strong>Test Type:</strong> ${report.testType}</p>
                                            ${report.normalRange ? `<p style="margin: 10px 0;"><strong>Normal Range:</strong> ${report.normalRange}</p>` : ""}
                                            <p style="margin: 10px 0;"><strong>Results:</strong></p>
                                            <div style="background-color: white; padding: 10px; border-radius: 4px; margin: 10px 0;">
                                                ${report.results || "N/A"}
                                            </div>
                                            ${report.remarks ? `<p style="margin: 10px 0;"><strong>Lab Remarks:</strong> ${report.remarks}</p>` : ""}
                                            <p style="margin: 10px 0;"><strong>Test Date:</strong> ${new Date(report.testDate).toLocaleDateString()}</p>
                                        </div>
                                        
                                        <p>Please review and take necessary action for patient care.</p>
                                        
                                        <p style="color: #666; font-size: 12px; margin-top: 30px; border-top: 1px solid #ddd; padding-top: 20px;">
                                            This is an automated email. Please do not reply to this message.
                                        </p>
                                    </div>
                                </div>
                            `

                            const doctorMailOptions = {
                                from: process.env.EMAIL_USER || "evinbabu.official@gmail.com",
                                to: doctorEmail,
                                subject: `Lab Test Results - ${report.testName} (Patient: ${patientName})`,
                                html: doctorHtmlContent,
                            }

                            await transporter.sendMail(doctorMailOptions)
                            console.log(`✅ Lab test results email sent to doctor: ${doctorEmail}`)
                        }

                        // Update report to mark email as sent
                        await TestReport.findByIdAndUpdate(bill.testReport, {
                            emailSentToPatient: true,
                            emailSentDate: new Date(),
                            status: "Sent to Patient",
                        })
                    }
                }
            } catch (testReportError) {
                console.log("Lab test email failed but bill payment updated:", testReportError.message)
            }
        }

        return successResponse(res, "Payment completed successfully", bill)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get bill statistics
export const getBillStats = async (req, res) => {
    try {
        const total = await Bill.countDocuments()
        const pending = await Bill.countDocuments({ paymentStatus: "Pending" })
        const completed = await Bill.countDocuments({ paymentStatus: "Completed" })
        const failed = await Bill.countDocuments({ paymentStatus: "Failed" })

        const totalAmount = await Bill.aggregate([
            { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ])

        const completedAmount = await Bill.aggregate([
            { $match: { paymentStatus: "Completed" } },
            { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ])

        const pendingAmount = await Bill.aggregate([
            { $match: { paymentStatus: "Pending" } },
            { $group: { _id: null, total: { $sum: "$totalAmount" } } },
        ])

        // Revenue by bill type
        const revenueByType = await Bill.aggregate([
            { $match: { paymentStatus: "Completed" } },
            { $group: { _id: "$billType", total: { $sum: "$totalAmount" }, count: { $sum: 1 } } },
        ])

        // Revenue by month (last 6 months)
        const sixMonthsAgo = new Date()
        sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

        const revenueByMonth = await Bill.aggregate([
            { $match: { paymentStatus: "Completed", createdAt: { $gte: sixMonthsAgo } } },
            {
                $group: {
                    _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
                    total: { $sum: "$totalAmount" },
                    count: { $sum: 1 },
                },
            },
            { $sort: { "_id.year": 1, "_id.month": 1 } },
        ])

        const stats = {
            total,
            pending,
            completed,
            failed,
            totalAmount: totalAmount[0]?.total || 0,
            completedAmount: completedAmount[0]?.total || 0,
            pendingAmount: pendingAmount[0]?.total || 0,
            revenueByType: revenueByType || [],
            revenueByMonth: revenueByMonth || [],
        }

        return successResponse(res, "Statistics fetched successfully", stats)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}
