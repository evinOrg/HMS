import React, { useEffect, useState } from "react"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import Modal from "../../components/Modal"
import DeleteAlert from "../../components/DeleteAlert"

const ManageWards = () => {
    const [wards, setWards] = useState([])
    const [departments, setDepartments] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [deleteAlert, setDeleteAlert] = useState(false)
    const [selectedWard, setSelectedWard] = useState(null)
    const [searchTerm, setSearchTerm] = useState("")

    const [formData, setFormData] = useState({
        name: "",
        department: "",
        totalBeds: "",
        type: "General",
        costPerDay: "",
        description: "",
    })

    const fetchData = async () => {
        try {
            const [wardsRes, deptsRes] = await Promise.all([
                axiosInstance.get("/wards"),
                axiosInstance.get("/departments"),
            ])

            setWards(wardsRes.data.data || [])
            setDepartments(deptsRes.data.data || [])
            setLoading(false)
        } catch (error) {
            toast.error("Failed to fetch wards")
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
            if (selectedWard?._id) {
                await axiosInstance.put(`/wards/${selectedWard._id}`, formData)
                toast.success("Ward updated successfully")
            } else {
                await axiosInstance.post("/wards", formData)
                toast.success("Ward created successfully")
            }
            setShowModal(false)
            resetForm()
            fetchData()
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to save ward")
        }
    }

    const resetForm = () => {
        setFormData({
            name: "",
            department: "",
            totalBeds: "",
            type: "General",
            costPerDay: "",
            description: "",
        })
        setSelectedWard(null)
    }

    const handleEdit = (ward) => {
        setSelectedWard(ward)
        setFormData({
            name: ward.name,
            department: ward.department?._id || ward.department || "",
            totalBeds: ward.totalBeds,
            type: ward.type,
            costPerDay: ward.costPerDay || "",
            description: ward.description || "",
        })
        setShowModal(true)
    }

    const handleDelete = async () => {
        try {
            await axiosInstance.delete(`/wards/${selectedWard._id}`)
            toast.success("Ward deleted successfully")
            setDeleteAlert(false)
            setSelectedWard(null)
            fetchData()
        } catch (error) {
            toast.error("Failed to delete ward")
        }
    }

    const filteredWards = wards.filter((ward) =>
        ward.name.toLowerCase().includes(searchTerm.toLowerCase())
    )

    return (
        <DashboardLayout>
            <div className="p-8 bg-gray-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Manage Wards</h1>
                    <button
                        onClick={() => {
                            resetForm()
                            setShowModal(true)
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg font-semibold transition"
                    >
                        + Create Ward
                    </button>
                </div>

                {/* Search */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Search wards..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                </div>

                {/* Wards Table */}
                {loading ? (
                    <div className="text-center py-8">Loading...</div>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Ward Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Department
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Type
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Total Beds
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Available Beds
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Cost/Day
                                    </th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredWards.map((ward) => (
                                    <tr key={ward._id} className="border-t hover:bg-gray-50">
                                        <td className="px-6 py-4 font-semibold">{ward.name}</td>
                                        <td className="px-6 py-4">
                                            {ward.department?.name || "N/A"}
                                        </td>
                                        <td className="px-6 py-4">{ward.type}</td>
                                        <td className="px-6 py-4">{ward.totalBeds}</td>
                                        <td className="px-6 py-4">
                                            <span
                                                className={`px-2 py-1 rounded-full text-xs font-semibold ${
                                                    ward.availableBeds > 0
                                                        ? "bg-green-100 text-green-800"
                                                        : "bg-red-100 text-red-800"
                                                }`}
                                            >
                                                {ward.availableBeds}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            {ward.costPerDay ? `₹${ward.costPerDay}` : "N/A"}
                                        </td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleEdit(ward)}
                                                className="text-blue-600 hover:text-blue-800 mr-4"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedWard(ward)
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
                    title={selectedWard ? "Edit Ward" : "Create New Ward"}
                >
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input
                            type="text"
                            name="name"
                            placeholder="Ward Name *"
                            value={formData.name}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            required
                        />

                        <select
                            name="department"
                            value={formData.department}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            required
                        >
                            <option value="">Select Department *</option>
                            {departments.map((dept) => (
                                <option key={dept._id} value={dept._id}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="number"
                                name="totalBeds"
                                placeholder="Number of Beds *"
                                value={formData.totalBeds}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                                min="1"
                            />
                            <select
                                name="type"
                                value={formData.type}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            >
                                <option value="General">General</option>
                                <option value="ICU">ICU</option>
                                <option value="Private">Private</option>
                                <option value="Semi-Private">Semi-Private</option>
                            </select>
                        </div>

                        <input
                            type="number"
                            name="costPerDay"
                            placeholder="Cost Per Day (Optional)"
                            value={formData.costPerDay}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            min="0"
                        />

                        <textarea
                            name="description"
                            placeholder="Description (Optional)"
                            value={formData.description}
                            onChange={handleInputChange}
                            rows="3"
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        ></textarea>

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold transition"
                            >
                                {selectedWard ? "Update Ward" : "Create Ward"}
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
                    title="Delete Ward"
                    message="Are you sure you want to delete this ward?"
                />
            </div>
        </DashboardLayout>
    )
}

export default ManageWards

