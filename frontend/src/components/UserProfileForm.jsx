import React, { useState } from "react"
import axiosInstance from "../utils/axioInstance"
import toast from "react-hot-toast"
import { useNavigate } from "react-router-dom"
import uploadImage from "../utils/uploadImage"
import { useDispatch } from "react-redux"
import { setUser } from "../redux/slice/userSlice"

const UserProfileForm = ({ user, onClose }) => {
    const navigate = useNavigate()
    const dispatch = useDispatch()
    const [loading, setLoading] = useState(false)
    const [profilePic, setProfilePic] = useState(null)

    const [formData, setFormData] = useState({
        gender: user?.gender || "",
        age: user?.age || "",
        address: user?.address || "",
        phone: user?.phone || "",
        bloodGroup: user?.bloodGroup || "",
    })

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleImageChange = (e) => {
        const file = e.target.files[0]
        if (file) {
            setProfilePic(file)
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault()

        // Validate required fields
        if (!formData.gender || !formData.age || !formData.address || !formData.phone) {
            toast.error("Please fill all required fields")
            return
        }

        setLoading(true)

        try {
            let profileImageUrl = user?.profileImageUrl

            // Upload image if selected
            if (profilePic) {
                const imageUploadRes = await uploadImage(profilePic)
                profileImageUrl = imageUploadRes.imageUrl || profileImageUrl
            }

            const response = await axiosInstance.put(`/users/${user._id}/profile`, {
                ...formData,
                profileImageUrl,
            })

            if (response.data) {
                toast.success("Profile completed successfully!")

                // Update Redux state
                dispatch(setUser(response.data.user))

                // Redirect to patient dashboard
                navigate("/patient/dashboard")
            }
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to update profile")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 max-h-96 overflow-y-auto">
                <h2 className="text-2xl font-bold text-gray-800 mb-6">Complete Your Profile</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Profile Picture */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Profile Picture</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        />
                        {profilePic && <p className="text-sm text-green-600 mt-1">Image selected</p>}
                    </div>

                    {/* Gender */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Gender *</label>
                        <select
                            name="gender"
                            value={formData.gender}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                            required
                        >
                            <option value="">Select Gender</option>
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>

                    {/* Age */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Age *</label>
                        <input
                            type="number"
                            name="age"
                            min="1"
                            max="120"
                            value={formData.age}
                            onChange={handleInputChange}
                            placeholder="Enter your age"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                            required
                        />
                    </div>

                    {/* Address */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleInputChange}
                            placeholder="Enter your address"
                            rows="3"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                            required
                        />
                    </div>

                    {/* Phone */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                        <input
                            type="tel"
                            name="phone"
                            value={formData.phone}
                            onChange={handleInputChange}
                            placeholder="Enter your phone number"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                            required
                        />
                    </div>

                    {/* Blood Group */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group (Optional)</label>
                        <select
                            name="bloodGroup"
                            value={formData.bloodGroup}
                            onChange={handleInputChange}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-blue-500"
                        >
                            <option value="">Select Blood Group</option>
                            <option value="O+">O+</option>
                            <option value="O-">O-</option>
                            <option value="A+">A+</option>
                            <option value="A-">A-</option>
                            <option value="B+">B+</option>
                            <option value="B-">B-</option>
                            <option value="AB+">AB+</option>
                            <option value="AB-">AB-</option>
                        </select>
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 pt-4">
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2 rounded-lg font-semibold transition"
                        >
                            {loading ? "Saving..." : "Save & Continue"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default UserProfileForm
