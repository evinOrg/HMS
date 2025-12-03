import React, { useEffect, useState } from "react"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { FaBed } from "react-icons/fa6"
import { MdInfo } from "react-icons/md"
import Modal from "../../components/Modal"

const ManageBedAssignments = () => {
    const [bedAssignments, setBedAssignments] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedAssignment, setSelectedAssignment] = useState(null)
    const [showDetailsModal, setShowDetailsModal] = useState(false)
    const [searchTerm, setSearchTerm] = useState("")
    const [filterStatus, setFilterStatus] = useState("all") // all, Active, Discharged

    useEffect(() => {
        fetchBedAssignments()
    }, [])

    const fetchBedAssignments = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get("/bed-assignments")
            setBedAssignments(response.data.data || [])
            setLoading(false)
        } catch (error) {
            console.error("Error fetching bed assignments:", error)
            toast.error("Failed to fetch bed assignments")
            setLoading(false)
        }
    }

    const handleViewDetails = (assignment) => {
        setSelectedAssignment(assignment)
        setShowDetailsModal(true)
    }

    const filteredAssignments = bedAssignments.filter((assignment) => {
        const matchesSearch =
            assignment.patient?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            assignment.ward?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            assignment.bedNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            assignment.disease?.toLowerCase().includes(searchTerm.toLowerCase())

        const matchesStatus = filterStatus === "all" || assignment.status === filterStatus

        return matchesSearch && matchesStatus
    })

    if (loading) {
        return (
            <DashboardLayout>
                <div className="p-8 bg-gray-50 min-h-screen">
                    <div className="text-center py-8">Loading bed assignments...</div>
                </div>
            </DashboardLayout>
        )
    }

    return (
        <DashboardLayout>
            <div className="p-8 bg-gray-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                        <FaBed /> Bed Assignments Management
                    </h1>
                </div>

                {/* Search and Filter */}
                <div className="mb-6 flex gap-4">
                    <input
                        type="text"
                        placeholder="Search by patient, ward, bed, or disease..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                    <select
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    >
                        <option value="all">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Discharged">Discharged</option>
                    </select>
                </div>

                {/* Bed Assignments Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-100">
                            <tr>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                    Patient Name
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Ward</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Bed Number</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                    Disease/Condition
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                    Admission Date
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Status</th>
                                <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAssignments.length === 0 ? (
                                <tr>
                                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                                        No bed assignments found
                                    </td>
                                </tr>
                            ) : (
                                filteredAssignments.map((assignment) => (
                                    <tr key={assignment._id} className="border-t hover:bg-gray-50">
                                        <td className="px-6 py-4 font-semibold">{assignment.patient?.name || "N/A"}</td>
                                        <td className="px-6 py-4">{assignment.ward?.name || "N/A"}</td>
                                        <td className="px-6 py-4">
                                            <span className="font-mono text-blue-600">{assignment.bedNumber}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {assignment.disease ? (
                                                <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-sm">
                                                    {assignment.disease}
                                                </span>
                                            ) : (
                                                <span className="text-gray-400">N/A</span>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            {new Date(assignment.admissionDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                                    assignment.status === "Active"
                                                        ? "bg-green-100 text-green-800"
                                                        : "bg-gray-100 text-gray-800"
                                                }`}
                                            >
                                                {assignment.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleViewDetails(assignment)}
                                                className="flex items-center gap-1 text-blue-600 hover:text-blue-800"
                                            >
                                                <MdInfo /> View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Details Modal */}
                <Modal
                    isOpen={showDetailsModal}
                    onClose={() => setShowDetailsModal(false)}
                    title="Bed Assignment Details"
                >
                    {selectedAssignment && (
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <p className="text-sm text-gray-600">Patient Name</p>
                                    <p className="font-semibold">{selectedAssignment.patient?.name}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Patient ID</p>
                                    <p className="font-mono text-sm">{selectedAssignment.patient?._id}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Email</p>
                                    <p className="font-semibold">{selectedAssignment.patient?.email || "N/A"}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Phone</p>
                                    <p className="font-semibold">{selectedAssignment.patient?.phone || "N/A"}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Age</p>
                                    <p className="font-semibold">{selectedAssignment.patient?.age || "N/A"}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Gender</p>
                                    <p className="font-semibold">{selectedAssignment.patient?.gender || "N/A"}</p>
                                </div>
                                <div>
                                    <p className="text-sm text-gray-600">Blood Group</p>
                                    <p className="font-semibold">{selectedAssignment.patient?.bloodGroup || "N/A"}</p>
                                </div>
                            </div>

                            <div className="border-t pt-4">
                                <h3 className="font-semibold text-gray-800 mb-2">Bed Information</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Ward</p>
                                        <p className="font-semibold">{selectedAssignment.ward?.name}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Bed Number</p>
                                        <p className="font-semibold text-blue-600">{selectedAssignment.bedNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Ward Type</p>
                                        <p className="font-semibold">{selectedAssignment.ward?.type}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm text-gray-600">Assigned By</p>
                                        <p className="font-semibold">{selectedAssignment.assignedBy?.name || "N/A"}</p>
                                    </div>
                                </div>
                            </div>

                            {selectedAssignment.disease && (
                                <div className="border-t pt-4">
                                    <h3 className="font-semibold text-red-800 mb-2">Disease/Condition Details</h3>
                                    <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-400">
                                        <p className="font-semibold text-red-900 mb-1">Disease:</p>
                                        <p className="text-red-800 mb-3">{selectedAssignment.disease}</p>
                                        {selectedAssignment.condition && (
                                            <>
                                                <p className="font-semibold text-red-900 mb-1">Condition Details:</p>
                                                <p className="text-red-800">{selectedAssignment.condition}</p>
                                            </>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="border-t pt-4">
                                <h3 className="font-semibold text-gray-800 mb-2">Timeline</h3>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm text-gray-600">Admission Date</p>
                                        <p className="font-semibold">
                                            {new Date(selectedAssignment.admissionDate).toLocaleDateString()}
                                        </p>
                                    </div>
                                    {selectedAssignment.dischargeDate && (
                                        <div>
                                            <p className="text-sm text-gray-600">Discharge Date</p>
                                            <p className="font-semibold">
                                                {new Date(selectedAssignment.dischargeDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {selectedAssignment.notes && (
                                <div className="border-t pt-4">
                                    <h3 className="font-semibold text-gray-800 mb-2">Notes</h3>
                                    <p className="text-gray-700 bg-gray-50 p-3 rounded">{selectedAssignment.notes}</p>
                                </div>
                            )}
                        </div>
                    )}
                </Modal>
            </div>
        </DashboardLayout>
    )
}

export default ManageBedAssignments

