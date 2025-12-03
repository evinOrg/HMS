import React, { useEffect, useState } from "react"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { useSelector } from "react-redux"
import { FaBed, FaDownload } from "react-icons/fa6"

const MyBedAssignments = () => {
    const { currentUser } = useSelector((state) => state.user)
    const [bedAssignments, setBedAssignments] = useState([])
    const [dischargeSummaries, setDischargeSummaries] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchBedAssignments()
        fetchDischargeSummaries()
    }, [])

    const fetchBedAssignments = async () => {
        try {
            const response = await axiosInstance.get(`/bed-assignments/patient/${currentUser._id}`)
            setBedAssignments(response.data.data || [])
            setLoading(false)
        } catch (error) {
            console.error("Error fetching bed assignments:", error)
            toast.error("Failed to fetch bed assignments")
            setLoading(false)
        }
    }

    const fetchDischargeSummaries = async () => {
        try {
            const response = await axiosInstance.get(`/discharge-summaries/patient/${currentUser._id}`)
            setDischargeSummaries(response.data.data || [])
        } catch (error) {
            console.error("Error fetching discharge summaries:", error)
        }
    }

    const downloadDischargeSummary = (summary) => {
        const printWindow = window.open("", "", "height=800,width=900")
        const htmlContent = `
            <html>
                <head>
                    <title>Discharge Summary - ${summary.summaryNumber}</title>
                    <style>
                        body { font-family: Arial, sans-serif; padding: 20px; }
                        .header { text-align: center; border-bottom: 2px solid #0066cc; padding-bottom: 20px; margin-bottom: 30px; }
                        .section { margin-bottom: 20px; }
                        .section h3 { color: #0066cc; border-bottom: 1px solid #ddd; padding-bottom: 5px; }
                        table { width: 100%; border-collapse: collapse; margin: 10px 0; }
                        table th, table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                        table th { background-color: #f2f2f2; }
                    </style>
                </head>
                <body>
                    <div class="header">
                        <h1>HOSPITAL MANAGEMENT SYSTEM</h1>
                        <h2>Discharge Summary</h2>
                        <p>Summary Number: ${summary.summaryNumber}</p>
                    </div>
                    <div class="section">
                        <h3>Patient Information</h3>
                        <p><strong>Name:</strong> ${summary.patient?.name}</p>
                        <p><strong>Admission Date:</strong> ${new Date(summary.admissionDate).toLocaleDateString()}</p>
                        <p><strong>Discharge Date:</strong> ${new Date(summary.dischargeDate).toLocaleDateString()}</p>
                    </div>
                    <div class="section">
                        <h3>Diagnosis</h3>
                        <p>${summary.diagnosis}</p>
                    </div>
                    ${summary.treatmentGiven ? `
                    <div class="section">
                        <h3>Treatment Given</h3>
                        <p>${summary.treatmentGiven}</p>
                    </div>
                    ` : ""}
                    <div class="section">
                        <h3>Condition on Discharge</h3>
                        <p>${summary.conditionOnDischarge}</p>
                    </div>
                    ${summary.medicationsPrescribed && summary.medicationsPrescribed.length > 0 ? `
                    <div class="section">
                        <h3>Medications Prescribed</h3>
                        <table>
                            <thead>
                                <tr>
                                    <th>Medication</th>
                                    <th>Dosage</th>
                                    <th>Frequency</th>
                                    <th>Duration</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${summary.medicationsPrescribed.map(med => `
                                    <tr>
                                        <td>${med.name || ""}</td>
                                        <td>${med.dosage || ""}</td>
                                        <td>${med.frequency || ""}</td>
                                        <td>${med.duration || ""}</td>
                                    </tr>
                                `).join("")}
                            </tbody>
                        </table>
                    </div>
                    ` : ""}
                    ${summary.followUpInstructions ? `
                    <div class="section">
                        <h3>Follow-up Instructions</h3>
                        <p>${summary.followUpInstructions}</p>
                    </div>
                    ` : ""}
                    ${summary.notes ? `
                    <div class="section">
                        <h3>Notes</h3>
                        <p>${summary.notes}</p>
                    </div>
                    ` : ""}
                    <div class="section">
                        <p><strong>Discharged by:</strong> Dr. ${summary.doctor?.name || "N/A"}</p>
                        <p><strong>Date:</strong> ${new Date(summary.createdAt).toLocaleDateString()}</p>
                    </div>
                </body>
            </html>
        `
        printWindow.document.write(htmlContent)
        printWindow.document.close()
        printWindow.print()
    }

    if (loading) {
        return <div className="text-center py-8">Loading bed assignments...</div>
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <FaBed /> My Bed Assignments
            </h2>

            {/* Active Bed Assignments */}
            <div className="mb-8">
                <h3 className="text-xl font-semibold text-gray-700 mb-4">Active Assignments</h3>
                {bedAssignments.filter(a => a.status === "Active").length === 0 ? (
                    <div className="text-center py-8 bg-gray-50 rounded-lg">
                        <FaBed className="text-4xl text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600">No active bed assignments</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {bedAssignments
                            .filter((a) => a.status === "Active")
                            .map((assignment) => (
                                <div
                                    key={assignment._id}
                                    className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <p className="text-gray-600 text-sm">Ward</p>
                                            <p className="font-semibold text-lg">{assignment.ward?.name}</p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600 text-sm">Bed Number</p>
                                            <p className="font-semibold text-lg text-blue-600">
                                                {assignment.bedNumber}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600 text-sm">Admission Date</p>
                                            <p className="font-semibold">
                                                {new Date(assignment.admissionDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-gray-600 text-sm">Ward Type</p>
                                            <p className="font-semibold">{assignment.ward?.type}</p>
                                        </div>
                                    </div>
                                    {assignment.disease && (
                                        <div className="mt-4 p-3 bg-red-50 rounded">
                                            <p className="text-sm font-semibold text-red-900">Disease/Condition:</p>
                                            <p className="text-red-800">{assignment.disease}</p>
                                        </div>
                                    )}
                                </div>
                            ))}
                    </div>
                )}
            </div>

            {/* Discharge Summaries */}
            {dischargeSummaries.length > 0 && (
                <div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-4">Discharge Summaries</h3>
                    <div className="space-y-4">
                        {dischargeSummaries.map((summary) => (
                            <div
                                key={summary._id}
                                className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500"
                            >
                                <div className="flex justify-between items-start mb-4">
                                    <div>
                                        <p className="font-semibold text-lg">Summary #{summary.summaryNumber}</p>
                                        <p className="text-sm text-gray-600">
                                            Discharged: {new Date(summary.dischargeDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => downloadDischargeSummary(summary)}
                                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                                    >
                                        <FaDownload /> Download
                                    </button>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-gray-600 text-sm">Diagnosis</p>
                                        <p className="font-semibold">{summary.diagnosis}</p>
                                    </div>
                                    <div>
                                        <p className="text-gray-600 text-sm">Condition on Discharge</p>
                                        <p className="font-semibold">{summary.conditionOnDischarge}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

export default MyBedAssignments

