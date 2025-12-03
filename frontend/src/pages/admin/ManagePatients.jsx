import React, { useEffect, useState } from "react"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import Modal from "../../components/Modal"
import DeleteAlert from "../../components/DeleteAlert"

const ManagePatients = () => {
    const [patients, setPatients] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [deleteAlert, setDeleteAlert] = useState(false)
    const [selectedPatient, setSelectedPatient] = useState(null)
    const [searchTerm, setSearchTerm] = useState("")

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        age: "",
        gender: "Male",
        bloodGroup: "O+",
        address: "",
    })

    const fetchPatients = async () => {
        try {
            const response = await axiosInstance.get("/users/get-users?role=patient")
            console.log("Patients response:", response.data)
            setPatients(response.data.data || response.data || [])
            setLoading(false)
        } catch (error) {
            console.error("Error fetching patients:", error)
            toast.error(error.response?.data?.message || "Failed to fetch patients")
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchPatients()
    }, [])

    const handleInputChange = (e) => {
        const { name, value } = e.target
        if (name.includes(".")) {
            const [parent, child] = name.split(".")
            setFormData((prev) => ({
                ...prev,
                [parent]: { ...prev[parent], [child]: value },
            }))
        } else {
            setFormData((prev) => ({ ...prev, [name]: value }))
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (selectedPatient?._id) {
                await axiosInstance.put(`/users/${selectedPatient._id}`, formData)
                toast.success("Patient updated successfully")
                setShowModal(false)
                resetForm()
                fetchPatients()
            } else {
                // Create new patient user
                const newPatientData = { ...formData, role: "patient" }
                await axiosInstance.post("/auth/sign-up", newPatientData)
                toast.success("Patient created successfully")
                setShowModal(false)
                resetForm()
                fetchPatients()
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to save patient")
        }
    }

    const resetForm = () => {
        setFormData({
            name: "",
            email: "",
            phone: "",
            age: "",
            gender: "Male",
            bloodGroup: "O+",
            address: "",
        })
        setSelectedPatient(null)
    }

    const handleEdit = (patient) => {
        setSelectedPatient(patient)
        setFormData(patient)
        setShowModal(true)
    }

    const handleDelete = async () => {
        try {
            await axiosInstance.delete(`/users/${selectedPatient._id}`)
            toast.success("Patient deleted successfully")
            setDeleteAlert(false)
            setSelectedPatient(null)
            fetchPatients()
        } catch (error) {
            toast.error("Failed to delete patient")
        }
    }

    const filteredPatients = patients.filter(
        (patient) =>
            (patient.firstName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
            (patient.lastName?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
            (patient.email?.toLowerCase() || "").includes(searchTerm.toLowerCase())
    )

    return (
        <DashboardLayout>
            <div className="p-8 bg-gray-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">Manage Patients</h1>
                    <button
                        onClick={() => {
                            resetForm()
                            setShowModal(true)
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-6 rounded-lg font-semibold transition"
                    >
                        + Add Patient
                    </button>
                </div>

                {/* Search */}
                <div className="mb-6">
                    <input
                        type="text"
                        placeholder="Search patients..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                    />
                </div>

                {/* Patients Table */}
                {loading ? (
                    <div className="text-center py-8">Loading...</div>
                ) : filteredPatients.length === 0 ? (
                    <div className="bg-white rounded-lg shadow p-8 text-center">
                        <p className="text-gray-600 text-lg">No patients found. {searchTerm && "Try a different search term."}</p>
                    </div>
                ) : (
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-gray-100">
                                <tr>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Name</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Email</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Phone</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Blood Type</th>
                                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-700">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredPatients.map((patient) => (
                                    <tr key={patient._id} className="border-t hover:bg-gray-50">
                                        <td className="px-6 py-4">{patient.name || "N/A"}</td>
                                        <td className="px-6 py-4">{patient.email || "N/A"}</td>
                                        <td className="px-6 py-4">{patient.phone || "N/A"}</td>
                                        <td className="px-6 py-4">{patient.bloodGroup || "N/A"}</td>
                                        <td className="px-6 py-4">
                                            <button
                                                onClick={() => handleEdit(patient)}
                                                className="text-blue-600 hover:text-blue-800 mr-4"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                onClick={() => {
                                                    setSelectedPatient(patient)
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
                <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={selectedPatient ? "Edit Patient" : "Add New Patient"}>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                name="name"
                                placeholder="Full Name"
                                value={formData.name}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                            <input
                                type="email"
                                name="email"
                                placeholder="Email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                        </div>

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
                                type="number"
                                name="age"
                                placeholder="Age"
                                value={formData.age}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                            >
                                <option>Male</option>
                                <option>Female</option>
                                <option>Other</option>
                            </select>

                            <select
                                name="bloodGroup"
                                value={formData.bloodGroup}
                                onChange={handleInputChange}
                                className="border border-gray-300 rounded px-3 py-2"
                            >
                                <option>A+</option>
                                <option>A-</option>
                                <option>B+</option>
                                <option>B-</option>
                                <option>AB+</option>
                                <option>AB-</option>
                                <option>O+</option>
                                <option>O-</option>
                            </select>
                        </div>

                        <input
                            type="text"
                            name="address"
                            placeholder="Address"
                            value={formData.address}
                            onChange={handleInputChange}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                        />

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold transition"
                            >
                                Save Patient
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
                    title="Delete Patient"
                    message="Are you sure you want to delete this patient? This action cannot be undone."
                />
            </div>
        </DashboardLayout >
    )
}

export default ManagePatients
