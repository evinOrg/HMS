import React, { useEffect, useState } from "react"
import { useSelector, useDispatch } from "react-redux"
import { useLocation } from "react-router-dom"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { FaUser, FaCalendarCheck, FaFileInvoiceDollar, FaClipboard, FaFlaskVial, FaPills, FaBed, FaArrowRight } from "react-icons/fa6"
import { MdEdit } from "react-icons/md"
import ProfileEditModal from "../../components/ProfileEditModal"
import BookAppointmentModal from "../../components/BookAppointmentModal"
import MyAppointments from "./MyAppointments"
import MyBills from "./MyBills"
import MyLabReports from "./MyLabReports"
import MyPrescriptions from "./MyPrescriptions"
import MyBedAssignments from "./MyBedAssignments"

const UserDashboard = () => {
  const location = useLocation()
  const { currentUser } = useSelector((state) => state.user)
  const [activeTab, setActiveTab] = useState("overview")
  const [showProfileModal, setShowProfileModal] = useState(false)
  const [showBookingModal, setShowBookingModal] = useState(false)
  const [recentPrescriptions, setRecentPrescriptions] = useState([])

  // Check if redirected from booking modal
  useEffect(() => {
    if (location.state?.activeTab) {
      setActiveTab(location.state.activeTab)
    }
    // Fetch recent prescriptions
    fetchRecentPrescriptions()
  }, [location.state])

  const fetchRecentPrescriptions = async () => {
    try {
      if (currentUser?._id) {
        const response = await axiosInstance.get(`/prescriptions/patient/${currentUser._id}`)
        const prescriptions = response.data.data || []
        // Get only the 3 most recent prescriptions
        setRecentPrescriptions(prescriptions.slice(0, 3))
      }
    } catch (error) {
      console.error("Error fetching prescriptions:", error)
      // Silent fail for overview
    }
  }

  const menuItems = [
    {
      id: "overview",
      label: "Overview",
      icon: <FaUser className="text-2xl" />,
      color: "text-blue-600",
    },
    {
      id: "book-appointment",
      label: "Book Appointment",
      icon: <FaCalendarCheck className="text-2xl" />,
      color: "text-green-600",
    },
    {
      id: "my-appointments",
      label: "My Appointments",
      icon: <FaClipboard className="text-2xl" />,
      color: "text-purple-600",
    },
    {
      id: "bills",
      label: "Bills & Payment",
      icon: <FaFileInvoiceDollar className="text-2xl" />,
      color: "text-orange-600",
    },
    {
      id: "lab-reports",
      label: "Lab Reports",
      icon: <FaFlaskVial className="text-2xl" />,
      color: "text-red-600",
    },
    {
      id: "prescriptions",
      label: "Prescriptions",
      icon: <FaPills className="text-2xl" />,
      color: "text-pink-600",
    },
    {
      id: "bed-assignments",
      label: "Bed Assignments",
      icon: <FaBed className="text-2xl" />,
      color: "text-indigo-600",
    },
  ]

  const handleBookingClick = () => {
    setActiveTab("book-appointment")
    setShowBookingModal(true)
  }

  const handleMenuItemClick = (item) => {
    // Map menu labels to tab IDs
    const tabMap = {
      "Dashboard": "overview",
      "Book Appointment": "book-appointment",
      "My Appointments": "my-appointments",
      "Bills & Payment": "bills",
      "Lab Reports": "lab-reports",
      "Prescriptions": "prescriptions",
      "Bed Assignments": "bed-assignments",
    }

    const tabId = tabMap[item.label]
    if (tabId) {
      if (tabId === "book-appointment") {
        handleBookingClick()
      } else {
        setActiveTab(tabId)
      }
    }
  }

  return (
    <DashboardLayout onMenuItemClick={handleMenuItemClick}>
      <div className="p-8 bg-gray-50 min-h-screen">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-800">Welcome, {currentUser?.name}!</h1>
          <p className="text-gray-600 mt-2">Manage your appointments, health records, and medical documents</p>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <img
                src={currentUser?.profileImageUrl}
                alt={currentUser?.name}
                className="w-16 h-16 rounded-full object-cover"
              />
              <div>
                <h2 className="text-xl font-semibold text-gray-800">{currentUser?.name}</h2>
                <p className="text-gray-600">{currentUser?.email}</p>
                {currentUser?.phone && <p className="text-gray-600">{currentUser?.phone}</p>}
                {currentUser?.bloodGroup && (
                  <span className="inline-block mt-2 bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                    Blood: {currentUser?.bloodGroup}
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={() => setShowProfileModal(true)}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
            >
              <MdEdit /> Edit Profile
            </button>
          </div>
        </div>

        {/* Menu Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                if (item.id === "book-appointment") {
                  handleBookingClick()
                } else {
                  setActiveTab(item.id)
                }
              }}
              className={`p-6 rounded-lg shadow hover:shadow-lg transition text-left ${activeTab === item.id ? "bg-gray-800 text-white" : "bg-white text-gray-800 hover:bg-gray-50"
                }`}
            >
              <div className={`${item.color} mb-3`}>{item.icon}</div>
              <h3 className="font-semibold text-lg">{item.label}</h3>
            </button>
          ))}
        </div>

        {/* Content Area */}
        <div className="bg-white rounded-lg shadow p-6">
          {activeTab === "overview" && (
            <div>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Your Health Profile</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2">Gender</h3>
                  <p className="text-gray-600">{currentUser?.gender || "Not provided"}</p>
                </div>
                <div className="p-4 bg-green-50 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2">Age</h3>
                  <p className="text-gray-600">{currentUser?.age || "Not provided"}</p>
                </div>
                <div className="p-4 bg-yellow-50 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2">Blood Group</h3>
                  <p className="text-gray-600">{currentUser?.bloodGroup || "Not provided"}</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg">
                  <h3 className="font-semibold text-gray-800 mb-2">Phone</h3>
                  <p className="text-gray-600">{currentUser?.phone || "Not provided"}</p>
                </div>
                <div className="p-4 bg-red-50 rounded-lg col-span-1 md:col-span-2">
                  <h3 className="font-semibold text-gray-800 mb-2">Address</h3>
                  <p className="text-gray-600">{currentUser?.address || "Not provided"}</p>
                </div>
              </div>

              {/* Recent Prescriptions Section */}
              {recentPrescriptions.length > 0 && (
                <div className="mt-8">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xl font-bold text-gray-800">Recent Prescriptions</h3>
                    <button
                      onClick={() => setActiveTab("prescriptions")}
                      className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-semibold"
                    >
                      View All <FaArrowRight className="text-sm" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {recentPrescriptions.map((prescription) => (
                      <div key={prescription._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <p className="font-semibold text-gray-800">
                              Dr. {prescription.doctor?.firstName} {prescription.doctor?.lastName}
                            </p>
                            <p className="text-sm text-gray-600 mt-1">
                              <strong>Diagnosis:</strong> {prescription.diagnosis}
                            </p>
                            {prescription.medications && prescription.medications.length > 0 && (
                              <p className="text-sm text-gray-600 mt-1">
                                <strong>Medicines:</strong> {prescription.medications.length} prescribed
                              </p>
                            )}
                            <p className="text-xs text-gray-500 mt-2">
                              {new Date(prescription.issueDate || prescription.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${prescription.status === "Dispensed" ? "bg-green-100 text-green-800" :
                                prescription.status === "Ready for Dispense" ? "bg-blue-100 text-blue-800" :
                                  prescription.status === "Partially Available" ? "bg-yellow-100 text-yellow-800" :
                                    "bg-gray-100 text-gray-800"
                              }`}>
                              {prescription.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === "my-appointments" && <MyAppointments />}
          {activeTab === "bills" && <MyBills />}
          {activeTab === "lab-reports" && <MyLabReports />}
          {activeTab === "prescriptions" && <MyPrescriptions />}
          {activeTab === "bed-assignments" && <MyBedAssignments />}
        </div>
      </div>

      {/* Modals */}
      {showProfileModal && <ProfileEditModal onClose={() => setShowProfileModal(false)} user={currentUser} />}
      {showBookingModal && <BookAppointmentModal onClose={() => setShowBookingModal(false)} />}
    </DashboardLayout>
  )
}

export default UserDashboard
