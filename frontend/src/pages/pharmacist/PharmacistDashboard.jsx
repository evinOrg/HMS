import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import { FaVials, FaPills, FaBox, FaUser, FaPencil, FaPlus, FaCheck } from "react-icons/fa6"
import toast from "react-hot-toast"
import Modal from "../../components/Modal"
import ProfileEditModal from "../../components/ProfileEditModal"

const PharmacistDashboard = () => {
    const { currentUser } = useSelector((state) => state.user)
    const [activeTab, setActiveTab] = useState("overview")
    const [medicines, setMedicines] = useState([])
    const [prescriptions, setPrescriptions] = useState([])
    const [bills, setBills] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [showMedicineModal, setShowMedicineModal] = useState(false)
    const [showProfileModal, setShowProfileModal] = useState(false)
    const [selectedPrescription, setSelectedPrescription] = useState(null)
    const [selectedMedicine, setSelectedMedicine] = useState(null)
    const [medicineFormData, setMedicineFormData] = useState({
        name: "",
        genericName: "",
        strength: "",
        quantity: 0,
        manufacturer: "",
        expiryDate: "",
        cost: 0,
        pricePerPiece: 0,
        sellingPrice: 0,
        category: "Tablet",
        description: "",
    })
    const [prescriptionProcessing, setPrescriptionProcessing] = useState({
        unavailableMedicines: [],
        availableMedicines: [],
    })

    const fetchData = async () => {
        setLoading(true)
        
        // Fetch medicines
        try {
            const medicinesRes = await axiosInstance.get("/medicines")
            setMedicines(medicinesRes.data.data || [])
        } catch (error) {
            console.error("Error fetching medicines:", error)
            toast.error(error.response?.data?.message || "Failed to fetch medicines")
            setMedicines([])
        }

        // Fetch prescriptions
        try {
            const prescriptionsRes = await axiosInstance.get("/prescriptions/pharmacist")
            setPrescriptions(prescriptionsRes.data.data || [])
        } catch (error) {
            console.error("Error fetching prescriptions:", error)
            toast.error(error.response?.data?.message || "Failed to fetch prescriptions")
            setPrescriptions([])
        }

        // Fetch bills
        try {
            const billsRes = await axiosInstance.get("/bills")
            setBills(billsRes.data.data || [])
        } catch (error) {
            console.error("Error fetching bills:", error)
            toast.error(error.response?.data?.message || "Failed to fetch bills")
            setBills([])
        }

        setLoading(false)
    }

    useEffect(() => {
        fetchData()
    }, [])

    const lowStockMedicines = medicines.filter((m) => m.quantity < 10)
    const pendingPrescriptions = prescriptions.filter(
        (p) => p.status === "Sent to Pharmacist" || p.status === "Active" || p.status === "Partially Available" || p.status === "Ready for Dispense"
    )
    const dispensedPrescriptions = prescriptions.filter((p) => p.status === "Dispensed")
    const pendingBills = bills.filter((b) => b.paymentStatus === "Pending" && b.billType === "Medicine")

    const handleOpenPrescriptionModal = (prescription) => {
        setSelectedPrescription(prescription)
        // Check medicine availability
        const unavailable = []
        const available = []

        prescription.medications.forEach((med) => {
            const medicine = medicines.find((m) => m.name.toLowerCase() === med.name.toLowerCase())
            if (!medicine || medicine.quantity === 0) {
                unavailable.push({
                    name: med.name,
                    dosage: med.dosage,
                    reason: medicine ? "Out of stock" : "Not available in inventory",
                })
            } else {
                available.push({
                    name: med.name,
                    dosage: med.dosage,
                    quantity: 1, // Default quantity
                    price: medicine.pricePerPiece || medicine.sellingPrice,
                })
            }
        })

        setPrescriptionProcessing({
            unavailableMedicines: unavailable,
            availableMedicines: available,
        })
        setShowModal(true)
    }

    const handleProcessPrescription = async () => {
        try {
            if (prescriptionProcessing.availableMedicines.length === 0) {
                toast.error("No available medicines to process")
                return
            }

            const response = await axiosInstance.put(
                `/prescriptions/${selectedPrescription._id}/process`,
                prescriptionProcessing
            )

            toast.success("Prescription processed successfully. Bill generated.")
            setShowModal(false)
            fetchData()
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to process prescription")
        }
    }

    const handleMarkDispensed = async (prescriptionId) => {
        try {
            // Check if payment is completed
            const billResponse = await axiosInstance.get(`/bills/prescription/${prescriptionId}`)
            const bill = billResponse.data.data

            if (!bill || bill.paymentStatus !== "Completed") {
                toast.error("Payment must be completed before marking as dispensed")
                return
            }

            await axiosInstance.put(`/prescriptions/${prescriptionId}/dispense`)
            toast.success("Prescription marked as dispensed")
            fetchData()
        } catch (error) {
            if (error.response?.status === 400) {
                toast.error("Payment must be completed first")
            } else {
                toast.error("Failed to mark as dispensed")
            }
        }
    }

    const handleSaveMedicine = async (e) => {
        e.preventDefault()
        try {
            if (selectedMedicine?._id) {
                await axiosInstance.put(`/medicines/${selectedMedicine._id}`, medicineFormData)
                toast.success("Medicine updated successfully")
            } else {
                await axiosInstance.post("/medicines", medicineFormData)
                toast.success("Medicine added successfully")
            }
            setShowMedicineModal(false)
            resetMedicineForm()
            fetchData()
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to save medicine")
        }
    }

    const resetMedicineForm = () => {
        setMedicineFormData({
            name: "",
            genericName: "",
            strength: "",
            quantity: 0,
            manufacturer: "",
            expiryDate: "",
            cost: 0,
            pricePerPiece: 0,
            sellingPrice: 0,
            category: "Tablet",
            description: "",
        })
        setSelectedMedicine(null)
    }

    const handleEditMedicine = (medicine) => {
        setSelectedMedicine(medicine)
        setMedicineFormData({
            name: medicine.name,
            genericName: medicine.genericName || "",
            strength: medicine.strength,
            quantity: medicine.quantity,
            manufacturer: medicine.manufacturer || "",
            expiryDate: medicine.expiryDate ? new Date(medicine.expiryDate).toISOString().split("T")[0] : "",
            cost: medicine.cost,
            pricePerPiece: medicine.pricePerPiece,
            sellingPrice: medicine.sellingPrice,
            category: medicine.category,
            description: medicine.description || "",
        })
        setShowMedicineModal(true)
    }

    const menuItems = [
        { id: "overview", label: "Overview", icon: FaUser },
        { id: "medicines", label: "Medicines", icon: FaPills },
        { id: "prescriptions", label: "Prescriptions", icon: FaVials },
        { id: "bills", label: "Bills", icon: FaBox },
    ]

    return (
        <DashboardLayout>
            <div className="p-8 bg-gradient-to-br from-green-50 to-emerald-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-800 mb-2">Pharmacist Dashboard</h1>
                        <p className="text-gray-600">Welcome, {currentUser?.name || "Pharmacist"}</p>
                    </div>
                    <button
                        onClick={() => setShowProfileModal(true)}
                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
                    >
                        <FaPencil /> Edit Profile
                    </button>
                </div>

                {/* Menu Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {menuItems.map((item) => {
                        const Icon = item.icon
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`p-4 rounded-lg font-semibold transition flex items-center gap-2 justify-center ${activeTab === item.id
                                    ? "bg-green-600 text-white shadow-lg"
                                    : "bg-white text-gray-800 hover:shadow-md"
                                    }`}
                            >
                                <Icon /> {item.label}
                            </button>
                        )
                    })}
                </div>

                {loading ? (
                    <div className="text-center py-8">Loading...</div>
                ) : (
                    <>
                        {/* Overview Tab */}
                        {activeTab === "overview" && (
                            <div>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Total Medicines</p>
                                                <p className="text-3xl font-bold text-green-600">{medicines.length}</p>
                                            </div>
                                            <FaPills className="text-green-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Pending Prescriptions</p>
                                                <p className="text-3xl font-bold text-blue-600">{pendingPrescriptions.length}</p>
                                            </div>
                                            <FaVials className="text-blue-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Low Stock Items</p>
                                                <p className="text-3xl font-bold text-red-600">{lowStockMedicines.length}</p>
                                            </div>
                                            <FaBox className="text-red-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Dispensed</p>
                                                <p className="text-3xl font-bold text-purple-600">{dispensedPrescriptions.length}</p>
                                            </div>
                                            <FaCheck className="text-purple-100 text-4xl" />
                                        </div>
                                    </div>
                                </div>

                                {/* Low Stock Medicines */}
                                {lowStockMedicines.length > 0 && (
                                    <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                                        <h2 className="text-2xl font-bold text-gray-800 mb-4">⚠️ Low Stock Medicines</h2>
                                        <div className="space-y-2">
                                            {lowStockMedicines.map((med) => (
                                                <div
                                                    key={med._id}
                                                    className="flex justify-between items-center p-3 bg-red-50 rounded border border-red-200"
                                                >
                                                    <div>
                                                        <p className="font-semibold text-gray-800">{med.name}</p>
                                                        <p className="text-sm text-gray-600">
                                                            {med.strength} - {med.quantity} units
                                                        </p>
                                                    </div>
                                                    <button
                                                        onClick={() => handleEditMedicine(med)}
                                                        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                                                    >
                                                        Update Stock
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Medicines Tab */}
                        {activeTab === "medicines" && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <div className="flex justify-between items-center mb-4">
                                    <h2 className="text-2xl font-bold text-gray-800">Medicine Inventory</h2>
                                    <button
                                        onClick={() => {
                                            resetMedicineForm()
                                            setShowMedicineModal(true)
                                        }}
                                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition"
                                    >
                                        <FaPlus /> Add Medicine
                                    </button>
                                </div>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="px-4 py-2 text-left">Medicine Name</th>
                                                <th className="px-4 py-2 text-left">Strength</th>
                                                <th className="px-4 py-2 text-left">Quantity</th>
                                                <th className="px-4 py-2 text-left">Price/Piece</th>
                                                <th className="px-4 py-2 text-left">Selling Price</th>
                                                <th className="px-4 py-2 text-left">Category</th>
                                                <th className="px-4 py-2 text-left">Expiry</th>
                                                <th className="px-4 py-2 text-left">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {medicines.map((med) => (
                                                <tr key={med._id} className="border-b hover:bg-gray-50">
                                                    <td className="px-4 py-2">{med.name}</td>
                                                    <td className="px-4 py-2">{med.strength}</td>
                                                    <td className="px-4 py-2">
                                                        <span
                                                            className={`px-3 py-1 rounded-full text-sm ${med.quantity < 10
                                                                ? "bg-red-100 text-red-800"
                                                                : "bg-green-100 text-green-800"
                                                                }`}
                                                        >
                                                            {med.quantity}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-2">₹{med.pricePerPiece}</td>
                                                    <td className="px-4 py-2">₹{med.sellingPrice}</td>
                                                    <td className="px-4 py-2">{med.category}</td>
                                                    <td className="px-4 py-2">
                                                        {med.expiryDate ? new Date(med.expiryDate).toLocaleDateString() : "N/A"}
                                                    </td>
                                                    <td className="px-4 py-2">
                                                        <button
                                                            onClick={() => handleEditMedicine(med)}
                                                            className="text-blue-600 hover:text-blue-800 font-semibold text-sm"
                                                        >
                                                            Edit
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {/* Prescriptions Tab */}
                        {activeTab === "prescriptions" && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">Prescriptions to Process</h2>
                                <div className="space-y-4">
                                    {pendingPrescriptions.length === 0 ? (
                                        <p className="text-gray-600">No pending prescriptions</p>
                                    ) : (
                                        pendingPrescriptions.map((prescription) => (
                                            <div key={prescription._id} className="border rounded-lg p-4 hover:shadow-md transition">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div>
                                                        <p className="font-semibold text-lg text-gray-800">
                                                            Patient: {prescription.patient?.firstName} {prescription.patient?.lastName}
                                                        </p>
                                                        <p className="text-sm text-gray-600">
                                                            Doctor: {prescription.doctor?.firstName} {prescription.doctor?.lastName}
                                                        </p>
                                                        <p className="text-sm text-gray-600">Diagnosis: {prescription.diagnosis}</p>
                                                        <p className="text-sm text-gray-600">
                                                            Status:{" "}
                                                            <span
                                                                className={`px-2 py-1 rounded text-xs ${prescription.status === "Ready for Dispense"
                                                                    ? "bg-green-100 text-green-800"
                                                                    : prescription.status === "Partially Available"
                                                                        ? "bg-yellow-100 text-yellow-800"
                                                                        : "bg-blue-100 text-blue-800"
                                                                    }`}
                                                            >
                                                                {prescription.status}
                                                            </span>
                                                        </p>
                                                    </div>
                                                    <div className="flex gap-2">
                                                        {prescription.status === "Ready for Dispense" ? (
                                                            <button
                                                                onClick={() => handleMarkDispensed(prescription._id)}
                                                                className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                                                            >
                                                                Mark Delivered
                                                            </button>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleOpenPrescriptionModal(prescription)}
                                                                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                                            >
                                                                Check & Process
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="font-semibold text-gray-700 mb-2">Medications:</p>
                                                    <ul className="list-disc list-inside space-y-1">
                                                        {prescription.medications.map((med, idx) => (
                                                            <li key={idx} className="text-gray-600">
                                                                {med.name} - {med.dosage} - {med.frequency}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                                {prescription.unavailableMedicines && prescription.unavailableMedicines.length > 0 && (
                                                    <div className="mt-3 p-3 bg-red-50 rounded border border-red-200">
                                                        <p className="font-semibold text-red-800 mb-2">⚠️ Unavailable Medicines:</p>
                                                        <ul className="list-disc list-inside space-y-1">
                                                            {prescription.unavailableMedicines.map((med, idx) => (
                                                                <li key={idx} className="text-red-700 text-sm">
                                                                    {med.name} ({med.dosage}) - {med.reason}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Bills Tab */}
                        {activeTab === "bills" && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">Medicine Bills</h2>
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="px-4 py-2 text-left">Invoice</th>
                                                <th className="px-4 py-2 text-left">Patient</th>
                                                <th className="px-4 py-2 text-left">Amount</th>
                                                <th className="px-4 py-2 text-left">Status</th>
                                                <th className="px-4 py-2 text-left">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {bills
                                                .filter((b) => b.billType === "Medicine")
                                                .map((bill) => (
                                                    <tr key={bill._id} className="border-b hover:bg-gray-50">
                                                        <td className="px-4 py-2">{bill.invoiceNumber}</td>
                                                        <td className="px-4 py-2">
                                                            {bill.patient?.firstName} {bill.patient?.lastName}
                                                        </td>
                                                        <td className="px-4 py-2">₹{bill.totalAmount}</td>
                                                        <td className="px-4 py-2">
                                                            <span
                                                                className={`px-3 py-1 rounded-full text-sm font-semibold ${bill.paymentStatus === "Pending"
                                                                    ? "bg-yellow-100 text-yellow-800"
                                                                    : bill.paymentStatus === "Completed"
                                                                        ? "bg-green-100 text-green-800"
                                                                        : "bg-red-100 text-red-800"
                                                                    }`}
                                                            >
                                                                {bill.paymentStatus}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-2">{new Date(bill.createdAt).toLocaleDateString()}</td>
                                                    </tr>
                                                ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Modal for Processing Prescription */}
                <Modal
                    isOpen={showModal}
                    onClose={() => setShowModal(false)}
                    title="Process Prescription - Check Medicine Availability"
                >
                    {selectedPrescription && (
                        <div className="space-y-4">
                            <div>
                                <p className="font-semibold">Patient: {selectedPrescription.patient?.firstName}</p>
                                <p className="text-sm text-gray-600">Diagnosis: {selectedPrescription.diagnosis}</p>
                            </div>

                            {prescriptionProcessing.unavailableMedicines.length > 0 && (
                                <div className="bg-red-50 border border-red-200 rounded p-4">
                                    <p className="font-semibold text-red-800 mb-2">⚠️ Unavailable Medicines:</p>
                                    <ul className="list-disc list-inside space-y-1">
                                        {prescriptionProcessing.unavailableMedicines.map((med, idx) => (
                                            <li key={idx} className="text-red-700 text-sm">
                                                {med.name} ({med.dosage}) - {med.reason}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {prescriptionProcessing.availableMedicines.length > 0 && (
                                <div className="bg-green-50 border border-green-200 rounded p-4">
                                    <p className="font-semibold text-green-800 mb-2">✓ Available Medicines:</p>
                                    <div className="space-y-2">
                                        {prescriptionProcessing.availableMedicines.map((med, idx) => (
                                            <div key={idx} className="flex justify-between items-center">
                                                <div>
                                                    <p className="text-sm font-medium">{med.name} ({med.dosage})</p>
                                                    <p className="text-xs text-gray-600">Price: ₹{med.price} per piece</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        value={med.quantity}
                                                        onChange={(e) => {
                                                            const updated = [...prescriptionProcessing.availableMedicines]
                                                            updated[idx].quantity = parseInt(e.target.value) || 1
                                                            updated[idx].price = med.price * updated[idx].quantity
                                                            setPrescriptionProcessing({ ...prescriptionProcessing, availableMedicines: updated })
                                                        }}
                                                        className="w-20 px-2 py-1 border rounded"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <p className="mt-3 font-semibold text-green-800">
                                        Total: ₹
                                        {prescriptionProcessing.availableMedicines.reduce(
                                            (sum, med) => sum + med.price * med.quantity,
                                            0
                                        )}
                                    </p>
                                </div>
                            )}

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleProcessPrescription}
                                    disabled={prescriptionProcessing.availableMedicines.length === 0}
                                    className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white py-2 rounded font-semibold"
                                >
                                    Process & Generate Bill
                                </button>
                                <button
                                    onClick={() => setShowModal(false)}
                                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded font-semibold"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}
                </Modal>

                {/* Modal for Medicine */}
                <Modal
                    isOpen={showMedicineModal}
                    onClose={() => {
                        setShowMedicineModal(false)
                        resetMedicineForm()
                    }}
                    title={selectedMedicine ? "Edit Medicine" : "Add New Medicine"}
                >
                    <form onSubmit={handleSaveMedicine} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                placeholder="Medicine Name *"
                                value={medicineFormData.name}
                                onChange={(e) => setMedicineFormData({ ...medicineFormData, name: e.target.value })}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                            <input
                                type="text"
                                placeholder="Generic Name"
                                value={medicineFormData.genericName}
                                onChange={(e) => setMedicineFormData({ ...medicineFormData, genericName: e.target.value })}
                                className="border border-gray-300 rounded px-3 py-2"
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                placeholder="Strength *"
                                value={medicineFormData.strength}
                                onChange={(e) => setMedicineFormData({ ...medicineFormData, strength: e.target.value })}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                            <input
                                type="number"
                                placeholder="Quantity *"
                                value={medicineFormData.quantity}
                                onChange={(e) => setMedicineFormData({ ...medicineFormData, quantity: parseInt(e.target.value) || 0 })}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="number"
                                placeholder="Cost (Purchase) *"
                                value={medicineFormData.cost}
                                onChange={(e) => setMedicineFormData({ ...medicineFormData, cost: parseFloat(e.target.value) || 0 })}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                            <input
                                type="number"
                                placeholder="Price Per Piece *"
                                value={medicineFormData.pricePerPiece}
                                onChange={(e) => setMedicineFormData({ ...medicineFormData, pricePerPiece: parseFloat(e.target.value) || 0 })}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="number"
                                placeholder="Selling Price *"
                                value={medicineFormData.sellingPrice}
                                onChange={(e) => setMedicineFormData({ ...medicineFormData, sellingPrice: parseFloat(e.target.value) || 0 })}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            />
                            <select
                                value={medicineFormData.category}
                                onChange={(e) => setMedicineFormData({ ...medicineFormData, category: e.target.value })}
                                className="border border-gray-300 rounded px-3 py-2"
                                required
                            >
                                <option value="Tablet">Tablet</option>
                                <option value="Capsule">Capsule</option>
                                <option value="Syrup">Syrup</option>
                                <option value="Injection">Injection</option>
                                <option value="Ointment">Ointment</option>
                                <option value="Drops">Drops</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <input
                                type="text"
                                placeholder="Manufacturer"
                                value={medicineFormData.manufacturer}
                                onChange={(e) => setMedicineFormData({ ...medicineFormData, manufacturer: e.target.value })}
                                className="border border-gray-300 rounded px-3 py-2"
                            />
                            <input
                                type="date"
                                placeholder="Expiry Date"
                                value={medicineFormData.expiryDate}
                                onChange={(e) => setMedicineFormData({ ...medicineFormData, expiryDate: e.target.value })}
                                className="border border-gray-300 rounded px-3 py-2"
                            />
                        </div>

                        <textarea
                            placeholder="Description"
                            value={medicineFormData.description}
                            onChange={(e) => setMedicineFormData({ ...medicineFormData, description: e.target.value })}
                            className="w-full border border-gray-300 rounded px-3 py-2"
                            rows="3"
                        />

                        <div className="flex gap-3 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded font-semibold"
                            >
                                {selectedMedicine ? "Update" : "Add"} Medicine
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowMedicineModal(false)
                                    resetMedicineForm()
                                }}
                                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded font-semibold"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </Modal>

                {/* Profile Edit Modal */}
                {showProfileModal && (
                    <ProfileEditModal
                        isOpen={showProfileModal}
                        onClose={() => setShowProfileModal(false)}
                        currentUser={currentUser}
                    />
                )}
            </div>
        </DashboardLayout>
    )
}

export default PharmacistDashboard
