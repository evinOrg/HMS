import User from "../models/user.model.js"
import Admin from "../models/admin.model.js"
import Patient from "../models/patient.model.js"
import bcryptjs from "bcryptjs"
import { errorHandler } from "../utils/error.js"
import jwt from "jsonwebtoken"

export const signup = async (req, res, next) => {
  const { name, email, password, profileImageUrl } = req.body

  if (
    !name ||
    !email ||
    !password ||
    name === "" ||
    email === "" ||
    password === ""
  ) {
    return next(errorHandler(400, "All fields are required"))
  }

  //   Check if user already exists
  const isAlreadyExist = await User.findOne({ email })

  if (isAlreadyExist) {
    return next(errorHandler(400, "User already exists"))
  }

  // All new signups are patients
  const userRole = "patient"

  const hashedPassword = bcryptjs.hashSync(password, 10)

  const newUser = new User({
    name,
    email,
    password: hashedPassword,
    profileImageUrl,
    role: userRole,
  })

  try {
    const savedUser = await newUser.save()

    // Create a corresponding patient record
    const newPatient = new Patient({
      firstName: name.split(" ")[0],
      lastName: name.split(" ").slice(1).join(" ") || "",
      email,
      phone: "",
      dateOfBirth: new Date(),
      gender: "",
      address: "",
      bloodType: "",
      profileImageUrl: profileImageUrl || "https://cdn-icons-png.flaticon.com/512/149/149071.png",
      registeredBy: savedUser._id,
    })

    await newPatient.save()

    res.json({ message: "Signup successful", userId: savedUser._id, patientId: newPatient._id })
  } catch (error) {
    next(error.message)
  }
}

export const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body

    if (!email || !password || email === "" || password === "") {
      return next(errorHandler(400, "All fields are required"))
    }

    // First, check if user exists in Admin collection
    let adminUser = await Admin.findOne({ email })

    if (adminUser) {
      // Verify password for admin
      const validPassword = bcryptjs.compareSync(password, adminUser.password)

      if (!validPassword) {
        return next(errorHandler(400, "Wrong Credentials"))
      }

      const token = jwt.sign(
        { id: adminUser._id, role: adminUser.role },
        process.env.JWT_SECRET
      )

      const { password: pass, ...rest } = adminUser._doc

      return res.status(200).cookie("access_token", token, { httpOnly: true }).json({
        ...rest,
        access_token: token,
      })
    }

    // If not admin, check User collection
    const validUser = await User.findOne({ email })

    if (!validUser) {
      return next(errorHandler(404, "User not found!"))
    }

    // Verify password for user
    const validPassword = bcryptjs.compareSync(password, validUser.password)

    if (!validPassword) {
      return next(errorHandler(400, "Wrong Credentials"))
    }

    const token = jwt.sign(
      { id: validUser._id, role: validUser.role },
      process.env.JWT_SECRET
    )

    const { password: pass, ...rest } = validUser._doc

    res.status(200).cookie("access_token", token, { httpOnly: true }).json({
      ...rest,
      access_token: token,
    })
  } catch (error) {
    next(error)
  }
}

export const userProfile = async (req, res, next) => {
  try {
    // First check if user is an admin
    let user = await Admin.findById(req.user.id)

    if (user) {
      const { password: pass, ...rest } = user._doc
      return res.status(200).json(rest)
    }

    // If not admin, check regular users
    user = await User.findById(req.user.id)

    if (!user) {
      return next(errorHandler(404, "User not found!"))
    }

    const { password: pass, ...rest } = user._doc

    res.status(200).json(rest)
  } catch (error) {
    next(error)
  }
}

export const updateUserProfile = async (req, res, next) => {
  try {
    // Check if user is admin
    const admin = await Admin.findById(req.user.id)

    if (admin) {
      // Update admin profile
      if (req.body.name) admin.name = req.body.name
      if (req.body.email) admin.email = req.body.email
      if (req.body.profileImageUrl) admin.profileImageUrl = req.body.profileImageUrl

      if (req.body.password && req.body.password.trim() !== "") {
        admin.password = bcryptjs.hashSync(req.body.password, 10)
      }

      const updatedAdmin = await admin.save()
      const { password: pass, ...rest } = updatedAdmin._doc
      return res.status(200).json(rest)
    }

    // Otherwise update regular user profile
    const user = await User.findById(req.user.id)

    if (!user) {
      return next(errorHandler(404, "User not found!"))
    }

    if (req.body.name) user.name = req.body.name
    if (req.body.email) user.email = req.body.email
    if (req.body.profileImageUrl) user.profileImageUrl = req.body.profileImageUrl

    if (req.body.password && req.body.password.trim() !== "") {
      user.password = bcryptjs.hashSync(req.body.password, 10)
    }

    const updatedUser = await user.save()

    const { password: pass, ...rest } = updatedUser._doc

    res.status(200).json(rest)
  } catch (error) {
    next(error)
  }
}

export const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return next(errorHandler(400, "No file uploaded"))
    }

    const imageUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename
      }`

    res.status(200).json({ imageUrl })
  } catch (error) {
    next(error)
  }
}

export const signout = async (req, res, next) => {
  try {
    res
      .clearCookie("access_token")
      .status(200)
      .json("User has been loggedout successfully!")
  } catch (error) {
    next(error)
  }
}
