import React, { useEffect, useState } from "react"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { useSelector } from "react-redux"
import { FaCalendar } from "react-icons/fa6"
import { MdEdit, MdDelete } from "react-icons/md"

const MyAppointments = () => {
    const { currentUser } = useSelector((state) => state.user)
    const [appointments, setAppointments] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchAppointments()
    }, [])

    const fetchAppointments = async () => {
        try {
            const response = await axiosInstance.get(`/appointments/patient/${currentUser._id}`)
            setAppointments(response.data.data || [])
            setLoading(false)
        } catch (error) {
            toast.error("Failed to fetch appointments")
            setLoading(false)
        }
    }

    const handleCancelAppointment = async (appointmentId) => {
        if (window.confirm("Are you sure you want to cancel this appointment?")) {
            try {
                const response = await axiosInstance.patch(`/appointments/${appointmentId}/cancel`)
                if (response.data) {
                    toast.success("Appointment cancelled successfully")
                    fetchAppointments()
                }
            } catch (error) {
                console.error("Cancel error:", error)
                const errorMsg = error.response?.data?.message || error.message || "Failed to cancel appointment"
                toast.error(errorMsg)
            }
        }
    }

    const handleReschedule = async (appointmentId) => {
        const newDate = prompt("Enter new appointment date (YYYY-MM-DD):")
        if (newDate) {
            const newTime = prompt("Enter new appointment time (HH:MM):")
            if (newTime) {
                try {
                    await axiosInstance.put(`/appointments/${appointmentId}`, {
                        appointmentDate: `${newDate}T${newTime}`,
                    })
                    toast.success("Appointment rescheduled successfully")
                    fetchAppointments()
                } catch (error) {
                    toast.error("Failed to reschedule appointment")
                }
            }
        }
    }

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case "scheduled":
                return "bg-blue-100 text-blue-800"
            case "completed":
                return "bg-green-100 text-green-800"
            case "cancelled":
                return "bg-red-100 text-red-800"
            default:
                return "bg-gray-100 text-gray-800"
        }
    }

    if (loading) {
        return <div className="text-center py-8">Loading appointments...</div>
    }

    if (appointments.length === 0) {
        return (
            <div className="text-center py-8">
                <FaCalendar className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No appointments booked yet</p>
                <p className="text-gray-500 text-sm mt-2">Book your first appointment to get started</p>
            </div>
        )
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Appointments</h2>

            <div className="space-y-4">
                {appointments.map((appointment) => (
                    <div key={appointment._id} className="border border-gray-300 rounded-lg p-4 hover:shadow-lg transition">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                            <div>
                                <h3 className="font-semibold text-gray-800">
                                    Dr. {appointment.doctor?.firstName} {appointment.doctor?.lastName}
                                </h3>
                                <p className="text-gray-600 text-sm">{appointment.doctor?.specialization}</p>
                            </div>
                            <div className="text-right">
                                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(appointment.status)}`}>
                                    {appointment.status?.charAt(0).toUpperCase() + appointment.status?.slice(1)}
                                </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-4 text-sm text-gray-600">
                            <div>
                                <p className="font-medium">Date & Time</p>
                                <p>{new Date(appointment.appointmentDate).toLocaleDateString()}</p>
                                <p className="font-mono bg-gray-100 p-1 rounded mt-1">{appointment.timeSlot}</p>
                            </div>
                            <div>
                                <p className="font-medium">Booking #</p>
                                <p className="font-mono bg-blue-100 p-1 rounded text-lg font-bold">{appointment.bookingNumber}</p>
                            </div>
                            <div>
                                <p className="font-medium">Department</p>
                                <p>{appointment.department?.name}</p>
                            </div>
                            <div>
                                <p className="font-medium">Reason</p>
                                <p>{appointment.reason || "Not provided"}</p>
                            </div>
                        </div>

                        {appointment.status?.toLowerCase() === "scheduled" && (
                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => handleReschedule(appointment._id)}
                                    className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm transition"
                                >
                                    <MdEdit /> Reschedule
                                </button>
                                <button
                                    onClick={() => handleCancelAppointment(appointment._id)}
                                    className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition"
                                >
                                    <MdDelete /> Cancel
                                </button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default MyAppointments
