import React, { useState, useEffect } from "react"
import { MdClose, MdMedicationLiquid, MdScience, MdArrowBack, MdCheckCircle } from "react-icons/md"
import { FaStethoscope } from "react-icons/fa6"
import axiosInstance from "../utils/axioInstance"
import toast from "react-hot-toast"
import BedAssignmentList from "./BedAssignmentList"

const AppointmentDetailModal = ({ appointment, isOpen, onClose, onCreatePrescription, onCreateLabReport, onAppointmentUpdated }) => {
    const [prescriptions, setPrescriptions] = useState([])
    const [labReports, setLabReports] = useState([])
    const [loadingPrescriptions, setLoadingPrescriptions] = useState(false)
    const [loadingLabReports, setLoadingLabReports] = useState(false)
    const [markingComplete, setMarkingComplete] = useState(false)
    const [currentAppointment, setCurrentAppointment] = useState(appointment)

    useEffect(() => {
        if (isOpen && appointment) {
            setCurrentAppointment(appointment)
            fetchPrescriptions()
            fetchLabReports()
        }
    }, [isOpen, appointment])

    const fetchPrescriptions = async () => {
        try {
            setLoadingPrescriptions(true)
            const response = await axiosInstance.get(`/prescriptions/patient/${appointment.patient._id}`)
            setPrescriptions(response.data.data || [])
        } catch (error) {
            console.error("Error fetching prescriptions:", error)
        } finally {
            setLoadingPrescriptions(false)
        }
    }

    const fetchLabReports = async () => {
        if (!appointment?.patient?._id) {
            setLoadingLabReports(false)
            return
        }
        
        try {
            setLoadingLabReports(true)
            const response = await axiosInstance.get(`/test-reports/patient/${appointment.patient._id}`)
            setLabReports(response.data.data || [])
        } catch (error) {
            console.error("Error fetching lab reports:", error)
            // Don't show error toast here as it's not critical
            setLabReports([])
        } finally {
            setLoadingLabReports(false)
        }
    }

    const handleMarkComplete = async () => {
        try {
            setMarkingComplete(true)
            await axiosInstance.put(`/appointments/${currentAppointment._id}`, { status: "Completed" })
            setCurrentAppointment({ ...currentAppointment, status: "Completed" })
            toast.success("Appointment marked as completed!")
            if (onAppointmentUpdated) {
                onAppointmentUpdated()
            }
        } catch (error) {
            console.error("Error marking appointment complete:", error)
            toast.error(error.response?.data?.message || "Failed to mark appointment as completed")
        } finally {
            setMarkingComplete(false)
        }
    }

    if (!isOpen || !currentAppointment) return null

    const patient = currentAppointment.patient

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
                {/* Header with Back Button */}
                <div className="sticky top-0 bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 flex justify-between items-center shadow-lg">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={onClose}
                            className="hover:bg-blue-500 p-2 rounded-lg transition"
                            title="Back to Appointments"
                        >
                            <MdArrowBack size={24} />
                        </button>
                        <h2 className="text-2xl font-bold">Appointment Details</h2>
                    </div>
                    <button onClick={onClose} className="hover:bg-blue-500 p-2 rounded-lg transition">
                        <MdClose size={24} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    {/* Patient Information */}
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-lg border border-blue-200">
                        <h3 className="text-xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                            <FaStethoscope /> Patient Information
                        </h3>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <p className="text-sm text-gray-600">Patient Name</p>
                                <p className="font-semibold text-gray-800">{patient?.name || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Patient ID</p>
                                <p className="font-mono text-gray-800 text-sm">{patient?._id || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Email</p>
                                <p className="text-gray-800">{patient?.email || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Phone</p>
                                <p className="text-gray-800">{patient?.phone || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Age</p>
                                <p className="text-gray-800">{patient?.age || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Gender</p>
                                <p className="text-gray-800">{patient?.gender || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Blood Type</p>
                                <p className="text-gray-800">{patient?.bloodGroup || patient?.bloodType || "N/A"}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Status</p>
                                <p className={`font-semibold inline-block px-3 py-1 rounded-full text-sm ${currentAppointment.status === "completed"
                                    ? "bg-green-100 text-green-800"
                                    : currentAppointment.status === "cancelled"
                                        ? "bg-red-100 text-red-800"
                                        : "bg-yellow-100 text-yellow-800"
                                    }`}>
                                    {currentAppointment.status?.toUpperCase()}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Appointment Information */}
                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Appointment Information</h3>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            <div>
                                <p className="text-sm text-gray-600">Date</p>
                                <p className="font-semibold">
                                    {new Date(currentAppointment.appointmentDate).toLocaleDateString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Time Slot</p>
                                <p className="font-semibold">{currentAppointment.timeSlot}</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-600">Department</p>
                                <p className="font-semibold">{currentAppointment.department?.name || "N/A"}</p>
                            </div>
                        </div>
                        {currentAppointment.reason && (
                            <div className="mt-4 p-3 bg-blue-50 rounded">
                                <p className="text-sm text-gray-600 font-semibold">Reason for Visit:</p>
                                <p className="text-gray-800">{currentAppointment.reason}</p>
                            </div>
                        )}
                        {currentAppointment.notes && (
                            <div className="mt-4 p-3 bg-blue-50 rounded">
                                <p className="text-sm text-gray-600 font-semibold">Notes:</p>
                                <p className="text-gray-800">{currentAppointment.notes}</p>
                            </div>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3">
                        <div className="flex gap-3">
                            <button
                                onClick={() => {
                                    onCreatePrescription(currentAppointment)
                                    onClose()
                                }}
                                className="flex-1 flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                            >
                                <MdMedicationLiquid size={20} />
                                Create Prescription
                            </button>
                            <button
                                onClick={() => {
                                    onCreateLabReport(currentAppointment)
                                    onClose()
                                }}
                                className="flex-1 flex items-center justify-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                            >
                                <MdScience size={20} />
                                Request Lab Test
                            </button>
                        </div>

                        {currentAppointment.status === "Scheduled" && (
                            <button
                                onClick={handleMarkComplete}
                                disabled={markingComplete}
                                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition disabled:bg-gray-400"
                            >
                                <MdCheckCircle size={20} />
                                {markingComplete ? "Marking Complete..." : "Mark Appointment Complete"}
                            </button>
                        )}
                    </div>

                    {/* Prescriptions Section */}
                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <MdMedicationLiquid className="text-green-600" />
                            Prescriptions
                        </h3>
                        {loadingPrescriptions ? (
                            <p className="text-gray-600">Loading prescriptions...</p>
                        ) : prescriptions.length === 0 ? (
                            <p className="text-gray-500 italic">No prescriptions created yet</p>
                        ) : (
                            <div className="space-y-3">
                                {prescriptions.map((prescription) => (
                                    <div key={prescription._id} className="p-4 bg-green-50 rounded-lg border border-green-200">
                                        <div className="flex justify-between items-start mb-2">
                                            <p className="font-semibold text-gray-800">
                                                Prescription ID: {prescription._id.slice(-8)}
                                            </p>
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${prescription.status === "Active"
                                                ? "bg-green-100 text-green-800"
                                                : prescription.status === "Completed"
                                                    ? "bg-blue-100 text-blue-800"
                                                    : "bg-red-100 text-red-800"
                                                }`}>
                                                {prescription.status}
                                            </span>
                                        </div>
                                        {prescription.diagnosis && (
                                            <p className="text-sm text-gray-700 mb-2">
                                                <strong>Diagnosis:</strong> {prescription.diagnosis}
                                            </p>
                                        )}
                                        {prescription.medications && prescription.medications.length > 0 && (
                                            <div className="text-sm text-gray-700">
                                                <strong>Medications:</strong>
                                                <ul className="list-disc list-inside ml-2">
                                                    {prescription.medications.map((med, idx) => (
                                                        <li key={idx}>
                                                            {med.name} - {med.dosage} ({med.frequency})
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Bed Assignments Section */}
                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            🛏️ Bed Assignments
                        </h3>
                        <BedAssignmentList 
                            patientId={patient?._id} 
                            onDischarge={() => {
                                if (onAppointmentUpdated) onAppointmentUpdated()
                            }}
                        />
                    </div>

                    {/* Lab Reports Section */}
                    <div className="bg-white p-6 rounded-lg border border-gray-200">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                            <MdScience className="text-purple-600" />
                            Lab Reports
                        </h3>
                        {loadingLabReports ? (
                            <p className="text-gray-600">Loading lab reports...</p>
                        ) : labReports.length === 0 ? (
                            <p className="text-gray-500 italic">No lab reports requested yet</p>
                        ) : (
                            <div className="space-y-3">
                                {labReports.map((report) => (
                                    <div key={report._id} className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                                        <div className="flex justify-between items-start mb-2">
                                            <p className="font-semibold text-gray-800">{report.testName}</p>
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                                report.status === "Completed"
                                                    ? "bg-green-100 text-green-800"
                                                    : report.status === "Sent to Lab Technician"
                                                    ? "bg-blue-100 text-blue-800"
                                                    : report.status === "In Progress"
                                                    ? "bg-yellow-100 text-yellow-800"
                                                    : report.status === "Sent to Patient"
                                                    ? "bg-purple-100 text-purple-800"
                                                    : "bg-gray-100 text-gray-800"
                                                }`}>
                                                {report.status || "Pending"}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-700 mb-1">
                                            <strong>Type:</strong> {report.testType}
                                        </p>
                                        {report.instructions && (
                                            <p className="text-sm text-gray-700 mb-1">
                                                <strong>Instructions:</strong> {report.instructions}
                                            </p>
                                        )}
                                        {report.results && (
                                            <p className="text-sm text-gray-700 mb-1">
                                                <strong>Results:</strong> {report.results}
                                            </p>
                                        )}
                                        {report.remarks && (
                                            <p className="text-sm text-gray-700">
                                                <strong>Remarks:</strong> {report.remarks}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AppointmentDetailModal
