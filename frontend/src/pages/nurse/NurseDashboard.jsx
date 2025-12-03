import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import { FaClipboard, FaPills, FaClipboardCheck, FaUser, FaPencil } from "react-icons/fa6"
import toast from "react-hot-toast"
import Modal from "../../components/Modal"
import ProfileEditModal from "../../components/ProfileEditModal"

const NurseDashboard = () => {
    const { currentUser } = useSelector((state) => state.user)
    const [activeTab, setActiveTab] = useState("overview")
    const [checklists, setChecklists] = useState([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [selectedChecklist, setSelectedChecklist] = useState(null)
    const [selectedRemedyIndex, setSelectedRemedyIndex] = useState(null)
    const [remedyNotes, setRemedyNotes] = useState("")
    const [feedbackData, setFeedbackData] = useState({
        rating: 5,
        comments: "",
    })
    const [showProfileModal, setShowProfileModal] = useState(false)

    const fetchChecklists = async () => {
        try {
            setLoading(true)
            // Fetch staff ID for the current nurse
            if (currentUser?.email) {
                try {
                    const staffResponse = await axiosInstance.get(`/staff/by-email/${currentUser.email}`)
                    const staffId = staffResponse.data?.data?._id

                    if (staffId) {
                        // Fetch checklists for this nurse
                        const response = await axiosInstance.get(`/remedy-checklists/nurse/${staffId}`)
                        setChecklists(response.data.data || [])
                    } else {
                        // Fallback to pending checklists if no staff found
                        const response = await axiosInstance.get("/remedy-checklists/pending")
                        setChecklists(response.data.data || [])
                    }
                } catch (emailError) {
                    console.log("Could not find staff by email, fetching pending checklists")
                    const response = await axiosInstance.get("/remedy-checklists/pending")
                    setChecklists(response.data.data || [])
                }
            }
        } catch (error) {
            toast.error("Failed to fetch remedy checklists")
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchChecklists()
    }, [])

    const pendingChecklists = checklists.filter((c) => c.status === "Pending")
    const inProgressChecklists = checklists.filter((c) => c.status === "In Progress")
    const completedChecklists = checklists.filter((c) => c.status === "Completed")

    const handleMarkRemedyAsGiven = async () => {
        try {
            if (selectedRemedyIndex === null) {
                toast.error("Please select a remedy")
                return
            }

            await axiosInstance.put(
                `/remedy-checklists/${selectedChecklist._id}/remedy/${selectedRemedyIndex}/mark-given`,
                {
                    notes: remedyNotes,
                }
            )

            toast.success("Remedy marked as given")
            setShowModal(false)
            setRemedyNotes("")
            setSelectedRemedyIndex(null)
            fetchChecklists()
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to mark remedy as given")
        }
    }

    const handleAddFeedback = async (checklistId) => {
        try {
            if (!feedbackData.rating || !feedbackData.comments) {
                toast.error("Please provide rating and comments")
                return
            }

            await axiosInstance.put(`/remedy-checklists/${checklistId}/feedback`, {
                rating: feedbackData.rating,
                comments: feedbackData.comments,
            })

            toast.success("Feedback added successfully")
            setFeedbackData({ rating: 5, comments: "" })
            fetchChecklists()
        } catch (error) {
            toast.error("Failed to add feedback")
        }
    }

    const menuItems = [
        { id: "overview", label: "Overview", icon: FaUser },
        { id: "pending", label: "Pending Checklists", icon: FaClipboard },
        { id: "completed", label: "Completed Checklists", icon: FaClipboardCheck },
    ]

    return (
        <DashboardLayout>
            <div className="p-8 bg-gradient-to-br from-indigo-50 to-purple-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-800 mb-2">Nurse Dashboard</h1>
                        <p className="text-gray-600">Welcome, {currentUser?.name || "Nurse"}</p>
                    </div>
                    <button
                        onClick={() => setShowProfileModal(true)}
                        className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg transition"
                    >
                        <FaPencil /> Edit Profile
                    </button>
                </div>

                {/* Menu Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
                    {menuItems.map((item) => {
                        const Icon = item.icon
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`p-4 rounded-lg font-semibold transition flex items-center gap-2 justify-center ${activeTab === item.id
                                    ? "bg-indigo-600 text-white shadow-lg"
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
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Total Checklists</p>
                                                <p className="text-3xl font-bold text-indigo-600">{checklists.length}</p>
                                            </div>
                                            <FaClipboard className="text-indigo-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Pending</p>
                                                <p className="text-3xl font-bold text-orange-600">{pendingChecklists.length}</p>
                                            </div>
                                            <FaPills className="text-orange-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Completed</p>
                                                <p className="text-3xl font-bold text-green-600">{completedChecklists.length}</p>
                                            </div>
                                            <FaClipboardCheck className="text-green-100 text-4xl" />
                                        </div>
                                    </div>
                                </div>

                                {/* Recent Checklists */}
                                <div className="bg-white rounded-lg shadow-lg p-6">
                                    <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Checklists</h2>
                                    <div className="space-y-4">
                                        {checklists.slice(0, 5).map((checklist) => (
                                            <div key={checklist._id} className="border rounded-lg p-4 hover:shadow-md transition">
                                                <div className="flex justify-between items-start">
                                                    <div className="flex-1">
                                                        <p className="font-semibold text-lg text-gray-800">
                                                            {checklist.patient?.firstName} {checklist.patient?.lastName}
                                                        </p>
                                                        <p className="text-sm text-gray-600">
                                                            Doctor: {checklist.doctor?.firstName} {checklist.doctor?.lastName}
                                                        </p>
                                                        <p className="text-sm text-gray-600">Remedies: {checklist.remedies.length}</p>
                                                    </div>
                                                    <span
                                                        className={`px-3 py-1 rounded-full text-sm font-semibold ${checklist.status === "Completed"
                                                            ? "bg-green-100 text-green-800"
                                                            : checklist.status === "In Progress"
                                                                ? "bg-blue-100 text-blue-800"
                                                                : "bg-yellow-100 text-yellow-800"
                                                            }`}
                                                    >
                                                        {checklist.status}
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Pending Checklists Tab */}
                        {activeTab === "pending" && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">Remedies to Administer</h2>
                                <div className="space-y-4">
                                    {pendingChecklists.length === 0 ? (
                                        <p className="text-gray-600">No pending remedies</p>
                                    ) : (
                                        pendingChecklists.map((checklist) => (
                                            <div key={checklist._id} className="border rounded-lg p-4 hover:shadow-md transition">
                                                <div className="mb-4">
                                                    <p className="font-semibold text-lg text-gray-800">
                                                        {checklist.patient?.firstName} {checklist.patient?.lastName}
                                                    </p>
                                                    <p className="text-sm text-gray-600">
                                                        Doctor: {checklist.doctor?.firstName} {checklist.doctor?.lastName}
                                                    </p>
                                                </div>

                                                <div className="space-y-3 mb-4">
                                                    {checklist.remedies.map((remedy, idx) => (
                                                        <div key={idx} className="bg-gray-50 rounded p-3 flex justify-between items-start">
                                                            <div className="flex-1">
                                                                <p className="font-semibold text-gray-800">{remedy.name}</p>
                                                                <p className="text-xs text-gray-500 bg-blue-100 px-2 py-1 rounded inline-block mb-1">
                                                                    {remedy.type || "Other"}
                                                                </p>
                                                                <p className="text-sm text-gray-600">
                                                                    {remedy.dosage} - {remedy.frequency} for {remedy.duration}
                                                                </p>
                                                                {remedy.description && (
                                                                    <p className="text-sm text-gray-600 mt-1">Instructions: {remedy.description}</p>
                                                                )}
                                                                {remedy.isGiven ? (
                                                                    <p className="text-sm text-green-600 font-semibold">✓ Given at {new Date(remedy.givenTime).toLocaleTimeString()}</p>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => {
                                                                            setSelectedChecklist(checklist)
                                                                            setSelectedRemedyIndex(idx)
                                                                            setShowModal(true)
                                                                        }}
                                                                        className="text-blue-600 hover:text-blue-800 font-semibold text-sm mt-2"
                                                                    >
                                                                        Mark as Given
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Completed Checklists Tab */}
                        {activeTab === "completed" && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <h2 className="text-2xl font-bold text-gray-800 mb-4">Completed Checklists</h2>
                                <div className="space-y-4">
                                    {completedChecklists.length === 0 ? (
                                        <p className="text-gray-600">No completed checklists</p>
                                    ) : (
                                        completedChecklists.map((checklist) => (
                                            <div key={checklist._id} className="border rounded-lg p-4 bg-green-50">
                                                <div className="flex justify-between items-start mb-3">
                                                    <div>
                                                        <p className="font-semibold text-lg text-gray-800">
                                                            {checklist.patient?.firstName} {checklist.patient?.lastName}
                                                        </p>
                                                        <p className="text-sm text-gray-600">
                                                            Completed: {new Date(checklist.completionDate).toLocaleDateString()}
                                                        </p>
                                                    </div>
                                                    <span className="px-3 py-1 bg-green-200 text-green-800 rounded-full text-sm font-semibold">
                                                        ✓ Completed
                                                    </span>
                                                </div>

                                                {checklist.patientFeedback && (
                                                    <div className="mt-3 p-3 bg-white rounded border border-green-200">
                                                        <p className="font-semibold text-gray-800">Patient Feedback</p>
                                                        <p className="text-sm text-gray-600">Rating: ⭐ {checklist.patientFeedback.rating}/5</p>
                                                        <p className="text-sm text-gray-600">Comments: {checklist.patientFeedback.comments}</p>
                                                    </div>
                                                )}

                                                {!checklist.patientFeedback && (
                                                    <button
                                                        onClick={() => {
                                                            setSelectedChecklist(checklist)
                                                            setShowModal(true)
                                                        }}
                                                        className="mt-3 px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-sm"
                                                    >
                                                        Get Patient Feedback
                                                    </button>
                                                )}
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Modal */}
                <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={selectedChecklist?.patientFeedback ? "Patient Feedback" : "Mark Remedy as Given"}>
                    {selectedChecklist && selectedRemedyIndex !== null && !selectedChecklist?.patientFeedback && (
                        <div className="space-y-4">
                            <div>
                                <p className="font-semibold text-gray-800 mb-2">
                                    Remedy: {selectedChecklist.remedies[selectedRemedyIndex].name}
                                </p>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Additional Notes (Optional)</label>
                                <textarea
                                    value={remedyNotes}
                                    onChange={(e) => setRemedyNotes(e.target.value)}
                                    placeholder="e.g., Patient accepted medicine well..."
                                    rows="3"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={handleMarkRemedyAsGiven}
                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded font-semibold"
                                >
                                    Confirm Given
                                </button>
                                <button
                                    onClick={() => {
                                        setShowModal(false)
                                        setSelectedRemedyIndex(null)
                                    }}
                                    className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded font-semibold"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    )}

                    {selectedChecklist?.patientFeedback === undefined && selectedRemedyIndex === null && (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">How would you rate the patient's experience? *</label>
                                <select
                                    value={feedbackData.rating}
                                    onChange={(e) => setFeedbackData({ ...feedbackData, rating: parseInt(e.target.value) })}
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
                                >
                                    <option value={5}>⭐⭐⭐⭐⭐ Excellent</option>
                                    <option value={4}>⭐⭐⭐⭐ Good</option>
                                    <option value={3}>⭐⭐⭐ Average</option>
                                    <option value={2}>⭐⭐ Fair</option>
                                    <option value={1}>⭐ Poor</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Comments *</label>
                                <textarea
                                    value={feedbackData.comments}
                                    onChange={(e) => setFeedbackData({ ...feedbackData, comments: e.target.value })}
                                    placeholder="Enter patient feedback..."
                                    rows="3"
                                    className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:border-indigo-500"
                                />
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    onClick={() => handleAddFeedback(selectedChecklist._id)}
                                    className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-2 rounded font-semibold"
                                >
                                    Submit Feedback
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

export default NurseDashboard
