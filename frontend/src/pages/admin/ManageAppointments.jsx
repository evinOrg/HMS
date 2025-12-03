import React, { useEffect, useState } from "react"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import Modal from "../../components/Modal"
import DeleteAlert from "../../components/DeleteAlert"
import moment from "moment"

const ManageAppointments = () => {
    const [appointments, setAppointments] = useState([])
    const [patients, setPatients] = useState([])
    const [doctors, setDoctors] = useState([])
    const [departments, setDepartments] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [deleteAlert, setDeleteAlert] = useState(false)
    const [selectedAppointment, setSelectedAppointment] = useState(null)
    const [filter, setFilter] = useState("all")

    const [formData, setFormData] = useState({
        patient: "",
        doctor: "",
        department: "",
        appointmentDate: "",
        timeSlot: "",
        reason: "",
        notes: "",
        status: "Scheduled",
    })

    const fetchData = async () => {
        try {
            const [appointmentsRes, patientsRes, doctorsRes, departmentsRes] =
                await Promise.all([
                    axiosInstance.get("/appointments"),
                    axiosInstance.get("/patients"),
                    axiosInstance.get("/doctors"),
                    axiosInstance.get("/departments"),
                ])

            setAppointments(appointmentsRes.data.data || [])
            setPatients(patientsRes.data.data || [])
            setDoctors(doctorsRes.data.data || [])
            setDepartments(departmentsRes.data.data || [])
            setLoading(false)
        } catch (error) {
            toast.error("Failed to fetch data")
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (selectedAppointment?._id) {
                await axiosInstance.put(
                    `/appointments/${selectedAppointment._id}`,
                    formData
                )
                toast.success("Appointment updated successfully")
            } else {
                await axiosInstance.post("/appointments", formData)
                toast.success("Appointment scheduled successfully")
            }
            setShowModal(false)
            resetForm()
            fetchData()
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to save appointment")
        }
    }

    const resetForm = () => {
        setFormData({
            patient: "",
            doctor: "",
            department: "",
            appointmentDate: "",
            timeSlot: "",
            reason: "",
            notes: "",
            status: "Scheduled",
        })
        setSelectedAppointment(null)
    }

    const handleEdit = (appointment) => {
        setSelectedAppointment(appointment)
        setFormData({
            patient: appointment.patient?._id || "",
            doctor: appointment.doctor?._id || "",
            department: appointment.department?._id || "",
            appointmentDate: appointment.appointmentDate?.split("T")[0] || "",
            timeSlot: appointment.timeSlot || "",
            reason: appointment.reason || "",
            notes: appointment.notes || "",
            status: appointment.status || "Scheduled",
        })
        setShowModal(true)
    }

    const handleDelete = async () => {
        try {
            await axiosInstance.delete(`/appointments/${selectedAppointment._id}`)
            toast.success("Appointment deleted successfully")
            setDeleteAlert(false)
            setSelectedAppointment(null)
            fetchData()
        } catch (error) {
            toast.error("Failed to delete appointment")
        }
    }

    const filteredAppointments = appointments.filter((apt) => {
        if (filter === "all") return true
        return apt.status === filter
    })

    return (
        <DashboardLayout>
            <div className="p-8 bg-gray-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">
                        Manage Appointments
                    </h1>
                    <button
                        onClick={() => {
                            resetForm()
                            setShowModal(true)
                        }}
                        className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-6 rounded-lg font-semibold transition"
                    >
                        + Schedule Appointment
                    </button>
                </div>

                {/* Filter */}
                <div className="mb-6 flex gap-4">
                    <button
                        onClick={() => setFilter("all")}
                        className={`px-4 py-2 rounded-lg font-semibold transition ${filter === "all"
                            ? "bg-purple-600 text-white"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                    >
                        All
                    </button>
                    <button
                        onClick={() => setFilter("Scheduled")}
                        className={`px-4 py-2 rounded-lg font-semibold transition ${filter === "Scheduled"
                            ? "bg-purple-600 text-white"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                    >
                        Scheduled
                    </button>
                    <button
                        onClick={() => setFilter("Completed")}
                        className={`px-4 py-2 rounded-lg font-semibold transition ${filter === "Completed"
                            ? "bg-purple-600 text-white"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                    >
                        Completed
                    </button>
                    <button
                        onClick={() => setFilter("Cancelled")}
                        className={`px-4 py-2 rounded-lg font-semibold transition ${filter === "Cancelled"
                            ? "bg-purple-600 text-white"
                            : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                    >
                        Cancelled
                    </button>
                </div>

                {/* Appointments Table */}
                {loading ? (
                    <div className="text-center py-8">Loading...</div>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Patient
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Doctor
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Date & Time
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Status
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredAppointments.map((apt) => (
                                    <tr key={apt._id} className="border-t hover:bg-gray-50">
                                        <td className="px-6 py-4">
                                            {apt.patient?.firstName || "N/A"} {apt.patient?.lastName || ""}
                                        </td>
                                        <td className="px-6 py-4">
                                            {apt.doctor?.firstName || "N/A"} {apt.doctor?.lastName || ""}
                                        </td>
                                        <td className="px-6 py-4">
                                            {moment(apt.appointmentDate).format(
                                                "MMM DD, YYYY HH:mm"
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`px-3 py-1 rounded-full text-sm font-semibold ${apt.status === "Scheduled"
                                                    ? "bg-blue-100 text-blue-800"
                                                    : apt.status === "Completed"
                                                        ? "bg-green-100 text-green-800"
                                                        : "bg-red-100 text-red-800"
                                                    }`}
                                            >
                                                {apt.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleEdit(apt)}
                                                className="text-blue-600 hover:text-blue-800 mr-4"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedAppointment(apt)
                                                    setDeleteAlert(true)
                                                }}
                                                className="text-red-600 hover:text-red-800"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Modal */}
                <Modal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    title={
                        selectedAppointment
                            ? "Edit Appointment"
                            : "Schedule New Appointment"
                    }
                >
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <select
                            name="patient"
                            value={formData.patient}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            required
                        >
                            <option value="">Select Patient</option>
                            {patients.map((patient) => (
                                <option key={patient._id} value={patient._id}>
                                    {patient.firstName} {patient.lastName}
                                </option>
                            ))}
                        </select>

                        <select
                            name="department"
                            value={formData.department}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            required
                        >
                            <option value="">Select Department</option>
                            {departments.map((dept) => (
                                <option key={dept._id} value={dept._id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>

                        <select
                            name="doctor"
                            value={formData.doctor}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            required
                        >
                            <option value="">Select Doctor</option>
                            {doctors.map((doctor) => (
                                <option key={doctor._id} value={doctor._id}>
                                    {doctor.firstName} {doctor.lastName} - {doctor.specialization}
                                </option>
                            ))}
                        </select>

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="datetime-local"
                                name="appointmentDate"
                                value={formData.appointmentDate}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                            <input
                                type="text"
                                name="timeSlot"
                                placeholder="Time Slot (e.g., 10:00 AM)"
                                value={formData.timeSlot}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                        </div>

                        <input
                            type="text"
                            name="reason"
                            placeholder="Reason for Appointment"
                            value={formData.reason}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                        <textarea
                            name="notes"
                            placeholder="Additional Notes"
                            value={formData.notes}
                            onChange={handleInputChange}
                            rows="3"
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        ></textarea>

                        <select
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        >
                            <option>Scheduled</option>
                            <option>Completed</option>
                            <option>Cancelled</option>
                            <option>No-Show</option>
                        </select>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-2 rounded-lg font-semibold transition"
                            >
                                Save Appointment
                            </button>
                            <button
                                type="button"
                                onClick={() => setShowModal(false)}
                                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg font-semibold transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </Modal>

                {/* Delete Alert */}
                <DeleteAlert
                    isOpen={deleteAlert}
                    onConfirm={handleDelete}
                    onCancel={() => setDeleteAlert(false)}
                    title="Delete Appointment"
                    message="Are you sure you want to delete this appointment?"
                />
            </div>
        </DashboardLayout>
    )
}

export default ManageAppointments
