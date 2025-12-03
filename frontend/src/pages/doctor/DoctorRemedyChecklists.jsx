import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { FaClipboardCheck, FaClock, FaHourglassStart, FaChevronDown, FaChevronUp } from "react-icons/fa6"

const DoctorRemedyChecklists = () => {
    const { currentUser } = useSelector((state) => state.user)
    const [checklists, setChecklists] = useState([])
    const [staffList, setStaffList] = useState([])
    const [loading, setLoading] = useState(true)
    const [activeTab, setActiveTab] = useState("pending")
    const [selectedChecklist, setSelectedChecklist] = useState(null)
    const [selectedNurse, setSelectedNurse] = useState(null)
    const [expandedChecklistId, setExpandedChecklistId] = useState(null)

    const fetchChecklists = async () => {
        try {
            setLoading(true)
            // Get doctor ID
            if (currentUser?.email) {
                const doctorRes = await axiosInstance.get(`/doctors/by-email/${currentUser.email}`)
                const doctorId = doctorRes.data?.data?._id

                if (doctorId) {
                    // Get all checklists for this doctor
                    const response = await axiosInstance.get(`/remedy-checklists/doctor/${doctorId}`)
                    const doctorChecklists = response.data.data || []
                    setChecklists(doctorChecklists)
                }
            }
        } catch (error) {
            console.error("Error fetching checklists:", error)
            toast.error("Failed to fetch remedy checklists")
        } finally {
            setLoading(false)
        }
    }

    const fetchStaff = async () => {
        try {
            const response = await axiosInstance.get("/staff")
            // Filter only nurses
            const nurses = response.data?.data?.filter(s => s.staffRole === "nurse" || s.role === "nurse") || []
            setStaffList(nurses)
        } catch (error) {
            console.error("Error fetching staff:", error)
        }
    }

    useEffect(() => {
        fetchChecklists()
        fetchStaff()
    }, [currentUser?.email])

    const assignNurseToChecklist = async (checklistId, nurseId) => {
        try {
            if (!nurseId) {
                toast.error("Please select a nurse")
                return
            }

            await axiosInstance.put(`/remedy-checklists/${checklistId}/assign-nurse`, {
                nurseId,
            })

            toast.success("Nurse assigned successfully")
            setSelectedChecklist(null)
            setSelectedNurse(null)
            fetchChecklists()
        } catch (error) {
            console.error("Error assigning nurse:", error)
            toast.error(error.response?.data?.message || "Failed to assign nurse")
        }
    }

    const pendingChecklists = checklists.filter((c) => c.status === "Pending")
    const inProgressChecklists = checklists.filter((c) => c.status === "In Progress")
    const completedChecklists = checklists.filter((c) => c.status === "Completed")

    if (loading) {
        return <div className="text-center py-8">Loading remedy checklists...</div>
    }

    return (
        <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Remedy Checklists Management</h2>

            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-yellow-50 rounded-lg p-4 border border-yellow-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Pending</p>
                            <p className="text-2xl font-bold text-yellow-600">{pendingChecklists.length}</p>
                        </div>
                        <FaHourglassStart className="text-yellow-200 text-3xl" />
                    </div>
                </div>

                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">In Progress</p>
                            <p className="text-2xl font-bold text-blue-600">{inProgressChecklists.length}</p>
                        </div>
                        <FaClock className="text-blue-200 text-3xl" />
                    </div>
                </div>

                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-gray-600 text-sm">Completed</p>
                            <p className="text-2xl font-bold text-green-600">{completedChecklists.length}</p>
                        </div>
                        <FaClipboardCheck className="text-green-200 text-3xl" />
                    </div>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 border-b">
                {["pending", "in-progress", "completed"].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 font-semibold border-b-2 transition ${activeTab === tab
                            ? "border-blue-600 text-blue-600"
                            : "border-transparent text-gray-600 hover:text-gray-800"
                            }`}
                    >
                        {tab === "pending" && "Pending"}
                        {tab === "in-progress" && "In Progress"}
                        {tab === "completed" && "Completed"}
                    </button>
                ))}
            </div>

            {/* Pending Checklists */}
            {activeTab === "pending" && (
                <div className="space-y-4">
                    {pendingChecklists.length === 0 ? (
                        <p className="text-gray-600">No pending remedy checklists</p>
                    ) : (
                        pendingChecklists.map((checklist) => (
                            <div
                                key={checklist._id}
                                className="border rounded-lg p-4 bg-white hover:shadow-md transition"
                            >
                                <div className="mb-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-semibold text-lg text-gray-800">
                                                {checklist.patient?.firstName} {checklist.patient?.lastName}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Appointment: {new Date(checklist.appointment?.appointmentDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-semibold">
                                            Unassigned
                                        </span>
                                    </div>
                                </div>

                                {/* Remedies List */}
                                <div className="mb-4">
                                    <button
                                        onClick={() => setExpandedChecklistId(expandedChecklistId === checklist._id ? null : checklist._id)}
                                        className="w-full flex justify-between items-center p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                                    >
                                        <span className="font-semibold text-gray-700">
                                            Remedies ({checklist.remedies.length})
                                        </span>
                                        {expandedChecklistId === checklist._id ? (
                                            <FaChevronUp className="text-gray-600" />
                                        ) : (
                                            <FaChevronDown className="text-gray-600" />
                                        )}
                                    </button>

                                    {expandedChecklistId === checklist._id && (
                                        <div className="mt-3 space-y-2">
                                            {checklist.remedies.map((remedy, idx) => (
                                                <div key={idx} className="bg-gray-50 rounded p-4 border border-gray-200">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div>
                                                            <p className="font-semibold text-gray-800">{remedy.name}</p>
                                                            <p className="text-xs text-white bg-blue-500 px-2 py-1 rounded inline-block mt-1">
                                                                {remedy.type || "Other"}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mt-2">
                                                        <div>
                                                            <p className="font-semibold text-gray-700">Dosage:</p>
                                                            <p>{remedy.dosage}</p>
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-gray-700">Frequency:</p>
                                                            <p>{remedy.frequency}</p>
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-gray-700">Duration:</p>
                                                            <p>{remedy.duration}</p>
                                                        </div>
                                                    </div>
                                                    {remedy.description && (
                                                        <div className="mt-2 p-2 bg-blue-50 rounded">
                                                            <p className="font-semibold text-gray-700 text-sm">Instructions:</p>
                                                            <p className="text-gray-600 text-sm">{remedy.description}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {/* Assign Nurse Section */}
                                {selectedChecklist?._id === checklist._id ? (
                                    <div className="bg-blue-50 rounded p-4 border border-blue-200">
                                        <p className="font-semibold text-gray-800 mb-3">Assign Nurse</p>
                                        <select
                                            value={selectedNurse || ""}
                                            onChange={(e) => setSelectedNurse(e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 mb-3"
                                        >
                                            <option value="">Select a Nurse</option>
                                            {staffList.map((staff) => (
                                                <option key={staff._id} value={staff._id}>
                                                    {staff.firstName} {staff.lastName}
                                                </option>
                                            ))}
                                        </select>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() =>
                                                    assignNurseToChecklist(checklist._id, selectedNurse)
                                                }
                                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-semibold"
                                            >
                                                Assign
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedChecklist(null)
                                                    setSelectedNurse(null)
                                                }}
                                                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded font-semibold"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        onClick={() => setSelectedChecklist(checklist)}
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 rounded font-semibold transition"
                                    >
                                        Assign Nurse
                                    </button>
                                )}
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* In Progress Checklists */}
            {activeTab === "in-progress" && (
                <div className="space-y-4">
                    {inProgressChecklists.length === 0 ? (
                        <p className="text-gray-600">No in-progress remedy checklists</p>
                    ) : (
                        inProgressChecklists.map((checklist) => (
                            <div
                                key={checklist._id}
                                className="border rounded-lg p-4 bg-white hover:shadow-md transition"
                            >
                                <div className="mb-4">
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <p className="font-semibold text-lg text-gray-800">
                                                {checklist.patient?.firstName} {checklist.patient?.lastName}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Assigned to: {checklist.nurse?.firstName} {checklist.nurse?.lastName}
                                            </p>
                                        </div>
                                        <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                                            In Progress
                                        </span>
                                    </div>
                                </div>

                                {/* Remedies with Progress */}
                                <div>
                                    <button
                                        onClick={() => setExpandedChecklistId(expandedChecklistId === checklist._id ? null : checklist._id)}
                                        className="w-full flex justify-between items-center p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                                    >
                                        <span className="font-semibold text-gray-700">
                                            Remedies ({checklist.remedies.length})
                                        </span>
                                        {expandedChecklistId === checklist._id ? (
                                            <FaChevronUp className="text-gray-600" />
                                        ) : (
                                            <FaChevronDown className="text-gray-600" />
                                        )}
                                    </button>

                                    {expandedChecklistId === checklist._id && (
                                        <div className="mt-3 space-y-2">
                                            {checklist.remedies.map((remedy, idx) => (
                                                <div key={idx} className="bg-gray-50 rounded p-4 border border-gray-200">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div>
                                                            <p className="font-semibold text-gray-800">{remedy.name}</p>
                                                            <p className="text-xs text-white bg-blue-500 px-2 py-1 rounded inline-block mt-1">
                                                                {remedy.type || "Other"}
                                                            </p>
                                                        </div>
                                                        {remedy.isGiven ? (
                                                            <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-semibold">
                                                                ✓ Given
                                                            </span>
                                                        ) : (
                                                            <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-semibold">
                                                                Pending
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                                                        <div>
                                                            <p className="font-semibold text-gray-700">Dosage:</p>
                                                            <p>{remedy.dosage}</p>
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-gray-700">Frequency:</p>
                                                            <p>{remedy.frequency}</p>
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-gray-700">Duration:</p>
                                                            <p>{remedy.duration}</p>
                                                        </div>
                                                        {remedy.givenTime && (
                                                            <div>
                                                                <p className="font-semibold text-gray-700">Given Time:</p>
                                                                <p>{new Date(remedy.givenTime).toLocaleTimeString()}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                    {remedy.description && (
                                                        <div className="mt-2 p-2 bg-blue-50 rounded">
                                                            <p className="font-semibold text-gray-700 text-sm">Instructions:</p>
                                                            <p className="text-gray-600 text-sm">{remedy.description}</p>
                                                        </div>
                                                    )}
                                                    {remedy.notes && (
                                                        <div className="mt-2 p-2 bg-green-50 rounded border border-green-200">
                                                            <p className="font-semibold text-gray-700 text-sm">Nurse Notes:</p>
                                                            <p className="text-gray-600 text-sm">{remedy.notes}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Completed Checklists */}
            {activeTab === "completed" && (
                <div className="space-y-4">
                    {completedChecklists.length === 0 ? (
                        <p className="text-gray-600">No completed remedy checklists</p>
                    ) : (
                        completedChecklists.map((checklist) => (
                            <div
                                key={checklist._id}
                                className="border rounded-lg p-4 bg-green-50 hover:shadow-md transition"
                            >
                                <div className="mb-4">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <p className="font-semibold text-lg text-gray-800">
                                                {checklist.patient?.firstName} {checklist.patient?.lastName}
                                            </p>
                                            <p className="text-sm text-gray-600">
                                                Completed: {new Date(checklist.completionDate).toLocaleDateString()}
                                            </p>
                                        </div>
                                        <span className="px-3 py-1 bg-green-200 text-green-800 rounded-full text-sm font-semibold">
                                            ✓ Completed
                                        </span>
                                    </div>
                                </div>

                                {/* Completed Remedies */}
                                <div>
                                    <button
                                        onClick={() => setExpandedChecklistId(expandedChecklistId === checklist._id ? null : checklist._id)}
                                        className="w-full flex justify-between items-center p-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
                                    >
                                        <span className="font-semibold text-gray-700">
                                            Remedies ({checklist.remedies.length})
                                        </span>
                                        {expandedChecklistId === checklist._id ? (
                                            <FaChevronUp className="text-gray-600" />
                                        ) : (
                                            <FaChevronDown className="text-gray-600" />
                                        )}
                                    </button>

                                    {expandedChecklistId === checklist._id && (
                                        <div className="mt-3 space-y-2">
                                            {checklist.remedies.map((remedy, idx) => (
                                                <div key={idx} className="bg-white rounded p-4 border border-green-200">
                                                    <div className="flex justify-between items-start mb-2">
                                                        <div>
                                                            <p className="font-semibold text-gray-800">{remedy.name}</p>
                                                            <p className="text-xs text-white bg-blue-500 px-2 py-1 rounded inline-block mt-1">
                                                                {remedy.type || "Other"}
                                                            </p>
                                                        </div>
                                                        <span className="text-green-600 font-bold text-lg">✓</span>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                                                        <div>
                                                            <p className="font-semibold text-gray-700">Dosage:</p>
                                                            <p>{remedy.dosage}</p>
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-gray-700">Frequency:</p>
                                                            <p>{remedy.frequency}</p>
                                                        </div>
                                                        {remedy.givenTime && (
                                                            <div className="col-span-2">
                                                                <p className="font-semibold text-gray-700">Given Time:</p>
                                                                <p>{new Date(remedy.givenTime).toLocaleTimeString()}</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                    {remedy.notes && (
                                                        <div className="mt-2 p-2 bg-blue-50 rounded">
                                                            <p className="font-semibold text-gray-700 text-sm">Nurse Notes:</p>
                                                            <p className="text-gray-600 text-sm">{remedy.notes}</p>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    )
}

export default DoctorRemedyChecklists
