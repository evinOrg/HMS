import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import { useNavigate } from "react-router-dom"
import CustomPieChart from "../../components/CustomPieChart"
import CustomBarChart from "../../components/CustomBarChart"

const COLORS = ["#FF6384", "#36A2EB", "#FFCE56"]

const HospitalDashboard = () => {
    const navigate = useNavigate()
    const { currentUser } = useSelector((state) => state.user)

    const [dashboardData, setDashboardData] = useState({
        totalPatients: 0,
        malePatients: 0,
        femalePatients: 0,
    })
    const [appointmentStats, setAppointmentStats] = useState({
        total: 0,
        scheduled: 0,
        completed: 0,
        cancelled: 0,
    })
    const [wardStats, setWardStats] = useState({
        totalWards: 0,
        totalBeds: 0,
        availableBeds: 0,
        occupiedBeds: 0,
        occupancyRate: 0,
    })
    const [pieChartData, setPieChartData] = useState([])
    const [barChartData, setBarChartData] = useState([])

    const fetchDashboardData = async () => {
        try {
            const [patientsRes, appointmentsRes, wardsRes] = await Promise.all([
                axiosInstance.get("/patients/dashboard-data"),
                axiosInstance.get("/appointments/stats"),
                axiosInstance.get("/wards/stats"),
            ])

            const patientData = patientsRes.data.data
            const appointmentData = appointmentsRes.data.data
            const wardData = wardsRes.data.data

            setDashboardData(patientData)
            setAppointmentStats(appointmentData)
            setWardStats(wardData)

            // Prepare chart data for Hospital Overview (Pie Chart)
            const pieData = [
                {
                    name: "Total Patients",
                    value: patientData.totalPatients || 0
                },
                {
                    name: "Scheduled Appointments",
                    value: appointmentData.scheduled || 0
                },
                {
                    name: "Occupied Beds",
                    value: wardData.occupiedBeds || 0
                },
            ]
            setPieChartData(pieData)

            // Prepare chart data for Appointments & Bed Status (Bar Chart)
            const barData = [
                {
                    name: "Appointments",
                    Scheduled: appointmentData.scheduled || 0,
                    Completed: appointmentData.completed || 0,
                    Cancelled: appointmentData.cancelled || 0
                },
                {
                    name: "Beds",
                    Available: wardData.availableBeds || 0,
                    Occupied: wardData.occupiedBeds || 0
                },
            ]
            setBarChartData(barData)
        } catch (error) {
            console.error("Error fetching dashboard data:", error)
        }
    }

    useEffect(() => {
        fetchDashboardData()
        // Refresh data every 30 seconds
        const interval = setInterval(fetchDashboardData, 30000)
        return () => clearInterval(interval)
    }, [])

    return (
        <DashboardLayout>
            <div className="p-8 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen">
                <h1 className="text-4xl font-bold text-gray-800 mb-2">Hospital Management Dashboard</h1>
                <p className="text-gray-600 mb-8">Welcome, {currentUser?.name || "Administrator"}</p>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">Total Patients</p>
                                <p className="text-3xl font-bold text-blue-600">{dashboardData.totalPatients}</p>
                            </div>
                            <div className="text-blue-100 text-4xl">👥</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">Scheduled Appointments</p>
                                <p className="text-3xl font-bold text-green-600">{appointmentStats.scheduled || 0}</p>
                            </div>
                            <div className="text-green-100 text-4xl">📅</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">Occupied Beds</p>
                                <p className="text-3xl font-bold text-orange-600">{wardStats.occupiedBeds || 0}</p>
                            </div>
                            <div className="text-orange-100 text-4xl">🛏️</div>
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-gray-500 text-sm">Occupancy Rate</p>
                                <p className="text-3xl font-bold text-purple-600">{wardStats.occupancyRate || 0}%</p>
                            </div>
                            <div className="text-purple-100 text-4xl">📊</div>
                        </div>
                    </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Hospital Overview</h2>
                        <CustomPieChart data={pieChartData} colors={COLORS} />
                    </div>

                    <div className="bg-white rounded-lg shadow-lg p-6">
                        <h2 className="text-xl font-semibold text-gray-800 mb-4">Appointments & Bed Status</h2>
                        <CustomBarChart data={barChartData} />
                    </div>
                </div>

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
                    <button
                        onClick={() => navigate("/admin/patients")}
                        className="bg-blue-500 hover:bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold transition"
                    >
                        Manage Patients
                    </button>
                    <button
                        onClick={() => navigate("/admin/doctors")}
                        className="bg-green-500 hover:bg-green-600 text-white py-3 px-6 rounded-lg font-semibold transition"
                    >
                        Manage Doctors
                    </button>
                    <button
                        onClick={() => navigate("/admin/appointments")}
                        className="bg-purple-500 hover:bg-purple-600 text-white py-3 px-6 rounded-lg font-semibold transition"
                    >
                        Schedule Appointments
                    </button>
                    <button
                        onClick={() => navigate("/admin/departments")}
                        className="bg-orange-500 hover:bg-orange-600 text-white py-3 px-6 rounded-lg font-semibold transition"
                    >
                        Manage Departments
                    </button>
                    <button
                        onClick={() => navigate("/admin/wards")}
                        className="bg-indigo-500 hover:bg-indigo-600 text-white py-3 px-6 rounded-lg font-semibold transition"
                    >
                        Manage Wards
                    </button>
                    <button
                        onClick={() => navigate("/admin/bed-assignments")}
                        className="bg-teal-500 hover:bg-teal-600 text-white py-3 px-6 rounded-lg font-semibold transition"
                    >
                        Bed Assignments
                    </button>
                </div>
            </div>
        </DashboardLayout>
    )
}

export default HospitalDashboard
