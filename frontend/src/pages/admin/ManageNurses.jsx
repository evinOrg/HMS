import React, { useEffect, useState } from "react"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import Modal from "../../components/Modal"
import DeleteAlert from "../../components/DeleteAlert"

const ManageStaff = () => {
    const [staff, setStaff] = useState([])
    const [departments, setDepartments] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [deleteAlert, setDeleteAlert] = useState(false)
    const [selectedStaff, setSelectedStaff] = useState(null)
    const [searchTerm, setSearchTerm] = useState("")

    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        password: "",
        licenseNumber: "",
        shift: "Morning",
        age: "",
        staffRole: "nurse",
    })

    const fetchStaff = async () => {
        try {
            const [staffRes, departmentsRes] = await Promise.all([
                axiosInstance.get("/staff"),
                axiosInstance.get("/departments"),
            ])
            setStaff(staffRes.data.data || [])
            setDepartments(departmentsRes.data.data || [])
            setLoading(false)
        } catch (error) {
            toast.error("Failed to fetch staff")
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchStaff()
    }, [])

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (selectedStaff?._id) {
                await axiosInstance.put(`/staff/${selectedStaff._id}`, formData)
                toast.success("Staff updated successfully")
            } else {
                const response = await axiosInstance.post("/staff", formData)

                // Show credentials if available
                if (response.data.data?.credentials) {
                    const { email, password } = response.data.data.credentials
                    const roleDisplay = formData.staffRole === "nurse" ? "Staff" : formData.staffRole.replace("_", " ").toUpperCase()
                    toast.success(`${roleDisplay} registered!\n\nEmail: ${email}\nPassword: ${password}`, {
                        duration: 5000,
                        position: "top-center",
                    })
                    // Also show in alert for better visibility
                    alert(`${roleDisplay} Account Created Successfully!\n\nEmail: ${email}\nPassword: ${password}\n\nShare these credentials with the staff member.`)
                } else {
                    toast.success("Staff registered successfully")
                }
            }
            setShowModal(false)
            resetForm()
            fetchStaff()
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to save staff")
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
            shift: "Morning",
            age: "",
            staffRole: "nurse",
        })
        setSelectedStaff(null)
    }

    const handleEdit = (staffMember) => {
        setSelectedStaff(staffMember)
        setFormData(staffMember)
        setShowModal(true)
    }

    const handleDelete = async () => {
        try {
            await axiosInstance.delete(`/staff/${selectedStaff._id}`)
            toast.success("Staff deleted successfully")
            setDeleteAlert(false)
            setSelectedStaff(null)
            fetchStaff()
        } catch (error) {
            toast.error("Failed to delete staff")
        }
    }

    const filteredStaff = staff.filter(
        (staffMember) =>
            staffMember.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            staffMember.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            staffMember.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
            staffMember.specialization.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <DashboardLayout>
            <div className="p-8 bg-gray-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Staff Management</h1>
                    <button
                        onClick={() => {
                            resetForm()
                            setShowModal(true)
                        }}
                        className="bg-orange-600 hover:bg-orange-700 text-white py-2 px-6 rounded-lg font-semibold transition"
                    >
                        + Add Staff
                    </button>
                </div>

                {/* Search */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Search staff..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                    />
                </div>

                {/* Nurses Table */}
                {loading ? (
                    <div className="text-center py-8">Loading...</div>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Staff Role</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Specialization</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Shift</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">License #</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredStaff.map((staffMember) => (
                                    <tr key={staffMember._id} className="border-t hover:bg-gray-50">
                                        <td className="px-6 py-4">{staffMember.firstName} {staffMember.lastName}</td>
                                        <td className="px-6 py-4">
                                            <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-medium">
                                                {staffMember.staffRole?.replace(/_/g, " ").toUpperCase() || "NURSE"}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">{staffMember.specialization}</td>
                                        <td className="px-6 py-4">{staffMember.email}</td>
                                        <td className="px-6 py-4">{staffMember.shift}</td>
                                        <td className="px-6 py-4">{staffMember.licenseNumber}</td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleEdit(staffMember)}
                                                className="text-blue-600 hover:text-blue-800 mr-4"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedStaff(staffMember)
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
                <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={selectedStaff ? "Edit Staff" : "Add New Staff"}>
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

                        <select
                            name="staffRole"
                            value={formData.staffRole}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        >
                            <option value="nurse">Nurse</option>
                            <option value="pharmacist">Pharmacist</option>
                            <option value="lab_technician">Lab Technician</option>
                            <option value="billing_staff">Billing Staff</option>
                        </select>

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
                                required={!selectedStaff}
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

                        <select
                            name="shift"
                            value={formData.shift}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        >
                            <option value="Morning">Morning</option>
                            <option value="Evening">Evening</option>
                            <option value="Night">Night</option>
                        </select>

                        <input
                            type="number"
                            name="age"
                            placeholder="Age"
                            value={formData.age}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            required
                        />

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold transition"
                            >
                                Save Staff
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
                    title="Delete Staff"
                    message="Are you sure you want to delete this staff member? This action cannot be undone."
                />
            </div>
        </DashboardLayout>
    )
}

export default ManageStaff
