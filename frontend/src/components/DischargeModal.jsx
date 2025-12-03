import React, { useState } from "react"
import axiosInstance from "../utils/axioInstance"
import toast from "react-hot-toast"
import Modal from "./Modal"

const DischargeModal = ({ isOpen, onClose, bedAssignment, onSuccess }) => {
    const [formData, setFormData] = useState({
        diagnosis: "",
        treatmentGiven: "",
        conditionOnDischarge: "Stable",
        medicationsPrescribed: "",
        followUpInstructions: "",
        notes: "",
    })
    const [loading, setLoading] = useState(false)

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!formData.diagnosis) {
            toast.error("Please enter diagnosis")
            return
        }

        try {
            setLoading(true)
            const medicationsArray = formData.medicationsPrescribed
                ? formData.medicationsPrescribed.split("\n").map((med) => {
                      const parts = med.split("-")
                      return {
                          name: parts[0]?.trim() || med.trim(),
                          dosage: parts[1]?.trim() || "",
                          frequency: parts[2]?.trim() || "",
                          duration: parts[3]?.trim() || "",
                      }
                  })
                : []

            await axiosInstance.post("/discharge-summaries", {
                bedAssignmentId: bedAssignment._id,
                ...formData,
                medicationsPrescribed: medicationsArray,
            })

            toast.success("Patient discharged successfully")
            onSuccess()
            onClose()
            resetForm()
        } catch (error) {
            console.error("Error discharging patient:", error)
            toast.error(error.response?.data?.message || "Failed to discharge patient")
        } finally {
            setLoading(false)
        }
    }

    const resetForm = () => {
        setFormData({
            diagnosis: "",
            treatmentGiven: "",
            conditionOnDischarge: "Stable",
            medicationsPrescribed: "",
            followUpInstructions: "",
            notes: "",
        })
    }

    const handleClose = () => {
        resetForm()
        onClose()
    }

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Discharge Patient">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Patient Name
                    </label>
                    <input
                        type="text"
                        value={bedAssignment?.patient?.name || ""}
                        disabled
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Diagnosis *
                    </label>
                    <input
                        type="text"
                        name="diagnosis"
                        value={formData.diagnosis}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="Enter diagnosis"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Treatment Given
                    </label>
                    <textarea
                        name="treatmentGiven"
                        value={formData.treatmentGiven}
                        onChange={handleInputChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="Describe treatment given..."
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Condition on Discharge *
                    </label>
                    <select
                        name="conditionOnDischarge"
                        value={formData.conditionOnDischarge}
                        onChange={handleInputChange}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        required
                    >
                        <option value="Stable">Stable</option>
                        <option value="Improved">Improved</option>
                        <option value="Recovered">Recovered</option>
                        <option value="Critical">Critical</option>
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Medications Prescribed (One per line, format: Name - Dosage - Frequency - Duration)
                    </label>
                    <textarea
                        name="medicationsPrescribed"
                        value={formData.medicationsPrescribed}
                        onChange={handleInputChange}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="Paracetamol - 500mg - Twice daily - 5 days"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Follow-up Instructions
                    </label>
                    <textarea
                        name="followUpInstructions"
                        value={formData.followUpInstructions}
                        onChange={handleInputChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="Enter follow-up instructions..."
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notes
                    </label>
                    <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleInputChange}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="Additional notes..."
                    />
                </div>

                <div className="flex gap-3 pt-4">
                    <button
                        type="submit"
                        disabled={loading || !formData.diagnosis}
                        className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-2 rounded-lg font-semibold transition"
                    >
                        {loading ? "Discharging..." : "Discharge Patient"}
                    </button>
                    <button
                        type="button"
                        onClick={handleClose}
                        className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg font-semibold transition"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </Modal>
    )
}

export default DischargeModal

