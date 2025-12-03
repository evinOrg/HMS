import React, { useEffect, useState } from "react"
import axiosInstance from "../utils/axioInstance"
import toast from "react-hot-toast"
import Modal from "./Modal"

const AssignBedModal = ({ isOpen, onClose, appointment, onSuccess }) => {
    const [wards, setWards] = useState([])
    const [selectedWard, setSelectedWard] = useState("")
    const [availableBeds, setAvailableBeds] = useState([])
    const [selectedBed, setSelectedBed] = useState("")
    const [notes, setNotes] = useState("")
    const [disease, setDisease] = useState("")
    const [condition, setCondition] = useState("")
    const [loading, setLoading] = useState(false)
    const [loadingBeds, setLoadingBeds] = useState(false)

    useEffect(() => {
        if (isOpen) {
            fetchWards()
        }
    }, [isOpen])

    useEffect(() => {
        if (selectedWard && isOpen) {
            fetchAvailableBeds()
        } else {
            setAvailableBeds([])
            setSelectedBed("")
        }
    }, [selectedWard, isOpen])

    const fetchWards = async () => {
        try {
            const response = await axiosInstance.get("/wards")
            setWards(response.data.data || [])
        } catch (error) {
            console.error("Error fetching wards:", error)
            toast.error("Failed to fetch wards")
        }
    }

    const fetchAvailableBeds = async () => {
        try {
            setLoadingBeds(true)
            const response = await axiosInstance.get(`/bed-assignments/ward/${selectedWard}/available`)
            setAvailableBeds(response.data.data.availableBeds || [])
            setLoadingBeds(false)
        } catch (error) {
            console.error("Error fetching available beds:", error)
            toast.error("Failed to fetch available beds")
            setLoadingBeds(false)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!selectedWard || !selectedBed) {
            toast.error("Please select both ward and bed")
            return
        }

        if (!appointment?.patient?._id) {
            toast.error("Patient information is missing")
            return
        }

        try {
            setLoading(true)
            await axiosInstance.post("/bed-assignments", {
                patient: appointment.patient._id,
                ward: selectedWard,
                bedNumber: selectedBed,
                appointment: appointment._id,
                notes,
                disease,
                condition,
            })
            toast.success("Bed assigned successfully")
            onSuccess()
            onClose()
            resetForm()
        } catch (error) {
            console.error("Error assigning bed:", error)
            toast.error(error.response?.data?.message || "Failed to assign bed")
        } finally {
            setLoading(false)
        }
    }

    const resetForm = () => {
        setSelectedWard("")
        setSelectedBed("")
        setNotes("")
        setDisease("")
        setCondition("")
        setAvailableBeds([])
    }

    const handleClose = () => {
        resetForm()
        onClose()
    }

    return (
        <Modal isOpen={isOpen} onClose={handleClose} title="Assign Bed to Patient">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Patient Name
                    </label>
                    <input
                        type="text"
                        value={appointment?.patient?.name || ""}
                        disabled
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Ward *
                    </label>
                    <select
                        value={selectedWard}
                        onChange={(e) => setSelectedWard(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        required
                    >
                        <option value="">Select a ward</option>
                        {wards.map((ward) => (
                            <option key={ward._id} value={ward._id}>
                                {ward.name} ({ward.type}) - {ward.availableBeds} beds available
                            </option>
                        ))}
                    </select>
                </div>

                {selectedWard && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Bed *
                        </label>
                        {loadingBeds ? (
                            <div className="text-center py-4">Loading available beds...</div>
                        ) : availableBeds.length === 0 ? (
                            <div className="text-center py-4 text-red-600">
                                No available beds in this ward
                            </div>
                        ) : (
                            <select
                                value={selectedBed}
                                onChange={(e) => setSelectedBed(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                                required
                            >
                                <option value="">Select a bed</option>
                                {availableBeds.map((bed) => (
                                    <option key={bed} value={bed}>
                                        {bed}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>
                )}

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Disease/Condition *
                    </label>
                    <input
                        type="text"
                        value={disease}
                        onChange={(e) => setDisease(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="Enter disease or condition"
                        required
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Condition Details (Optional)
                    </label>
                    <textarea
                        value={condition}
                        onChange={(e) => setCondition(e.target.value)}
                        rows={2}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="Add condition details..."
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Notes (Optional)
                    </label>
                    <textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="Add any additional notes..."
                    />
                </div>

                <div className="flex gap-3 pt-4">
                    <button
                        type="submit"
                        disabled={loading || !selectedWard || !selectedBed}
                        className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2 rounded-lg font-semibold transition"
                    >
                        {loading ? "Assigning..." : "Assign Bed"}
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

export default AssignBedModal



