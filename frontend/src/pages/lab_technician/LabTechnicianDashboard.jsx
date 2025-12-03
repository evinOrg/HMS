import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import { FaFlaskVial, FaFileInvoice, FaClipboardCheck, FaUser, FaPencil } from "react-icons/fa6"
import toast from "react-hot-toast"
import Modal from "../../components/Modal"
import ProfileEditModal from "../../components/ProfileEditModal"

const LabTechnicianDashboard = () => {
    const { currentUser } = useSelector((state) => state.user)
    const [activeTab, setActiveTab] = useState("overview")
    const [testReports, setTestReports] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [selectedReport, setSelectedReport] = useState(null)
    const [expandedTestId, setExpandedTestId] = useState(null)
    const [formData, setFormData] = useState({
        results: "",
        remarks: "",
        normalRange: "",
    })
    const [showProfileModal, setShowProfileModal] = useState(false)

    const fetchTestReports = async () => {
        try {
            setLoading(true)
            // Fetch all test reports with payment and bill details
            const response = await axiosInstance.get("/test-reports")
            const allReports = response.data.data || []

            // Fetch bills for each report to get payment status
            const reportsWithBills = await Promise.all(
                allReports.map(async (report) => {
                    try {
                        const billResponse = await axiosInstance.get(`/bills/test-report/${report._id}`)
                        return { ...report, bill: billResponse.data.data }
                    } catch (error) {
                        // Bill might not exist yet
                        return report
                    }
                })
            )

            setTestReports(reportsWithBills)
        } catch (error) {
            toast.error("Failed to fetch test reports")
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchTestReports()
    }, [])

    const pendingTests = testReports.filter((t) => t.status === "Pending" || t.status === "Sent to Lab Technician" || t.status === "In Progress")
    const inProgressTests = testReports.filter((t) => t.status === "In Progress")
    const completedTests = testReports.filter((t) => t.status === "Completed")
    const paymentTests = testReports.filter((t) => t.bill && (t.bill.paymentStatus === "Pending" || t.bill.paymentStatus === "Failed"))

    const handleOpenModal = (report) => {
        setSelectedReport(report)
        setFormData({
            results: report.results || "",
            remarks: report.remarks || "",
            normalRange: report.normalRange || "",
        })
        setShowModal(true)
    }

    const handleSubmitResults = async () => {
        try {
            if (!formData.results) {
                toast.error("Results are required")
                return
            }

            await axiosInstance.put(`/test-reports/${selectedReport._id}/results`, {
                results: formData.results,
                remarks: formData.remarks,
                normalRange: formData.normalRange,
                status: "Completed",
            })

            toast.success("Test results submitted successfully")
            setShowModal(false)
            setSelectedReport(null)
            fetchTestReports()
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to submit results")
        }
    }

    const handleSendResults = async (reportId) => {
        try {
            // Check if payment is completed
            const billResponse = await axiosInstance.get(`/bills/test-report/${reportId}`)
            const bill = billResponse.data.data

            if (!bill || bill.paymentStatus !== "Completed") {
                toast.error("Payment must be completed before sending results to patient")
                return
            }

            await axiosInstance.put(`/test-reports/${reportId}/send-results`)
            toast.success("Results sent to patient via email")
            fetchTestReports()
        } catch (error) {
            if (error.response?.status === 400) {
                toast.error(error.response?.data?.message || "Payment must be completed first")
            } else {
                toast.error("Failed to send results")
            }
        }
    }

    const menuItems = [
        { id: "overview", label: "Overview", icon: FaUser },
        { id: "pending", label: "Pending Tests", icon: FaFlaskVial },
        { id: "completed", label: "Completed Tests", icon: FaClipboardCheck },
        { id: "payments", label: "Payments", icon: FaFileInvoice },
    ]

    return (
        <DashboardLayout>
            <div className="p-8 bg-gradient-to-br from-cyan-50 to-blue-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-800 mb-2">Lab Technician Dashboard</h1>
                        <p className="text-gray-600">Welcome, {currentUser?.name || "Lab Technician"}</p>
                    </div>
                    <button
                        onClick={() => setShowProfileModal(true)}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                    >
                        <FaPencil /> Edit Profile
                    </button>
                </div>

                {/* Menu Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {menuItems.map((item) => {
                        const Icon = item.icon
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`p-4 rounded-lg font-semibold transition flex items-center gap-2 justify-center ${activeTab === item.id
                                    ? "bg-cyan-600 text-white shadow-lg"
                                    : "bg-white text-gray-800 hover:shadow-md"
                                    }`}
                            >
                                <Icon /> {item.label}
                            </button>
                        )
                    })}
                </div>

                {loading ? (
                    <div className="text-center py-8">Loading...</div>
                ) : (
                    <>
                        {/* Overview Tab */}
                        {activeTab === "overview" && (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Total Tests</p>
                                                <p className="text-3xl font-bold text-cyan-600">{testReports.length}</p>
                                            </div>
                                            <FaFlaskVial className="text-cyan-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Pending</p>
                                                <p className="text-3xl font-bold text-orange-600">{pendingTests.length}</p>
                                            </div>
                                            <FaFileInvoice className="text-orange-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Completed</p>
                                                <p className="text-3xl font-bold text-green-600">{completedTests.length}</p>
                                            </div>
                                            <FaClipboardCheck className="text-green-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Awaiting Payment</p>
                                                <p className="text-3xl font-bold text-red-600">{paymentTests.length}</p>
                                            </div>
                                            <FaFileInvoice className="text-red-100 text-4xl" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Pending Tests Tab */}
                        {activeTab === "pending" && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">Pending Tests</h2>
                                <div className="space-y-4">
                                    {pendingTests.length === 0 ? (
                                        <p className="text-gray-600">No pending tests from doctors</p>
                                    ) : (
                                        pendingTests.map((test) => (
                                            <div key={test._id} className="border rounded-lg p-4 hover:shadow-md transition">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div>
                                                        <p className="font-semibold text-lg text-gray-800">
                                                            {test.testName} ({test.testType})
                                                        </p>
                                                        <p className="text-sm text-gray-600">
                                                            Patient: {test.patient?.name || `${test.patient?.firstName || ""} ${test.patient?.lastName || ""}`.trim()}
                                                        </p>
                                                        <p className="text-sm text-gray-600">
                                                            Doctor: {test.doctor?.firstName} {test.doctor?.lastName}
                                                        </p>
                                                        <p className="text-sm text-gray-600">
                                                            Test Date: {new Date(test.testDate).toLocaleDateString()}
                                                        </p>
                                                        {test.instructions && (
                                                            <p className="text-sm text-gray-500 mt-1">
                                                                Instructions: {test.instructions}
                                                            </p>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={() => handleOpenModal(test)}
                                                        className="px-4 py-2 bg-cyan-600 text-white rounded hover:bg-cyan-700"
                                                    >
                                                        Fill Results
                                                    </button>
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Completed Tests Tab */}
                        {activeTab === "completed" && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">Completed Tests</h2>
                                <div className="space-y-4">
                                    {completedTests.length === 0 ? (
                                        <p className="text-gray-600">No completed tests</p>
                                    ) : (
                                        completedTests.map((test) => (
                                            <div key={test._id} className="border rounded-lg overflow-hidden hover:shadow-md transition">
                                                <div
                                                    className="p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition"
                                                    onClick={() => setExpandedTestId(expandedTestId === test._id ? null : test._id)}
                                                >
                                                    <div className="flex justify-between items-center">
                                                        <div className="flex-1">
                                                            <p className="font-semibold text-lg text-gray-800">{test.testName}</p>
                                                            <p className="text-sm text-gray-600">
                                                                Patient: {test.patient?.name || `${test.patient?.firstName || ""} ${test.patient?.lastName || ""}`.trim()}
                                                            </p>
                                                            <p className="text-sm text-gray-600">
                                                                Completed: {test.completionDate ? new Date(test.completionDate).toLocaleDateString() : "N/A"}
                                                            </p>
                                                        </div>
                                                        <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold mr-4">
                                                            {test.status}
                                                        </span>
                                                        <button className="text-gray-600 hover:text-gray-800">
                                                            {expandedTestId === test._id ? "▼" : "▶"}
                                                        </button>
                                                    </div>
                                                </div>

                                                {expandedTestId === test._id && (
                                                    <div className="p-6 bg-white border-t">
                                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                            <div>
                                                                <h3 className="font-semibold text-gray-800 mb-3">Test Information</h3>
                                                                <div className="space-y-2 text-sm">
                                                                    <p>
                                                                        <span className="text-gray-600">Test Type:</span>
                                                                        <span className="font-medium ml-2">{test.testType}</span>
                                                                    </p>
                                                                    <p>
                                                                        <span className="text-gray-600">Test Date:</span>
                                                                        <span className="font-medium ml-2">
                                                                            {test.testDate ? new Date(test.testDate).toLocaleDateString() : "N/A"}
                                                                        </span>
                                                                    </p>
                                                                    <p>
                                                                        <span className="text-gray-600">Normal Range:</span>
                                                                        <span className="font-medium ml-2">{test.normalRange || "N/A"}</span>
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div>
                                                                <h3 className="font-semibold text-gray-800 mb-3">Patient & Doctor</h3>
                                                                <div className="space-y-2 text-sm">
                                                                    <p>
                                                                        <span className="text-gray-600">Patient:</span>
                                                                        <span className="font-medium ml-2">
                                                                            {test.patient?.name || `${test.patient?.firstName || ""} ${test.patient?.lastName || ""}`.trim()}
                                                                        </span>
                                                                    </p>
                                                                    <p>
                                                                        <span className="text-gray-600">Doctor:</span>
                                                                        <span className="font-medium ml-2">
                                                                            {test.doctor ? `Dr. ${test.doctor.firstName || ""} ${test.doctor.lastName || ""}`.trim() : "N/A"}
                                                                        </span>
                                                                    </p>
                                                                    <p>
                                                                        <span className="text-gray-600">Payment Status:</span>
                                                                        <span
                                                                            className={`font-medium ml-2 px-2 py-1 rounded text-xs ${test.bill?.paymentStatus === "Completed"
                                                                                    ? "bg-green-100 text-green-800"
                                                                                    : "bg-yellow-100 text-yellow-800"
                                                                                }`}
                                                                        >
                                                                            {test.bill?.paymentStatus === "Completed" ? "Paid" : "Pending"}
                                                                        </span>
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        <div className="mt-6">
                                                            <h3 className="font-semibold text-gray-800 mb-3">Test Results</h3>
                                                            <div className="bg-gray-50 p-4 rounded border border-gray-200">
                                                                <p className="text-sm whitespace-pre-wrap text-gray-700">
                                                                    {test.results || "No results available"}
                                                                </p>
                                                            </div>
                                                        </div>

                                                        {test.remarks && (
                                                            <div className="mt-4">
                                                                <h3 className="font-semibold text-gray-800 mb-3">Remarks</h3>
                                                                <div className="bg-blue-50 p-4 rounded border border-blue-200">
                                                                    <p className="text-sm text-gray-700">{test.remarks}</p>
                                                                </div>
                                                            </div>
                                                        )}

                                                        <div className="mt-6 flex gap-2">
                                                            <button
                                                                onClick={() => {
                                                                    handleOpenModal(test)
                                                                    setExpandedTestId(null)
                                                                }}
                                                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm font-semibold"
                                                            >
                                                                Update Results
                                                            </button>
                                                            {!test.emailSentToPatient && (
                                                                <button
                                                                    onClick={() => handleSendResults(test._id)}
                                                                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm font-semibold"
                                                                >
                                                                    Send Results
                                                                </button>
                                                            )}
                                                            {test.emailSentToPatient && (
                                                                <span className="px-4 py-2 text-green-600 font-semibold text-sm">
                                                                    ✓ Results Sent
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Payments Tab */}
                        {activeTab === "payments" && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">Payment Status</h2>
                                <div className="space-y-4">
                                    {testReports.length === 0 ? (
                                        <p className="text-gray-600">No tests found</p>
                                    ) : (
                                        testReports
                                            .filter((t) => t.bill)
                                            .map((test) => (
                                                <div key={test._id} className="border rounded-lg p-4 hover:shadow-md transition">
                                                    <div className="flex justify-between items-start">
                                                        <div className="flex-1">
                                                            <p className="font-semibold text-lg text-gray-800">
                                                                {test.patient?.firstName} {test.patient?.lastName}
                                                            </p>
                                                            <p className="text-sm text-gray-600">{test.testName}</p>
                                                            <p className="text-sm text-gray-600">Cost: ₹{test.bill?.totalAmount || test.bill?.amount || 0}</p>
                                                        </div>
                                                        <div className="flex flex-col items-end gap-2">
                                                            <span
                                                                className={`px-3 py-1 rounded-full text-sm font-semibold ${test.bill?.paymentStatus === "Completed"
                                                                        ? "bg-green-100 text-green-800"
                                                                        : "bg-yellow-100 text-yellow-800"
                                                                    }`}
                                                            >
                                                                {test.bill?.paymentStatus === "Completed" ? "Paid" : "Pending"}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Modal for Results */}
                <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Fill Test Results">
                    {selectedReport && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Test Results *</label>
                                <textarea
                                    value={formData.results}
                                    onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                                    placeholder="Enter test results..."
                                    rows="4"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-cyan-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Normal Range</label>
                                <input
                                    type="text"
                                    value={formData.normalRange}
                                    onChange={(e) => setFormData({ ...formData, normalRange: e.target.value })}
                                    placeholder="e.g., 4.5-11 g/dL"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-cyan-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                                <textarea
                                    value={formData.remarks}
                                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                                    placeholder="Add any remarks or observations..."
                                    rows="3"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-cyan-500"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleSubmitResults}
                                    className="flex-1 bg-cyan-600 hover:bg-cyan-700 text-white py-2 rounded font-semibold"
                                >
                                    Submit Results
                                </button>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded font-semibold"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </Modal>

                {/* Profile Edit Modal */}
                {showProfileModal && (
                    <ProfileEditModal
                        isOpen={showProfileModal}
                        onClose={() => setShowProfileModal(false)}
                        currentUser={currentUser}
                    />
                )}
            </div>
        </DashboardLayout>
    )
}

export default LabTechnicianDashboard
