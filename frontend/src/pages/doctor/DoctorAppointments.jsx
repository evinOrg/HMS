import React, { useEffect, useState } from "react"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { useSelector, useDispatch } from "react-redux"
import { useNavigate, useLocation } from "react-router-dom"
import DashboardLayout from "../../components/DashboardLayout"
import { FaCalendar, FaClipboardList } from "react-icons/fa6"
import { MdEdit, MdDelete, MdCheckCircle, MdInfo } from "react-icons/md"
import { setAppointments } from "../../redux/slice/doctorSlice"
import AppointmentDetailModal from "../../components/AppointmentDetailModal"
import CreatePrescriptionModal from "../../components/CreatePrescriptionModal"
import CreateLabReportModal from "../../components/CreateLabReportModal"
import AssignBedModal from "../../components/AssignBedModal"

const DoctorAppointments = ({ onAppointmentUpdate, showBackButton = false }) => {
    const navigate = useNavigate()
    const location = useLocation()
    const { currentUser } = useSelector((state) => state.user)
    const { appointments } = useSelector((state) => state.doctor)
    const dispatch = useDispatch()
    const [loading, setLoading] = useState(true)
    const [filter, setFilter] = useState("all") // all, completed, pending

    // Check if we're on standalone route (from navbar) or embedded in dashboard
    const isStandaloneRoute = location.pathname === "/doctor/appointments"

    // Modal states
    const [selectedAppointment, setSelectedAppointment] = useState(null)
    const [showDetailModal, setShowDetailModal] = useState(false)
    const [showPrescriptionModal, setShowPrescriptionModal] = useState(false)
    const [showLabReportModal, setShowLabReportModal] = useState(false)
    const [showBedAssignmentModal, setShowBedAssignmentModal] = useState(false)
    const [showRemediesModal, setShowRemediesModal] = useState(false)

    useEffect(() => {
        if (currentUser?.email) {
            fetchAppointments()
        }
    }, [currentUser?.email])

    const fetchAppointments = async () => {
        try {
            setLoading(true)
            // First get the doctor record using email
            const doctorResponse = await axiosInstance.get(`/doctors/by-email/${currentUser.email}`)
            const doctorId = doctorResponse.data.data._id

            // Then get appointments for this doctor
            const appointmentsResponse = await axiosInstance.get(`/appointments/doctor/${doctorId}`)
            dispatch(setAppointments(appointmentsResponse.data.data || []))
            setLoading(false)
        } catch (error) {
            console.error("Error fetching appointments:", error)
            toast.error("Failed to fetch appointments")
            setLoading(false)
        }
    }

    const handleCompleteAppointment = async (appointmentId) => {
        try {
            await axiosInstance.put(`/appointments/${appointmentId}`, { status: "Completed" })
            toast.success("Appointment marked as completed")
            fetchAppointments()
            // Notify parent component to refresh dashboard data
            if (onAppointmentUpdate) {
                onAppointmentUpdate()
            }
        } catch (error) {
            console.error("Error completing appointment:", error)
            toast.error(error.response?.data?.message || "Failed to update appointment")
        }
    }

    const handleCancelAppointment = async (appointmentId) => {
        try {
            await axiosInstance.put(`/appointments/${appointmentId}`, { status: "Cancelled" })
            toast.success("Appointment cancelled")
            fetchAppointments()
            // Notify parent component to refresh dashboard data
            if (onAppointmentUpdate) {
                onAppointmentUpdate()
            }
        } catch (error) {
            console.error("Error cancelling appointment:", error)
            toast.error(error.response?.data?.message || "Failed to cancel appointment")
        }
    }

    const handleOpenDetailModal = (appointment) => {
        setSelectedAppointment(appointment)
        setShowDetailModal(true)
    }

    const handleCreatePrescription = (appointment) => {
        setSelectedAppointment(appointment)
        setShowPrescriptionModal(true)
    }

    const handleCreateLabReport = (appointment) => {
        setSelectedAppointment(appointment)
        setShowLabReportModal(true)
    }

    const handleAssignBed = (appointment) => {
        setSelectedAppointment(appointment)
        setShowBedAssignmentModal(true)
    }

    const handleManageRemedies = (appointment) => {
        setSelectedAppointment(appointment)
        setShowRemediesModal(true)
    }

    const filteredAppointments = appointments.filter((apt) => {
        if (filter === "all") return true
        if (filter === "pending") return apt.status === "Scheduled"
        if (filter === "completed") return apt.status === "Completed"
        return apt.status === filter
    })

    const renderContent = (content) => {
        if (isStandaloneRoute) {
            return (
                <DashboardLayout>
                    <div className="p-8 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen">
                        {content}
                    </div>
                </DashboardLayout>
            )
        }
        return <div className="p-8 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen">{content}</div>
    }

    if (loading) {
        return renderContent(<div className="text-center py-8">Loading appointments...</div>)
    }

    if (filteredAppointments.length === 0) {
        return renderContent(
            <div className="text-center py-8">
                <FaCalendar className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No appointments found</p>
            </div>
        )
    }

    const content = (
        <>
            <div className="mb-6">
                <h2 className="text-3xl font-bold text-gray-800 flex items-center gap-2">
                    <FaCalendar /> My Appointments
                </h2>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-4 mb-6">
                {["all", "Scheduled", "Completed", "Cancelled"].map((status) => (
                    <button
                        key={status}
                        onClick={() => setFilter(status === "all" ? "all" : status.toLowerCase())}
                        className={`px-4 py-2 rounded-lg font-semibold transition ${filter === (status === "all" ? "all" : status.toLowerCase())
                            ? "bg-blue-600 text-white"
                            : "bg-gray-200 text-gray-800 hover:bg-gray-300"
                            }`}
                    >
                        {status === "all" ? "All" : status}
                    </button>
                ))}
            </div>

            <div className="space-y-4">
                {filteredAppointments.map((appointment) => (
                    <div key={appointment._id} className="bg-white p-6 rounded-lg shadow-md hover:shadow-lg transition">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <p className="text-gray-600 text-sm">Patient Name</p>
                                <p className="font-semibold text-lg">{appointment.patient?.name}</p>
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Patient ID</p>
                                <p className="font-mono text-sm text-gray-600">{appointment.patient?._id}</p>
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Appointment Date & Time</p>
                                <p className="font-semibold">
                                    {new Date(appointment.appointmentDate).toLocaleDateString()} at{" "}
                                    {appointment.timeSlot}
                                </p>
                            </div>
                            <div>
                                <p className="text-gray-600 text-sm">Department</p>
                                <p className="font-semibold">{appointment.department?.name}</p>
                            </div>
                        </div>

                        <div className="mb-4">
                            <p className="text-gray-600 text-sm">Status</p>
                            <p
                                className={`font-semibold inline-block px-3 py-1 rounded-full text-sm ${appointment.status === "completed"
                                    ? "bg-green-100 text-green-800"
                                    : appointment.status === "cancelled"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }`}
                            >
                                {appointment.status?.toUpperCase()}
                            </p>
                        </div>

                        {appointment.notes && (
                            <div className="mb-4 p-3 bg-blue-50 rounded">
                                <p className="text-sm text-gray-600 font-semibold">Notes:</p>
                                <p className="text-gray-800">{appointment.notes}</p>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-2 flex-wrap">
                            <button
                                onClick={() => handleOpenDetailModal(appointment)}
                                className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                            >
                                <MdInfo /> View Details
                            </button>
                            <button
                                onClick={() => handleCreatePrescription(appointment)}
                                className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
                            >
                                <MdEdit /> Create Prescription
                            </button>
                            <button
                                onClick={() => handleManageRemedies(appointment)}
                                className="flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition"
                            >
                                <FaClipboardList /> Manage Remedies
                            </button>
                            <button
                                onClick={() => handleCreateLabReport(appointment)}
                                className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition"
                            >
                                <MdEdit /> Request Lab Test
                            </button>
                            <button
                                onClick={() => handleAssignBed(appointment)}
                                className="flex items-center gap-1 bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg transition"
                            >
                                <MdEdit /> Assign Bed
                            </button>

                            {appointment.status === "Scheduled" && (
                                <>
                                    <button
                                        onClick={() => handleCompleteAppointment(appointment._id)}
                                        className="flex items-center gap-1 bg-green-700 hover:bg-green-800 text-white px-4 py-2 rounded-lg transition ml-auto"
                                    >
                                        <MdCheckCircle /> Mark Complete
                                    </button>
                                    <button
                                        onClick={() => handleCancelAppointment(appointment._id)}
                                        className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
                                    >
                                        <MdDelete /> Cancel
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Modals */}
            <AppointmentDetailModal
                appointment={selectedAppointment}
                isOpen={showDetailModal}
                onClose={() => setShowDetailModal(false)}
                onCreatePrescription={handleCreatePrescription}
                onCreateLabReport={handleCreateLabReport}
                onAppointmentUpdated={() => {
                    fetchAppointments()
                    if (onAppointmentUpdate) onAppointmentUpdate()
                }}
            />

            <CreatePrescriptionModal
                appointment={selectedAppointment}
                isOpen={showPrescriptionModal}
                onClose={() => setShowPrescriptionModal(false)}
                onSuccess={() => {
                    fetchAppointments()
                    if (onAppointmentUpdate) onAppointmentUpdate()
                }}
            />

            <CreateLabReportModal
                appointment={selectedAppointment}
                isOpen={showLabReportModal}
                onClose={() => setShowLabReportModal(false)}
                onSuccess={() => {
                    fetchAppointments()
                    if (onAppointmentUpdate) onAppointmentUpdate()
                }}
            />

            <AssignBedModal
                appointment={selectedAppointment}
                isOpen={showBedAssignmentModal}
                onClose={() => setShowBedAssignmentModal(false)}
                onSuccess={() => {
                    fetchAppointments()
                    if (onAppointmentUpdate) onAppointmentUpdate()
                }}
            />

            {/* Remedies Management Modal */}
            {showRemediesModal && selectedAppointment && (
                <AppointmentRemediesModal
                    appointment={selectedAppointment}
                    isOpen={showRemediesModal}
                    onClose={() => setShowRemediesModal(false)}
                    onSuccess={() => {
                        fetchAppointments()
                        if (onAppointmentUpdate) onAppointmentUpdate()
                    }}
                />
            )}
        </>
    )

    return renderContent(content)
}

// Remedies Management Modal Component
const AppointmentRemediesModal = ({ appointment, isOpen, onClose, onSuccess }) => {
    const [checklist, setChecklist] = useState(null)
    const [remedies, setRemedies] = useState([])
    const [loading, setLoading] = useState(false)
    const [showAddForm, setShowAddForm] = useState(false)
    const [newRemedy, setNewRemedy] = useState({
        name: "",
        dosage: "",
        frequency: "",
        duration: "",
        description: "",
        type: "Other",
    })

    useEffect(() => {
        if (isOpen && appointment?._id) {
            fetchChecklistsForAppointment()
        }
    }, [isOpen, appointment?._id])

    const fetchChecklistsForAppointment = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get(`/remedy-checklists/appointment/${appointment._id}`)
            if (response.data?.data) {
                setChecklist(response.data.data)
                setRemedies(response.data.data.remedies || [])
            } else {
                setChecklist(null)
                setRemedies([])
            }
        } catch (error) {
            console.error("Error fetching checklists:", error)
            // Don't show error if checklist doesn't exist yet
            setChecklist(null)
            setRemedies([])
        } finally {
            setLoading(false)
        }
    }

    const handleAddRemedy = async () => {
        try {
            if (!newRemedy.name.trim()) {
                toast.error("Please enter remedy name")
                return
            }
            if (!newRemedy.dosage.trim()) {
                toast.error("Please enter dosage")
                return
            }

            // Create checklist if it doesn't exist
            if (!checklist) {
                const createResponse = await axiosInstance.post("/remedy-checklists", {
                    appointmentId: appointment._id,
                    remedies: [newRemedy],
                })
                setChecklist(createResponse.data.data)
                setRemedies([newRemedy])
            } else {
                // Update existing checklist with new remedy
                const updatedRemedies = [...remedies, newRemedy]
                const updateResponse = await axiosInstance.put(
                    `/remedy-checklists/${checklist._id}`,
                    { remedies: updatedRemedies }
                )
                setChecklist(updateResponse.data.data)
                setRemedies(updatedRemedies)
            }

            toast.success("Remedy added successfully")
            setNewRemedy({
                name: "",
                dosage: "",
                frequency: "",
                duration: "",
                description: "",
                type: "Other",
            })
            setShowAddForm(false)

            if (onSuccess) onSuccess()
        } catch (error) {
            console.error("Error adding remedy:", error)
            toast.error(error.response?.data?.message || "Failed to add remedy")
        }
    }

    const handleRemoveRemedy = async (idx) => {
        try {
            const updatedRemedies = remedies.filter((_, i) => i !== idx)

            if (checklist) {
                const updateResponse = await axiosInstance.put(
                    `/remedy-checklists/${checklist._id}`,
                    { remedies: updatedRemedies }
                )
                setChecklist(updateResponse.data.data)
                setRemedies(updatedRemedies)
                toast.success("Remedy removed successfully")
                if (onSuccess) onSuccess()
            }
        } catch (error) {
            console.error("Error removing remedy:", error)
            toast.error("Failed to remove remedy")
        }
    }

    const handleInputChange = (field, value) => {
        setNewRemedy((prev) => ({
            ...prev,
            [field]: value,
        }))
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
                {/* Header */}
                <div className="sticky top-0 bg-indigo-600 text-white p-6 flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Manage Remedies</h2>
                    <button onClick={onClose} className="text-white text-xl hover:bg-indigo-700 p-2 rounded">
                        ✕
                    </button>
                </div>

                <div className="p-6">
                    <div className="mb-6 bg-indigo-50 p-4 rounded-lg border border-indigo-200">
                        <p className="font-semibold text-gray-800">Patient: {appointment?.patient?.name}</p>
                        <p className="text-sm text-gray-600">
                            Date: {new Date(appointment?.appointmentDate).toLocaleDateString()}
                        </p>
                    </div>

                    {loading ? (
                        <div className="text-center py-8">Loading remedy information...</div>
                    ) : (
                        <div className="space-y-4">
                            {/* Current Remedies */}
                            {remedies.length > 0 && (
                                <div className="mb-4">
                                    <div className="flex justify-between items-center mb-3">
                                        <h3 className="text-lg font-bold text-gray-800">Assigned Remedies ({remedies.length})</h3>
                                        {checklist && (
                                            <span
                                                className={`px-3 py-1 rounded-full text-sm font-semibold ${checklist.status === "Completed"
                                                        ? "bg-green-100 text-green-800"
                                                        : checklist.status === "In Progress"
                                                            ? "bg-blue-100 text-blue-800"
                                                            : "bg-yellow-100 text-yellow-800"
                                                    }`}
                                            >
                                                {checklist.status}
                                            </span>
                                        )}
                                    </div>

                                    <div className="space-y-3">
                                        {remedies.map((remedy, idx) => (
                                            <div key={idx} className="border rounded-lg p-4 bg-gray-50">
                                                <div className="flex justify-between items-start mb-2">
                                                    <div className="flex-1">
                                                        <p className="font-semibold text-gray-800">{remedy.name}</p>
                                                        <p className="text-xs text-white bg-blue-500 px-2 py-1 rounded inline-block mt-1">
                                                            {remedy.type || "Other"}
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={() => handleRemoveRemedy(idx)}
                                                        className="text-red-600 hover:text-red-800 font-bold"
                                                    >
                                                        ✕
                                                    </button>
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
                                                    <div className="mt-2">
                                                        <p className="font-semibold text-gray-700 text-sm">Instructions:</p>
                                                        <p className="text-gray-600 text-sm">{remedy.description}</p>
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {remedies.length === 0 && !showAddForm && (
                                <div className="text-center py-8 bg-gray-50 rounded border border-gray-200">
                                    <p className="text-gray-600 mb-2">No remedies assigned for this appointment yet</p>
                                    <p className="text-sm text-gray-500">Click "Add Remedy" to create one</p>
                                </div>
                            )}

                            {/* Add Remedy Form */}
                            {showAddForm && (
                                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                    <h3 className="font-bold text-gray-800 mb-4">Add New Remedy</h3>
                                    <div className="space-y-3">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                Remedy Name *
                                            </label>
                                            <input
                                                type="text"
                                                value={newRemedy.name}
                                                onChange={(e) => handleInputChange("name", e.target.value)}
                                                placeholder="e.g., Aspirin, Injection, etc."
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                Remedy Type
                                            </label>
                                            <select
                                                value={newRemedy.type}
                                                onChange={(e) => handleInputChange("type", e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            >
                                                <option value="Other">Other</option>
                                                <option value="Injection">Injection</option>
                                                <option value="Wound Dressing">Wound Dressing</option>
                                                <option value="Oral Medication">Oral Medication</option>
                                                <option value="Topical">Topical Application</option>
                                            </select>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                    Dosage *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={newRemedy.dosage}
                                                    onChange={(e) => handleInputChange("dosage", e.target.value)}
                                                    placeholder="e.g., 500mg, 1 unit"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                    Frequency
                                                </label>
                                                <input
                                                    type="text"
                                                    value={newRemedy.frequency}
                                                    onChange={(e) => handleInputChange("frequency", e.target.value)}
                                                    placeholder="e.g., Twice daily"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                Duration
                                            </label>
                                            <input
                                                type="text"
                                                value={newRemedy.duration}
                                                onChange={(e) => handleInputChange("duration", e.target.value)}
                                                placeholder="e.g., 7 days, 2 weeks"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1">
                                                Instructions/Description
                                            </label>
                                            <textarea
                                                value={newRemedy.description}
                                                onChange={(e) => handleInputChange("description", e.target.value)}
                                                placeholder="e.g., Take with water, Apply to affected area..."
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                                rows="2"
                                            />
                                        </div>

                                        <div className="flex gap-2 pt-2">
                                            <button
                                                onClick={handleAddRemedy}
                                                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded font-semibold transition"
                                            >
                                                Add Remedy
                                            </button>
                                            <button
                                                onClick={() => setShowAddForm(false)}
                                                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded font-semibold transition"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Add Button */}
                            {!showAddForm && (
                                <button
                                    onClick={() => setShowAddForm(true)}
                                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded font-semibold transition"
                                >
                                    + Add Remedy
                                </button>
                            )}

                            {checklist?.nurse && (
                                <div className="p-4 bg-gray-50 rounded border border-gray-200 mt-4">
                                    <p className="font-semibold text-gray-800 mb-1">Assigned Nurse:</p>
                                    <p className="text-gray-700">
                                        {checklist.nurse?.firstName} {checklist.nurse?.lastName}
                                    </p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Close Button */}
                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            onClick={onClose}
                            className="px-6 py-2 bg-gray-300 hover:bg-gray-400 text-gray-800 rounded-lg font-semibold transition"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default DoctorAppointments
