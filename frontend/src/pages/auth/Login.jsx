import React, { useState, useEffect } from "react"
import AuthLayout from "../../components/AuthLayout"
import { FaEyeSlash, FaPeopleGroup } from "react-icons/fa6"
import { FaEye, FaHospital } from "react-icons/fa"
import { Link, useNavigate } from "react-router-dom"
import { validateEmail } from "../../utils/helper"
import axiosInstance from "../../utils/axioInstance"
import { useDispatch, useSelector } from "react-redux"
import {
  signInFailure,
  signInStart,
  signInSuccess,
  resetLoading,
} from "../../redux/slice/userSlice"
import UserProfileForm from "../../components/UserProfileForm"

const Login = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(null)
  const [showProfileForm, setShowProfileForm] = useState(false)
  const [loginUser, setLoginUser] = useState(null)

  const { loading } = useSelector((state) => state.user)

  // Reset loading state on component mount to handle any stale state
  useEffect(() => {
    dispatch(resetLoading())
  }, [dispatch])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateEmail(email)) {
      setError("Please enter a valid email address")
      return
    }

    if (!password) {
      setError("Please enter the password")
      return
    }

    setError(null)

    // Login API call
    try {
      dispatch(signInStart())

      const response = await axiosInstance.post(
        "/auth/sign-in",
        {
          email,
          password,
        },
        {
          withCredentials: true,
        }
      )

      // Store token in localStorage
      if (response.data.access_token) {
        localStorage.setItem("access_token", response.data.access_token)
      }

      if (response.data.role === "admin") {
        dispatch(signInSuccess(response.data))
        navigate("/admin/dashboard")
      } else if (response.data.role === "doctor") {
        dispatch(signInSuccess(response.data))
        navigate("/doctor/dashboard")
      } else if (response.data.role === "nurse") {
        dispatch(signInSuccess(response.data))
        navigate("/nurse/dashboard")
      } else if (response.data.role === "pharmacist") {
        dispatch(signInSuccess(response.data))
        navigate("/pharmacist/dashboard")
      } else if (response.data.role === "billing_staff") {
        dispatch(signInSuccess(response.data))
        navigate("/billing-staff/dashboard")
      } else if (response.data.role === "lab_technician") {
        dispatch(signInSuccess(response.data))
        navigate("/lab-technician/dashboard")
      } else if (response.data.role === "patient") {
        // Check if profile is completed for patient
        if (!response.data.profileCompleted) {
          // Show profile form
          dispatch(signInSuccess(response.data))
          setLoginUser(response.data)
          setShowProfileForm(true)
        } else {
          dispatch(signInSuccess(response.data))
          navigate("/patient/dashboard")
        }
      }
    } catch (error) {
      let errorMessage = "Something went wrong. Please try again!"

      if (error.response && error.response.data && error.response.data.message) {
        errorMessage = error.response.data.message
      } else if (error.message) {
        errorMessage = error.message
      }

      setError(errorMessage)
      dispatch(signInFailure(errorMessage))
    }
  }

  return (
    <>
      {showProfileForm && loginUser ? (
        <UserProfileForm user={loginUser} onClose={() => setShowProfileForm(false)} />
      ) : (
        <AuthLayout>
          <div className="w-full max-w-md">
            <div className="bg-white rounded-xl shadow-2xl overflow-hidden">
              {/* Gradient top border */}
              <div className="h-2 bg-gradient-to-r from-blue-600 to-blue-400"></div>

              <div className="p-8">
                {/* Logo and title */}
                <div className="text-center mb-8">
                  <div className="flex justify-center">
                    <div className="bg-blue-100 p-3 rounded-full">
                      <FaHospital className="text-4xl text-blue-600" />
                    </div>
                  </div>

                  <h1 className="text-2xl font-bold text-gray-800 mt-4 uppercase">
                    HMS
                  </h1>

                  <p className="text-gray-600 mt-1">
                    Hospital Management System
                  </p>
                </div>

                {/* Login Form */}
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Email Address
                    </label>

                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="your@email.com"
                      required
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="password"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Password
                    </label>

                    <div className="relative">
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent pr-12"
                        placeholder="•••••••"
                        required
                      />

                      <button
                        type="button"
                        className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </button>
                    </div>
                  </div>

                  {error && <p className="text-red-500 text-sm">{error}</p>}

                  {loading ? (
                    <button
                      disabled
                      className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-400 cursor-not-allowed"
                    >
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      Loading...
                    </button>
                  ) : (
                    <div>
                      <button
                        type="submit"
                        className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-0 focus:ring-offset-0 cursor-pointer"
                      >
                        LOGIN
                      </button>
                    </div>
                  )}
                </form>

                <div className="mt-6 text-center text-sm">
                  <p className="text-gray-600">
                    Don't have an accout?{" "}
                    <Link
                      to={"/signup"}
                      className="font-medium text-blue-600 hover:text-blue-500"
                    >
                      Sign up
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </AuthLayout>
      )}
    </>
  )
}

export default Login
