import React, { useEffect, useState } from "react"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import Modal from "../../components/Modal"
import DeleteAlert from "../../components/DeleteAlert"

const ManageDoctors = () => {
    const [doctors, setDoctors] = useState([])
    const [departments, setDepartments] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [deleteAlert, setDeleteAlert] = useState(false)
    const [selectedDoctor, setSelectedDoctor] = useState(null)
    const [searchTerm, setSearchTerm] = useState("")

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        licenseNumber: "",
        specialization: "",
        department: "",
        qualifications: "",
        experience: "",
        availableHours: "",
        age: "",
    })

    const fetchDoctors = async () => {
        try {
            const [doctorsRes, departmentsRes] = await Promise.all([
                axiosInstance.get("/doctors"),
                axiosInstance.get("/departments"),
            ])
            setDoctors(doctorsRes.data.data || [])
            setDepartments(departmentsRes.data.data || [])
            setLoading(false)
        } catch (error) {
            toast.error("Failed to fetch doctors")
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDoctors()
    }, [])

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (selectedDoctor?._id) {
                await axiosInstance.put(`/doctors/${selectedDoctor._id}`, formData)
                toast.success("Doctor updated successfully")
            } else {
                const response = await axiosInstance.post("/doctors", formData)

                // Show credentials if available
                if (response.data.data?.credentials) {
                    const { email, password } = response.data.data.credentials
                    toast.success(`Doctor registered!\n\nEmail: ${email}\nPassword: ${password}`, {
                        duration: 5000,
                        position: "top-center",
                    })
                    // Also show in alert for better visibility
                    alert(`Doctor Account Created Successfully!\n\nEmail: ${email}\nPassword: ${password}\n\nShare these credentials with the doctor.`)
                } else {
                    toast.success("Doctor registered successfully")
                }
            }
            setShowModal(false)
            resetForm()
            fetchDoctors()
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to save doctor")
        }
    }

    const resetForm = () => {
        setFormData({
            firstName: "",
            lastName: "",
            email: "",
            phone: "",
            password: "",
            licenseNumber: "",
            specialization: "",
            department: "",
            qualifications: "",
            experience: "",
            availableHours: "",
            age: "",
        })
        setSelectedDoctor(null)
    }

    const handleEdit = (doctor) => {
        setSelectedDoctor(doctor)
        setFormData(doctor)
        setShowModal(true)
    }

    const handleDelete = async () => {
        try {
            await axiosInstance.delete(`/doctors/${selectedDoctor._id}`)
            toast.success("Doctor deleted successfully")
            setDeleteAlert(false)
            setSelectedDoctor(null)
            fetchDoctors()
        } catch (error) {
            toast.error("Failed to delete doctor")
        }
    }

    const filteredDoctors = doctors.filter(
        (doctor) =>
            doctor.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doctor.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doctor.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            doctor.specialization.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <DashboardLayout>
            <div className="p-8 bg-gray-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Manage Doctors</h1>
                    <button
                        onClick={() => {
                            resetForm()
                            setShowModal(true)
                        }}
                        className="bg-green-600 hover:bg-green-700 text-white py-2 px-6 rounded-lg font-semibold transition"
                    >
                        + Add Doctor
                    </button>
                </div>

                {/* Search */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Search doctors..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-green-500"
                    />
                </div>

                {/* Doctors Table */}
                {loading ? (
                    <div className="text-center py-8">Loading...</div>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Specialization</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Department</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">License #</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDoctors.map((doctor) => (
                                    <tr key={doctor._id} className="border-t hover:bg-gray-50">
                                        <td className="px-6 py-4">{doctor.firstName} {doctor.lastName}</td>
                                        <td className="px-6 py-4">{doctor.specialization}</td>
                                        <td className="px-6 py-4">{doctor.department?.name || "N/A"}</td>
                                        <td className="px-6 py-4">{doctor.email}</td>
                                        <td className="px-6 py-4">{doctor.licenseNumber}</td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleEdit(doctor)}
                                                className="text-blue-600 hover:text-blue-800 mr-4"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedDoctor(doctor)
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
                <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={selectedDoctor ? "Edit Doctor" : "Add New Doctor"}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                name="firstName"
                                placeholder="First Name"
                                value={formData.firstName}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                            <input
                                type="text"
                                name="lastName"
                                placeholder="Last Name"
                                value={formData.lastName}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                        </div>

                        <input
                            type="email"
                            name="email"
                            placeholder="Email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            required
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                            <input
                                type="password"
                                name="password"
                                placeholder="Login Password"
                                value={formData.password}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required={!selectedDoctor}
                            />
                        </div>

                        <input
                            type="text"
                            name="licenseNumber"
                            placeholder="License Number"
                            value={formData.licenseNumber}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            required
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                name="specialization"
                                placeholder="Specialization"
                                value={formData.specialization}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                            <select
                                name="department"
                                value={formData.department}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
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

                        <input
                            type="text"
                            name="qualifications"
                            placeholder="Qualifications"
                            value={formData.qualifications}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="number"
                                name="experience"
                                placeholder="Years of Experience"
                                value={formData.experience}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                            />
                            <input
                                type="number"
                                name="age"
                                placeholder="Age"
                                value={formData.age}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                        </div>

                        <input
                            type="text"
                            name="availableHours"
                            placeholder="Available Hours"
                            value={formData.availableHours}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold transition"
                            >
                                Save Doctor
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
                    title="Delete Doctor"
                    message="Are you sure you want to delete this doctor? This action cannot be undone."
                />
            </div>
        </DashboardLayout>
    )
}

export default ManageDoctors
