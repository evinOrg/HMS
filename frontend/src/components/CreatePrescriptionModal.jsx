import React, { useState, useEffect } from "react"
import { useSelector } from "react-redux"
import { MdClose, MdAdd, MdDelete } from "react-icons/md"
import axiosInstance from "../utils/axioInstance"
import toast from "react-hot-toast"

const CreatePrescriptionModal = ({ appointment, isOpen, onClose, onSuccess }) => {
    const { currentUser } = useSelector((state) => state.user)
    const [doctorId, setDoctorId] = useState(null)
    const [formData, setFormData] = useState({
        diagnosis: "",
        medications: [{ name: "", dosage: "", frequency: "", duration: "", instructions: "" }],
        labTests: [{ testName: "", testType: "", instructions: "" }],
        remedies: [{ name: "", dosage: "", frequency: "", duration: "", description: "", type: "Other" }],
        notes: "",
    })
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const fetchDoctorId = async () => {
            if (currentUser?.email && isOpen) {
                try {
                    const response = await axiosInstance.get(`/doctors/by-email/${currentUser.email}`)
                    if (response.data.data) {
                        setDoctorId(response.data.data._id)
                    }
                } catch (error) {
                    console.error("Error fetching doctor ID:", error)
                }
            }
        }
        fetchDoctorId()
    }, [currentUser?.email, isOpen])

    if (!isOpen || !appointment) return null

    const patient = appointment.patient

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleMedicationChange = (index, field, value) => {
        const newMedications = [...formData.medications]
        newMedications[index][field] = value
        setFormData((prev) => ({ ...prev, medications: newMedications }))
    }

    const handleLabTestChange = (index, field, value) => {
        const newLabTests = [...formData.labTests]
        newLabTests[index][field] = value
        setFormData((prev) => ({ ...prev, labTests: newLabTests }))
    }

    const handleRemedyChange = (index, field, value) => {
        const newRemedies = [...formData.remedies]
        newRemedies[index][field] = value
        setFormData((prev) => ({ ...prev, remedies: newRemedies }))
    }

    const addMedication = () => {
        setFormData((prev) => ({
            ...prev,
            medications: [...prev.medications, { name: "", dosage: "", frequency: "", duration: "", instructions: "" }],
        }))
    }

    const removeMedication = (index) => {
        setFormData((prev) => ({
            ...prev,
            medications: prev.medications.filter((_, i) => i !== index),
        }))
    }

    const addLabTest = () => {
        setFormData((prev) => ({
            ...prev,
            labTests: [...prev.labTests, { testName: "", testType: "", instructions: "" }],
        }))
    }

    const removeLabTest = (index) => {
        setFormData((prev) => ({
            ...prev,
            labTests: prev.labTests.filter((_, i) => i !== index),
        }))
    }

    const addRemedy = () => {
        setFormData((prev) => ({
            ...prev,
            remedies: [...prev.remedies, { name: "", dosage: "", frequency: "", duration: "", description: "", type: "Other" }],
        }))
    }

    const removeRemedy = (index) => {
        setFormData((prev) => ({
            ...prev,
            remedies: prev.remedies.filter((_, i) => i !== index),
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!formData.diagnosis.trim()) {
            toast.error("Please enter a diagnosis")
            return
        }
        if (formData.medications.filter((m) => m.name.trim()).length === 0) {
            toast.error("Please add at least one medication")
            return
        }

        if (!doctorId) {
            toast.error("Doctor information not found. Please try again.")
            return
        }

        try {
            setLoading(true)
            const prescriptionData = {
                appointment: appointment._id,
                patient: patient._id,
                doctor: doctorId,
                diagnosis: formData.diagnosis,
                medications: formData.medications.filter((m) => m.name.trim()),
                labTests: formData.labTests.filter((t) => t.testName.trim()),
                remedies: formData.remedies.filter((r) => r.name.trim()),
                notes: formData.notes,
                status: "Active",
            }

            const response = await axiosInstance.post("/prescriptions", prescriptionData)
            if (response.data) {
                toast.success("Prescription created successfully!")
                onClose()
                if (onSuccess) onSuccess()
            }
        } catch (error) {
            console.error("Error creating prescription:", error)
            toast.error(error.response?.data?.message || "Failed to create prescription")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
                {/* Header */}
                <div className="sticky top-0 bg-green-600 text-white p-6 flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Create Prescription</h2>
                    <button onClick={onClose} className="hover:bg-green-700 p-2 rounded">
                        <MdClose size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Patient Info */}
                    <div className="bg-green-50 p-4 rounded-lg border border-green-200">
                        <p className="font-semibold text-gray-800">Patient: {patient?.name}</p>
                        <p className="text-sm text-gray-600">ID: {patient?._id}</p>
                    </div>

                    {/* Diagnosis */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                            Diagnosis <span className="text-red-600">*</span>
                        </label>
                        <textarea
                            name="diagnosis"
                            value={formData.diagnosis}
                            onChange={handleInputChange}
                            placeholder="Enter patient diagnosis..."
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            rows="3"
                            required
                        />
                    </div>

                    {/* Medications */}
                    <div>
                        <div className="flex justify-between items-center mb-3">
                            <label className="text-sm font-semibold text-gray-700">
                                Medications <span className="text-red-600">*</span>
                            </label>
                            <button
                                type="button"
                                onClick={addMedication}
                                className="flex items-center gap-1 text-green-600 hover:text-green-700 font-semibold"
                            >
                                <MdAdd size={20} /> Add Medication
                            </button>
                        </div>
                        <div className="space-y-3">
                            {formData.medications.map((med, index) => (
                                <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-300 space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            placeholder="Medication Name"
                                            value={med.name}
                                            onChange={(e) => handleMedicationChange(index, "name", e.target.value)}
                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Dosage (e.g., 500mg)"
                                            value={med.dosage}
                                            onChange={(e) => handleMedicationChange(index, "dosage", e.target.value)}
                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            placeholder="Frequency (e.g., Twice daily)"
                                            value={med.frequency}
                                            onChange={(e) => handleMedicationChange(index, "frequency", e.target.value)}
                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Duration (e.g., 7 days)"
                                            value={med.duration}
                                            onChange={(e) => handleMedicationChange(index, "duration", e.target.value)}
                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Instructions"
                                        value={med.instructions}
                                        onChange={(e) => handleMedicationChange(index, "instructions", e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                    {formData.medications.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeMedication(index)}
                                            className="flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold"
                                        >
                                            <MdDelete size={18} /> Remove
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Lab Tests */}
                    <div>
                        <div className="flex justify-between items-center mb-3">
                            <label className="text-sm font-semibold text-gray-700">Lab Tests</label>
                            <button
                                type="button"
                                onClick={addLabTest}
                                className="flex items-center gap-1 text-green-600 hover:text-green-700 font-semibold"
                            >
                                <MdAdd size={20} /> Add Lab Test
                            </button>
                        </div>
                        <div className="space-y-3">
                            {formData.labTests.map((test, index) => (
                                <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-300 space-y-3">
                                    <input
                                        type="text"
                                        placeholder="Test Name (e.g., Complete Blood Count)"
                                        value={test.testName}
                                        onChange={(e) => handleLabTestChange(index, "testName", e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                    <select
                                        value={test.testType}
                                        onChange={(e) => handleLabTestChange(index, "testType", e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    >
                                        <option value="">Select Test Type</option>
                                        <option value="Blood Test">Blood Test</option>
                                        <option value="Urine Test">Urine Test</option>
                                        <option value="X-Ray">X-Ray</option>
                                        <option value="CT Scan">CT Scan</option>
                                        <option value="Ultrasound">Ultrasound</option>
                                        <option value="ECG">ECG</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <input
                                        type="text"
                                        placeholder="Instructions"
                                        value={test.instructions}
                                        onChange={(e) => handleLabTestChange(index, "instructions", e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                    {formData.labTests.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => removeLabTest(index)}
                                            className="flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold"
                                        >
                                            <MdDelete size={18} /> Remove
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Remedies */}
                    <div>
                        <div className="flex justify-between items-center mb-3">
                            <label className="text-sm font-semibold text-gray-700">Remedies/Nursing Instructions</label>
                            <button
                                type="button"
                                onClick={addRemedy}
                                className="flex items-center gap-1 text-green-600 hover:text-green-700 font-semibold"
                            >
                                <MdAdd size={20} /> Add Remedy
                            </button>
                        </div>
                        <div className="space-y-3">
                            {formData.remedies.map((remedy, index) => (
                                <div key={index} className="p-4 bg-gray-50 rounded-lg border border-gray-300 space-y-3">
                                    <input
                                        type="text"
                                        placeholder="Remedy Name"
                                        value={remedy.name}
                                        onChange={(e) => handleRemedyChange(index, "name", e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                    <select
                                        value={remedy.type}
                                        onChange={(e) => handleRemedyChange(index, "type", e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    >
                                        <option value="Other">Select Remedy Type</option>
                                        <option value="Injection">Injection</option>
                                        <option value="Wound Dressing">Wound Dressing</option>
                                        <option value="Oral Medication">Oral Medication</option>
                                        <option value="Topical">Topical Application</option>
                                        <option value="Other">Other</option>
                                    </select>
                                    <div className="grid grid-cols-2 gap-3">
                                        <input
                                            type="text"
                                            placeholder="Dosage"
                                            value={remedy.dosage}
                                            onChange={(e) => handleRemedyChange(index, "dosage", e.target.value)}
                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        />
                                        <input
                                            type="text"
                                            placeholder="Frequency"
                                            value={remedy.frequency}
                                            onChange={(e) => handleRemedyChange(index, "frequency", e.target.value)}
                                            className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Duration"
                                        value={remedy.duration}
                                        onChange={(e) => handleRemedyChange(index, "duration", e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                    />
                                    <textarea
                                        placeholder="Description"
                                        value={remedy.description}
                                        onChange={(e) => handleRemedyChange(index, "description", e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                        rows="2"
                                    />
                                    {formData.remedies.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => removeRemedy(index)}
                                            className="flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold"
                                        >
                                            <MdDelete size={18} /> Remove
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Notes */}
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Additional Notes</label>
                        <textarea
                            name="notes"
                            value={formData.notes}
                            onChange={handleInputChange}
                            placeholder="Any additional notes for the patient..."
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                            rows="2"
                        />
                    </div>

                    {/* Submit */}
                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading || !doctorId}
                            className="flex-1 px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition disabled:bg-gray-400"
                        >
                            {loading ? "Creating..." : "Create Prescription"}
                        </button>
                    </div>
                    {!doctorId && (
                        <p className="text-sm text-red-600 text-center">
                            Loading doctor information...
                        </p>
                    )}
                </form>
            </div>
        </div>
    )
}

export default CreatePrescriptionModal
