import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import { useNavigate } from "react-router-dom"
import { FaCalendar, FaPills, FaFlaskVial, FaUser, FaBed, FaClipboardList } from "react-icons/fa6"
import DoctorAppointments from "./DoctorAppointments"
import DoctorPrescriptions from "./DoctorPrescriptions"
import DoctorLabReports from "./DoctorLabReports"
import DoctorBedAssignments from "./DoctorBedAssignments"
import DoctorRemedyChecklists from "./DoctorRemedyChecklists"

const DoctorDashboard = () => {
    const navigate = useNavigate()
    const { currentUser } = useSelector((state) => state.user)
    const [activeTab, setActiveTab] = useState("overview")
    const [dashboardData, setDashboardData] = useState({
        totalAppointments: 0,
        completedAppointments: 0,
        pendingAppointments: 0,
    })
    const [loading, setLoading] = useState(true)

    const fetchDashboardData = async () => {
        try {
            // First, fetch doctor record using email
            if (currentUser?.email) {
                const doctorRes = await axiosInstance.get(`/doctors/by-email/${currentUser.email}`)
                const doctor = doctorRes.data.data

                if (doctor && doctor._id) {
                    // Now fetch appointments for this doctor
                    const response = await axiosInstance.get(`/appointments/doctor/${doctor._id}`)
                    const appointments = response.data.data || []

                    const totalAppointments = appointments.length
                    const completedAppointments = appointments.filter(a => a.status === "Completed").length
                    const pendingAppointments = appointments.filter(a => a.status === "Scheduled").length

                    setDashboardData({
                        totalAppointments,
                        completedAppointments,
                        pendingAppointments,
                    })
                }
            }
            setLoading(false)
        } catch (error) {
            console.error("Error fetching dashboard data:", error)
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchDashboardData()
    }, [currentUser?.email])

    const menuItems = [
        { id: "overview", label: "Overview", icon: FaUser },
        { id: "appointments", label: "Appointments", icon: FaCalendar },
        { id: "prescriptions", label: "Prescriptions", icon: FaPills },
        { id: "remedies", label: "Remedies", icon: FaClipboardList },
        { id: "lab-reports", label: "Lab Reports", icon: FaFlaskVial },
        { id: "bed-assignments", label: "Bed Assignments", icon: FaBed },
    ]

    return (
        <DashboardLayout>
            <div className="p-8 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen">
                <h1 className="text-4xl font-bold text-gray-800 mb-2">Doctor Dashboard</h1>
                <p className="text-gray-600 mb-8">Welcome, Dr. {currentUser?.name || "Doctor"}</p>

                {/* Menu Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                    {menuItems.map((item) => {
                        const Icon = item.icon
                        return (
                            <button
                                key={item.id}
                                onClick={() => setActiveTab(item.id)}
                                className={`p-4 rounded-lg font-semibold transition flex items-center gap-2 justify-center ${activeTab === item.id
                                    ? "bg-blue-600 text-white shadow-lg"
                                    : "bg-white text-gray-800 hover:shadow-md"
                                    }`}
                            >
                                <Icon /> {item.label}
                            </button>
                        )
                    })}
                </div>

                {/* Overview Tab */}
                {activeTab === "overview" && (
                    <div>
                        {/* Statistics Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                            <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm">Total Appointments</p>
                                        <p className="text-3xl font-bold text-blue-600">
                                            {dashboardData.totalAppointments || 0}
                                        </p>
                                    </div>
                                    <div className="text-blue-100 text-4xl">📅</div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm">Completed</p>
                                        <p className="text-3xl font-bold text-green-600">
                                            {dashboardData.completedAppointments || 0}
                                        </p>
                                    </div>
                                    <div className="text-green-100 text-4xl">✅</div>
                                </div>
                            </div>

                            <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm">Pending</p>
                                        <p className="text-3xl font-bold text-orange-600">
                                            {dashboardData.pendingAppointments || 0}
                                        </p>
                                    </div>
                                    <div className="text-orange-100 text-4xl">⏳</div>
                                </div>
                            </div>
                        </div>

                        {/* Welcome Section */}
                        <div className="bg-white rounded-lg shadow-lg p-8">
                            <h2 className="text-2xl font-bold text-gray-800 mb-4">Welcome to Your Dashboard</h2>
                            <p className="text-gray-600 mb-4">
                                This is your personal dashboard where you can manage your appointments, prescriptions, and lab reports.
                            </p>
                            <ul className="list-disc list-inside text-gray-600 space-y-2">
                                <li>View and manage your scheduled appointments</li>
                                <li>Create and manage prescriptions for patients</li>
                                <li>Add and track lab reports</li>
                                <li>Update your profile information</li>
                            </ul>
                        </div>
                    </div>
                )}

                {/* Appointments Tab */}
                {activeTab === "appointments" && (
                    <div className="bg-white rounded-lg shadow-lg p-8">
                        <DoctorAppointments
                            onAppointmentUpdate={fetchDashboardData}
                            showBackButton={false}
                        />
                    </div>
                )}

                {/* Prescriptions Tab */}
                {activeTab === "prescriptions" && (
                    <div className="bg-white rounded-lg shadow-lg p-8">
                        <DoctorPrescriptions />
                    </div>
                )}

                {/* Remedies Tab */}
                {activeTab === "remedies" && (
                    <div className="bg-white rounded-lg shadow-lg p-8">
                        <DoctorRemedyChecklists />
                    </div>
                )}

                {/* Lab Reports Tab */}
                {activeTab === "lab-reports" && (
                    <div className="bg-white rounded-lg shadow-lg p-8">
                        <DoctorLabReports />
                    </div>
                )}

                {/* Bed Assignments Tab */}
                {activeTab === "bed-assignments" && (
                    <div className="bg-white rounded-lg shadow-lg p-8">
                        <DoctorBedAssignments />
                    </div>
                )}
            </div>
        </DashboardLayout>
    )
}

export default DoctorDashboard
