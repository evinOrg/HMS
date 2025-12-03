import React, { useEffect, useState } from "react"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { FaFlaskVial, FaDownload, FaCreditCard } from "react-icons/fa6"

const MyLabReports = () => {
    const navigate = useNavigate()
    const { currentUser } = useSelector((state) => state.user)
    const [labReports, setLabReports] = useState([])
    const [loading, setLoading] = useState(true)
    const [bills, setBills] = useState({}) // Store bills by test report ID

    useEffect(() => {
        fetchLabReports()
    }, [])

    const fetchLabReports = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get(`/test-reports/patient/${currentUser._id}`)
            const reports = response.data.data || []
            setLabReports(reports)
            
            // Fetch bills for each lab report
            const billsMap = {}
            for (const report of reports) {
                try {
                    const billResponse = await axiosInstance.get(`/bills/test-report/${report._id}`)
                    if (billResponse.data.data) {
                        billsMap[report._id] = billResponse.data.data
                    }
                } catch (error) {
                    // Bill might not exist yet, that's okay
                    console.log(`No bill found for test report ${report._id}`)
                }
            }
            setBills(billsMap)
            setLoading(false)
        } catch (error) {
            console.error("Error fetching lab reports:", error)
            toast.error("Failed to fetch lab reports")
            setLoading(false)
        }
    }
    
    const handlePayBill = (report) => {
        navigate("/patient/dashboard", { state: { activeTab: "bills" } })
        toast.info("Please complete payment to view lab report details")
    }

    const downloadReport = (report) => {
        if (report.reportFile) {
            window.open(report.reportFile, "_blank")
        } else {
            toast.error("Report file not available")
        }
    }

    if (loading) {
        return <div className="text-center py-8">Loading lab reports...</div>
    }

    if (labReports.length === 0) {
        return (
            <div className="text-center py-8">
                <FaFlaskVial className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No lab reports available</p>
                <p className="text-gray-500 text-sm mt-2">Lab reports will appear here when doctors add them</p>
            </div>
        )
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Lab Reports</h2>

            <div className="space-y-4">
                {labReports.map((report) => (
                    <div key={report._id} className="border border-gray-300 rounded-lg p-4 hover:shadow-lg transition">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <h3 className="font-semibold text-gray-800">{report.testName}</h3>
                                <p className="text-gray-600 text-sm">Date: {new Date(report.testDate).toLocaleDateString()}</p>
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Ordered By</p>
                                <p className="font-semibold">
                                    {report.doctor ? `Dr. ${report.doctor.firstName || ""} ${report.doctor.lastName || ""}`.trim() : "N/A"}
                                </p>
                            </div>
                        </div>

                        {(() => {
                            const bill = bills[report._id]
                            const isPaid = bill?.paymentStatus === "Completed"
                            
                            if (!isPaid) {
                                return (
                                    <div className="bg-yellow-50 border-2 border-yellow-400 p-4 rounded-lg mb-4">
                                        <p className="text-yellow-800 font-semibold mb-2">⚠️ Payment Required</p>
                                        <p className="text-yellow-700 text-sm mb-3">
                                            Please complete payment of ₹{bill?.amount || 500} to view lab report details.
                                        </p>
                                        <button
                                            onClick={() => handlePayBill(report)}
                                            className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition"
                                        >
                                            <FaCreditCard /> Pay Now
                                        </button>
                                    </div>
                                )
                            }
                            
                            return (
                                <>
                                    {report.instructions && (
                                        <div className="bg-gray-50 p-3 rounded-lg mb-4">
                                            <p className="text-gray-700 text-sm font-semibold mb-1">Instructions:</p>
                                            <p className="text-gray-700 text-sm">{report.instructions}</p>
                                        </div>
                                    )}
                                    {report.results && (
                                        <div className="bg-blue-50 p-3 rounded-lg mb-4">
                                            <p className="text-gray-700 text-sm font-semibold mb-1">Results:</p>
                                            <p className="text-gray-700 text-sm">{report.results}</p>
                                        </div>
                                    )}
                                    {report.remarks && (
                                        <div className="bg-yellow-50 p-3 rounded-lg mb-4">
                                            <p className="text-gray-700 text-sm font-semibold mb-1">Remarks:</p>
                                            <p className="text-gray-700 text-sm">{report.remarks}</p>
                                        </div>
                                    )}
                                </>
                            )
                        })()}

                        <div className="flex justify-between items-center">
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                report.status === "Completed" 
                                    ? "bg-green-100 text-green-800"
                                    : report.status === "Sent to Patient"
                                    ? "bg-purple-100 text-purple-800"
                                    : report.status === "In Progress"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : "bg-blue-100 text-blue-800"
                            }`}>
                                {report.status || "Pending"}
                            </span>
                            {report.reportFile && (
                                <button
                                    onClick={() => downloadReport(report)}
                                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
                                >
                                    <FaDownload /> Download Report
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default MyLabReports
