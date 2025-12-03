import React, { useState, useEffect } from "react"
import axiosInstance from "../utils/axioInstance"
import toast from "react-hot-toast"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"

const BookAppointmentModal = ({ onClose }) => {
    const navigate = useNavigate()
    const { currentUser } = useSelector((state) => state.user)
    const [loading, setLoading] = useState(false)
    const [doctors, setDoctors] = useState([])
    const [departments, setDepartments] = useState([])
    const [filteredDoctors, setFilteredDoctors] = useState([])

    const [formData, setFormData] = useState({
        doctor: "",
        department: "",
        appointmentDate: "",
        reason: "",
    })

    useEffect(() => {
        fetchData()
    }, [])

    const fetchData = async () => {
        try {
            const [doctorsRes, departmentsRes] = await Promise.all([
                axiosInstance.get("/doctors"),
                axiosInstance.get("/departments"),
            ])
            setDoctors(doctorsRes.data.data || [])
            setDepartments(departmentsRes.data.data || [])
        } catch (error) {
            toast.error("Failed to fetch doctors and departments")
        }
    }

    const generateTimeSlots = () => {
        const slots = []
        for (let hour = 10; hour < 17; hour++) {
            for (let minute = 0; minute < 60; minute += 10) {
                const time = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`
                slots.push(time)
            }
        }
        setAvailableSlots(slots)
    }

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))

        // Filter doctors by department
        if (name === "department") {
            if (value) {
                const filtered = doctors.filter((doc) => doc.department && doc.department._id === value)
                setFilteredDoctors(filtered)
                // Reset doctor selection when department changes
                setFormData((prev) => ({ ...prev, doctor: "" }))
            } else {
                setFilteredDoctors(doctors)
            }
        }
    }

    const generateAppointmentToken = () => {
        const timestamp = Date.now()
        const random = Math.floor(Math.random() * 1000)
        return `APT${timestamp}${random}`.substring(0, 12)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Validate all required fields
        if (!formData.department) {
            toast.error("Please select a department")
            return
        }
        if (!formData.doctor) {
            toast.error("Please select a doctor")
            return
        }
        if (!formData.appointmentDate) {
            toast.error("Please select an appointment date")
            return
        }

        setLoading(true)

        try {
            const response = await axiosInstance.post("/appointments", {
                patient: currentUser._id,
                doctor: formData.doctor,
                department: formData.department,
                appointmentDate: formData.appointmentDate,
                reason: formData.reason,
            })

            if (response.data) {
                const bookingNumber = response.data.data.bookingNumber
                const timeSlot = response.data.data.timeSlot

                toast.success(
                    `Appointment booked successfully!\n\nBooking #${bookingNumber}\nTime: ${timeSlot}\n\nRedirecting to payment...`,
                    { duration: 5000 }
                )
                onClose()

                // Redirect to Bills & Payment tab after 1 second
                setTimeout(() => {
                    navigate("/patient/dashboard", { state: { activeTab: "bills" } })
                }, 1000)
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to book appointment")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Book an Appointment</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Department */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Department *</label>
                        <select
                            name="department"
                            value={formData.department}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                            required
                        >
                            <option value="">Select Department</option>
                            {departments.map((dept) => (
                                <option key={dept._id} value={dept._id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Doctor */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Doctor *</label>
                        <select
                            name="doctor"
                            value={formData.doctor}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                            required
                        >
                            <option value="">
                                {formData.department ? "Select Doctor" : "Select Department First"}
                            </option>
                            {(formData.department ? filteredDoctors : []).map((doctor) => (
                                <option key={doctor._id} value={doctor._id}>
                                    Dr. {doctor.firstName} {doctor.lastName} ({doctor.specialization})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Appointment Date */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Appointment Date *</label>
                        <input
                            type="date"
                            name="appointmentDate"
                            value={formData.appointmentDate}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                            required
                            min={new Date().toISOString().split("T")[0]}
                        />
                    </div>
                    {/* Reason for Appointment */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Reason for Appointment</label>
                        <textarea
                            name="reason"
                            value={formData.reason}
                            onChange={handleInputChange}
                            placeholder="Describe your symptoms or reason for visit"
                            rows="3"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        />
                    </div>

                    {/* Info */}
                    <div className="bg-blue-50 p-3 rounded-lg text-sm text-gray-700">
                        <p>✓ Time slots are automatically assigned (5 min apart)</p>
                        <p>✓ Confirmation will be sent to your email</p>
                        <p>✓ You'll receive a unique appointment token</p>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-2 rounded-lg font-semibold transition"
                        >
                            {loading ? "Booking..." : "Book Appointment"}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg font-semibold transition"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default BookAppointmentModal