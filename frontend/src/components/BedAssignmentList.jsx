import React, { useEffect, useState } from "react"
import axiosInstance from "../utils/axioInstance"
import toast from "react-hot-toast"
import { MdDelete, MdCheckCircle } from "react-icons/md"

const BedAssignmentList = ({ patientId, onDischarge }) => {
    const [assignments, setAssignments] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        if (patientId) {
            fetchAssignments()
        }
    }, [patientId])

    const fetchAssignments = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get(`/bed-assignments/patient/${patientId}`)
            setAssignments(response.data.data || [])
        } catch (error) {
            console.error("Error fetching bed assignments:", error)
        } finally {
            setLoading(false)
        }
    }

    const handleDischarge = async (assignmentId) => {
        if (!window.confirm("Are you sure you want to discharge this patient from the bed?")) {
            return
        }

        try {
            await axiosInstance.put(`/bed-assignments/${assignmentId}/discharge`)
            toast.success("Patient discharged successfully")
            fetchAssignments()
            if (onDischarge) onDischarge()
        } catch (error) {
            console.error("Error discharging patient:", error)
            toast.error(error.response?.data?.message || "Failed to discharge patient")
        }
    }

    if (loading) {
        return <div className="text-center py-4">Loading bed assignments...</div>
    }

    if (assignments.length === 0) {
        return <div className="text-center py-4 text-gray-500">No bed assignments found</div>
    }

    return (
        <div className="space-y-3">
            {assignments.map((assignment) => (
                <div
                    key={assignment._id}
                    className="p-4 bg-orange-50 rounded-lg border border-orange-200"
                >
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-semibold text-gray-800">
                                {assignment.ward?.name} - {assignment.bedNumber}
                            </p>
                            <p className="text-sm text-gray-600">
                                Type: {assignment.ward?.type}
                            </p>
                            <p className="text-sm text-gray-600">
                                Admitted: {new Date(assignment.admissionDate).toLocaleDateString()}
                            </p>
                            {assignment.notes && (
                                <p className="text-sm text-gray-700 mt-2">
                                    <strong>Notes:</strong> {assignment.notes}
                                </p>
                            )}
                        </div>
                        {assignment.status === "Active" && (
                            <button
                                onClick={() => handleDischarge(assignment._id)}
                                className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded-lg text-sm transition"
                            >
                                <MdCheckCircle /> Discharge
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    )
}

export default BedAssignmentList



