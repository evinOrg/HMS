import React, { useState } from "react"
import { FaEyeSlash, FaEye } from "react-icons/fa"
import ProfilePhotoSelector from "./ProfilePhotoSelector"
import uploadImage from "../utils/uploadImage"
import axiosInstance from "../utils/axioInstance"
import toast from "react-hot-toast"
import { useDispatch } from "react-redux"
import { setUser } from "../redux/slice/userSlice"

const ProfileEditModal = ({ isOpen, onClose, user, currentUser }) => {
    const dispatch = useDispatch()
    const userData = user || currentUser

    const [formData, setFormData] = useState({
        name: userData?.name || "",
        email: userData?.email || "",
        password: "",
        profileImageUrl: userData?.profileImageUrl || "",
        gender: userData?.gender || "",
        age: userData?.age || "",
        address: userData?.address || "",
        phone: userData?.phone || "",
        bloodGroup: userData?.bloodGroup || "",
    })
    const [profilePic, setProfilePic] = useState(null)
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setFormData((prev) => ({ ...prev, [name]: value }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        try {
            let profileImageUrl = formData.profileImageUrl

            // Upload new profile picture if selected
            if (profilePic) {
                const imageUploadRes = await uploadImage(profilePic)
                profileImageUrl = imageUploadRes.imageUrl || ""
            }

            // Update profile with health fields
            const response = await axiosInstance.put(`/users/${userData._id}/profile`, {
                name: formData.name,
                email: formData.email,
                password: formData.password || undefined,
                profileImageUrl,
                gender: formData.gender,
                age: formData.age,
                address: formData.address,
                phone: formData.phone,
                bloodGroup: formData.bloodGroup,
            })

            if (response.data) {
                dispatch(setUser(response.data.user))
                toast.success("Profile updated successfully")
                onClose()
            }
        } catch (error) {
            console.error("Profile update error:", error)
            const errorMessage = error.response?.data?.message || error.response?.data || error.message || "Failed to update profile"
            toast.error(errorMessage)
        } finally {
            setLoading(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
                <div className="h-2 bg-gradient-to-r from-blue-600 to-blue-400"></div>

                <div className="p-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6">Edit Profile</h2>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Profile Photo Selector */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Profile Photo
                            </label>
                            <ProfilePhotoSelector image={profilePic} setImage={setProfilePic} />
                        </div>

                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Full Name
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="Your Full Name"
                                required
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Email Address
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                placeholder="your@email.com"
                                required
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                New Password (Optional)
                            </label>
                            <div className="relative">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    value={formData.password}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 pr-10"
                                    placeholder="Leave blank to keep current password"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500 hover:text-gray-700"
                                >
                                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                                </button>
                            </div>
                        </div>

                        {/* Health Profile Fields */}
                        <div className="border-t pt-4 mt-4">
                            <h3 className="font-semibold text-gray-800 mb-3">Health Information</h3>

                            {/* Gender */}
                            <div className="mb-3">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                                <select
                                    name="gender"
                                    value={formData.gender}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">Select Gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            {/* Age */}
                            <div className="mb-3">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Age</label>
                                <input
                                    type="number"
                                    name="age"
                                    min="1"
                                    max="120"
                                    value={formData.age}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Your age"
                                />
                            </div>

                            {/* Phone */}
                            <div className="mb-3">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                <input
                                    type="tel"
                                    name="phone"
                                    value={formData.phone}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Your phone number"
                                />
                            </div>

                            {/* Address */}
                            <div className="mb-3">
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <textarea
                                    name="address"
                                    value={formData.address}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    placeholder="Your address"
                                    rows="2"
                                />
                            </div>

                            {/* Blood Group */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Blood Group</label>
                                <select
                                    name="bloodGroup"
                                    value={formData.bloodGroup}
                                    onChange={handleInputChange}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3 pt-4 border-t">
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-2 rounded-lg font-semibold transition"
                            >
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 rounded-lg font-semibold transition"
                            >
                                Cancel
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    )
}

export default ProfileEditModal
