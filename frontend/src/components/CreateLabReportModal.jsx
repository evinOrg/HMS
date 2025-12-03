import React, { useState } from "react"
import { MdClose, MdAdd, MdDelete } from "react-icons/md"
import axiosInstance from "../utils/axioInstance"
import toast from "react-hot-toast"

// Lab Test Pricing
const LAB_TEST_PRICING = {
    "Blood Test": 200,
    "Urine Test": 250,
    "X-Ray": 300,
    "CT Scan": 1000,
    "Ultrasound": 1500,
    "ECG": 150,
    "Other": 100,
}

const CreateLabReportModal = ({ appointment, isOpen, onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        testName: "",
        testType: "",
        instructions: "",
    })
    const [tests, setTests] = useState([])
    const [loading, setLoading] = useState(false)

    if (!isOpen || !appointment) return null

    const patient = appointment.patient

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const getTestPrice = (testType) => {
        return LAB_TEST_PRICING[testType] || LAB_TEST_PRICING["Other"]
    }

    const addTest = () => {
        if (!formData.testName.trim()) {
            toast.error("Please enter test name")
            return
        }
        if (!formData.testType) {
            toast.error("Please select test type")
            return
        }

        const testPrice = getTestPrice(formData.testType)
        setTests((prev) => [...prev, { ...formData, price: testPrice }])
        setFormData({ testName: "", testType: "", instructions: "" })
        toast.success("Test added")
    }

    const removeTest = (index) => {
        setTests((prev) => prev.filter((_, i) => i !== index))
    }

    const getTotalAmount = () => {
        return tests.reduce((sum, test) => sum + (test.price || 0), 0)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        if (tests.length === 0) {
            toast.error("Please add at least one test")
            return
        }

        try {
            setLoading(true)

            // Create a lab report for each test
            for (const test of tests) {
                const labReportData = {
                    appointment: appointment._id,
                    patient: patient._id,
                    testName: test.testName,
                    testType: test.testType,
                    instructions: test.instructions || "",
                    cost: test.price,
                    status: "Sent to Lab Technician",
                }

                await axiosInstance.post("/test-reports", labReportData)
            }

            toast.success(`${tests.length} lab test(s) requested successfully!`)
            onClose()
            if (onSuccess) onSuccess()
        } catch (error) {
            console.error("Error creating lab reports:", error)
            toast.error(error.response?.data?.message || "Failed to request lab tests")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
                {/* Header */}
                <div className="sticky top-0 bg-purple-600 text-white p-6 flex justify-between items-center">
                    <h2 className="text-2xl font-bold">Request Lab Tests</h2>
                    <button onClick={onClose} className="hover:bg-purple-700 p-2 rounded">
                        <MdClose size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Patient Info */}
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                        <p className="font-semibold text-gray-800">Patient: {patient?.name}</p>
                        <p className="text-sm text-gray-600">ID: {patient?._id}</p>
                    </div>

                    {/* Test Input Form */}
                    <div className="border border-purple-200 p-6 rounded-lg bg-purple-50">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Add Lab Tests</h3>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Test Name <span className="text-red-600">*</span>
                                </label>
                                <input
                                    type="text"
                                    name="testName"
                                    value={formData.testName}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Complete Blood Count, Blood Sugar, Thyroid Profile..."
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    Test Type <span className="text-red-600">*</span>
                                </label>
                                <select
                                    name="testType"
                                    value={formData.testType}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                >
                                    <option value="">Select Test Type</option>
                                    <option value="Blood Test">Blood Test - ₹200</option>
                                    <option value="Urine Test">Urine Test - ₹250</option>
                                    <option value="X-Ray">X-Ray - ₹300</option>
                                    <option value="CT Scan">CT Scan - ₹1000</option>
                                    <option value="Ultrasound">Ultrasound - ₹1500</option>
                                    <option value="ECG">ECG - ₹150</option>
                                    <option value="Other">Other - ₹100</option>
                                </select>
                            </div>

                            {formData.testType && (
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <p className="text-sm font-semibold text-blue-800">
                                        Price: <span className="text-lg text-blue-700">₹{getTestPrice(formData.testType)}</span>
                                    </p>
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Instructions</label>
                                <textarea
                                    name="instructions"
                                    value={formData.instructions}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Fasting required, Bring previous test results..."
                                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    rows="3"
                                />
                            </div>

                            <button
                                type="button"
                                onClick={addTest}
                                className="w-full flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                            >
                                <MdAdd size={20} /> Add This Test
                            </button>
                        </div>
                    </div>

                    {/* Added Tests List */}
                    {tests.length > 0 && (
                        <div className="space-y-3">
                            <h3 className="text-lg font-bold text-gray-800">Tests to be Requested ({tests.length})</h3>
                            {tests.map((test, index) => (
                                <div key={index} className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                                    <div className="flex justify-between items-start mb-2">
                                        <div className="flex-1">
                                            <p className="font-semibold text-gray-800">{test.testName}</p>
                                            <p className="text-sm text-gray-600">{test.testType}</p>
                                        </div>
                                        <div className="text-right mr-4">
                                            <p className="font-bold text-purple-600 text-lg">₹{test.price}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeTest(index)}
                                            className="flex items-center gap-1 text-red-600 hover:text-red-700 font-semibold"
                                        >
                                            <MdDelete size={18} />
                                        </button>
                                    </div>
                                    {test.instructions && (
                                        <p className="text-sm text-gray-700 mt-2">
                                            <strong>Instructions:</strong> {test.instructions}
                                        </p>
                                    )}
                                </div>
                            ))}

                            {/* Total Amount */}
                            <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                                <div className="flex justify-between items-center">
                                    <span className="text-lg font-bold text-gray-800">Total Amount:</span>
                                    <span className="text-2xl font-bold text-green-600">₹{getTotalAmount()}</span>
                                </div>
                            </div>
                        </div>
                    )}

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
                            disabled={loading || tests.length === 0}
                            className="flex-1 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition disabled:bg-gray-400"
                        >
                            {loading ? "Requesting..." : `Request ${tests.length} Test(s) - ₹${getTotalAmount()}`}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default CreateLabReportModal
