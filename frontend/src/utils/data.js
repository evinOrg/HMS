import {
  MdLogout,
  MdDashboardCustomize,
  MdPeopleAlt,
} from "react-icons/md"
import { FaUserNurse, FaStethoscope, FaCalendarAlt, FaHospital, FaFileInvoiceDollar, FaPills } from "react-icons/fa"
import { FaFlaskVial } from "react-icons/fa6"

export const SIDE_MENU_DATA = [
  {
    id: 1,
    label: "Dashboard",
    icon: MdDashboardCustomize,
    path: "/admin/dashboard",
  },
  {
    id: 2,
    label: "Manage Patients",
    icon: FaUserNurse,
    path: "/admin/patients",
  },
  {
    id: 3,
    label: "Manage Doctors",
    icon: FaStethoscope,
    path: "/admin/doctors",
  },
  {
    id: 4,
    label: "Staff Management",
    icon: FaUserNurse,
    path: "/admin/nurses",
  },
  {
    id: 5,
    label: "Schedule Appointment",
    icon: FaCalendarAlt,
    path: "/admin/appointments",
  },
  {
    id: 6,
    label: "Manage Departments",
    icon: FaHospital,
    path: "/admin/departments",
  },
  {
    id: 7,
    label: "Manage Wards",
    icon: FaHospital,
    path: "/admin/wards",
  },
  {
    id: 8,
    label: "Logout",
    icon: MdLogout,
    path: "logout",
  },
]

export const USER_SIDE_MENU_DATA = [
  {
    id: 1,
    label: "Dashboard",
    icon: MdDashboardCustomize,
    path: "/patient/dashboard",
  },
  {
    id: 2,
    label: "Book Appointment",
    icon: FaCalendarAlt,
    path: "/patient/dashboard",
  },
  {
    id: 3,
    label: "My Appointments",
    icon: FaCalendarAlt,
    path: "/patient/dashboard",
  },
  {
    id: 4,
    label: "Bills & Payment",
    icon: FaFileInvoiceDollar,
    path: "/patient/dashboard",
  },
  {
    id: 5,
    label: "Lab Reports",
    icon: FaFlaskVial,
    path: "/patient/dashboard",
  },
  {
    id: 6,
    label: "Prescriptions",
    icon: FaPills,
    path: "/patient/dashboard",
  },
  {
    id: 7,
    label: "Logout",
    icon: MdLogout,
    path: "logout",
  },
]

export const DOCTOR_SIDE_MENU_DATA = [
  {
    id: 1,
    label: "Dashboard",
    icon: MdDashboardCustomize,
    path: "/doctor/dashboard",
  },
  {
    id: 2,
    label: "My Appointments",
    icon: FaCalendarAlt,
    path: "/doctor/appointments",
  },
  {
    id: 3,
    label: "Logout",
    icon: MdLogout,
    path: "logout",
  },
]

export const NURSE_SIDE_MENU_DATA = [
  {
    id: 1,
    label: "Dashboard",
    icon: MdDashboardCustomize,
    path: "/nurse/dashboard",
  },
  {
    id: 2,
    label: "Logout",
    icon: MdLogout,
    path: "logout",
  },
]

export const PHARMACIST_SIDE_MENU_DATA = [
  {
    id: 1,
    label: "Dashboard",
    icon: MdDashboardCustomize,
    path: "/pharmacist/dashboard",
  },
  {
    id: 2,
    label: "Bills & Payment",
    icon: FaFileInvoiceDollar,
    path: "/pharmacist/dashboard",
  },
  {
    id: 3,
    label: "Prescriptions",
    icon: FaPills,
    path: "/pharmacist/dashboard",
  },
  {
    id: 4,
    label: "Logout",
    icon: MdLogout,
    path: "logout",
  },
]

export const BILLING_STAFF_SIDE_MENU_DATA = [
  {
    id: 1,
    label: "Dashboard",
    icon: MdDashboardCustomize,
    path: "/billing-staff/dashboard",
  },
  {
    id: 2,
    label: "Logout",
    icon: MdLogout,
    path: "logout",
  },
]

export const LAB_TECHNICIAN_SIDE_MENU_DATA = [
  {
    id: 1,
    label: "Dashboard",
    icon: MdDashboardCustomize,
    path: "/lab-technician/dashboard",
  },
  {
    id: 2,
    label: "Logout",
    icon: MdLogout,
    path: "logout",
  },
]

export const PRIORITY_DATA = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
]

export const STATUS_DATA = [
  { label: "Pending", value: "Pending" },
  { label: "In Progress", value: "In Progress" },
  { label: "Completed", value: "Completed" },
]
