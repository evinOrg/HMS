import React, { useEffect, useState } from "react"
import { useSelector } from "react-redux"
import DashboardLayout from "../../components/DashboardLayout"
import axiosInstance from "../../utils/axioInstance"
import { FaFileInvoice, FaChartBar, FaUser, FaMoneyBill, FaPencil } from "react-icons/fa6"
import toast from "react-hot-toast"
import CustomPieChart from "../../components/CustomPieChart"
import CustomBarChart from "../../components/CustomBarChart"
import ProfileEditModal from "../../components/ProfileEditModal"

const BillingStaffDashboard = () => {
    const { currentUser } = useSelector((state) => state.user)
    const [activeTab, setActiveTab] = useState("overview")
    const [bills, setBills] = useState([])
    const [loading, setLoading] = useState(true)
    const [filterStatus, setFilterStatus] = useState("All")
    const [showProfileModal, setShowProfileModal] = useState(false)
    const [pieChartData, setPieChartData] = useState([])
    const [barChartData, setBarChartData] = useState([])
    const [revenueByType, setRevenueByType] = useState([])

    const fetchBills = async () => {
        try {
            setLoading(true)
            const response = await axiosInstance.get("/bills")
            setBills(response.data.data || [])
        } catch (error) {
            toast.error("Failed to fetch bills")
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchBills()
    }, [])

    useEffect(() => {
        if (bills.length > 0) {
            // Prepare pie chart data for payment status
            const statusCounts = {
                Completed: 0,
                Pending: 0,
                Failed: 0,
                Refunded: 0,
            }
            bills.forEach((bill) => {
                statusCounts[bill.paymentStatus] = (statusCounts[bill.paymentStatus] || 0) + 1
            })

            const pieData = Object.entries(statusCounts)
                .filter(([_, count]) => count > 0)
                .map(([name, value]) => ({ name, value }))
            setPieChartData(pieData)

            // Prepare bar chart data for monthly revenue
            const monthlyRevenue = {}
            completedBills.forEach((bill) => {
                const month = new Date(bill.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })
                monthlyRevenue[month] = (monthlyRevenue[month] || 0) + (bill.totalAmount || 0)
            })

            const barData = Object.entries(monthlyRevenue)
                .sort((a, b) => new Date(a[0]) - new Date(b[0]))
                .map(([name, value]) => ({ name, value: Math.round(value) }))
            setBarChartData(barData)

            // Prepare revenue by bill type
            const typeRevenue = {}
            completedBills.forEach((bill) => {
                const type = bill.billType || "Other"
                typeRevenue[type] = (typeRevenue[type] || 0) + (bill.totalAmount || 0)
            })

            const typeData = Object.entries(typeRevenue).map(([name, value]) => ({ name, value: Math.round(value) }))
            setRevenueByType(typeData)
        }
    }, [bills])

    const pendingBills = bills.filter((b) => b.paymentStatus === "Pending")
    const completedBills = bills.filter((b) => b.paymentStatus === "Completed")
    const failedBills = bills.filter((b) => b.paymentStatus === "Failed")
    const refundedBills = bills.filter((b) => b.paymentStatus === "Refunded")

    const totalRevenue = completedBills.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
    const pendingAmount = pendingBills.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
    const failedAmount = failedBills.reduce((sum, b) => sum + (b.totalAmount || 0), 0)
    const refundedAmount = refundedBills.reduce((sum, b) => sum + (b.totalAmount || 0), 0)

    const filteredBills = filterStatus === "All" ? bills : bills.filter((b) => b.paymentStatus === filterStatus)

    const COLORS = ["#10b981", "#f59e0b", "#ef4444", "#8b5cf6"]

    const menuItems = [
        { id: "overview", label: "Overview", icon: FaUser },
        { id: "bills", label: "Bills", icon: FaFileInvoice },
        { id: "analytics", label: "Analytics", icon: FaChartBar },
    ]

    return (
        <DashboardLayout>
            <div className="p-8 bg-gradient-to-br from-purple-50 to-pink-50 min-h-screen">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-4xl font-bold text-gray-800 mb-2">Billing Staff Dashboard</h1>
                        <p className="text-gray-600">Welcome, {currentUser?.name || "Billing Staff"}</p>
                    </div>
                    <button
                        onClick={() => setShowProfileModal(true)}
                        className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition"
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
                                    ? "bg-purple-600 text-white shadow-lg"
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
                                                <p className="text-gray-500 text-sm">Total Bills</p>
                                                <p className="text-3xl font-bold text-purple-600">{bills.length}</p>
                                            </div>
                                            <FaFileInvoice className="text-purple-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Pending Payment</p>
                                                <p className="text-3xl font-bold text-orange-600">₹{pendingAmount.toLocaleString()}</p>
                                            </div>
                                            <FaMoneyBill className="text-orange-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Total Revenue</p>
                                                <p className="text-3xl font-bold text-green-600">₹{totalRevenue.toLocaleString()}</p>
                                            </div>
                                            <FaChartBar className="text-green-100 text-4xl" />
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6 hover:shadow-xl transition">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="text-gray-500 text-sm">Failed/Refunded</p>
                                                <p className="text-3xl font-bold text-red-600">
                                                    ₹{(failedAmount + refundedAmount).toLocaleString()}
                                                </p>
                                            </div>
                                            <FaMoneyBill className="text-red-100 text-4xl" />
                                        </div>
                                    </div>
                                </div>

                                {/* Payment Classification */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                                    <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-lg p-6 text-white">
                                        <p className="text-sm opacity-80">Completed</p>
                                        <p className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</p>
                                        <p className="text-xs opacity-70 mt-2">{completedBills.length} bills</p>
                                    </div>

                                    <div className="bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg p-6 text-white">
                                        <p className="text-sm opacity-80">Pending</p>
                                        <p className="text-2xl font-bold">₹{pendingAmount.toLocaleString()}</p>
                                        <p className="text-xs opacity-70 mt-2">{pendingBills.length} bills</p>
                                    </div>

                                    <div className="bg-gradient-to-br from-red-400 to-red-600 rounded-lg p-6 text-white">
                                        <p className="text-sm opacity-80">Failed</p>
                                        <p className="text-2xl font-bold">₹{failedAmount.toLocaleString()}</p>
                                        <p className="text-xs opacity-70 mt-2">{failedBills.length} bills</p>
                                    </div>

                                    <div className="bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg p-6 text-white">
                                        <p className="text-sm opacity-80">Refunded</p>
                                        <p className="text-2xl font-bold">₹{refundedAmount.toLocaleString()}</p>
                                        <p className="text-xs opacity-70 mt-2">{refundedBills.length} bills</p>
                                    </div>
                                </div>

                                {/* Bills Summary */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-white rounded-lg shadow-lg p-6">
                                        <h2 className="text-xl font-bold text-gray-800 mb-4">Pending Bills ({pendingBills.length})</h2>
                                        <div className="space-y-2 max-h-64 overflow-y-auto">
                                            {pendingBills.slice(0, 10).map((bill) => (
                                                <div key={bill._id} className="flex justify-between items-center p-3 bg-orange-50 rounded">
                                                    <div>
                                                        <p className="font-semibold text-gray-800">
                                                            {bill.patient?.firstName} {bill.patient?.lastName}
                                                        </p>
                                                        <p className="text-sm text-gray-600">
                                                            {bill.billType} - ₹{bill.totalAmount}
                                                        </p>
                                                    </div>
                                                    <span className="px-3 py-1 bg-orange-200 text-orange-800 rounded text-sm font-semibold">
                                                        Pending
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="bg-white rounded-lg shadow-lg p-6">
                                        <h2 className="text-xl font-bold text-gray-800 mb-4">Completed Bills ({completedBills.length})</h2>
                                        <div className="space-y-2 max-h-64 overflow-y-auto">
                                            {completedBills.slice(0, 10).map((bill) => (
                                                <div key={bill._id} className="flex justify-between items-center p-3 bg-green-50 rounded">
                                                    <div>
                                                        <p className="font-semibold text-gray-800">
                                                            {bill.patient?.firstName} {bill.patient?.lastName}
                                                        </p>
                                                        <p className="text-sm text-gray-600">
                                                            {bill.billType} - ₹{bill.totalAmount}
                                                        </p>
                                                    </div>
                                                    <span className="px-3 py-1 bg-green-200 text-green-800 rounded text-sm font-semibold">
                                                        Paid
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Bills Tab */}
                        {activeTab === "bills" && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <div className="flex justify-between items-center mb-6">
                                    <h2 className="text-2xl font-bold text-gray-800">All Bills</h2>
                                    <select
                                        value={filterStatus}
                                        onChange={(e) => setFilterStatus(e.target.value)}
                                        className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-purple-500"
                                    >
                                        <option value="All">All Bills</option>
                                        <option value="Pending">Pending</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Failed">Failed</option>
                                        <option value="Refunded">Refunded</option>
                                    </select>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-gray-100">
                                            <tr>
                                                <th className="px-4 py-2 text-left">Invoice #</th>
                                                <th className="px-4 py-2 text-left">Patient</th>
                                                <th className="px-4 py-2 text-left">Bill Type</th>
                                                <th className="px-4 py-2 text-left">Amount</th>
                                                <th className="px-4 py-2 text-left">Tax</th>
                                                <th className="px-4 py-2 text-left">Total</th>
                                                <th className="px-4 py-2 text-left">Status</th>
                                                <th className="px-4 py-2 text-left">Date</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {filteredBills.map((bill) => (
                                                <tr key={bill._id} className="border-b hover:bg-gray-50">
                                                    <td className="px-4 py-2">{bill.invoiceNumber}</td>
                                                    <td className="px-4 py-2">
                                                        {bill.patient?.firstName} {bill.patient?.lastName}
                                                    </td>
                                                    <td className="px-4 py-2">{bill.billType || "Consultation"}</td>
                                                    <td className="px-4 py-2">₹{bill.amount}</td>
                                                    <td className="px-4 py-2">₹{bill.taxAmount || 0}</td>
                                                    <td className="px-4 py-2 font-semibold">₹{bill.totalAmount}</td>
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

                        {/* Analytics Tab */}
                        {activeTab === "analytics" && (
                            <div className="bg-white rounded-lg shadow-lg p-6">
                                <h2 className="text-2xl font-bold text-gray-800 mb-6">Financial Analytics</h2>

                                {/* Summary Cards */}
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                                    <div className="bg-gradient-to-br from-green-400 to-green-600 rounded-lg p-6 text-white">
                                        <p className="text-sm opacity-80">Total Revenue</p>
                                        <p className="text-3xl font-bold">₹{totalRevenue.toLocaleString()}</p>
                                        <p className="text-xs opacity-70 mt-2">{completedBills.length} bills completed</p>
                                    </div>

                                    <div className="bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg p-6 text-white">
                                        <p className="text-sm opacity-80">Pending Amount</p>
                                        <p className="text-3xl font-bold">₹{pendingAmount.toLocaleString()}</p>
                                        <p className="text-xs opacity-70 mt-2">{pendingBills.length} bills pending</p>
                                    </div>

                                    <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg p-6 text-white">
                                        <p className="text-sm opacity-80">Average Bill Amount</p>
                                        <p className="text-3xl font-bold">
                                            ₹{bills.length > 0 ? Math.round(bills.reduce((sum, b) => sum + (b.totalAmount || 0), 0) / bills.length) : 0}
                                        </p>
                                        <p className="text-xs opacity-70 mt-2">Across all bills</p>
                                    </div>

                                    <div className="bg-gradient-to-br from-purple-400 to-purple-600 rounded-lg p-6 text-white">
                                        <p className="text-sm opacity-80">Completion Rate</p>
                                        <p className="text-3xl font-bold">
                                            {bills.length > 0 ? ((completedBills.length / bills.length) * 100).toFixed(1) : 0}%
                                        </p>
                                        <p className="text-xs opacity-70 mt-2">Payment completion rate</p>
                                    </div>
                                </div>

                                {/* Charts */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                                    <div className="bg-gray-50 rounded-lg p-6">
                                        <h3 className="text-lg font-bold text-gray-800 mb-4">Payment Status Distribution</h3>
                                        {pieChartData.length > 0 ? (
                                            <div className="flex justify-center">
                                                <CustomPieChart
                                                    data={pieChartData.map(item => ({ status: item.name, count: item.value }))}
                                                    colors={COLORS}
                                                />
                                            </div>
                                        ) : (
                                            <p className="text-gray-600 text-center py-8">No data available</p>
                                        )}
                                    </div>

                                    <div className="bg-gray-50 rounded-lg p-6">
                                        <h3 className="text-lg font-bold text-gray-800 mb-4">Monthly Revenue Trend</h3>
                                        {barChartData.length > 0 ? (
                                            <CustomBarChart
                                                data={barChartData.map(item => ({ priority: item.name, count: item.value }))}
                                            />
                                        ) : (
                                            <p className="text-gray-600 text-center py-8">No data available</p>
                                        )}
                                    </div>
                                </div>

                                {/* Revenue by Bill Type */}
                                <div className="bg-gray-50 rounded-lg p-6">
                                    <h3 className="text-lg font-bold text-gray-800 mb-4">Revenue by Bill Type</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {revenueByType.map((type, idx) => (
                                            <div key={idx} className="bg-white rounded-lg p-4 shadow">
                                                <p className="text-sm text-gray-600">{type.name}</p>
                                                <p className="text-2xl font-bold text-purple-600">₹{type.value.toLocaleString()}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </>
                )}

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

export default BillingStaffDashboard
