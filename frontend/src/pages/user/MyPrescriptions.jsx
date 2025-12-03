import React, { useEffect, useState } from "react"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { FaPills, FaCreditCard, FaDownload } from "react-icons/fa6"

const MyPrescriptions = () => {
    const navigate = useNavigate()
    const { currentUser } = useSelector((state) => state.user)
    const [prescriptions, setPrescriptions] = useState([])
    const [loading, setLoading] = useState(true)
    const [bills, setBills] = useState({}) // Store bills by prescription ID

    useEffect(() => {
        fetchPrescriptions()
    }, [])

    const fetchPrescriptions = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get(`/prescriptions/patient/${currentUser._id}`)
            const presc = response.data.data || []
            setPrescriptions(presc)

            // Fetch bills for each prescription
            const billsMap = {}
            for (const prescription of presc) {
                try {
                    const billResponse = await axiosInstance.get(`/bills/prescription/${prescription._id}`)
                    if (billResponse.data.data) {
                        billsMap[prescription._id] = billResponse.data.data
                    }
                } catch (error) {
                    // Bill might not exist yet, that's okay
                    console.log(`No bill found for prescription ${prescription._id}`)
                }
            }
            setBills(billsMap)
            setLoading(false)
        } catch (error) {
            console.error("Error fetching prescriptions:", error)
            toast.error("Failed to fetch prescriptions")
            setLoading(false)
        }
    }

    const handlePayBill = (prescription) => {
        navigate("/patient/dashboard", { state: { activeTab: "bills" } })
        toast.info("Please complete payment to collect medicines")
    }

    const downloadPrescriptionPDF = (prescription) => {
        try {
            // Create HTML content for PDF
            const htmlContent = `
                <!DOCTYPE html>
                <html>
                <head>
                    <title>Prescription</title>
                    <style>
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; background: white; }
                        .container { max-width: 800px; margin: 0 auto; padding: 30px; }
                        .header { text-align: center; border-bottom: 3px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
                        .header h1 { color: #2563eb; font-size: 32px; margin-bottom: 5px; font-weight: bold; }
                        .header p { color: #666; font-size: 14px; }
                        .section { margin-bottom: 25px; page-break-inside: avoid; }
                        .section-title { background-color: #2563eb; color: white; padding: 12px 15px; font-size: 16px; font-weight: bold; margin-bottom: 12px; border-radius: 4px; }
                        .section-content { margin-left: 10px; }
                        .info-row { margin-bottom: 10px; padding: 5px 0; }
                        .label { font-weight: bold; display: inline-block; width: 140px; color: #2563eb; }
                        .medicine-item { background-color: #f3f4f6; padding: 12px 15px; margin-bottom: 10px; border-left: 4px solid #2563eb; border-radius: 4px; }
                        .medicine-name { font-weight: bold; margin-bottom: 8px; font-size: 15px; }
                        .medicine-detail { margin-left: 10px; font-size: 13px; color: #555; }
                        .medicine-detail div { margin-bottom: 3px; }
                        .unavailable { border-left-color: #dc2626; background-color: #fee2e2; }
                        .unavailable .medicine-name { color: #991b1b; }
                        .available { border-left-color: #16a34a; background-color: #f0fdf4; }
                        .available .medicine-name { color: #166534; }
                        .footer { text-align: center; margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; }
                        .warning { background-color: #fef08a; border: 2px solid #fbbf24; padding: 12px; border-radius: 4px; margin-bottom: 15px; color: #92400e; font-weight: 500; }
                        .warning-title { background-color: #dc2626; color: white; padding: 12px 15px; font-size: 16px; font-weight: bold; margin-bottom: 12px; border-radius: 4px; }
                        @media print {
                            body { margin: 0; padding: 0; }
                            .container { padding: 20px; }
                        }
                    </style>
                </head>
                <body>
                    <div class="container">
                        <div class="header">
                            <h1>PRESCRIPTION</h1>
                            <p>Digital Copy - Keep this for your records</p>
                        </div>

                        <div class="section">
                            <div class="section-title">Patient Information</div>
                            <div class="section-content">
                                <div class="info-row"><span class="label">Name:</span> ${currentUser?.name || 'N/A'}</div>
                                <div class="info-row"><span class="label">Email:</span> ${currentUser?.email || 'N/A'}</div>
                                <div class="info-row"><span class="label">Phone:</span> ${currentUser?.phone || 'N/A'}</div>
                                <div class="info-row"><span class="label">Issue Date:</span> ${new Date(prescription.issueDate || prescription.createdAt).toLocaleDateString()}</div>
                                <div class="info-row"><span class="label">Status:</span> <strong>${prescription.status}</strong></div>
                            </div>
                        </div>

                        <div class="section">
                            <div class="section-title">Doctor Information</div>
                            <div class="section-content">
                                <div class="info-row"><span class="label">Doctor:</span> Dr. ${prescription.doctor?.firstName || ''} ${prescription.doctor?.lastName || ''}</div>
                                <div class="info-row"><span class="label">Specialization:</span> ${prescription.doctor?.specialization || 'N/A'}</div>
                            </div>
                        </div>

                        <div class="section">
                            <div class="section-title">Diagnosis</div>
                            <div class="section-content">
                                <div class="info-row" style="font-size: 15px; line-height: 1.8;">${prescription.diagnosis || 'N/A'}</div>
                            </div>
                        </div>

                        ${prescription.medications && prescription.medications.length > 0 ? `
                        <div class="section">
                            <div class="section-title">Medicines Prescribed</div>
                            <div class="section-content">
                                ${prescription.medications.map((med, idx) => `
                                <div class="medicine-item">
                                    <div class="medicine-name">${idx + 1}. ${med.name}</div>
                                    <div class="medicine-detail">
                                        ${med.dosage ? `<div><strong>Dosage:</strong> ${med.dosage}</div>` : ''}
                                        ${med.frequency ? `<div><strong>Frequency:</strong> ${med.frequency}</div>` : ''}
                                        ${med.duration ? `<div><strong>Duration:</strong> ${med.duration}</div>` : ''}
                                        ${med.instructions ? `<div><strong>Instructions:</strong> ${med.instructions}</div>` : ''}
                                    </div>
                                </div>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}

                        ${prescription.unavailableMedicines && prescription.unavailableMedicines.length > 0 ? `
                        <div class="section">
                            <div class="warning-title">⚠️ Medicines Not Available in Pharmacy</div>
                            <div class="section-content">
                                <div class="warning">The following medicines are currently not available. Please contact the pharmacy or your doctor for alternatives.</div>
                                ${prescription.unavailableMedicines.map((med, idx) => `
                                <div class="medicine-item unavailable">
                                    <div class="medicine-name">${idx + 1}. ${med.name}</div>
                                    <div class="medicine-detail">
                                        ${med.dosage ? `<div><strong>Dosage:</strong> ${med.dosage}</div>` : ''}
                                        ${med.reason ? `<div><strong>Reason:</strong> ${med.reason}</div>` : ''}
                                    </div>
                                </div>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}

                        ${prescription.availableMedicines && prescription.availableMedicines.length > 0 ? `
                        <div class="section">
                            <div class="section-title" style="background-color: #16a34a;">Available Medicines in Pharmacy</div>
                            <div class="section-content">
                                ${prescription.availableMedicines.map((med, idx) => `
                                <div class="medicine-item available">
                                    <div class="medicine-name">${idx + 1}. ${med.name}</div>
                                    <div class="medicine-detail">
                                        ${med.dosage ? `<div><strong>Dosage:</strong> ${med.dosage}</div>` : ''}
                                        ${med.price ? `<div><strong>Price:</strong> ₹${med.price}</div>` : ''}
                                    </div>
                                </div>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}

                        ${prescription.remedies && prescription.remedies.length > 0 ? `
                        <div class="section">
                            <div class="section-title">Remedies/Procedures</div>
                            <div class="section-content">
                                ${prescription.remedies.map((remedy, idx) => `
                                <div class="medicine-item">
                                    <div class="medicine-name">${idx + 1}. ${remedy.name}</div>
                                    <div class="medicine-detail">
                                        ${remedy.dosage ? `<div><strong>Dosage:</strong> ${remedy.dosage}</div>` : ''}
                                        ${remedy.frequency ? `<div><strong>Frequency:</strong> ${remedy.frequency}</div>` : ''}
                                        ${remedy.duration ? `<div><strong>Duration:</strong> ${remedy.duration}</div>` : ''}
                                        ${remedy.description ? `<div><strong>Description:</strong> ${remedy.description}</div>` : ''}
                                    </div>
                                </div>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}

                        ${prescription.labTests && prescription.labTests.length > 0 ? `
                        <div class="section">
                            <div class="section-title">Lab Tests Required</div>
                            <div class="section-content">
                                ${prescription.labTests.map((test, idx) => `
                                <div class="medicine-item">
                                    <div class="medicine-name">${idx + 1}. ${test.testName}</div>
                                    <div class="medicine-detail">
                                        ${test.testType ? `<div><strong>Type:</strong> ${test.testType}</div>` : ''}
                                        ${test.instructions ? `<div><strong>Instructions:</strong> ${test.instructions}</div>` : ''}
                                    </div>
                                </div>
                                `).join('')}
                            </div>
                        </div>
                        ` : ''}

                        ${prescription.notes ? `
                        <div class="section">
                            <div class="section-title">Additional Notes</div>
                            <div class="section-content">
                                <div class="info-row" style="font-size: 14px; line-height: 1.8;">${prescription.notes}</div>
                            </div>
                        </div>
                        ` : ''}

                        <div class="footer">
                            <p><strong>Generated on:</strong> ${new Date().toLocaleString()}</p>
                            <p>This is a digital copy of your prescription. Please consult your doctor for any clarification.</p>
                            <p>For issues with medicines, contact your pharmacy or doctor.</p>
                        </div>
                    </div>
                </body>
                </html>
            `

            // Create a new window and open the HTML content
            const printWindow = window.open('', '', 'height=800,width=900')
            printWindow.document.write(htmlContent)
            printWindow.document.close()

            // Trigger print dialog which allows saving as PDF
            setTimeout(() => {
                printWindow.print()
                // Optional: Close the print window after a delay
                setTimeout(() => {
                    printWindow.close()
                }, 500)
            }, 250)

            toast.success("Print dialog opened. Select 'Save as PDF' to download.")
        } catch (error) {
            console.error("Error downloading prescription:", error)
            toast.error("Failed to download prescription")
        }
    }

    if (loading) {
        return <div className="text-center py-8">Loading prescriptions...</div>
    }

    if (prescriptions.length === 0) {
        return (
            <div className="text-center py-8">
                <FaPills className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No prescriptions available</p>
                <p className="text-gray-500 text-sm mt-2">Your prescriptions will appear here after doctor visits</p>
            </div>
        )
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Prescriptions</h2>

            <div className="space-y-4">
                {prescriptions.map((prescription) => (
                    <div key={prescription._id} className="border border-gray-300 rounded-lg p-4 hover:shadow-lg transition">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div>
                                <h3 className="font-semibold text-gray-800">
                                    {prescription.medicineName || "Prescription"}
                                </h3>
                                <p className="text-gray-600 text-sm">
                                    Prescribed by: {prescription.doctor ? `Dr. ${prescription.doctor.firstName || ""} ${prescription.doctor.lastName || ""}`.trim() : "N/A"}
                                </p>
                            </div>
                            <div className="text-center">
                                <p className="text-gray-600 text-sm">Date</p>
                                <p className="font-semibold">{new Date(prescription.issueDate || prescription.prescriptionDate || prescription.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                                <button
                                    onClick={() => downloadPrescriptionPDF(prescription)}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition text-sm"
                                    title="Download prescription as PDF"
                                >
                                    <FaDownload /> Download PDF
                                </button>
                            </div>
                        </div>

                        {(() => {
                            const bill = bills[prescription._id]
                            const isPaid = bill?.paymentStatus === "Completed"
                            const hasUnavailable = prescription.unavailableMedicines && prescription.unavailableMedicines.length > 0

                            // Show unavailable medicines if any (ALWAYS SHOW - at the top)
                            if (hasUnavailable) {
                                return (
                                    <div className="space-y-4">
                                        <div className="bg-red-50 border-2 border-red-400 p-4 rounded-lg">
                                            <p className="text-red-800 font-semibold mb-3 flex items-center gap-2">
                                                ⚠️ MEDICINES NOT AVAILABLE IN PHARMACY
                                            </p>
                                            <div className="space-y-2 mb-3">
                                                {prescription.unavailableMedicines.map((med, idx) => (
                                                    <div key={idx} className="bg-white p-3 rounded border-l-4 border-red-500">
                                                        <p className="font-semibold text-gray-800">{med.name}</p>
                                                        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600 mt-1">
                                                            {med.dosage && <p><strong>Dosage:</strong> {med.dosage}</p>}
                                                            {med.reason && <p><strong>Reason:</strong> {med.reason}</p>}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                            <p className="text-red-700 text-sm font-semibold mb-3">
                                                ✓ {prescription.availableMedicines?.length || 0} medicine(s) available from this prescription
                                            </p>
                                            <p className="text-red-700 text-sm">
                                                Please contact the pharmacy or your doctor for alternatives.
                                            </p>
                                        </div>

                                        {/* Show available medicines when there are unavailable ones */}
                                        {prescription.availableMedicines && prescription.availableMedicines.length > 0 && (
                                            <div className="bg-green-50 border border-green-400 p-4 rounded-lg">
                                                <h4 className="font-semibold text-green-800 mb-3">✓ Available Medicines From This Prescription</h4>
                                                <div className="space-y-2">
                                                    {prescription.availableMedicines.map((med, index) => (
                                                        <div key={index} className="flex justify-between items-center bg-white p-2 rounded border border-green-200">
                                                            <div>
                                                                <span className="text-gray-800 font-medium">{med.name}</span>
                                                                {med.dosage && <span className="text-gray-600 text-sm"> ({med.dosage})</span>}
                                                            </div>
                                                            {med.price && <span className="text-sm text-green-700 font-semibold">₹{med.price}</span>}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Payment status if needed */}
                                        {!isPaid && bill && (
                                            <div className="bg-yellow-50 border-2 border-yellow-400 p-4 rounded-lg">
                                                <p className="text-yellow-800 font-semibold mb-2">⚠️ Payment Required for Available Medicines</p>
                                                <p className="text-yellow-700 text-sm mb-3">
                                                    Please complete payment of ₹{bill?.totalAmount || bill?.amount || 300} to collect available medicines from this prescription.
                                                </p>
                                                <button
                                                    onClick={() => handlePayBill(prescription)}
                                                    className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition"
                                                >
                                                    <FaCreditCard /> Pay Now
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )
                            }

                            if (!isPaid && bill) {
                                return (
                                    <div className="bg-yellow-50 border-2 border-yellow-400 p-4 rounded-lg mb-4">
                                        <p className="text-yellow-800 font-semibold mb-2">⚠️ Payment Required</p>
                                        <p className="text-yellow-700 text-sm mb-3">
                                            Please complete payment of ₹{bill?.totalAmount || bill?.amount || 300} to collect medicines from this prescription.
                                        </p>
                                        <button
                                            onClick={() => handlePayBill(prescription)}
                                            className="flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-lg transition"
                                        >
                                            <FaCreditCard /> Pay Now
                                        </button>
                                    </div>
                                )
                            }

                            return (
                                <div className="bg-gray-50 p-4 rounded-lg mb-4 space-y-3">
                                    {prescription.status === "Dispensed" && (
                                        <div className="bg-green-50 border border-green-200 p-3 rounded mb-3">
                                            <p className="text-green-800 font-semibold">✓ Delivered</p>
                                            <p className="text-green-700 text-sm">
                                                Medicines have been dispensed on {prescription.dispensedDate ? new Date(prescription.dispensedDate).toLocaleDateString() : "N/A"}
                                            </p>
                                        </div>
                                    )}

                                    {/* Diagnosis */}
                                    {prescription.diagnosis && (
                                        <div className="mb-4">
                                            <h4 className="font-semibold text-gray-800 mb-2">Diagnosis</h4>
                                            <p className="text-gray-700 bg-blue-50 p-3 rounded border border-blue-200">
                                                {prescription.diagnosis}
                                            </p>
                                        </div>
                                    )}

                                    {/* Medicines */}
                                    {prescription.medications && prescription.medications.length > 0 && (
                                        <div className="mb-4">
                                            <h4 className="font-semibold text-gray-800 mb-3">Medicines Prescribed</h4>
                                            <div className="space-y-3">
                                                {prescription.medications.map((medicine, index) => (
                                                    <div key={index} className="border-l-4 border-blue-500 pl-4 bg-gray-50 p-3 rounded">
                                                        <p className="font-semibold text-gray-800">{medicine.name}</p>
                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600 mt-2">
                                                            {medicine.dosage && <p><strong>Dosage:</strong> {medicine.dosage}</p>}
                                                            {medicine.frequency && <p><strong>Frequency:</strong> {medicine.frequency}</p>}
                                                            {medicine.duration && <p><strong>Duration:</strong> {medicine.duration}</p>}
                                                        </div>
                                                        {medicine.instructions && (
                                                            <p className="text-sm text-gray-700 mt-2">
                                                                <strong>Instructions:</strong> {medicine.instructions}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Remedies */}
                                    {prescription.remedies && prescription.remedies.length > 0 && (
                                        <div className="mb-4">
                                            <h4 className="font-semibold text-gray-800 mb-3">Remedies/Procedures</h4>
                                            <div className="space-y-3">
                                                {prescription.remedies.map((remedy, index) => (
                                                    <div key={index} className="border-l-4 border-green-500 pl-4 bg-green-50 p-3 rounded">
                                                        <p className="font-semibold text-gray-800">{remedy.name}</p>
                                                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600 mt-2">
                                                            {remedy.dosage && <p><strong>Dosage:</strong> {remedy.dosage}</p>}
                                                            {remedy.frequency && <p><strong>Frequency:</strong> {remedy.frequency}</p>}
                                                            {remedy.duration && <p><strong>Duration:</strong> {remedy.duration}</p>}
                                                        </div>
                                                        {remedy.description && (
                                                            <p className="text-sm text-gray-700 mt-2">
                                                                <strong>Description:</strong> {remedy.description}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Lab Tests */}
                                    {prescription.labTests && prescription.labTests.length > 0 && (
                                        <div className="mb-4">
                                            <h4 className="font-semibold text-gray-800 mb-3">Lab Tests Required</h4>
                                            <div className="space-y-3">
                                                {prescription.labTests.map((test, index) => (
                                                    <div key={index} className="border-l-4 border-purple-500 pl-4 bg-purple-50 p-3 rounded">
                                                        <p className="font-semibold text-gray-800">{test.testName}</p>
                                                        <div className="text-sm text-gray-600 mt-2">
                                                            {test.testType && <p><strong>Type:</strong> {test.testType}</p>}
                                                        </div>
                                                        {test.instructions && (
                                                            <p className="text-sm text-gray-700 mt-2">
                                                                <strong>Instructions:</strong> {test.instructions}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Available Medicines */}
                                    {prescription.availableMedicines && prescription.availableMedicines.length > 0 && (
                                        <div className="mb-4">
                                            <h4 className="font-semibold text-gray-800 mb-3">Available Medicines</h4>
                                            <div className="space-y-2">
                                                {prescription.availableMedicines.map((med, index) => (
                                                    <div key={index} className="flex justify-between items-center bg-green-50 p-2 rounded border border-green-200">
                                                        <span className="text-gray-800">{med.name} ({med.dosage})</span>
                                                        <span className="text-sm text-green-700">₹{med.price}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })()}

                        {prescription.notes && (
                            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                                <p className="text-sm text-yellow-800">
                                    <strong>Notes:</strong> {prescription.notes}
                                </p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    )
}

export default MyPrescriptions
