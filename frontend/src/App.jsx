import React from "react"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Login from "./pages/auth/Login"
import SignUp from "./pages/auth/SignUp"
import HospitalDashboard from "./pages/admin/HospitalDashboard"
import ManagePatients from "./pages/admin/ManagePatients"
import ManageDoctors from "./pages/admin/ManageDoctors"
import ManageStaff from "./pages/admin/ManageNurses"
import ManageAppointments from "./pages/admin/ManageAppointments"
import ManageDepartments from "./pages/admin/ManageDepartments"
import ManageWards from "./pages/admin/ManageWards"
import ManageBedAssignments from "./pages/admin/ManageBedAssignments"
import DoctorDashboard from "./pages/doctor/DoctorDashboard"
import DoctorAppointments from "./pages/doctor/DoctorAppointments"
import NurseDashboard from "./pages/nurse/NurseDashboard"
import PharmacistDashboard from "./pages/pharmacist/PharmacistDashboard"
import BillingStaffDashboard from "./pages/billing_staff/BillingStaffDashboard"
import LabTechnicianDashboard from "./pages/lab_technician/LabTechnicianDashboard"
import PrivateRoute from "./routes/PrivateRoute"
import UserDashboard from "./pages/user/UserDashboard"
import MyTasks from "./pages/user/MyTasks"
import { useSelector } from "react-redux"

import toast, { Toaster } from "react-hot-toast"

const App = () => {
  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<SignUp />} />

          {/* Admin Routes - Hospital Management */}
          <Route element={<PrivateRoute allowedRoles={["admin", "doctor", "nurse", "receptionist"]} />}>
            <Route path="/admin/dashboard" element={<HospitalDashboard />} />
            <Route path="/admin/patients" element={<ManagePatients />} />
            <Route path="/admin/doctors" element={<ManageDoctors />} />
            <Route path="/admin/nurses" element={<ManageStaff />} />
            <Route path="/admin/appointments" element={<ManageAppointments />} />
            <Route path="/admin/departments" element={<ManageDepartments />} />
            <Route path="/admin/wards" element={<ManageWards />} />
            <Route path="/admin/bed-assignments" element={<ManageBedAssignments />} />
          </Route>

          {/* Doctor Routes */}
          <Route element={<PrivateRoute allowedRoles={["doctor"]} />}>
            <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
            <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          </Route>

          {/* Nurse Routes */}
          <Route element={<PrivateRoute allowedRoles={["nurse"]} />}>
            <Route path="/nurse/dashboard" element={<NurseDashboard />} />
          </Route>

          {/* Pharmacist Routes */}
          <Route element={<PrivateRoute allowedRoles={["pharmacist"]} />}>
            <Route path="/pharmacist/dashboard" element={<PharmacistDashboard />} />
          </Route>

          {/* Billing Staff Routes */}
          <Route element={<PrivateRoute allowedRoles={["billing_staff"]} />}>
            <Route path="/billing-staff/dashboard" element={<BillingStaffDashboard />} />
          </Route>

          {/* Lab Technician Routes */}
          <Route element={<PrivateRoute allowedRoles={["lab_technician"]} />}>
            <Route path="/lab-technician/dashboard" element={<LabTechnicianDashboard />} />
          </Route>

          {/* Patient Routes */}
          <Route element={<PrivateRoute allowedRoles={["patient"]} />}>
            <Route path="/patient/dashboard" element={<UserDashboard />} />
            <Route path="/patient/appointments" element={<MyTasks />} />
          </Route>

          {/* Default Route */}
          <Route path="/" element={<Root />} />
        </Routes>
      </BrowserRouter>

      <Toaster />
    </div>
  )
}

export default App

const Root = () => {
  const { currentUser } = useSelector((state) => state.user)

  if (!currentUser) {
    return <Navigate to={"/login"} />
  }

  return currentUser.role === "admin" ? (
    <Navigate to={"/admin/dashboard"} />
  ) : currentUser.role === "doctor" ? (
    <Navigate to={"/doctor/dashboard"} />
  ) : currentUser.role === "nurse" ? (
    <Navigate to={"/nurse/dashboard"} />
  ) : currentUser.role === "pharmacist" ? (
    <Navigate to={"/pharmacist/dashboard"} />
  ) : currentUser.role === "billing_staff" ? (
    <Navigate to={"/billing-staff/dashboard"} />
  ) : currentUser.role === "lab_technician" ? (
    <Navigate to={"/lab-technician/dashboard"} />
  ) : currentUser.role === "patient" ? (
    <Navigate to={"/patient/dashboard"} />
  ) : (
    <Navigate to={"/admin/dashboard"} />
  )
}
