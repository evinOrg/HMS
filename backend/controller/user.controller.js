import User from "../models/user.model.js"
import { errorHandler } from "../utils/error.js"

export const getUsers = async (req, res, next) => {
  try {
    const { role } = req.query
    const filter = role ? { role } : { role: "user" }
    const users = await User.find(filter).select("-password")

    res.status(200).json({ success: true, data: users })
  } catch (error) {
    next(error)
  }
}

export const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password")

    if (!user) {
      return next(errorHandler(404, "User not found!"))
    }

    res.status(200).json(user)
  } catch (error) {
    next(error)
  }
}

export const updateUserProfile = async (req, res, next) => {
  try {
    const { id } = req.params
    const { gender, age, address, phone, bloodGroup, profileImageUrl } = req.body

    const user = await User.findById(id)

    if (!user) {
      return next(errorHandler(404, "User not found!"))
    }

    // Update profile fields
    if (gender) user.gender = gender
    if (age) user.age = age
    if (address) user.address = address
    if (phone) user.phone = phone
    if (bloodGroup) user.bloodGroup = bloodGroup
    if (profileImageUrl) user.profileImageUrl = profileImageUrl

    user.profileCompleted = true

    const updatedUser = await user.save()

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser.toObject({ getters: true, virtuals: false }),
    })
  } catch (error) {
    next(error)
  }
}

export const updateUser = async (req, res, next) => {
  try {
    const { id } = req.params
    const { name, email, phone, age, gender, address, bloodGroup } = req.body

    const user = await User.findById(id)

    if (!user) {
      return next(errorHandler(404, "User not found!"))
    }

    // Update user fields
    if (name) user.name = name
    if (email) user.email = email
    if (phone) user.phone = phone
    if (age !== undefined) user.age = age
    if (gender) user.gender = gender
    if (address) user.address = address
    if (bloodGroup) user.bloodGroup = bloodGroup

    const updatedUser = await user.save()

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser.toObject({ getters: true, virtuals: false }),
    })
  } catch (error) {
    next(error)
  }
}

export const deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params

    const user = await User.findByIdAndDelete(id)

    if (!user) {
      return next(errorHandler(404, "User not found!"))
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    })
  } catch (error) {
    next(error)
  }
}
