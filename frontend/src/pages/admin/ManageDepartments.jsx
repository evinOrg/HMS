import React, { useEffect, useState } from "react"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import Modal from "../../components/Modal"
import DeleteAlert from "../../components/DeleteAlert"

const ManageDepartments = () => {
    const [departments, setDepartments] = useState([])
    const [doctors, setDoctors] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [deleteAlert, setDeleteAlert] = useState(false)
    const [selectedDept, setSelectedDept] = useState(null)
    const [searchTerm, setSearchTerm] = useState("")

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        head: "",
        phone: "",
        location: "",
        staffCount: "",
    })

    const fetchData = async () => {
        try {
            const [deptsRes, doctorsRes] = await Promise.all([
                axiosInstance.get("/departments"),
                axiosInstance.get("/doctors"),
            ])

            setDepartments(deptsRes.data.data || [])
            setDoctors(doctorsRes.data.data || [])
            setLoading(false)
        } catch (error) {
            toast.error("Failed to fetch departments")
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
            if (selectedDept?._id) {
                await axiosInstance.put(`/departments/${selectedDept._id}`, formData)
                toast.success("Department updated successfully")
            } else {
                await axiosInstance.post("/departments", formData)
                toast.success("Department created successfully")
            }
            setShowModal(false)
            resetForm()
            fetchData()
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to save department")
        }
    }

    const resetForm = () => {
        setFormData({
            name: "",
            description: "",
            head: "",
            phone: "",
            location: "",
            staffCount: "",
        })
        setSelectedDept(null)
    }

    const handleEdit = (dept) => {
        setSelectedDept(dept)
        setFormData(dept)
        setShowModal(true)
    }

    const handleDelete = async () => {
        try {
            await axiosInstance.delete(`/departments/${selectedDept._id}`)
            toast.success("Department deleted successfully")
            setDeleteAlert(false)
            setSelectedDept(null)
            fetchData()
        } catch (error) {
            toast.error("Failed to delete department")
        }
    }

    const filteredDepts = departments.filter((dept) =>
        dept.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <DashboardLayout>
            <div className="p-8 bg-gray-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">
                        Manage Departments
                    </h1>
                    <button
                        onClick={() => {
                            resetForm()
                            setShowModal(true)
                        }}
                        className="bg-orange-600 hover:bg-orange-700 text-white py-2 px-6 rounded-lg font-semibold transition"
                    >
                        + Add Department
                    </button>
                </div>

                {/* Search */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Search departments..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-orange-500"
                    />
                </div>

                {/* Departments Table */}
                {loading ? (
                    <div className="text-center py-8">Loading...</div>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Head Doctor
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Location
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Staff Count
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Phone
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDepts.map((dept) => (
                                    <tr key={dept._id} className="border-t hover:bg-gray-50">
                                        <td className="px-6 py-4 font-semibold">{dept.name}</td>
                                        <td className="px-6 py-4">
                                            {dept.head
                                                ? `${dept.head.firstName} ${dept.head.lastName}`
                                                : "Not Assigned"}
                                        </td>
                                        <td className="px-6 py-4">{dept.location || "N/A"}</td>
                                        <td className="px-6 py-4">{dept.staffCount}</td>
                                        <td className="px-6 py-4">{dept.phone || "N/A"}</td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleEdit(dept)}
                                                className="text-blue-600 hover:text-blue-800 mr-4"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedDept(dept)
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
                    title={selectedDept ? "Edit Department" : "Add New Department"}
                >
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                            type="text"
                            name="name"
                            placeholder="Department Name"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            required
                        />

                        <textarea
                            name="description"
                            placeholder="Description"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows="3"
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        ></textarea>

                        <select
                            name="head"
                            value={formData.head}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        >
                            <option value="">Select Head Doctor</option>
                            {doctors.map((doctor) => (
                                <option key={doctor._id} value={doctor._id}>
                                    {doctor.firstName} {doctor.lastName} -{" "}
                                    {doctor.specialization}
                                </option>
                            ))}
                        </select>

                        <input
                            type="text"
                            name="location"
                            placeholder="Location"
                            value={formData.location}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="tel"
                                name="phone"
                                placeholder="Phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                            />
                            <input
                                type="number"
                                name="staffCount"
                                placeholder="Staff Count"
                                value={formData.staffCount}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                            />
                        </div>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-orange-600 hover:bg-orange-700 text-white py-2 rounded-lg font-semibold transition"
                            >
                                Save Department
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
                    title="Delete Department"
                    message="Are you sure you want to delete this department?"
                />
            </div>
        </DashboardLayout>
    )
}

export default ManageDepartments
