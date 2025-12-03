import TestReport from "../models/testReport.model.js"
import Appointment from "../models/appointment.model.js"
import Bill from "../models/bill.model.js"
import { errorResponse, successResponse } from "../utils/error.js"
import { sendCredentialEmail } from "../utils/emailService.js"
import { getTestPrice } from "../utils/labTestPricing.js"

// Create test report
export const createTestReport = async (req, res) => {
    try {
        const { appointment, patient, doctor, testName, testType, instructions, cost } = req.body

        if (!patient || !testName || !testType) {
            return errorResponse(res, "Please fill in all required fields (patient, testName, testType)", 400)
        }

        // Get price based on test type
        const testPrice = cost || getTestPrice(testType)

        const testReport = new TestReport({
            appointment,
            patient,
            doctor: req.body.doctor || null,
            testName,
            testType,
            instructions,
            cost: testPrice,
            testDate: new Date(),
            status: "Sent to Lab Technician",
            requestedBy: req.user.id || req.user._id,
        })

        await testReport.save()

        // Create bill for lab test with dynamic pricing
        try {
            const invoiceNumber = `INV-LAB-${testReport._id}-${Date.now()}`
            const bill = new Bill({
                testReport: testReport._id,
                patient,
                appointment: appointment || null,
                billType: "Lab Test",
                amount: testPrice,
                totalAmount: testPrice,
                invoiceNumber,
            })
            await bill.save()
        } catch (billError) {
            console.log("Bill creation for lab test failed:", billError.message)
        }

        // Populate for response
        await testReport.populate("patient", "name email")
        await testReport.populate("appointment")

        return successResponse(res, "Test report created successfully", testReport, 201)
    } catch (error) {
        console.error("Error creating test report:", error)
        return errorResponse(res, error.message, 500)
    }
}

// Get test reports by patient
export const getTestReportsByPatient = async (req, res) => {
    try {
        const { patientId } = req.params
        const reports = await TestReport.find({ patient: patientId })
            .populate("appointment")
            .populate("patient", "name email phone")
            .populate("doctor", "firstName lastName specialization email")
            .populate("labTechnician", "name email")
            .sort({ createdAt: -1 })

        return successResponse(res, "Test reports fetched", reports)
    } catch (error) {
        console.error("Error fetching test reports by patient:", error)
        return errorResponse(res, error.message, 500)
    }
}

// Get test reports by lab technician
export const getTestReportsByLabTechnician = async (req, res) => {
    try {
        const { labTechnicianId } = req.params
        // Get reports assigned to this lab technician OR pending reports that can be assigned
        const reports = await TestReport.find({
            $or: [
                { labTechnician: labTechnicianId },
                {
                    status: { $in: ["Pending", "Sent to Lab Technician", "In Progress"] },
                    labTechnician: null
                }
            ]
        })
            .populate("appointment")
            .populate("patient", "name email phone firstName lastName")
            .populate("doctor", "firstName lastName specialization email")
            .populate("requestedBy", "name email")
            .sort({ createdAt: -1 })

        return successResponse(res, "Test reports fetched", reports)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get test reports by doctor (through appointments and direct doctor field)
export const getTestReportsByDoctor = async (req, res) => {
    try {
        const { doctorId } = req.params

        // First get all appointments for this doctor
        const appointments = await Appointment.find({ doctor: doctorId }).select("_id")
        const appointmentIds = appointments.map(apt => apt._id)

        // Get test reports for these appointments OR directly assigned to this doctor
        const reports = await TestReport.find({
            $or: [
                { appointment: { $in: appointmentIds } },
                { doctor: doctorId }
            ]
        })
            .populate("appointment")
            .populate("patient", "name email phone firstName lastName")
            .populate("doctor", "firstName lastName specialization email")
            .populate("labTechnician", "name email")
            .populate("requestedBy", "name email")
            .sort({ createdAt: -1 })

        return successResponse(res, "Test reports fetched", reports)
    } catch (error) {
        console.error("Error fetching test reports by doctor:", error)
        return errorResponse(res, error.message, 500)
    }
}

// Get all test reports
export const getAllTestReports = async (req, res) => {
    try {
        const reports = await TestReport.find()
            .populate("patient", "name email phone firstName lastName")
            .populate("appointment")
            .populate("doctor", "firstName lastName specialization email")
            .populate("requestedBy", "name email")
            .sort({ createdAt: -1 })

        return successResponse(res, "Test reports fetched", reports)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get all pending test reports
export const getPendingTestReports = async (req, res) => {
    try {
        const reports = await TestReport.find({
            status: { $in: ["Pending", "Sent to Lab Technician", "In Progress"] }
        })
            .populate("patient", "name email phone firstName lastName")
            .populate("appointment")
            .populate("doctor", "firstName lastName specialization email")
            .populate("requestedBy", "name email")
            .sort({ createdAt: -1 })

        return successResponse(res, "Pending test reports fetched", reports)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update test report results
export const updateTestReportResults = async (req, res) => {
    try {
        const { reportId } = req.params
        const { results, reportFile, remarks, normalRange, status } = req.body

        const updateData = {}
        if (results !== undefined) updateData.results = results
        if (reportFile !== undefined) updateData.reportFile = reportFile
        if (remarks !== undefined) updateData.remarks = remarks
        if (normalRange !== undefined) updateData.normalRange = normalRange
        if (status !== undefined) {
            updateData.status = status
            if (status === "Completed") {
                updateData.completionDate = new Date()
            }
        }

        // If lab technician is updating, set labTechnician field
        if (req.user && (req.user.role === "lab_technician" || req.user.role === "lab technician")) {
            updateData.labTechnician = req.user.id || req.user._id
            if (!updateData.status) {
                updateData.status = "In Progress"
            }
        }

        const report = await TestReport.findByIdAndUpdate(
            reportId,
            updateData,
            { new: true }
        )
            .populate("patient", "name email phone firstName lastName")
            .populate("appointment")
            .populate("doctor", "firstName lastName specialization")
            .populate("labTechnician", "name email")
            .populate("requestedBy", "name email")

        if (!report) {
            return errorResponse(res, "Test report not found", 404)
        }

        return successResponse(res, "Test report updated successfully", report)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Update payment status
export const updateTestReportPaymentStatus = async (req, res) => {
    try {
        const { reportId } = req.params
        const { paymentStatus, paymentDate } = req.body

        const report = await TestReport.findByIdAndUpdate(
            reportId,
            {
                paymentStatus,
                paymentDate: paymentDate || new Date(),
            },
            { new: true }
        )

        if (!report) {
            return errorResponse(res, "Test report not found", 404)
        }

        return successResponse(res, "Payment status updated", report)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Send results to patient
export const sendResultsToPatient = async (req, res) => {
    try {
        const { reportId } = req.params

        const report = await TestReport.findById(reportId)
            .populate("patient", "name email phone firstName lastName")
            .populate("appointment")
            .populate("doctor", "firstName lastName specialization email")

        if (!report) {
            return errorResponse(res, "Test report not found", 404)
        }

        // Check if payment is completed
        const bill = await Bill.findOne({ testReport: reportId })
        if (!bill || bill.paymentStatus !== "Completed") {
            return errorResponse(res, "Payment must be completed before sending results", 400)
        }

        // Update report status
        report.status = "Sent to Patient"
        report.emailSentToPatient = true
        report.emailSentDate = new Date()
        await report.save()

        // Send email to patient
        const patient = report.patient
        const patientName = patient?.name || `${patient?.firstName || ""} ${patient?.lastName || ""}`.trim() || "Patient"
        const patientEmail = patient?.email

        const doctor = report.doctor
        const doctorName = doctor ? `${doctor.firstName || ""} ${doctor.lastName || ""}`.trim() : "Your Doctor"
        const doctorEmail = doctor?.email

        if (patientEmail || doctorEmail) {
            try {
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
            } catch (emailError) {
                console.error("Error sending email:", emailError)
                // Continue even if email fails
            }
        }

        return successResponse(res, "Results sent to patient and doctor", report)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Get test report by ID
export const getTestReportById = async (req, res) => {
    try {
        const { reportId } = req.params
        const report = await TestReport.findById(reportId)
            .populate("patient", "name email phone")
            .populate("appointment")
            .populate("doctor", "firstName lastName specialization")
            .populate("labTechnician", "name email")

        if (!report) {
            return errorResponse(res, "Test report not found", 404)
        }

        return successResponse(res, "Test report fetched", report)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Assign test report to lab technician
export const assignTestReportToLabTechnician = async (req, res) => {
    try {
        const { reportId } = req.params
        const { labTechnicianId } = req.body

        if (!labTechnicianId) {
            return errorResponse(res, "Lab technician ID is required", 400)
        }

        const report = await TestReport.findByIdAndUpdate(
            reportId,
            {
                labTechnician: labTechnicianId,
                status: "In Progress"
            },
            { new: true }
        )
            .populate("patient", "name email phone firstName lastName")
            .populate("appointment")
            .populate("doctor", "firstName lastName specialization")
            .populate("labTechnician", "name email")
            .populate("requestedBy", "name email")

        if (!report) {
            return errorResponse(res, "Test report not found", 404)
        }

        return successResponse(res, "Test report assigned to lab technician", report)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}

// Delete test report
export const deleteTestReport = async (req, res) => {
    try {
        const { reportId } = req.params
        const report = await TestReport.findByIdAndDelete(reportId)

        if (!report) {
            return errorResponse(res, "Test report not found", 404)
        }

        return successResponse(res, "Test report deleted", report)
    } catch (error) {
        return errorResponse(res, error.message, 500)
    }
}
