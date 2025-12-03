import React, { useEffect, useState } from "react"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { useSelector } from "react-redux"
import { FaBed } from "react-icons/fa6"
import { MdCheckCircle } from "react-icons/md"
import DischargeModal from "../../components/DischargeModal"

const DoctorBedAssignments = () => {
    const { currentUser } = useSelector((state) => state.user)
    const [bedAssignments, setBedAssignments] = useState([])
    const [loading, setLoading] = useState(true)
    const [selectedAssignment, setSelectedAssignment] = useState(null)
    const [showDischargeModal, setShowDischargeModal] = useState(false)

    useEffect(() => {
        if (currentUser?.email) {
            fetchBedAssignments()
        }
    }, [currentUser?.email])

    const fetchBedAssignments = async () => {
        try {
            setLoading(true)
            // First get doctor ID
            if (currentUser?.email) {
                const doctorRes = await axiosInstance.get(`/doctors/by-email/${currentUser.email}`)
                const doctor = doctorRes.data.data

                if (doctor && doctor._id) {
                    const response = await axiosInstance.get(`/bed-assignments/doctor/${doctor._id}`)
                    setBedAssignments(response.data.data || [])
                } else {
                    setBedAssignments([])
                }
            } else {
                setBedAssignments([])
            }
            setLoading(false)
        } catch (error) {
            console.error("Error fetching bed assignments:", error)
            toast.error(error.response?.data?.message || "Failed to fetch bed assignments")
            setBedAssignments([])
            setLoading(false)
        }
    }

    const handleDischarge = (assignment) => {
        setSelectedAssignment(assignment)
        setShowDischargeModal(true)
    }

    const handleDischargeSuccess = () => {
        fetchBedAssignments()
    }

    if (loading) {
        return <div className="text-center py-8">Loading bed assignments...</div>
    }

    if (bedAssignments.length === 0) {
        return (
            <div className="text-center py-8">
                <FaBed className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No active bed assignments</p>
            </div>
        )
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <FaBed /> Bed Assignments
            </h2>

            <div className="space-y-4">
                {bedAssignments.map((assignment) => (
                    <div
                        key={assignment._id}
                        className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition"
                    >
                        {/* Header with Status */}
                        <div className="flex justify-between items-start mb-4 pb-4 border-b">
                            <div>
                                <h3 className="text-xl font-bold text-gray-800">Bed Assignment Details</h3>
                                <p className="text-sm text-gray-500">Assignment ID: {assignment._id?.slice(-8)}</p>
                            </div>
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                                assignment.status === "Active" 
                                    ? "bg-green-100 text-green-800" 
                                    : "bg-gray-100 text-gray-800"
                            }`}>
                                {assignment.status}
                            </span>
                        </div>

                        {/* Patient Information */}
                        <div className="mb-4">
                            <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                                Patient Information
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                    <p className="text-gray-600 text-sm">Patient Name</p>
                                    <p className="font-semibold text-lg">{assignment.patient?.name || "N/A"}</p>
                                </div>
                                <div>
                                    <p className="text-gray-600 text-sm">Email</p>
                                    <p className="font-semibold">{assignment.patient?.email || "N/A"}</p>
                                </div>
                                <div>
                                    <p className="text-gray-600 text-sm">Phone</p>
                                    <p className="font-semibold">{assignment.patient?.phone || "N/A"}</p>
                                </div>
                                {assignment.patient?.age && (
                                    <div>
                                        <p className="text-gray-600 text-sm">Age</p>
                                        <p className="font-semibold">{assignment.patient.age} years</p>
                                    </div>
                                )}
                                {assignment.patient?.gender && (
                                    <div>
                                        <p className="text-gray-600 text-sm">Gender</p>
                                        <p className="font-semibold">{assignment.patient.gender}</p>
                                    </div>
                                )}
                                {assignment.patient?.bloodGroup && (
                                    <div>
                                        <p className="text-gray-600 text-sm">Blood Group</p>
                                        <p className="font-semibold">{assignment.patient.bloodGroup}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Bed & Ward Information */}
                        <div className="mb-4">
                            <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                Bed & Ward Information
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                <div>
                                    <p className="text-gray-600 text-sm">Ward Name</p>
                                    <p className="font-semibold text-lg">{assignment.ward?.name || "N/A"}</p>
                                </div>
                                <div>
                                    <p className="text-gray-600 text-sm">Ward Type</p>
                                    <p className="font-semibold">{assignment.ward?.type || "N/A"}</p>
                                </div>
                                {assignment.ward?.department && (
                                    <div>
                                        <p className="text-gray-600 text-sm">Department</p>
                                        <p className="font-semibold">{assignment.ward.department?.name || assignment.ward.department || "N/A"}</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-gray-600 text-sm">Bed Number</p>
                                    <p className="font-semibold text-xl text-blue-600">{assignment.bedNumber}</p>
                                </div>
                            </div>
                        </div>

                        {/* Admission Details */}
                        <div className="mb-4">
                            <h4 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                                <span className="w-2 h-2 bg-purple-500 rounded-full"></span>
                                Admission Details
                            </h4>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                    <p className="text-gray-600 text-sm">Admission Date</p>
                                    <p className="font-semibold">
                                        {new Date(assignment.admissionDate).toLocaleDateString("en-US", {
                                            year: "numeric",
                                            month: "long",
                                            day: "numeric"
                                        })}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {new Date(assignment.admissionDate).toLocaleTimeString()}
                                    </p>
                                </div>
                                {assignment.dischargeDate && (
                                    <div>
                                        <p className="text-gray-600 text-sm">Discharge Date</p>
                                        <p className="font-semibold">
                                            {new Date(assignment.dischargeDate).toLocaleDateString("en-US", {
                                                year: "numeric",
                                                month: "long",
                                                day: "numeric"
                                            })}
                                        </p>
                                    </div>
                                )}
                                {assignment.assignedBy && (
                                    <div>
                                        <p className="text-gray-600 text-sm">Assigned By</p>
                                        <p className="font-semibold">{assignment.assignedBy?.name || "N/A"}</p>
                                    </div>
                                )}
                                {assignment.appointment && (
                                    <div>
                                        <p className="text-gray-600 text-sm">Related Appointment</p>
                                        <p className="font-semibold text-sm">
                                            {assignment.appointment?.appointmentDate 
                                                ? new Date(assignment.appointment.appointmentDate).toLocaleDateString()
                                                : "N/A"}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {assignment.disease && (
                            <div className="bg-red-50 p-4 rounded-lg mb-4 border-l-4 border-red-400">
                                <p className="text-sm font-semibold text-red-900 mb-1">Disease/Condition:</p>
                                <p className="text-red-800">{assignment.disease}</p>
                                {assignment.condition && (
                                    <p className="text-sm text-red-700 mt-2">{assignment.condition}</p>
                                )}
                            </div>
                        )}

                        {assignment.notes && (
                            <div className="bg-blue-50 p-3 rounded-lg mb-4">
                                <p className="text-sm text-gray-700">
                                    <strong>Notes:</strong> {assignment.notes}
                                </p>
                            </div>
                        )}

                        <div className="flex justify-end">
                            <button
                                onClick={() => handleDischarge(assignment)}
                                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
                            >
                                <MdCheckCircle /> Discharge Patient
                            </button>
                        </div>
                    </div>
                ))}
            </div>

            <DischargeModal
                isOpen={showDischargeModal}
                onClose={() => setShowDischargeModal(false)}
                bedAssignment={selectedAssignment}
                onSuccess={handleDischargeSuccess}
            />
        </div>
    )
}

export default DoctorBedAssignments

