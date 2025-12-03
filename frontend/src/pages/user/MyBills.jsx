import React, { useEffect, useState } from "react"
import axiosInstance from "../../utils/axioInstance"
import toast from "react-hot-toast"
import { useSelector } from "react-redux"
import { FaFileInvoiceDollar, FaDownload, FaCreditCard } from "react-icons/fa6"

const MyBills = () => {
    const { currentUser } = useSelector((state) => state.user)
    const [bills, setBills] = useState([])
    const [loading, setLoading] = useState(true)
    const [paymentMethod, setPaymentMethod] = useState("Card")
    const [processingBillId, setProcessingBillId] = useState(null)

    useEffect(() => {
        fetchBills()
    }, [])

    const fetchBills = async () => {
        try {
            const response = await axiosInstance.get(`/bills/patient/${currentUser._id}`)
            setBills(response.data.data || [])
            setLoading(false)
        } catch (error) {
            toast.error("Failed to fetch bills")
            setLoading(false)
        }
    }

    const handlePayment = async (bill) => {
        if (!bill || bill.paymentStatus === "Completed") {
            toast.error("This bill is already paid or invalid")
            return
        }

        setProcessingBillId(bill._id)

        try {
            const response = await axiosInstance.patch(`/bills/${bill._id}/pay`, {
                paymentMethod,
            })

            if (response.data) {
                toast.success("Payment successful! Check your email for confirmation and invoice.")
                fetchBills()
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Payment failed")
        } finally {
            setProcessingBillId(null)
        }
    }

    const generateInvoicePDF = (bill) => {
        const printWindow = window.open("", "", "height=800,width=900")

        const appointmentDate = new Date(bill.appointment?.appointmentDate).toLocaleDateString()
        const timeSlot = bill.appointment?.timeSlot || "N/A"

        const htmlContent = `
      <html>
        <head>
          <title>Invoice - ${bill.invoiceNumber}</title>
          <style>
            body {
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
              margin: 0;
              padding: 20px;
              background-color: #f5f5f5;
            }
            .container {
              max-width: 900px;
              margin: 0 auto;
              background-color: white;
              padding: 40px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .header {
              text-align: center;
              border-bottom: 3px solid #0066cc;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            .header h1 {
              margin: 0;
              color: #0066cc;
              font-size: 28px;
            }
            .header p {
              margin: 5px 0;
              color: #666;
            }
            .invoice-details {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              margin-bottom: 30px;
            }
            .detail-box {
              background-color: #f9f9f9;
              padding: 15px;
              border-left: 4px solid #0066cc;
              border-radius: 4px;
            }
            .detail-box label {
              display: block;
              color: #666;
              font-size: 12px;
              margin-bottom: 5px;
              text-transform: uppercase;
            }
            .detail-box p {
              margin: 0;
              font-size: 14px;
              font-weight: 600;
              color: #333;
            }
            .appointment-info {
              background-color: #e3f2fd;
              padding: 15px;
              border-radius: 4px;
              margin-bottom: 30px;
              border-left: 4px solid #2196F3;
            }
            .appointment-info h3 {
              margin-top: 0;
              color: #1976D2;
            }
            .appointment-info p {
              margin: 8px 0;
              color: #333;
            }
            table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 30px;
            }
            table thead {
              background-color: #0066cc;
              color: white;
            }
            table th {
              padding: 12px;
              text-align: left;
              font-weight: 600;
              border: 1px solid #ddd;
            }
            table td {
              padding: 12px;
              border: 1px solid #ddd;
            }
            table tbody tr:nth-child(even) {
              background-color: #f9f9f9;
            }
            .summary {
              margin-left: auto;
              width: 400px;
              background-color: #f9f9f9;
              padding: 20px;
              border-radius: 4px;
              border: 1px solid #ddd;
            }
            .summary-row {
              display: flex;
              justify-content: space-between;
              margin: 10px 0;
              font-size: 14px;
            }
            .summary-row label {
              color: #666;
            }
            .summary-row.total {
              border-top: 2px solid #333;
              padding-top: 10px;
              margin-top: 10px;
              font-size: 18px;
              font-weight: bold;
              color: #27ae60;
            }
            .payment-status {
              margin: 20px 0;
              padding: 15px;
              border-radius: 4px;
              text-align: center;
            }
            .payment-status.completed {
              background-color: #d4edda;
              color: #155724;
              border: 1px solid #c3e6cb;
            }
            .payment-status.pending {
              background-color: #fff3cd;
              color: #856404;
              border: 1px solid #ffeaa7;
            }
            .footer {
              text-align: center;
              color: #999;
              font-size: 12px;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #ddd;
            }
            @media print {
              body {
                background-color: white;
              }
              .container {
                box-shadow: none;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>HOSPITAL MANAGEMENT SYSTEM</h1>
              <p>Professional Invoice</p>
            </div>

            <div class="invoice-details">
              <div class="detail-box">
                <label>Invoice Number</label>
                <p>${bill.invoiceNumber}</p>
              </div>
              <div class="detail-box">
                <label>Invoice Date</label>
                <p>${new Date(bill.createdAt).toLocaleDateString()}</p>
              </div>
              <div class="detail-box">
                <label>Booking Reference</label>
                <p>#${bill.appointment?.bookingNumber}</p>
              </div>
              <div class="detail-box">
                <label>Patient Name</label>
                <p>${bill.patient?.firstName} ${bill.patient?.lastName}</p>
              </div>
            </div>

            <div class="appointment-info">
              <h3>Appointment Details</h3>
              <p><strong>Date:</strong> ${appointmentDate}</p>
              <p><strong>Time:</strong> ${timeSlot}</p>
              <p><strong>Reason:</strong> ${bill.appointment?.reason || "General Checkup"}</p>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Description</th>
                  <th style="text-align: right;">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Appointment Consultation Fee</td>
                  <td style="text-align: right; font-weight: bold;">₹${bill.amount}</td>
                </tr>
              </tbody>
            </table>

            <div class="summary">
              <div class="summary-row">
                <label>Subtotal:</label>
                <span>₹${bill.amount}</span>
              </div>
              <div class="summary-row">
                <label>Tax (0%):</label>
                <span>₹0</span>
              </div>
              <div class="summary-row total">
                <label>Total Amount:</label>
                <span>₹${bill.amount}</span>
              </div>
            </div>

            <div class="payment-status ${bill.paymentStatus === 'Completed' ? 'completed' : 'pending'}">
              <strong>Payment Status:</strong> ${bill.paymentStatus === 'Completed' ? '✓ PAID' : '⏳ PENDING PAYMENT'}
              ${bill.paymentDate ? `<br/>Paid on ${new Date(bill.paymentDate).toLocaleDateString()}` : ''}
            </div>

            <div class="footer">
              <p>This is a computer-generated invoice. No signature is required.</p>
              <p>Generated on ${new Date().toLocaleString()}</p>
              <p>Thank you for choosing our hospital.</p>
            </div>
          </div>
        </body>
      </html>
    `

        printWindow.document.write(htmlContent)
        printWindow.document.close()
        printWindow.print()
    }

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
            case "completed":
                return "bg-green-100 text-green-800"
            case "pending":
                return "bg-yellow-100 text-yellow-800"
            case "failed":
                return "bg-red-100 text-red-800"
            default:
                return "bg-gray-100 text-gray-800"
        }
    }

    if (loading) {
        return <div className="text-center py-8">Loading bills...</div>
    }

    if (bills.length === 0) {
        return (
            <div className="text-center py-8">
                <FaFileInvoiceDollar className="text-4xl text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600 text-lg">No bills generated yet</p>
                <p className="text-gray-500 text-sm mt-2">Bills will be generated when you book an appointment</p>
            </div>
        )
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">My Bills & Payments</h2>

            <div className="space-y-4">
                {bills.map((bill) => (
                    <div key={bill._id} className="border border-gray-300 rounded-lg p-6 hover:shadow-lg transition">
                        {/* Bill Header */}
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Invoice #</p>
                                <p className="font-mono font-bold text-lg">{bill.invoiceNumber}</p>
                            </div>
                            {bill.appointment?.bookingNumber && (
                                <div>
                                    <p className="text-gray-600 text-sm font-medium">Booking #</p>
                                    <p className="font-mono font-bold">#{bill.appointment.bookingNumber}</p>
                                </div>
                            )}
                            {bill.tokenNumber && (
                                <div>
                                    <p className="text-gray-600 text-sm font-medium">Token #</p>
                                    <p className="font-mono font-bold text-blue-600">{bill.tokenNumber}</p>
                                </div>
                            )}
                            <div>
                                <p className="text-gray-600 text-sm font-medium">Bill Date</p>
                                <p className="font-semibold">{new Date(bill.createdAt).toLocaleDateString()}</p>
                            </div>
                            <div className="text-right">
                                <p className={`text-sm font-semibold px-3 py-1 rounded-full inline-block ${getStatusColor(bill.paymentStatus)}`}>
                                    {bill.paymentStatus}
                                </p>
                            </div>
                        </div>

                        {/* Bill Details */}
                        {bill.appointment && (
                            <div className="bg-blue-50 p-4 rounded-lg mb-4 border-l-4 border-blue-400">
                                <p className="text-sm font-semibold text-blue-900 mb-2">Appointment Details</p>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-2 text-sm text-blue-800">
                                    <p><strong>Date:</strong> {new Date(bill.appointment?.appointmentDate).toLocaleDateString()}</p>
                                    <p><strong>Time:</strong> {bill.appointment?.timeSlot}</p>
                                    <p><strong>Reason:</strong> {bill.appointment?.reason || "General Checkup"}</p>
                                </div>
                            </div>
                        )}
                        {bill.testReport && (
                            <div className="bg-purple-50 p-4 rounded-lg mb-4 border-l-4 border-purple-400">
                                <p className="text-sm font-semibold text-purple-900 mb-2">Lab Test Details</p>
                                <div className="grid grid-cols-2 gap-2 text-sm text-purple-800">
                                    <p><strong>Test Name:</strong> {bill.testReport?.testName}</p>
                                    <p><strong>Test Type:</strong> {bill.testReport?.testType}</p>
                                </div>
                            </div>
                        )}
                        {bill.prescription && (
                            <div className="bg-green-50 p-4 rounded-lg mb-4 border-l-4 border-green-400">
                                <p className="text-sm font-semibold text-green-900 mb-2">Prescription Details</p>
                                <p className="text-sm text-green-800"><strong>Diagnosis:</strong> {bill.prescription?.diagnosis}</p>
                            </div>
                        )}

                        {/* Amount Summary */}
                        <div className="bg-gray-50 p-4 rounded-lg mb-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                                <div>
                                    <p className="text-gray-600 text-sm">{bill.billType || "Consultation"} Fee</p>
                                    <p className="font-bold text-lg">₹{bill.amount}</p>
                                </div>
                                <div>
                                    <p className="text-gray-600 text-sm">Tax</p>
                                    <p className="font-bold text-lg">₹0</p>
                                </div>
                                <div className="border-t-2 pt-2 md:border-t-0 md:border-l-2">
                                    <p className="text-gray-600 text-sm">Total Amount</p>
                                    <p className="font-bold text-lg text-green-600">₹{bill.amount}</p>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="flex flex-col md:flex-row gap-3 justify-between">
                            <div className="flex gap-3">
                                <button
                                    onClick={() => generateInvoicePDF(bill)}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                                >
                                    <FaDownload /> Download PDF
                                </button>
                            </div>

                            {bill.paymentStatus !== "Completed" && (
                                <div className="flex gap-3 md:flex-row flex-col">
                                    <select
                                        value={paymentMethod}
                                        onChange={(e) => setPaymentMethod(e.target.value)}
                                        className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-green-500"
                                    >
                                        <option value="Card">Credit/Debit Card</option>
                                        <option value="UPI">UPI</option>
                                        <option value="NetBanking">Net Banking</option>
                                        <option value="Cash">Cash at Counter</option>
                                    </select>
                                    <button
                                        onClick={() => handlePayment(bill)}
                                        disabled={processingBillId === bill._id}
                                        className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg transition font-semibold"
                                    >
                                        <FaCreditCard />
                                        {processingBillId === bill._id ? "Processing..." : "Pay Now"}
                                    </button>
                                </div>
                            )}

                            {bill.paymentStatus === "Completed" && (
                                <div className="text-green-600 font-semibold flex items-center gap-2">
                                    ✓ Paid on {new Date(bill.paymentDate).toLocaleDateString()}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export default MyBills
