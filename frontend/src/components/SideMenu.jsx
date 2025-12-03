import React, { useEffect, useState } from "react"
import axiosInstance from "../utils/axioInstance"
import { useDispatch, useSelector } from "react-redux"
import { signOutSuccess } from "../redux/slice/userSlice"
import { useNavigate, useLocation } from "react-router-dom"
import { SIDE_MENU_DATA, USER_SIDE_MENU_DATA, DOCTOR_SIDE_MENU_DATA, NURSE_SIDE_MENU_DATA, PHARMACIST_SIDE_MENU_DATA, BILLING_STAFF_SIDE_MENU_DATA, LAB_TECHNICIAN_SIDE_MENU_DATA } from "../utils/data"
import { FaPencil } from "react-icons/fa6"
import ProfileEditModal from "./ProfileEditModal"

const SideMenu = ({ activeMenu, onMenuItemClick }) => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const [SideMenuData, setSideMenuData] = useState([])
  const [showProfileModal, setShowProfileModal] = useState(false)
  const { currentUser } = useSelector((state) => state.user)

  const handleClick = (item) => {
    console.log(item)

    if (item.path === "logout") {
      handleLogut()
      return
    }

    // If we're on the same page and have a callback, use it to switch tabs
    if (onMenuItemClick && location.pathname === item.path) {
      onMenuItemClick(item)
    } else {
      // Otherwise navigate to the page
      navigate(item.path)
    }
  }

  const handleLogut = async () => {
    try {
      const response = await axiosInstance.post("/auth/sign-out")

      if (response.data) {
        dispatch(signOutSuccess())

        navigate("/login")
      }
    } catch (error) {
      console.log(error)
    }
  }

  useEffect(() => {
    if (currentUser) {
      if (currentUser?.role === "admin") {
        setSideMenuData(SIDE_MENU_DATA)
      } else if (currentUser?.role === "doctor") {
        setSideMenuData(DOCTOR_SIDE_MENU_DATA)
      } else if (currentUser?.role === "nurse") {
        setSideMenuData(NURSE_SIDE_MENU_DATA)
      } else if (currentUser?.role === "pharmacist") {
        setSideMenuData(PHARMACIST_SIDE_MENU_DATA)
      } else if (currentUser?.role === "billing_staff") {
        setSideMenuData(BILLING_STAFF_SIDE_MENU_DATA)
      } else if (currentUser?.role === "lab_technician") {
        setSideMenuData(LAB_TECHNICIAN_SIDE_MENU_DATA)
      } else {
        setSideMenuData(USER_SIDE_MENU_DATA)
      }
    }

    return () => { }
  }, [currentUser])

  return (
    <div className="w-64 p-6 h-full flex flex-col lg:border-r lg:border-gray-200">
      <div className="flex flex-col items-center mb-8">
        <div className="relative w-20 h-20 rounded-full bg-gray-100 overflow-hidden mb-4 border-2 border-blue-200 group">
          <img
            src={currentUser?.profileImageUrl || null}
            alt="Profile Image"
            className="w-full h-full object-cover"
          />
          <button
            onClick={() => setShowProfileModal(true)}
            className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 flex items-center justify-center transition opacity-0 group-hover:opacity-100"
          >
            <FaPencil className="text-white text-lg" />
          </button>
        </div>

        {currentUser?.role === "admin" && (
          <div className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full mb-2">
            Admin
          </div>
        )}

        <h5 className="text-lg font-semibold text-gray-800">
          {currentUser?.name || ""}
        </h5>

        <p className="text-sm text-gray-500">{currentUser?.email || ""}</p>
      </div>

      <div className="flex-1 overscroll-y-auto">
        {SideMenuData.map((item, index) => (
          <button
            key={`menu_${index}`}
            className={`w-full flex items-center gap-4 text-[15px] ${activeMenu === item.label
              ? "text-blue-500 bg-linear-to-r from-blue-50/40 to-blue-100/50"
              : ""
              } py-3 px-6 mb-3 cursor-pointer`}
            onClick={() => handleClick(item)}
          >
            <item.icon className="text-2xl" />
            {item.label}
          </button>
        ))}
      </div>

      <ProfileEditModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        currentUser={currentUser}
      />
    </div>
  )
}

export default SideMenu
