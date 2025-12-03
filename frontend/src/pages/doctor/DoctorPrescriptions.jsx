import React, { useEffect, useState } from "react"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { useSelector, useDispatch } from "react-redux"
import { FaPills } from "react-icons/fa6"
import { MdDelete, MdEdit } from "react-icons/md"
import { setPrescriptions, addPrescription } from "../../redux/slice/doctorSlice"

const DoctorPrescriptions = () => {
    const { currentUser } = useSelector((state) => state.user)
    const { prescriptions } = useSelector((state) => state.doctor)
    const dispatch = useDispatch()
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [editingPrescription, setEditingPrescription] = useState(null)
    const [formData, setFormData] = useState({
        patientId: "",
        medications: [],
        diagnosis: "",
        notes: "",
    })

    useEffect(() => {
        if (currentUser?.email) {
            fetchPrescriptions()
        }
    }, [currentUser?.email])

    const fetchPrescriptions = async () => {
        try {
            setLoading(true)
            // First get the doctor record using email
            const doctorResponse = await axiosInstance.get(`/doctors/by-email/${currentUser.email}`)
            const doctorId = doctorResponse.data.data._id

            // Get prescriptions for this doctor
            const response = await axiosInstance.get(`/prescriptions/doctor/${doctorId}`)
            dispatch(setPrescriptions(response.data.data || []))
            setLoading(false)
        } catch (error) {
            console.error("Error fetching prescriptions:", error)
            toast.error(error.response?.data?.message || "Failed to fetch prescriptions")
            setLoading(false)
        }
    }

    const handleAddMedicine = () => {
        setFormData({
            ...formData,
            medications: [...formData.medications, { name: "", dosage: "", frequency: "", duration: "", instructions: "" }],
        })
    }

    const handleMedicineChange = (index, field, value) => {
        const updated = [...formData.medications]
        updated[index][field] = value
        setFormData({ ...formData, medications: updated })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            if (editingPrescription) {
                // Update existing prescription
                await axiosInstance.put(`/prescriptions/${editingPrescription._id}`, {
                    medications: formData.medications,
                    diagnosis: formData.diagnosis,
                    notes: formData.notes,
                })
                toast.success("Prescription updated successfully")
            } else {
                // Create new prescription
                // First get the doctor record using email
                const doctorResponse = await axiosInstance.get(`/doctors/by-email/${currentUser.email}`)
                const doctorId = doctorResponse.data.data._id

                await axiosInstance.post("/prescriptions", {
                    patient: formData.patientId,
                    doctor: doctorId,
                    medications: formData.medications,
                    diagnosis: formData.diagnosis,
                    notes: formData.notes,
                })
                toast.success("Prescription created successfully")
            }
            resetForm()
            fetchPrescriptions()
        } catch (error) {
            console.error("Error saving prescription:", error)
            toast.error(error.response?.data?.message || `Failed to ${editingPrescription ? 'update' : 'create'} prescription`)
        }
    }

    const resetForm = () => {
        setFormData({ patientId: "", medications: [], diagnosis: "", notes: "" })
        setEditingPrescription(null)
        setShowForm(false)
    }

    const handleEditPrescription = (prescription) => {
        setEditingPrescription(prescription)
        setFormData({
            patientId: prescription.patient?._id || prescription.patient || "",
            medications: prescription.medications || [],
            diagnosis: prescription.diagnosis || "",
            notes: prescription.notes || "",
        })
        setShowForm(true)
    }

    const handleRemoveMedicine = (index) => {
        const updated = formData.medications.filter((_, i) => i !== index)
        setFormData({ ...formData, medications: updated })
    }

    const handleDeletePrescription = async (prescriptionId) => {
        try {
            await axiosInstance.delete(`/prescriptions/${prescriptionId}`)
            toast.success("Prescription deleted")
            fetchPrescriptions()
        } catch (error) {
            toast.error("Failed to delete prescription")
        }
    }

    if (loading) {
        return <div className="text-center py-8">Loading prescriptions...</div>
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <FaPills /> Prescriptions
                </h2>
                <button
                    onClick={() => {
                        if (showForm) {
                            resetForm()
                        } else {
                            setShowForm(true)
                        }
                    }}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                >
                    {showForm ? "Cancel" : "+ Create Prescription"}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-md mb-6">
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-bold text-gray-800">
                            {editingPrescription ? "Edit Prescription" : "Create New Prescription"}
                        </h3>
                    </div>

                    {!editingPrescription && (
                        <div className="mb-4">
                            <label className="block text-gray-700 font-semibold mb-2">Patient ID *</label>
                            <input
                                type="text"
                                value={formData.patientId}
                                onChange={(e) => setFormData({ ...formData, patientId: e.target.value })}
                                className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                                required
                            />
                        </div>
                    )}

                    {editingPrescription && (
                        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm text-gray-600">Patient: <span className="font-semibold">{editingPrescription.patient?.name || editingPrescription.patient?.firstName || "N/A"}</span></p>
                        </div>
                    )}

                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">Diagnosis *</label>
                        <input
                            type="text"
                            value={formData.diagnosis}
                            onChange={(e) => setFormData({ ...formData, diagnosis: e.target.value })}
                            className="w-full border border-gray-300 px-4 py-2 rounded-lg mb-4 focus:outline-none focus:border-blue-500"
                            required
                        />
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 font-semibold mb-2">Notes</label>
                        <textarea
                            value={formData.notes}
                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                            className="w-full border border-gray-300 px-4 py-2 rounded-lg mb-4 focus:outline-none focus:border-blue-500"
                            rows="3"
                        />
                    </div>

                    <div className="mb-4">
                        <h3 className="font-semibold text-lg mb-3">Medications</h3>
                        {formData.medications.map((medicine, index) => (
                            <div key={index} className="bg-gray-50 p-4 rounded-lg mb-3 border border-gray-200 relative">
                                {formData.medications.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveMedicine(index)}
                                        className="absolute top-2 right-2 text-red-600 hover:text-red-800 font-bold"
                                    >
                                        ×
                                    </button>
                                )}
                                <input
                                    type="text"
                                    placeholder="Medicine Name *"
                                    value={medicine.name}
                                    onChange={(e) => handleMedicineChange(index, "name", e.target.value)}
                                    className="w-full border border-gray-300 px-4 py-2 rounded-lg mb-2 focus:outline-none focus:border-blue-500"
                                    required
                                />
                                <input
                                    type="text"
                                    placeholder="Dosage (e.g., 500mg)"
                                    value={medicine.dosage}
                                    onChange={(e) => handleMedicineChange(index, "dosage", e.target.value)}
                                    className="w-full border border-gray-300 px-4 py-2 rounded-lg mb-2 focus:outline-none focus:border-blue-500"
                                />
                                <input
                                    type="text"
                                    placeholder="Frequency (e.g., Twice daily)"
                                    value={medicine.frequency}
                                    onChange={(e) => handleMedicineChange(index, "frequency", e.target.value)}
                                    className="w-full border border-gray-300 px-4 py-2 rounded-lg mb-2 focus:outline-none focus:border-blue-500"
                                />
                                <input
                                    type="text"
                                    placeholder="Duration (e.g., 7 days)"
                                    value={medicine.duration}
                                    onChange={(e) => handleMedicineChange(index, "duration", e.target.value)}
                                    className="w-full border border-gray-300 px-4 py-2 rounded-lg mb-2 focus:outline-none focus:border-blue-500"
                                />
                                <input
                                    type="text"
                                    placeholder="Instructions"
                                    value={medicine.instructions}
                                    onChange={(e) => handleMedicineChange(index, "instructions", e.target.value)}
                                    className="w-full border border-gray-300 px-4 py-2 rounded-lg focus:outline-none focus:border-blue-500"
                                />
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={handleAddMedicine}
                            className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg transition"
                        >
                            + Add Medication
                        </button>
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="submit"
                            className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition"
                        >
                            {editingPrescription ? "Update Prescription" : "Save Prescription"}
                        </button>
                        <button
                            type="button"
                            onClick={resetForm}
                            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-6 py-2 rounded-lg transition"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            )}

            <div className="space-y-4">
                {prescriptions.length === 0 ? (
                    <div className="text-center py-8">
                        <FaPills className="text-4xl text-gray-300 mx-auto mb-4" />
                        <p className="text-gray-600 text-lg">No prescriptions yet</p>
                    </div>
                ) : (
                    prescriptions.map((prescription) => (
                        <div key={prescription._id} className="bg-white p-6 rounded-lg shadow-md">
                            <div className="flex justify-between items-start mb-4">
                                <div>
                                    <p className="text-gray-600 text-sm">Patient</p>
                                    <p className="font-semibold text-lg">
                                        {prescription.patient?.name || prescription.patient?.firstName 
                                            ? `${prescription.patient?.firstName || ''} ${prescription.patient?.lastName || ''}`.trim()
                                            : 'Unknown Patient'}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-gray-600 text-sm">Date</p>
                                    <p className="font-semibold">{new Date(prescription.createdAt || prescription.issueDate).toLocaleDateString()}</p>
                                    {prescription.status && (
                                        <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-semibold ${
                                            prescription.status === "Active" ? "bg-green-100 text-green-800" :
                                            prescription.status === "Completed" ? "bg-blue-100 text-blue-800" :
                                            prescription.status === "Dispensed" ? "bg-purple-100 text-purple-800" :
                                            "bg-gray-100 text-gray-800"
                                        }`}>
                                            {prescription.status}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {prescription.diagnosis && (
                                <div className="mb-4">
                                    <p className="font-semibold text-lg mb-2">Diagnosis:</p>
                                    <p className="text-gray-700">{prescription.diagnosis}</p>
                                </div>
                            )}

                            {prescription.medications && prescription.medications.length > 0 && (
                                <div className="mb-4">
                                    <p className="font-semibold text-lg mb-2">Medications:</p>
                                    <div className="space-y-2">
                                        {prescription.medications.map((medicine, index) => (
                                            <div key={index} className="bg-blue-50 p-3 rounded">
                                                <p className="font-semibold">{medicine.name}</p>
                                                <p className="text-sm text-gray-700">
                                                    {medicine.dosage && `${medicine.dosage} - `}
                                                    {medicine.frequency && `${medicine.frequency}`}
                                                    {medicine.duration && ` for ${medicine.duration}`}
                                                </p>
                                                {medicine.instructions && (
                                                    <p className="text-sm text-gray-600 italic">Instructions: {medicine.instructions}</p>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {prescription.notes && (
                                <div className="mb-4">
                                    <p className="font-semibold text-lg mb-2">Notes:</p>
                                    <p className="text-gray-700">{prescription.notes}</p>
                                </div>
                            )}

                            <div className="flex gap-2 justify-end">
                                <button
                                    onClick={() => handleEditPrescription(prescription)}
                                    className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                                >
                                    <MdEdit /> Update
                                </button>
                                <button
                                    onClick={() => handleDeletePrescription(prescription._id)}
                                    className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition"
                                >
                                    <MdDelete /> Delete
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default DoctorPrescriptions

