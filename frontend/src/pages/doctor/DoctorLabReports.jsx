import React, { useEffect, useState } from "react"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { useSelector, useDispatch } from "react-redux"
import { FaFlaskVial } from "react-icons/fa6"
import { MdDelete } from "react-icons/md"
import { setLabReports, addLabReport } from "../../redux/slice/doctorSlice"

const DoctorLabReports = () => {
    const { currentUser } = useSelector((state) => state.user)
    const { labReports } = useSelector((state) => state.doctor)
    const dispatch = useDispatch()
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [formData, setFormData] = useState({
        patientId: "",
        testName: "",
        results: "",
        normalRange: "",
        status: "pending",
    })

    useEffect(() => {
        fetchLabReports()
    }, [])

    const fetchLabReports = async () => {
        try {
            setLoading(true)
            // First get the doctor record using email
            const doctorResponse = await axiosInstance.get(`/doctors/by-email/${currentUser.email}`)
            const doctorId = doctorResponse.data.data._id

            // Get test reports for this doctor
            const response = await axiosInstance.get(`/test-reports/doctor/${doctorId}`)
            dispatch(setLabReports(response.data.data || []))
            setLoading(false)
        } catch (error) {
            console.error("Error fetching lab reports:", error)
            toast.error(error.response?.data?.message || "Failed to fetch lab reports")
            setLoading(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            const newReport = {
                ...formData,
                doctorId: currentUser._id,
            }
            await axiosInstance.post("/test-reports", newReport)
            toast.success("Lab report created successfully")
            setFormData({ patientId: "", testName: "", results: "", normalRange: "", status: "pending" })
            setShowForm(false)
            fetchLabReports()
        } catch (error) {
            toast.error("Failed to create lab report")
        }
    }

    const handleDeleteReport = async (reportId) => {
        try {
            await axiosInstance.delete(`/test-reports/${reportId}`)
            toast.success("Lab report deleted")
            fetchLabReports()
        } catch (error) {
            toast.error("Failed to delete lab report")
        }
    }

    if (loading) {
        return <div className="text-center py-8">Loading lab reports...</div>
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <FaFlaskVial /> Lab Reports
                </h2>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                >
                    {showForm ? "Close" : "+ Create Report"}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">Patient ID</label>
                            <input
                                type="text"
                                value={formData.patientId}
                                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-gray-700 font-semibold mb-2">Test Name</label>
                            <input
                                type="text"
                                value={formData.testName}
                                onChange={(e) => setFormData({ ...formData, testName: e.target.value })}
                                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                                required
                            />
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">Test Results</label>
                        <textarea
                            value={formData.results}
                            onChange={(e) => setFormData({ ...formData, results: e.target.value })}
                            className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                            rows="4"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">Normal Range</label>
                        <input
                            type="text"
                            value={formData.normalRange}
                            onChange={(e) => setFormData({ ...formData, normalRange: e.target.value })}
                            className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">Status</label>
                        <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                        >
                            <option value="pending">Pending</option>
                            <option value="completed">Completed</option>
                            <option value="abnormal">Abnormal</option>
                        </select>
                    </div>

                    <button
                        type="submit"
                        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition"
                    >
                        Save Report
                    </button>
                </form>
            )}

            <div className="space-y-4">
                {labReports.length === 0 ? (
                    <div className="text-center py-8">
                        <FaFlaskVial className="text-4xl text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600 text-lg">No lab reports yet</p>
                    </div>
                ) : (
                    labReports.map((report) => (
                        <div key={report._id} className="bg-white p-6 rounded-lg shadow-md">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                                <div>
                                    <p className="text-gray-600 text-sm">Patient</p>
                                    <p className="font-semibold">{report.patient?.name}</p>
                                </div>
                                <div>
                                    <p className="text-gray-600 text-sm">Test Name</p>
                                    <p className="font-semibold">{report.testName}</p>
                                </div>
                                <div>
                                    <p className="text-gray-600 text-sm">Status</p>
                                    <p
                                        className={`font-semibold inline-block px-3 py-1 rounded-full text-sm ${report.status === "Completed"
                                                ? "bg-green-100 text-green-800"
                                                : report.status === "Sent to Lab Technician"
                                                    ? "bg-blue-100 text-blue-800"
                                                : report.status === "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                : report.status === "Sent to Patient"
                                                    ? "bg-purple-100 text-purple-800"
                                                    : "bg-gray-100 text-gray-800"
                                            }`}
                                    >
                                        {report.status || "Pending"}
                                    </p>
                                </div>
                            </div>

                            <div className="mb-4 p-4 bg-blue-50 rounded">
                                <p className="text-sm text-gray-600 font-semibold mb-2">Test Type:</p>
                                <p className="text-gray-800 mb-2">{report.testType}</p>
                                {report.instructions && (
                                    <p className="text-sm text-gray-600 mb-2">
                                        <span className="font-semibold">Instructions:</span> {report.instructions}
                                    </p>
                                )}
                                {report.results && (
                                    <>
                                        <p className="text-sm text-gray-600 font-semibold mb-2 mt-3">Test Results:</p>
                                        <p className="text-gray-800">{report.results}</p>
                                    </>
                                )}
                                {report.normalRange && (
                                    <p className="text-sm text-gray-600 mt-2">
                                        <span className="font-semibold">Normal Range:</span> {report.normalRange}
                                    </p>
                                )}
                                {report.remarks && (
                                    <p className="text-sm text-gray-600 mt-2">
                                        <span className="font-semibold">Remarks:</span> {report.remarks}
                                    </p>
                                )}
                            </div>

                            <button
                                onClick={() => handleDeleteReport(report._id)}
                                className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
                            >
                                <MdDelete /> Delete
                            </button>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default DoctorLabReports
